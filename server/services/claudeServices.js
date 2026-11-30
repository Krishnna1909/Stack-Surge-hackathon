/**
 * Claude Integration Service
 *
 * Turns allowlisted, non-identifying validation findings into an employee-facing
 * review summary, explanation of uncertain fields, and recommended next steps.
 *
 * Privacy guarantee:
 * - Never receives raw documents, names, ID numbers, DOBs, or raw OCR text.
 * - Only receives structured field-level statuses (confidence, format validity, match status).
 * - Falls back to a deterministic rule-based summary if API key is missing,
 *   the request times out, or Claude returns invalid/unsupported output.
 */

import { validateAiResponse } from './aiResponseValidator.js';

const DEFAULT_MODEL = process.env.CLAUDE_MODEL || 'claude-3-5-sonnet-20241022';
const DEFAULT_TIMEOUT_MS = Number(process.env.CLAUDE_TIMEOUT_MS) || 10000;

const SYSTEM_PROMPT = `You are an onboarding review assistant for FinBridge Financial Services.
You receive ONLY non-identifying validation findings (field names, OCR confidence tiers, format validity booleans, and cross-document match statuses).
You NEVER see customer names, ID numbers, or raw documents.

Your job is to:
1. Summarize the review findings clearly for an onboarding employee.
2. Explain any uncertain, low-confidence, missing, or mismatched fields.
3. Recommend next steps and a review priority.

Remember: You are advisory only. The human employee always makes the final decision.

Respond with ONLY valid JSON matching this exact schema (no markdown fences, no extra text):
{
  "reviewPriority": "ROUTINE" | "INSPECT" | "REUPLOAD_NEEDED",
  "recommendedStatus": "APPROVED_RECOMMENDED" | "NEEDS_CORRECTION" | "REUPLOAD_REQUESTED" | "MANUAL_REVIEW",
  "summary": "2-3 sentence employee-facing summary of findings",
  "uncertainFields": [
    {
      "field": "fieldName",
      "documentType": "AADHAAR" | "PAN" | "APPLICATION" | "CROSS_DOCUMENT",
      "reason": "why this field needs attention",
      "recommendedAction": "concrete action for the employee"
    }
  ],
  "recommendedNextSteps": ["step 1", "step 2"]
}`;

/**
 * Deterministic rule-based fallback summary when Claude is unavailable,
 * times out, or returns an invalid response.
 *
 * @param {object} findings - Allowlisted findings payload from privacyService
 * @returns {object}
 */
export function generateFallbackSummary(findings) {
  const fields = Array.isArray(findings?.fields) ? findings.fields : [];
  const crossChecks = Array.isArray(findings?.crossDocumentChecks)
    ? findings.crossDocumentChecks
    : [];

  const uncertainFields = [];
  let hasNotExtracted = false;
  let hasLowConfidence = false;
  let hasInvalidFormat = false;
  let hasVariationOrMismatch = false;

  for (const f of fields) {
    if (f.confidence === 'NOT_EXTRACTED') {
      hasNotExtracted = true;
      uncertainFields.push({
        field: f.field,
        documentType: f.documentType || 'AADHAAR',
        reason: 'Required field could not be extracted by OCR.',
        recommendedAction: 'Inspect the original document image and enter value manually or request re-upload.',
      });
    } else if (f.confidence === 'LOW') {
      hasLowConfidence = true;
      uncertainFields.push({
        field: f.field,
        documentType: f.documentType || 'AADHAAR',
        reason: 'OCR confidence is LOW; extracted text may contain scan errors.',
        recommendedAction: 'Verify extracted value against the document image; request re-upload if illegible.',
      });
    }

    if (f.formatValid === false && f.confidence !== 'NOT_EXTRACTED') {
      hasInvalidFormat = true;
      uncertainFields.push({
        field: f.field,
        documentType: f.documentType || 'PAN',
        reason: 'Extracted value failed deterministic format validation.',
        recommendedAction: 'Check for OCR misreads (e.g., 0 vs O, 1 vs I) and correct with reason or reject.',
      });
    }
  }

  for (const check of crossChecks) {
    if (check.status === 'MISMATCH' || check.status === 'POSSIBLE_VARIATION') {
      hasVariationOrMismatch = true;
      uncertainFields.push({
        field: check.field,
        documentType: 'CROSS_DOCUMENT',
        reason:
          check.status === 'MISMATCH'
            ? 'Values across documents do not match.'
            : 'Possible name or detail variation detected across documents.',
        recommendedAction: 'Compare the documents side-by-side to confirm whether variation is acceptable.',
      });
    }
  }

  let reviewPriority = 'ROUTINE';
  let recommendedStatus = 'APPROVED_RECOMMENDED';
  const recommendedNextSteps = [];

  if (hasNotExtracted || (hasLowConfidence && hasInvalidFormat)) {
    reviewPriority = 'REUPLOAD_NEEDED';
    recommendedStatus = 'REUPLOAD_REQUESTED';
    recommendedNextSteps.push('Inspect original scan quality for missing or illegible fields.');
    recommendedNextSteps.push('Request customer to re-upload a clearer document if unreadable.');
  } else if (hasLowConfidence || hasInvalidFormat || hasVariationOrMismatch) {
    reviewPriority = 'INSPECT';
    recommendedStatus = hasInvalidFormat ? 'NEEDS_CORRECTION' : 'MANUAL_REVIEW';
    recommendedNextSteps.push('Compare flagged fields side-by-side with the uploaded document images.');
    recommendedNextSteps.push('Apply manual OCR correction with a recorded reason if needed, then decide.');
  } else {
    recommendedNextSteps.push('Perform a quick final visual check of the documents.');
    recommendedNextSteps.push('Approve the application if all details look consistent.');
  }

  const summary =
    uncertainFields.length === 0
      ? 'All required fields were extracted with acceptable confidence, passed format checks, and matched across documents. Application is ready for routine approval.'
      : `Automated checks flagged ${uncertainFields.length} item(s) requiring employee attention (${reviewPriority}). Please review the highlighted fields against the original documents before making a final decision.`;

  return {
    reviewPriority,
    recommendedStatus,
    summary,
    uncertainFields,
    recommendedNextSteps,
  };
}

