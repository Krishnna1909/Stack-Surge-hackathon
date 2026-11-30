const { describe, it } = require('node:test');
const assert = require('node:assert/strict');

const {
  validateAiResponse,
  parseJsonSafely,
  containsSensitiveIdPattern,
} = require('../services/aiResponseValidator');
const {
  generateFallbackSummary,
  generateReviewSummary,
} = require('../services/claudeServices');

const ROUTINE_FINDINGS = {
  fields: [
    { documentType: 'AADHAAR', field: 'name', confidence: 'HIGH', formatValid: true },
    { documentType: 'AADHAAR', field: 'dob', confidence: 'HIGH', formatValid: true },
    { documentType: 'AADHAAR', field: 'idNumber', confidence: 'HIGH', formatValid: true },
    { documentType: 'PAN', field: 'name', confidence: 'HIGH', formatValid: true },
    { documentType: 'PAN', field: 'idNumber', confidence: 'HIGH', formatValid: true },
  ],
  crossDocumentChecks: [
    { field: 'name', status: 'MATCH' },
    { field: 'dob', status: 'MATCH' },
  ],
};

describe('aiResponseValidator', () => {
  it('accepts a valid schema-compliant response', () => {
    const raw = JSON.stringify({
      summary: 'All extracted fields passed confidence and format checks across both documents.',
      reviewPriority: 'ROUTINE',
      recommendedAction: 'APPROVE_CANDIDATE',
      uncertainFields: [],
      nextSteps: ['Verify visual clarity of documents.', 'Approve application.'],
    });

    const result = validateAiResponse(raw);
    assert.equal(result.valid, true);
    assert.equal(result.data.reviewPriority, 'ROUTINE');
    assert.equal(result.data.recommendedAction, 'APPROVE_CANDIDATE');
  });

  it('strips markdown code fences before parsing JSON', () => {
    const fenced = '```json\n{"summary":"Valid fenced summary for onboarding review.","reviewPriority":"ELEVATED","recommendedAction":"MANUAL_INSPECTION","uncertainFields":["pan.name (LOW confidence)"],"nextSteps":["Compare PAN name manually."]}\n```';
    const parsed = parseJsonSafely(fenced);
    assert.ok(parsed);
    const result = validateAiResponse(fenced);
    assert.equal(result.valid, true);
    assert.equal(result.data.reviewPriority, 'ELEVATED');
  });

  it('rejects unsupported recommendedAction or reviewPriority', () => {
    const invalid = {
      summary: 'Attempted unsupported status from model.',
      reviewPriority: 'CRITICAL_OVERRIDE',
      recommendedAction: 'AUTO_APPROVE_NOW',
      uncertainFields: [],
      nextSteps: ['Proceed'],
    };

    const result = validateAiResponse(invalid);
    assert.equal(result.valid, false);
    assert.ok(result.errors.some((e) => e.includes('Unsupported reviewPriority')));
    assert.ok(result.errors.some((e) => e.includes('Unsupported recommendedAction')));
  });

  it('rejects responses containing PAN or Aadhaar number patterns', () => {
    assert.equal(containsSensitiveIdPattern({ summary: 'PAN is ABCDE1234F' }), true);
    assert.equal(containsSensitiveIdPattern({ summary: 'Aadhaar 1234 5678 9012' }), true);

    const leaked = {
      summary: 'Customer PAN ABCDE1234F looks valid in the scan.',
      reviewPriority: 'ROUTINE',
      recommendedAction: 'APPROVE_CANDIDATE',
      uncertainFields: [],
      nextSteps: ['Approve'],
    };
    const result = validateAiResponse(leaked);
    assert.equal(result.valid, false);
    assert.ok(result.errors.some((e) => e.includes('raw ID number pattern')));
  });
});

describe('claudeServices', () => {
  it('returns validated Claude response when claudeCaller succeeds', async () => {
    const mockCaller = async () =>
      JSON.stringify({
        summary: 'All fields are high confidence and consistent across Aadhaar and PAN.',
        reviewPriority: 'ROUTINE',
        recommendedAction: 'APPROVE_CANDIDATE',
        uncertainFields: [],
        nextSteps: ['Perform final visual check and approve.'],
      });

    const review = await generateReviewSummary(ROUTINE_FINDINGS, { claudeCaller: mockCaller });
    assert.equal(review.isFallback, false);
    assert.equal(review.reviewPriority, 'ROUTINE');
    assert.equal(review.recommendedAction, 'APPROVE_CANDIDATE');
    assert.ok(review.generatedAt instanceof Date);
  });

  it('falls back gracefully on invalid JSON from Claude', async () => {
    const mockCaller = async () => 'Not valid JSON at all {broken';
    const review = await generateReviewSummary(ROUTINE_FINDINGS, { claudeCaller: mockCaller });

    assert.equal(review.isFallback, true);
    assert.match(review.fallbackReason, /validation failed/i);
    assert.equal(review.reviewPriority, 'ROUTINE');
    assert.equal(review.recommendedAction, 'APPROVE_CANDIDATE');
  });

  it('falls back gracefully on timeout / AbortError', async () => {
    const mockCaller = async () => {
      const err = new Error('The operation was aborted');
      err.name = 'AbortError';
      throw err;
    };

    const review = await generateReviewSummary(ROUTINE_FINDINGS, { claudeCaller: mockCaller });
    assert.equal(review.isFallback, true);
    assert.match(review.fallbackReason, /timed out/i);
  });

  it('falls back when ANTHROPIC_API_KEY is missing', async () => {
    const review = await generateReviewSummary(ROUTINE_FINDINGS, { apiKey: '' });
    assert.equal(review.isFallback, true);
    assert.match(review.fallbackReason, /not configured/i);
  });

  it('computes ELEVATED / MANUAL_INSPECTION for name variation and HIGH / REQUEST_REUPLOAD for NOT_EXTRACTED', () => {
    const variation = generateFallbackSummary({
      fields: [{ documentType: 'PAN', field: 'name', confidence: 'HIGH', formatValid: true }],
      crossDocumentChecks: [{ field: 'name', status: 'POSSIBLE_VARIATION' }],
    });
    assert.equal(variation.reviewPriority, 'ELEVATED');
    assert.equal(variation.recommendedAction, 'MANUAL_INSPECTION');
    assert.ok(variation.uncertainFields.includes('crossDocument.name (POSSIBLE_VARIATION)'));

    const missing = generateFallbackSummary({
      fields: [{ documentType: 'AADHAAR', field: 'idNumber', confidence: 'NOT_EXTRACTED', formatValid: false }],
      crossDocumentChecks: [],
    });
    assert.equal(missing.reviewPriority, 'HIGH');
    assert.equal(missing.recommendedAction, 'REQUEST_REUPLOAD');
    assert.ok(missing.uncertainFields.includes('aadhaar.idNumber (NOT_EXTRACTED)'));
  });
});
