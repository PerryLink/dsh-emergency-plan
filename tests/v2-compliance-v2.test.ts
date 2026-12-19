import { describe, it, expect } from 'vitest';
import { runEmergencyPlanCheckV2 } from '../src/v2-compliance-v2.js';

describe('dsh-emergency-plan v2 compliance', () => {
  it('blocks emergency plan overdue for 3-year review', () => {
    const res = runEmergencyPlanCheckV2(
      { docId: 'EP-1', text: 'Plant emergency plan', fields: { yearsSinceLastReview: 4 } },
      undefined,
      { asOfDate: '2026-06-01' },
    );
    expect(res.passedDeterministicGate).toBe(false);
    expect(res.deterministicFindings[0]?.ruleId).toBe('EMERG-REVIEW-3Y-01');
  });
});
