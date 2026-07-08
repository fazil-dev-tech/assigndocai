export const PLAN_LIMITS = {
  FREE: {
    maxGenerationsPerMonth: 999999,
    maxWordsPerReport: 50000,
    allowedEngines: ['fast_draft', 'professional', 'deep_research'],
    features: ['basic_pdf', 'basic_docx', 'true_docx', 'ai_vision', 'email_delivery', 'custom_branding', 'priority_queue'],
    maxBatchSize: 9999
  },
  PRO: {
    maxGenerationsPerMonth: 999999,
    maxWordsPerReport: 50000,
    allowedEngines: ['fast_draft', 'professional', 'deep_research'],
    features: ['basic_pdf', 'basic_docx', 'true_docx', 'ai_vision', 'email_delivery', 'custom_branding', 'priority_queue'],
    maxBatchSize: 9999
  },
  ENTERPRISE: {
    maxGenerationsPerMonth: 999999,
    maxWordsPerReport: 50000,
    allowedEngines: ['fast_draft', 'professional', 'deep_research'],
    features: ['basic_pdf', 'basic_docx', 'true_docx', 'ai_vision', 'email_delivery', 'custom_branding', 'priority_queue'],
    maxBatchSize: 9999
  }
};

export function checkPermission(userPlan, feature) {
  const plan = PLAN_LIMITS[userPlan?.toUpperCase()] || PLAN_LIMITS.FREE;
  return plan.features.includes(feature);
}

export function canUseEngine(userPlan, engine) {
  const plan = PLAN_LIMITS[userPlan?.toUpperCase()] || PLAN_LIMITS.FREE;
  return plan.allowedEngines.includes(engine);
}

export function getWordLimit(userPlan) {
  const plan = PLAN_LIMITS[userPlan?.toUpperCase()] || PLAN_LIMITS.FREE;
  return plan.maxWordsPerReport;
}