/**
 * Default Anthropic API caller using native fetch.
 */
async function defaultClaudeCaller({ apiKey, model, systemPrompt, userPrompt, timeoutMs }) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model,
        max_tokens: 800,
        temperature: 0.1,
        system: systemPrompt,
        messages: [{ role: 'user', content: userPrompt }],
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`Anthropic API HTTP ${response.status}`);
    }

    const data = await response.json();
    const textBlock = data?.content?.find((b) => b.type === 'text');
    return textBlock?.text || '';
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Generates an employee-facing review summary from allowlisted findings.
 *
 * @param {object} findings - Allowlisted findings payload (no PII)
 * @param {object} [options]
 * @param {string} [options.apiKey]
 * @param {string} [options.model]
 * @param {number} [options.timeoutMs]
 * @param {Function} [options.claudeCaller] - Optional mock/custom caller for testing
 * @returns {Promise<object>}
 */
export async function generateReviewSummary(findings, options = {}) {
  const apiKey = options.apiKey ?? process.env.ANTHROPIC_API_KEY;
  const model = options.model ?? DEFAULT_MODEL;
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const claudeCaller = options.claudeCaller ?? defaultClaudeCaller;

  if (!apiKey && !options.claudeCaller) {
    return {
      ...generateFallbackSummary(findings),
      source: 'fallback',
      fallbackReason: 'ANTHROPIC_API_KEY not configured',
      generatedAt: new Date().toISOString(),
    };
  }

  const userPrompt = `Evaluate these non-identifying onboarding validation findings and return the JSON review summary:\n${JSON.stringify(
    findings,
    null,
    2
  )}`;

  try {
    const rawText = await claudeCaller({
      apiKey,
      model,
      systemPrompt: SYSTEM_PROMPT,
      userPrompt,
      timeoutMs,
    });

    const validation = validateAiResponse(rawText);
    if (!validation.valid) {
      return {
        ...generateFallbackSummary(findings),
        source: 'fallback',
        fallbackReason: `AI response validation failed: ${validation.errors.join('; ')}`,
        generatedAt: new Date().toISOString(),
      };
    }

    return {
      ...validation.data,
      source: 'claude',
      generatedAt: new Date().toISOString(),
    };
  } catch (err) {
    return {
      ...generateFallbackSummary(findings),
      source: 'fallback',
      fallbackReason: err?.name === 'AbortError' ? 'Claude API request timed out' : err.message,
      generatedAt: new Date().toISOString(),
    };
  }
}
