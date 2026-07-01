import { QUALITY_AUDIT_PROMPT } from './promptTemplates';
import { parseJsonSafe } from '@/utils/jsonUtils';

export async function runQualityAudit(text, askAIFunction) {
  try {
    const prompt = `${QUALITY_AUDIT_PROMPT}\n\nText:\n${text.substring(0, 12000)}`;
    const result = await askAIFunction(prompt);
    // Robust JSON extraction
    const jsonMatch = result.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error("No JSON object found in response");
    const clean = jsonMatch[0].trim();
    return parseJsonSafe(clean);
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
