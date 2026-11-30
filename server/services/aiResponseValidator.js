/**
 * AI Response Validator
 *
 * Enforces strict schema, allowed enum values, and basic PII-leakage checks
 * on responses returned by Claude before they are stored or shown to employees.
 */

export const ALLOWED_REVIEW_PRIORITIES = Object.freeze([
  'ROUTINE',
  'INSPECT',
  'REUPLOAD_NEEDED',
]);

export const ALLOWED_RECOMMENDED_STATUSES = Object.freeze([
  'APPROVED_RECOMMENDED',
  'NEEDS_CORRECTION',
  'REUPLOAD_REQUESTED',
  'MANUAL_REVIEW',
]);

export const ALLOWED_DOCUMENT_TYPES = Object.freeze([
  'AADHAAR',
  'PAN',
  'APPLICATION',
  'CROSS_DOCUMENT',
]);

const PAN_PATTERN = /\b[A-Z]{5}[0-9]{4}[A-Z]\b/;
const AADHAAR_PATTERN = /\b\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/;

/**
 * Extracts a JSON object from raw LLM text, stripping optional markdown fences.
 * @param {string} rawText
 * @returns {object|null}
 */
export function parseJsonSafely(rawText) {
  if (typeof rawText !== 'string' || !rawText.trim()) {
    return null;
  }

  let cleaned = rawText.trim();
  const fenceMatch = cleaned.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  if (fenceMatch) {
    cleaned = fenceMatch[1].trim();
  }

  try {
    const parsed = JSON.parse(cleaned);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Checks whether any string inside the AI response accidentally contains
 * sensitive ID numbers (PAN or Aadhaar patterns).
 */
function containsSensitiveIdPattern(obj) {
  const serialized = JSON.stringify(obj);
  return PAN_PATTERN.test(serialized) || AADHAAR_PATTERN.test(serialized);
}

/**
 * Validates a parsed or raw-string Claude response against the FinBridge AI schema.
 *
 * @param {string|object} input - Raw string from Claude or already-parsed object
 * @returns {{ valid: boolean, data?: object, errors?: string[] }}
 */
export function validateAiResponse(input) {
  const errors = [];
  const parsed = typeof input === 'string' ? parseJsonSafely(input) : input;

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return {
      valid: false,
      errors: ['AI response is not valid JSON object'],
    };
  }

  if (!ALLOWED_REVIEW_PRIORITIES.includes(parsed.reviewPriority)) {
    errors.push(
      `Unsupported reviewPriority: "${parsed.reviewPriority}". Allowed: ${ALLOWED_REVIEW_PRIORITIES.join(', ')}`
    );
  }

  if (!ALLOWED_RECOMMENDED_STATUSES.includes(parsed.recommendedStatus)) {
    errors.push(
      `Unsupported recommendedStatus: "${parsed.recommendedStatus}". Allowed: ${ALLOWED_RECOMMENDED_STATUSES.join(', ')}`
    );
  }

  if (typeof parsed.summary !== 'string' || parsed.summary.trim().length < 10) {
    errors.push('summary must be a non-empty string of at least 10 characters');
  } else if (parsed.summary.length > 1500) {
    errors.push('summary exceeds maximum length of 1500 characters');
  }

  if (!Array.isArray(parsed.uncertainFields)) {
    errors.push('uncertainFields must be an array');
  } else {
    parsed.uncertainFields.forEach((item, idx) => {
      if (!item || typeof item !== 'object') {
        errors.push(`uncertainFields[${idx}] must be an object`);
        return;
      }
      if (typeof item.field !== 'string' || !item.field.trim()) {
        errors.push(`uncertainFields[${idx}].field must be a non-empty string`);
      }
      if (!ALLOWED_DOCUMENT_TYPES.includes(item.documentType)) {
        errors.push(
          `uncertainFields[${idx}].documentType "${item.documentType}" is not supported`
        );
      }
      if (typeof item.reason !== 'string' || !item.reason.trim()) {
        errors.push(`uncertainFields[${idx}].reason must be a non-empty string`);
      }
      if (typeof item.recommendedAction !== 'string' || !item.recommendedAction.trim()) {
        errors.push(
          `uncertainFields[${idx}].recommendedAction must be a non-empty string`
        );
      }
    });
  }

  if (!Array.isArray(parsed.recommendedNextSteps) || parsed.recommendedNextSteps.length === 0) {
    errors.push('recommendedNextSteps must be a non-empty array of strings');
  } else {
    parsed.recommendedNextSteps.forEach((step, idx) => {
      if (typeof step !== 'string' || !step.trim()) {
        errors.push(`recommendedNextSteps[${idx}] must be a non-empty string`);
      }
    });
  }

  if (containsSensitiveIdPattern(parsed)) {
    errors.push('AI response contains potential raw ID number pattern (PAN/Aadhaar)');
  }

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    data: {
      reviewPriority: parsed.reviewPriority,
      recommendedStatus: parsed.recommendedStatus,
      summary: parsed.summary.trim(),
      uncertainFields: parsed.uncertainFields.map((item) => ({
        field: item.field.trim(),
        documentType: item.documentType,
        reason: item.reason.trim(),
        recommendedAction: item.recommendedAction.trim(),
      })),
      recommendedNextSteps: parsed.recommendedNextSteps.map((s) => s.trim()),
    },
  };
}
