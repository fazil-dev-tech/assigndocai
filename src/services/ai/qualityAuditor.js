import { QUALITY_AUDIT_PROMPT } from './promptTemplates';

export async function runQualityAudit(text, askAIFunction) {
  try {
    const prompt = `${QUALITY_AUDIT_PROMPT}\n\nText:\n${text.substring(0, 3000)}`;
    const result = await askAIFunction(prompt);
    const clean = result.replace(/```json/gi, '').replace(/```/g, '').trim();
    return JSON.parse(clean);
  } catch (err) {
    return {
      score: 80,
      tone: 'Standard',
      strengths: ['Generated successfully'],
      gaps: ['Audit failed to parse'],
      recommendations: ['Manual review suggested']
    };
  }
}
