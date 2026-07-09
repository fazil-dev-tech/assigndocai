/**
 * Safely parses JSON strings returned by AI models.
 * Automatically strips markdown blocks and extracts the JSON body
 * to prevent crashes from trailing commas, conversational text, etc.
 * 
 * @param {string} rawText The raw text response from the AI.
 * @param {any} fallback The fallback value if parsing completely fails.
 * @returns {any} The parsed JSON object/array or the fallback.
 */
export function parseJsonSafe(rawText, fallback = null) {
  if (!rawText || typeof rawText !== 'string') return fallback;
  try {
    let clean = rawText.replace(/```json/gi, '').replace(/```/g, '').trim();
    
    const objStart = clean.indexOf('{');
    const objEnd = clean.lastIndexOf('}');
    const arrStart = clean.indexOf('[');
    const arrEnd = clean.lastIndexOf(']');
    
    // Determine if the outermost structure is an object or an array
    if (objStart !== -1 && objEnd !== -1 && (arrStart === -1 || objStart < arrStart)) {
      clean = clean.substring(objStart, objEnd + 1);
    } else if (arrStart !== -1 && arrEnd !== -1) {
      clean = clean.substring(arrStart, arrEnd + 1);
    }

    // Attempt to clean trailing commas which often break standard JSON.parse
    clean = clean.replace(/,\s*([\}\]])/g, '$1');

    // Attempt to fix unescaped inner quotes inside string values (common AI mistake)
    // Removed aggressive regex that corrupted valid JSON keys
    // clean = clean.replace(/([a-zA-Z0-9\s.,!?;])"([a-zA-Z0-9\s.,!?;])/g, "$1'$2");

    // Attempt to fix missing commas between array elements or string elements
    // Attempt to fix missing commas between array elements
    clean = clean.replace(/}\s*{/g, '},{');
    clean = clean.replace(/]\s*\[/g, '],[');
    // Removed risky quote replacement that corrupts empty strings

    return JSON.parse(clean);
  } catch (err) {
    console.warn("parseJsonSafe failed to parse AI response. Falling back. Error:", err);
    return fallback;
  }
}
