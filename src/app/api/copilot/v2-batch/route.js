export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import { requireAuth, AuthError } from '@/utils/authMiddleware';
import { generateText, generateTextStream } from '@/services/ai/providerRouter';
import { parseJsonSafe } from '@/utils/jsonUtils';
export const maxDuration = 300;

const cleanHtmlContent = (html) => {
  if (!html) return '';
  let cleaned = html;
  cleaned = cleaned.replace(/<think>[\s\S]*?<\/think>/gi, '');
  cleaned = cleaned.replace(/\[?START_REPORT\]?/gi, '');
  cleaned = cleaned.replace(/\[?END_REPORT\]?/gi, '');
  cleaned = cleaned.replace(/(?:\*\*|<strong>)?AI\s+Confidence\s+Score:\s*\d+%\s*(?:\*\*|<\/strong>)?/gi, '');
  cleaned = cleaned.replace(/(?:\*\*|<strong>)?Confidence\s+Score:\s*\d+%\s*(?:\*\*|<\/strong>)?/gi, '');
  cleaned = cleaned.replace(/```html/gi, '').replace(/```/g, '');
  cleaned = cleaned.replace(/<(pre|blockquote)[^>]*>([\s\S]*?)<\/\1>/gi, (match, tag, content) => {
    const hasAsciiArt = /[-=]{3,}/.test(content) && /(\+|\|)/.test(content);
    return hasAsciiArt ? '' : match;
  });
  return cleaned.trim();
};

