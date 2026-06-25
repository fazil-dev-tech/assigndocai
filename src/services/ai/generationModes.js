export const GENERATION_MODES = {
  FAST_DRAFT: {
    id: 'FAST_DRAFT',
    temperature: 0.7,
    maxTokens: 4000,
    researchDepth: 'none',
    verifyCitations: false,
    qualityAudit: false
  },
  PROFESSIONAL_BALANCED: {
    id: 'PROFESSIONAL_BALANCED',
    temperature: 0.4,
    maxTokens: 8000,
    researchDepth: 'moderate',
    verifyCitations: true,
    qualityAudit: true
  },
  DEEP_RESEARCH_VERIFIED: {
    id: 'DEEP_RESEARCH_VERIFIED',
    temperature: 0.2,
    maxTokens: 16000,
    researchDepth: 'deep',
    verifyCitations: true,
    qualityAudit: true
  }
};
