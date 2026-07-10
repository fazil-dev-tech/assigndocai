import { NextResponse } from 'next/server';

// Prevent Next.js static build phase from crashing if Vercel doesn't expose these env vars during build
if (!process.env.UPSTASH_REDIS_REST_TOKEN) {
  process.env.UPSTASH_REDIS_REST_TOKEN = 'dummy_token';
  process.env.UPSTASH_REDIS_REST_URL = 'https://dummy.upstash.io';
}
if (!process.env.QSTASH_CURRENT_SIGNING_KEY) {
  process.env.QSTASH_CURRENT_SIGNING_KEY = 'dummy_key';
  process.env.QSTASH_NEXT_SIGNING_KEY = 'dummy_key';
}

import { Redis } from '@upstash/redis';
import { verifySignatureAppRouter } from '@upstash/qstash/nextjs';

export const dynamic = 'force-dynamic';
export const maxDuration = 300; // Allow maximum serverless execution time for AI operations

const redis = Redis.fromEnv();

async function handler(req) {
  try {
    const payload = await req.json();
    const { jobId, batchMode, form, student, extractedQuestions, includeImages, token } = payload;
    
    if (!jobId || !student) {
      return NextResponse.json({ success: false, error: 'Invalid payload' }, { status: 400 });
    }

    const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'http://localhost:3000');
    let answers = [];

    // Helper to call internal APIs
    const callInternalApi = async (path, body) => {
      const res = await fetch(`${baseUrl}${path}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token || ''}` },
        body: JSON.stringify(body)
      });
      if (!res.ok) {
        const errText = await res.text();
        console.error(`Internal API failed: ${path} | Status: ${res.status} | Response: ${errText}`);
        throw new Error(`API ${res.status}: ${errText.substring(0, 100)}`);
      }
      return res.json();
    };

    const callApiWithRetry = async (path, body, retries = 3) => {
      let attempt = 0;
      while (attempt < retries) {
        try {
          return await callInternalApi(path, body);
        } catch (e) {
          attempt++;
          console.error(`API Call failed (Attempt ${attempt}/${retries}): ${path}`, e.message || e);
          if (attempt >= retries) throw e;
          await new Promise(res => setTimeout(res, Math.pow(2, attempt) * 1000));
        }
      }
    };

    if (batchMode === 'question_paper') {
      for (let j = 0; j < extractedQuestions.length; j++) {
        const q = extractedQuestions[j];
        let rawHTML = '<p><em>Failed to generate</em></p>';
        
        try {
          const resData = await callApiWithRetry('/api/copilot/batch-generate', {
            mode: 'question_paper',
            studentName: student.name,
            studentRoll: student.roll,
            subject: form.subject,
            questionText: q.text,
            inst: form.inst,
            professor: form.professor,
            level: form.level,
            tone: form.tone,
            guidelines: form.guidelines,
            includeImages: includeImages
          });
          if (resData.success && resData.data) {
            rawHTML = resData.data;
          }
        } catch (e) {
          console.error(`AI Generation error for question ${j + 1}:`, e);
          rawHTML = `<p><em style="color:red">Failed to generate: ${e.message}</em></p>`;
        }

        let finalHtml = rawHTML;
        
        // AI Verification
        try {
          const vData = await callInternalApi('/api/copilot/verify', {
            draftHtml: finalHtml,
            topic: q.text,
            subject: form.subject
          });
          if (vData.verifiedHtml) finalHtml = vData.verifiedHtml;
        } catch (e) {
          console.error('Batch Worker Verification Error:', e);
          // Do not overwrite global status, let the worker continue and increment completed.
        }

        let imageHtml = '';
        const needsDiagram = (q.text || '').toLowerCase().includes('diagram') || (q.text || '').toLowerCase().includes('architecture');
        if (needsDiagram && includeImages) {
          try {
            const imgPrompt = `A high-quality academic visual illustrating: ${q.text} in context of ${form.subject}. CRITICAL: DO NOT include any text, letters, words, or labels in the image. Ensure the visual style perfectly matches the subject (e.g., realistic photograph, detailed illustration, or abstract schematic depending on the context).`;
            const nvData = await callApiWithRetry('/api/nvidia/image', { prompt: imgPrompt }, 1);
            if (nvData.base64) {
              imageHtml = `<br/><br/><div style="text-align: center;"><img src="${nvData.base64}" alt="Generated Diagram" style="max-width:100%; max-height:400px; border:1px solid #ccc; margin-top:1rem; border-radius: 8px;"/></div><br/>`;
            }
          } catch (e) {
            console.error('Batch Worker Image Gen Error:', e);
          }
        }
        
        finalHtml = finalHtml + imageHtml;

        answers.push({ ...q, num: j + 1, answerHTML: finalHtml, wizardMode: 'question_paper' });
      }
    } else {
      // Professional Report / Project Assignment
      let rawHTML = '<p><em>Failed to generate</em></p>';
      try {
        const resData = await callApiWithRetry('/api/copilot/batch-generate', {
          mode: batchMode,
          studentName: student.name,
          studentRoll: student.roll,
          subject: form.subject,
          topic: student.topic,
          instructions: student.instructions,
          projectIdea: student.projectIdea,
          inst: form.inst,
          professor: form.professor,
          level: form.level,
          tone: form.tone,
          guidelines: form.guidelines,
          includeImages: includeImages
        });
        if (resData.success && resData.data) rawHTML = resData.data;
      } catch(e) {
        console.error('Batch Worker Generation Error:', e);
        // Do not overwrite global status, let the worker continue.
      }
      
      let imageHtml = '';
      if (includeImages) {
        try {
          const imgPrompt = `A high-quality academic visual illustrating: ${student.topic || student.projectIdea} in context of ${form.subject}. CRITICAL: DO NOT include any text, letters, words, or labels in the image. Ensure the visual style perfectly matches the subject (e.g., realistic photograph, detailed illustration, or abstract schematic depending on the context).`;
          const nvData = await callApiWithRetry('/api/nvidia/image', { prompt: imgPrompt }, 1);
          if (nvData.base64) {
            imageHtml = `<br/><br/><div style="text-align: center;"><img src="${nvData.base64}" alt="Generated Diagram" style="max-width:100%; max-height:400px; border:1px solid #ccc; margin-top:1rem; border-radius: 8px;"/></div><br/>`;
          }
        } catch (e) {
          console.error('Batch Worker Image Gen Error:', e);
        }
      }
      
      rawHTML = rawHTML + imageHtml;

      answers.push({
        num: 1,
        text: batchMode === 'professional_report' ? student.topic : student.projectIdea,
        answerHTML: rawHTML,
        wizardMode: batchMode
      });
    }

    // Save student answers to Redis with a 2-hour expiry
    await redis.set(`batch_job:${jobId}:student:${student.roll || student.id}`, { student, answers }, { ex: 7200 });
    
    // Increment completed counter
    await redis.hincrby(`batch_job:${jobId}:meta`, 'completed', 1);

    // Check if job is fully completed (optional, just for setting final status)
    const meta = await redis.hgetall(`batch_job:${jobId}:meta`);
    if (meta && meta.completed >= meta.total) {
      await redis.hset(`batch_job:${jobId}:meta`, { status: 'completed' });
      // Set an expiry on the metadata (e.g., 2 hours)
      await redis.expire(`batch_job:${jobId}:meta`, 7200);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Batch Worker Error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export const POST = verifySignatureAppRouter(handler);