export async function POST(request) {
  try {
    const auth = await requireAuth(request);
    const body = await request.json();
    const { questions, form, wizardMode } = body;

    if (!questions || !Array.isArray(questions)) {
      return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
    }

    const CONCURRENCY_LIMIT = 2;

    const stream = new ReadableStream({
      async start(controller) {
        const sendEvent = (type, payload) => {
          controller.enqueue(new TextEncoder().encode(`data: ${JSON.stringify({ type, ...payload })}\n\n`));
        };

        try {
          sendEvent('log', { msg: '🚀 Initializing AssignAI V2 Ultra-Thin Engine...' });
          let completedCount = 0;
          const qProgress = new Map();

          const updateOverallProgress = () => {
            let sum = 0;
            for (let i = 0; i < questions.length; i++) sum += qProgress.get(i) || 0;
            const avg = sum / (questions.length || 1);
            // Send exact float for perfectly smooth client lerping
            sendEvent('progress', { val: 10 + (avg * 0.8) });
          };

          const askAI = async (prompt, onChunk, options = {}) => {
            if (onChunk) {
              const res = await generateTextStream(prompt, { maxTokens: 16384, temperature: 0.7, enableThinking: true, role: options.role || 'researcher' });
              if (res.stream) {
                const reader = res.stream.getReader();
                const decoder = new TextDecoder();
                let accumulatedText = '';
                let buffer = '';
                while (true) {
                  const { done, value } = await reader.read();
                  if (done) break;
                  buffer += decoder.decode(value, { stream: true });
                  const lines = buffer.split('\n');
                  buffer = lines.pop() || '';
                  for (const line of lines) {
                    const trimmed = line.trim();
                    if (!trimmed || trimmed === 'data: [DONE]') continue;
                    if (trimmed.startsWith('data:')) {
                      try {
                        const jsonStr = trimmed.substring(trimmed.indexOf(':') + 1).trim();
                        if (!jsonStr || jsonStr === '[DONE]') continue;
                        const json = parseJsonSafe(jsonStr);
                        const content = json.choices?.[0]?.delta?.content || '';
                        if (content) {
                          accumulatedText += content;
                          onChunk(accumulatedText);
                        }
                      } catch (e) {
                         console.error("v2-batch stream JSON parse error", e);
                      }
                    }
                  }
                }
                if (buffer.trim()) {
                  const lines = buffer.split('\n');
                  for (const line of lines) {
                    const trimmed = line.trim();
                    if (trimmed.startsWith('data:')) {
                      try {
                        const jsonStr = trimmed.substring(trimmed.indexOf(':') + 1).trim();
                        if (!jsonStr || jsonStr === '[DONE]') continue;
                        const json = parseJsonSafe(jsonStr);
                        const content = json.choices?.[0]?.delta?.content || '';
                        if (content) {
                          accumulatedText += content;
                          onChunk(accumulatedText);
                        }
                      } catch (e) {
                         console.error("v2-batch stream JSON parse error", e);
                      }
                    }
                  }
                }
                return accumulatedText;
              }
            }
            const res = await generateText(prompt, { maxTokens: 16384, temperature: 0.7, enableThinking: true, role: options.role || 'researcher' });
            if (!res.success && res.error) {
              throw new Error(`AI Provider Error: ${res.error}`);
            }
            return res.text;
          };

          const processQuestion = async (q, index) => {
            const qStr = q.isAbstract ? "Abstract" : q.isTOC ? "Table of Contents" : q.isFormulaSheet ? "Formula Sheet" : q.isAnswerKey ? "Answer Key" : `Q${q.num || index + 1}`;
            let minWords = 400;
            let lengthRule = `Be highly detailed. Write at least ${minWords} words to completely cover the topic.`;
            let contentPrompt = '';

            if (wizardMode === 'professional_report') {
              if (q.isAbstract) {
                contentPrompt = `You are an Executive generating a highly professional Abstract / Executive Summary for "${form.title}".\nWrite a comprehensive summary of the entire document.\nYOU MUST ENCLOSE YOUR FINAL MARKDOWN BETWEEN EXACTLY "[START_REPORT]" AND "[END_REPORT]". DO NOT OUTPUT ANYTHING ELSE.`;
              } else if (q.isTOC) {
                contentPrompt = `You are a Technical Writer generating a Table of Contents for "${form.title}".\nStructure it as a markdown list with sections and subsections.\nYOU MUST ENCLOSE YOUR FINAL MARKDOWN BETWEEN EXACTLY "[START_REPORT]" AND "[END_REPORT]". DO NOT OUTPUT ANYTHING ELSE.`;
              } else {
                contentPrompt = `You are an expert Academic Writer and Industry Professional writing a detailed report chapter for: "${q.text}".\nSubject: ${form.subject}\n\n${lengthRule}\nWrite a direct, highly detailed academic chapter.\nYOU MUST ENCLOSE YOUR FINAL MARKDOWN BETWEEN EXACTLY "[START_REPORT]" AND "[END_REPORT]". DO NOT OUTPUT ANYTHING ELSE.`;
              }
            } else if (wizardMode === 'project_assignment') {
              contentPrompt = `You are a Senior Systems Architect writing project documentation for: "${q.text}".\nSubject: ${form.subject}\n\n${lengthRule}\nWrite a highly detailed technical blueprint section.\nYOU MUST ENCLOSE YOUR FINAL MARKDOWN BETWEEN EXACTLY "[START_REPORT]" AND "[END_REPORT]". DO NOT OUTPUT ANYTHING ELSE.`;
            } else {
              contentPrompt = `You are an expert University Examiner solving: "${q.text}".\nSubject: ${form.subject}\n\n${lengthRule}\nSolve it step-by-step with rigorous academic correctness.\nYOU MUST ENCLOSE YOUR FINAL MARKDOWN BETWEEN EXACTLY "[START_REPORT]" AND "[END_REPORT]". DO NOT OUTPUT ANYTHING ELSE.`;
            }
            
            if (form.customInstructions) {
              contentPrompt += `\nUSER SPECIFIC MAGIC INSTRUCTIONS (CRITICAL PRIORITY):\n${form.customInstructions}\n`;
            }
            if (form.students && form.students.length > 0) {
              contentPrompt += `\nCRITICAL CONTEXT: The author/student of this document is ${form.students[0].name} (Roll: ${form.students[0].roll || 'N/A'}). Ensure their perspective or name is appropriately reflected if context demands it.\n`;
            }

            let attempts = 0;
            let success = false;
            let answerText = '';

            while (attempts < 3 && !success) {
              try {
                sendEvent('log', { msg: `✨ ${qStr}: Pass 1 (Researching)...` });
                
                let rawMarkdown = await askAI(contentPrompt, (txt) => {
                  // Asymptotic curve: approaches 60 but never strictly stops early
                  const chunkProg = 60 * (1 - Math.exp(-txt.length / 4000));
                  qProgress.set(index, chunkProg);
                  updateOverallProgress();
                  sendEvent('preview', { id: q.id, text: `[Core 1] ${txt}` });
                }, { role: 'researcher' });

                if (rawMarkdown.length < 50) throw new Error("Pass 1: Content too short");

                const delimMatch = rawMarkdown.match(/\[START_REPORT\]([\s\S]*?)\[END_REPORT\]/);
                if (delimMatch) rawMarkdown = delimMatch[1].trim();
                else rawMarkdown = rawMarkdown.replace(/^(Here is.*|Sure.*|I have generated.*|Here's the.*)[\r\n]+/i, '').trim();
                
                rawMarkdown = rawMarkdown.replace(/\[START_REPORT\]/gi, '').replace(/\[END_REPORT\]/gi, '');
                rawMarkdown = rawMarkdown.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
                rawMarkdown = rawMarkdown.replace(/(?:\*\*|<strong>)?AI\s+Confidence\s+Score:\s*\d+%\s*(?:\*\*|<\/strong>)?/gi, '');
                rawMarkdown = rawMarkdown.replace(/(?:\*\*|<strong>)?Confidence\s+Score:\s*\d+%\s*(?:\*\*|<\/strong>)?/gi, '').trim();

                if (wizardMode === 'professional_report') {
                  sendEvent('log', { msg: `🛡️ ${qStr}: Pass 1.5 (Fact Checking / Auditing)...` });
                  const auditorPrompt = `You are a strict Enterprise Academic Auditor. Review the following report chapter draft. Verify all claims, ensure logical flow, and absolutely eliminate any hallucinated statistics. Output the fully sanitized and verified markdown chapter. Keep the same structure.\n\nDraft:\n${rawMarkdown}`;
                  rawMarkdown = await askAI(auditorPrompt, (txt) => {
                    const chunkProg = 60 + (15 * (1 - Math.exp(-txt.length / 3000)));
                    qProgress.set(index, chunkProg);
                    updateOverallProgress();
                    sendEvent('preview', { id: q.id, text: `[Core 1] 🛡️ Fact-Checking...\n\n${txt}` });
                  }, { role: 'researcher' });
                }

                sendEvent('log', { msg: `✨ ${qStr}: Pass 2 (Typesetting)...` });
                let formatPrompt = '';
                if (wizardMode === 'professional_report') {
                  formatPrompt = `You are a strict Academic Document Typesetter formatting a publication-ready report. I will provide raw markdown text. You must convert it into perfectly structured, professional Academic HTML.\n\nCRITICAL RULES:\n1. ONLY output raw HTML. No \`\`\`html markdown blocks.\n2. Convert all markdown headers (e.g. ## Introduction) into <h4 class="avoid-break" style="font-family: serif; font-size: 14pt; font-weight: bold; margin-top: 18pt; margin-bottom: 6pt;"> tags.\n3. Convert text into <p> tags with text-align: justify. Wrap lists in <ul> or <ol> with <li>.\n4. ALL TEXT MUST BE BLACK.\n5. REMOVE markdown images.\n6. Ensure closed tags.\n7. DO NOT include filler.\n\nRaw Text:\n${rawMarkdown}`;
                } else if (wizardMode === 'project_assignment') {
                  formatPrompt = `You are a strict Developer Documentation Typesetter formatting a software architecture blueprint. I will provide raw markdown text. You must convert it into clean, high-density HTML.\n\nCRITICAL RULES:\n1. ONLY output raw HTML. No \`\`\`html markdown blocks.\n2. Convert all markdown headers (e.g. ## Technical Overview) into <h4 class="avoid-break" style="font-family: monospace; font-size: 13pt; font-weight: bold; border-bottom: 1px solid #ddd; padding-bottom: 4px; margin-top: 18pt; margin-bottom: 6pt;"> tags.\n3. Wrap code blocks in <pre style="font-family: 'JetBrains Mono', monospace; font-size: 9.5pt; background-color: #f8fafc; padding: 12px; border: 1px solid #e2e8f0; border-radius: 4px; overflow-x: auto; white-space: pre; line-height: 1.4;"><code> tags.\n4. Convert tables into clean HTML <table> elements.\n\nRaw Text:\n${rawMarkdown}`;
                } else {
                  formatPrompt = `You are a strict Examination Solver Typesetter formatting a student answer key. I will provide raw markdown text. You must convert it into structured exam solver HTML.\n\nCRITICAL RULES:\n1. ONLY output raw HTML. No \`\`\`html markdown blocks.\n2. Convert markdown headers into <h4 class="avoid-break" style="font-size: 12pt; font-weight: bold; color: #1d4ed8; margin-top: 14pt; margin-bottom: 6pt;"> tags.\n3. Highlight equations in centered <div> blocks.\n4. Do NOT use markdown images.\n\nRaw Text:\n${rawMarkdown}`;
                }

                let currentText = await askAI(formatPrompt, (txt) => {
                  const baseProg = wizardMode === 'professional_report' ? 75 : 60;
                  const remainProg = 100 - baseProg;
                  const chunkProg = baseProg + (remainProg * (1 - Math.exp(-txt.length / 4000)));
                  qProgress.set(index, chunkProg);
                  updateOverallProgress();
                  sendEvent('preview', { id: q.id, text: `[Core 2] ${txt}\n\n(Formatting...)` });
                }, { role: 'typesetter' });

                currentText = String(currentText).replace(/```html/gi, '').replace(/```/g, '').trim();

                if (!currentText.includes('<h') && !currentText.includes('<p>')) {
                  currentText = currentText.replace(/^###?\s+(.*)$/gm, '<h4>$1</h4>');
                }
                currentText = currentText.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');

                if (currentText.length > 50) {
                  answerText = cleanHtmlContent(currentText);
                  success = true;
                } else {
                  throw new Error("Answer too short or blank");
                }
              } catch (err) {
                attempts++;
                sendEvent('log', { msg: `⚠️ Retrying ${qStr} (${attempts}/3) - ${err.message}` });
              }
            }

            if (success) {
              qProgress.set(index, 100);
              updateOverallProgress();
              sendEvent('complete', { id: q.id, text: answerText });
              sendEvent('log', { msg: `✅ ${qStr} complete` });
            } else {
              sendEvent('log', { msg: `❌ ${qStr} failed` });
            }
            completedCount++;
          };

          for (let i = 0; i < questions.length; i += CONCURRENCY_LIMIT) {
            const chunk = questions.slice(i, i + CONCURRENCY_LIMIT);
            await Promise.all(chunk.map((q, idx) => processQuestion(q, i + idx)));
          }

          sendEvent('log', { msg: '🎉 All done! V2 Engine completed batch.' });
          sendEvent('done', {});

        } catch (error) {
          sendEvent('error', { msg: error.message });
        } finally {
          controller.close();
        }
      }
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      }
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

