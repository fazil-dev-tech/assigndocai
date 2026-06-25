export const PLAN_LIMITS = {
  FREE: {
    maxGenerationsPerMonth: 5,
    maxWordsPerReport: 2000,
    allowedEngines: ['fast_draft'],
    features: ['basic_pdf', 'basic_docx'],
    maxBatchSize: 1
  },
  PRO: {
    maxGenerationsPerMonth: 50,
    maxWordsPerReport: 8000,
    allowedEngines: ['fast_draft', 'professional', 'deep_research'],
    features: ['basic_pdf', 'basic_docx', 'true_docx', 'ai_vision', 'email_delivery'],
    maxBatchSize: 10
  },
  ENTERPRISE: {
    maxGenerationsPerMonth: 999999,
    maxWordsPerReport: 25000,
    allowedEngines: ['fast_draft', 'professional', 'deep_research'],
    features: ['basic_pdf', 'basic_docx', 'true_docx', 'ai_vision', 'email_delivery', 'custom_branding', 'priority_queue'],
    maxBatchSize: 100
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
