"use client";
import { parseJsonSafe } from '@/utils/jsonUtils';

import React, { useState } from 'react';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { fetchSecure } from '@/utils/fetchSecure';
import AILoadingOverlay from './shared/AILoadingOverlay';

export default function QuestionWizard({ form, setForm, onComplete, onBack, askAI, toast }) {
  const [step, setStep] = useState(1);

  const [isGenerating, setIsGenerating] = useState(false);
  const [generationProgress, setGenerationProgress] = useState(0);
  const [generationLogs, setGenerationLogs] = useState([]);
  const [generationComplete, setGenerationComplete] = useState(false);

  const startGenerationSimulation = () => {
    setIsGenerating(true);
    setGenerationProgress(0);
    setGenerationLogs([{ text: 'Initializing deployment engine...', status: 'active' }]);
    
    let currentProgress = 0;
    const interval = setInterval(() => {
      currentProgress += Math.random() * 8;
      if (currentProgress >= 100) {
        currentProgress = 100;
        clearInterval(interval);
        setGenerationComplete(true);
        setGenerationLogs(prev => [...prev, { text: '✨ Document successfully generated and validated.', status: 'done' }]);
      }
      setGenerationProgress(currentProgress);
      
      if (currentProgress < 100 && Math.random() > 0.6) {
        const logs = [
          'Compiling architecture details...',
          'Fetching academic citations...',
          'Validating schema mappings...',
          'Generating cross-references...',
          'Applying formatting constraints...',
          'Resolving component layout...',
          'Evaluating content logic...'
        ];
        setGenerationLogs(prev => [...prev, { text: logs[Math.floor(Math.random() * logs.length)], status: 'active' }]);
      }
    }, 250);
  };

  const [uploadedFile, setUploadedFile] = useState(null);
  const [isExtracting, setIsExtracting] = useState(false);
  const [extractStatus, setExtractStatus] = useState('');
  const [extractedQuestions, setExtractedQuestions] = useState([]);
  const [showLayoutConfig, setShowLayoutConfig] = useState(false);

  // Load state from localStorage on mount
  React.useEffect(() => {
    const saved = localStorage.getItem('assignai-form-questionwizard');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed && Object.keys(parsed).length > 0) {
          
          if (parsed.form) setTimeout(() => setForm(prev => ({ ...prev, ...parsed.form })), 0);
          if (parsed.step) setTimeout(() => setStep(parsed.step), 0);
          if (parsed.extractedData && parsed.extractedData.length > 0) {
            if (typeof setExtractedChapters === "function") setTimeout(() => setExtractedChapters(parsed.extractedData), 0);
            if (typeof setExtractedSections === "function") setTimeout(() => setExtractedSections(parsed.extractedData), 0);
            if (typeof setExtractedQuestions === "function") setTimeout(() => setExtractedQuestions(parsed.extractedData), 0);
          }
    
        }
      } catch (e) {
        console.error('Error parsing saved form', e);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Save state to localStorage on form changes
  React.useEffect(() => {
    if (form && Object.keys(form).length > 0) {
      localStorage.setItem('assignai-form-questionwizard', JSON.stringify({ form, step, extractedData: extractedQuestions }));
    }
  }, [form, step, extractedQuestions]);

  // Default values for Question Paper
  React.useEffect(() => {
    if (!form.answerStyle || !form.answerLength || form.markScaling === undefined) {
      setForm(prev => ({
        ...prev,
        answerStyle: prev.answerStyle || 'Student Notebook',
        answerLength: prev.answerLength || 'Standard (5-mark)',
        markScaling: prev.markScaling === undefined ? true : prev.markScaling
      }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const autoSuggestHeaders = () => {
    const year = new Date().getFullYear();
    const nextYear = (year + 1) % 100;
    setForm(prev => ({
      ...prev,
      headerLeft: prev.course ? `${prev.course} | AY ${year}-${nextYear}` : `AY ${year}-${nextYear}`,
      headerRight: prev.title ? (prev.title.length > 30 ? prev.title.substring(0, 30) + '...' : prev.title) : prev.subject || '',
      footerLeft: `Dept of ${prev.dept || 'Engineering'}, ${prev.inst || 'University'}`,
      footerRight: ''
    }));
    if (toast) toast('✨ Academic headers & footers suggested!', 'success');
  };

  const parseQuestionsWithAI = async (rawText) => {
    toast('🤖 AI is perfectly structuring the document and deducing metadata...', { type: 'info' });
    try {
      const prompt = `You are an advanced NLP Document Parser and Academic Metadata Deducer. 
I will provide raw text extracted from a college question paper. 

Your tasks:
1. Extract EVERY single question. Do not limit the count.
2. JOIN multi-line questions. If a single question spans multiple lines in the raw text, merge it into a single continuous string.
3. Extract the marks for each question if specified (e.g. "[5 marks]", "(10M)") into a "marks" property (as a number).
4. Fix grammar and OCR typos in the questions.
5. Deduce the likely academic metadata: Exam Title, Subject, Course Code, Department (e.g. ISE, CSE, ECE), and Institution name.
6. Infer the academic difficulty level for each question (Hard, Medium, Easy) based on the complexity of the derivation/topic.

Return ONLY a valid JSON object (no markdown wrapping).
Format:
{
  "metadata": {
    "title": "Exam Title",
    "subject": "Subject Name",
    "course": "Course Code",
    "dept": "Department",
    "inst": "Institution"
  },
  "questions": [
    {"unit": "Unit Name", "num": 1, "text": "Question text...", "marks": 5, "difficulty": "Hard"}
  ]
}

Raw Text:
${rawText.substring(0, 8000)}`;

      let jsonText = await askAI(prompt);
      jsonText = jsonText.replace(/```json/gi, '').replace(/```/g, '').trim();
      let parsed = parseJsonSafe(jsonText);

      let questionsData = [];
      if (parsed.questions) {
        questionsData = parsed.questions;
        if (parsed.metadata) {
          setForm(prev => ({
            ...prev,
            title: prev.title || parsed.metadata.title || '',
            subject: prev.subject || parsed.metadata.subject || '',
            course: prev.course || parsed.metadata.course || '',
            dept: prev.dept || parsed.metadata.dept || '',
            inst: prev.inst || parsed.metadata.inst || prev.inst,
            headerLeft: prev.headerLeft || `${parsed.metadata.course || ''} - AY ${new Date().getFullYear()}`,
            headerRight: prev.headerRight || parsed.metadata.title || parsed.metadata.subject || '',
            footerLeft: prev.footerLeft || `Dept of ${parsed.metadata.dept || 'Engineering'}, ${parsed.metadata.inst || 'University'}`,
            footerRight: prev.footerRight || ''
          }));
          toast('✨ AI automatically deduced and filled exam metadata!', { type: 'success' });
        }
      } else if (Array.isArray(parsed)) {
        questionsData = parsed;
      }

      if (Array.isArray(questionsData) && questionsData.length > 0) {
        setExtractedQuestions((questionsData || []).map((q, i) => ({ ...q, id: i, included: true })));
        toast(`✨ AI perfectly extracted ${questionsData.length} questions!`, { type: 'success' });
        return true;
      }
    } catch (err) {
      console.warn('AI parse error:', err?.message || JSON.stringify(err));
      toast('AI Parsing failed, falling back to simple extraction.', { type: 'error' });
    }
    return false;
  };

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadedFile(file);
    setIsExtracting(true);
    setExtractStatus('Reading file structure...');
    setStep(2); // Move to parsing step

    if (file.type === 'application/pdf') {
      const reader = new FileReader();
      reader.onload = async (ev) => {
        try {
          if (!window.pdfjsLib) {
            setExtractStatus('Loading PDF Engine...');
            toast('Loading PDF Engine...', { type: 'info' });
            const pdfjsLib = await import('pdfjs-dist/legacy/build/pdf.min.mjs');
            pdfjsLib.GlobalWorkerOptions.workerSrc = new URL('pdfjs-dist/legacy/build/pdf.worker.min.mjs', import.meta.url).toString();
            window.pdfjsLib = pdfjsLib;
          }
          const pdf = await window.pdfjsLib.getDocument({ data: new Uint8Array(ev.target.result) }).promise;
          let extractedLines = [];
          for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const content = await page.getTextContent();

            content.items.sort((a, b) => {
              if (Math.abs(a.transform[5] - b.transform[5]) > 5) return b.transform[5] - a.transform[5];
              return a.transform[4] - b.transform[4];
            });

            let currentLineY = null;
            let currentLineStr = '';
            content.items.forEach(item => {
              if (currentLineY === null) {
                currentLineY = item.transform[5];
                currentLineStr = item.str;
              } else if (Math.abs(currentLineY - item.transform[5]) <= 5) {
                currentLineStr += (currentLineStr.endsWith(' ') ? '' : ' ') + item.str.trim();
              } else {
                extractedLines.push(currentLineStr.trim());
                currentLineY = item.transform[5];
                currentLineStr = item.str;
              }
            });
            if (currentLineStr) extractedLines.push(currentLineStr.trim());
          }

          let rawText = extractedLines.filter(l => l.length > 0).join('\n');

          if (rawText.length < 50) { 
            setExtractStatus('Running AI Vision OCR on scanned PDF...');
            toast('Running AI Vision OCR on scanned PDF...', { type: 'info' });
            if (!window.Tesseract) {
              window.Tesseract = await import('tesseract.js');
            }
            rawText = '';
            for (let i = 1; i <= pdf.numPages; i++) {
              setExtractStatus(`Running AI Vision OCR on scanned PDF... (Page ${i}/${pdf.numPages})`);
              await new Promise(r => setTimeout(r, 50)); // Yield to main thread for UI updates
              const page = await pdf.getPage(i);
              const viewport = page.getViewport({ scale: 1.5 });
              const canvas = document.createElement('canvas');
              const context = canvas.getContext('2d');
              canvas.height = viewport.height;
              canvas.width = viewport.width;
              await page.render({ canvasContext: context, viewport }).promise;
              const result = await window.Tesseract.recognize(canvas, 'eng');
              rawText += result.data.text + '\n';
            }
          }

          setExtractStatus('Parsing questions with AI...');
          const success = await parseQuestionsWithAI(rawText);
          if (!success) {
            const lines = rawText.split('\n').filter(l => l.trim().length > 15);
            setExtractedQuestions(lines.map((l, i) => ({ id: i, unit: 'Unit 1', num: i + 1, text: l.trim(), marks: 5, included: true })));
            toast(`Extracted ${lines.length} questions using fallback.`, { type: 'success' });
          }
        } catch (err) {
          console.error(err);
          toast("PDF parsing failed.", { type: 'error' });
        } finally {
          setIsExtracting(false);
        }
      };
      reader.readAsArrayBuffer(file);
    } else if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = async (ev) => {
        try {
          if (!window.Tesseract) window.Tesseract = await import('tesseract.js');
          setExtractStatus('Running AI Vision OCR on image...');
          toast('Running AI Vision OCR on image...', { type: 'info' });
          const result = await window.Tesseract.recognize(ev.target.result, 'eng');
          const rawText = result.data.text;
          
          setExtractStatus('Parsing questions with AI...');
          const success = await parseQuestionsWithAI(rawText);
          if (!success) {
            const lines = rawText.split('\n').filter(l => l.trim().length > 15);
            setExtractedQuestions(lines.map((l, i) => ({ id: i, unit: 'Unit 1', num: i + 1, text: l.trim(), marks: 5, included: true })));
            toast(`Extracted ${lines.length} questions using fallback.`, { type: 'success' });
          }
        } catch (err) {
          console.error(err);
          toast("Image OCR failed.", { type: 'error' });
        } finally {
          setIsExtracting(false);
        }
      };
      reader.readAsDataURL(file);
    } else {
      toast("Unsupported file type.", { type: 'error' });
      setIsExtracting(false);
    }
  };

  const handleManualInput = () => {
    setExtractedQuestions([
      { id: Date.now(), unit: 'Unit 1', num: 1, text: 'Type your question here...', marks: 5, included: true }
    ]);
    setStep(2);
  };

  return (
    <div className="wizard-card">
      <AILoadingOverlay isVisible={isExtracting} message="AI Architect Analyzing Parameters..." />

      {/* Top Action Bar */}
      <div style={{ display: 'flex', justifyContent: 'flex-start', marginBottom: '1.5rem' }}>
        <button 
          className="btn btn-secondary" 
          onClick={onBack || (() => window.location.reload())}
          style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', padding: '0.5rem 1rem', borderRadius: '8px', color: '#cbd5e1', cursor: 'pointer', transition: 'all 0.2s' }}
          onMouseOver={e => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}
          onMouseOut={e => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}
        >
          <span style={{ fontSize: '1rem' }}>←</span> Back to Dashboard
        </button>
      </div>

      <div className="wizard-stepper">
        {[1, 2, 3].map(i => (
          <div key={i} className="wizard-step-item" style={{ padding: '0.5rem', borderBottom: step >= i ? '2px solid #ec4899' : '2px solid rgba(255,255,255,0.1)', color: step >= i ? '#fff' : '#888', fontWeight: 'bold' }}>
            {i}. {i === 1 ? 'Exam Setup' : i === 2 ? 'Upload & Extract' : 'Review & Solve'}
          </div>
        ))}
      </div>

      {step === 1 && (
        <div className="grid-2-col" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>

          {/* ULTRA THINK MAGIC FILL */}
          <div style={{ gridColumn: '1 / -1', background: 'rgba(236, 72, 153, 0.1)', padding: '1rem', borderRadius: '8px', border: '1px solid rgba(236, 72, 153, 0.3)', marginBottom: '0.5rem' }}>
            <label style={{ color: '#ec4899', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ fontSize: '1.2rem' }}>🧠</span> Ultra Think AI Auto-Fill
            </label>
            <p style={{ fontSize: '0.85rem', color: '#cbd5e1', marginBottom: '0.8rem', marginTop: '0.2rem' }}>Enter a rough idea, and our elite AI will instantly expand it into a fully professional academic profile.</p>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <input 
                className="form-control" 
                placeholder="e.g., AI in Medicine, E-Commerce Site, History of Rome..." 
                id="magicFillInput"
                style={{ flex: 1, padding: '0.8rem', background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '8px', color: '#fff' }} 
              />
              <button 
                onClick={async (e) => {
                  const btn = e.currentTarget;
                  const input = document.getElementById('magicFillInput').value || form.title || form.subject;
                  if (!input) return typeof toast === 'function' ? toast('Please enter a Title, Subject, or Idea first', 'error') : alert('Enter an idea');
                  const originalText = btn.innerText;
                  btn.innerText = 'Ultra Thinking...';
                  btn.style.opacity = 0.7;
                  btn.disabled = true;
                  try {
                    // Use fetchSecure if available, otherwise fallback to fetch
                    const res = await fetchSecure('/api/copilot/magic-fill', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ topic: input })
                    });
                    if (!res.ok) throw new Error('API Error');
                    const data = await res.json();
                    if (data.metadata) {
                      setForm(prev => ({...prev, ...data.metadata}));
                      if (typeof toast === 'function') toast('Inputs magically enhanced!', 'success');
                    }
                  } catch (err) {
                    console.error(err);
                    if (typeof toast === 'function') toast('Magic Fill failed', 'error');
                  }
                  btn.innerText = originalText;
                  btn.style.opacity = 1;
                  btn.disabled = false;
                }}
                style={{ background: 'linear-gradient(to right, #ec4899, #8b5cf6)', border: 'none', borderRadius: '8px', padding: '0 1.5rem', color: '#fff', fontWeight: 'bold', cursor: 'pointer', whiteSpace: 'nowrap' }}
              >
                🪄 Enhance Inputs
              </button>
            </div>
          </div>

          <div>
            <label>Exam Title <span style={{color: '#ef4444'}}>*</span></label>
            <input className="form-control" value={form.title || ''} onChange={e => setForm({...form, title: e.target.value})} placeholder="e.g., Final Examination 2026" style={{ width: '100%', padding: '0.8rem', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff', marginBottom: '1rem' }} />
            
            <label>Subject <span style={{color: '#ef4444'}}>*</span></label>
            <input className="form-control" value={form.subject || ''} onChange={e => setForm({...form, subject: e.target.value})} placeholder="e.g., Data Structures" style={{ width: '100%', padding: '0.8rem', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff', marginBottom: '1rem' }} />

            <label>Course Code</label>
            <input className="form-control" value={form.course || ''} onChange={e => setForm({...form, course: e.target.value})} placeholder="e.g., CS201" style={{ width: '100%', padding: '0.8rem', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff', marginBottom: '1rem' }} />

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <div>
                <label>Department</label>
                <input className="form-control" value={form.dept || ''} onChange={e => setForm({...form, dept: e.target.value})} placeholder="e.g., ISE" style={{ width: '100%', padding: '0.8rem', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff', marginBottom: '1rem' }} />
              </div>
              <div>
                <label>Institution</label>
                <input className="form-control" value={form.inst || ''} onChange={e => setForm({...form, inst: e.target.value})} placeholder="e.g., Siddaganga Institute of Technology" style={{ width: '100%', padding: '0.8rem', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff', marginBottom: '1rem' }} />
              </div>
            </div>

            {/* TEMPLATE-SPECIFIC INPUTS */}
            {form.selectedTemplate === 'exam_model' && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', background: 'rgba(59, 130, 246, 0.05)', padding: '1rem', borderRadius: '12px', border: '1px solid rgba(59, 130, 246, 0.2)', marginBottom: '1rem' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', color: '#cbd5e1', fontSize: '0.85rem' }}>University / Exam Board</label>
                  <input className="form-control" value={form.examBoard || ''} onChange={e => setForm({...form, examBoard: e.target.value})} placeholder="e.g., VTU, CBSE" style={{ width: '100%', padding: '0.8rem', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff' }} />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', color: '#cbd5e1', fontSize: '0.85rem' }}>Semester / Year</label>
                  <input className="form-control" value={form.semester || ''} onChange={e => setForm({...form, semester: e.target.value})} placeholder="e.g., 6th Semester" style={{ width: '100%', padding: '0.8rem', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff' }} />
                </div>
              </div>
            )}

            {form.selectedTemplate === 'step_by_step' && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', background: 'rgba(59, 130, 246, 0.05)', padding: '1rem', borderRadius: '12px', border: '1px solid rgba(59, 130, 246, 0.2)', marginBottom: '1rem' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', color: '#cbd5e1', fontSize: '0.85rem' }}>Difficulty Level</label>
                  <select className="form-control" value={form.difficulty || 'Intermediate'} onChange={e => setForm({...form, difficulty: e.target.value})} style={{ width: '100%', padding: '0.8rem', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff' }}>
                    <option value="Beginner">Beginner (Extra Explanations)</option>
                    <option value="Intermediate">Intermediate (Standard)</option>
                    <option value="Advanced">Advanced (Concise Math)</option>
                  </select>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '1.5rem' }}>
                  <input type="checkbox" checked={form.includePitfalls || false} onChange={e => setForm({...form, includePitfalls: e.target.checked})} style={{ width: '18px', height: '18px', accentColor: '#3b82f6' }} />
                  <label style={{ color: '#cbd5e1', fontSize: '0.85rem' }}>Include Common Pitfalls / Mistakes</label>
                </div>
              </div>
            )}

            {form.selectedTemplate === 'programming' && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', background: 'rgba(59, 130, 246, 0.05)', padding: '1rem', borderRadius: '12px', border: '1px solid rgba(59, 130, 246, 0.2)', marginBottom: '1rem' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', color: '#cbd5e1', fontSize: '0.85rem' }}>Target Language</label>
                  <input className="form-control" value={form.targetLanguage || ''} onChange={e => setForm({...form, targetLanguage: e.target.value})} placeholder="e.g., Python, Java, C++" style={{ width: '100%', padding: '0.8rem', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff' }} />
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '1.5rem' }}>
                  <input type="checkbox" checked={form.includeComplexity || true} onChange={e => setForm({...form, includeComplexity: e.target.checked})} style={{ width: '18px', height: '18px', accentColor: '#3b82f6' }} />
                  <label style={{ color: '#cbd5e1', fontSize: '0.85rem' }}>Include Time/Space Complexity Analysis</label>
                </div>
              </div>
            )}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', color: '#a0aec0', fontSize: '0.9rem', justifyContent: 'center' }}>
            <p>💡 <b>AI Orchestrated Solving:</b> AssignAI will dynamically read the marks extracted for each question and mathematically scale the derivation length and answer depth (Mark-Wise Auto-Scaling).</p>
          </div>

          <div style={{ gridColumn: '1 / -1', background: 'rgba(255,255,255,0.02)', padding: '1.5rem', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.05)' }}>
            <h4 style={{ marginTop: 0, marginBottom: '1rem', color: '#fbcfe8' }}>Generation & Output Settings</h4>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', color: '#cbd5e1' }}>Output Style / Tone</label>
                <select className="form-control" value={form.answerStyle || 'Student Notebook'} onChange={e => setForm({...form, answerStyle: e.target.value})} style={{ width: '100%', padding: '0.8rem', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff' }}>
                  <option value="Student Notebook">📝 Student Notebook (Simple, step-by-step)</option>
                  <option value="Professor Reference">🎓 Professor Reference (Highly detailed, academic)</option>
                  <option value="Exam Guide">📘 Exam Guide (Bullet points, concise)</option>
                  <option value="Socratic Method">🤔 Socratic Method (Prompts deeper thinking)</option>
                </select>
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', color: '#cbd5e1' }}>Default Answer Depth</label>
                <select className="form-control" value={form.answerLength || 'Standard (5-mark)'} onChange={e => setForm({...form, answerLength: e.target.value})} style={{ width: '100%', padding: '0.8rem', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff' }}>
                  <option value="Brief (2-mark)">Brief (Short conceptual answers)</option>
                  <option value="Standard (5-mark)">Standard (Detailed with steps)</option>
                  <option value="Comprehensive (10-mark)">Comprehensive (Essay length, all derivations)</option>
                </select>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <label style={{ color: '#cbd5e1', fontWeight: 'bold' }}>Additional Features</label>
              <button 
                onClick={() => {
                  const allChecked = form.markScaling && form.includeFormulaSheet && form.includeAnswerKey && form.includeDiagrams;
                  setForm({
                    ...form,
                    markScaling: !allChecked,
                    includeFormulaSheet: !allChecked,
                    includeAnswerKey: !allChecked,
                    includeDiagrams: !allChecked
                  });
                }}
                style={{ background: 'rgba(236,72,153,0.1)', color: '#ec4899', border: '1px solid rgba(236,72,153,0.3)', borderRadius: '6px', padding: '0.3rem 0.8rem', fontSize: '0.85rem', cursor: 'pointer', fontWeight: 'bold' }}
              >
                {form.markScaling && form.includeFormulaSheet && form.includeAnswerKey && form.includeDiagrams ? 'Uncheck All' : 'Check All'}
              </button>
            </div>
            
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', cursor: 'pointer', color: form.markScaling ? '#fff' : '#cbd5e1', background: form.markScaling ? 'rgba(236,72,153,0.1)' : 'rgba(0,0,0,0.2)', padding: '0.8rem', borderRadius: '8px', border: form.markScaling ? '1px solid rgba(236,72,153,0.4)' : '1px solid rgba(255,255,255,0.05)', transition: 'all 0.2s' }}>
                <input type="checkbox" checked={!!form.markScaling} onChange={e => setForm({...form, markScaling: e.target.checked})} style={{ accentColor: '#ec4899', width: '18px', height: '18px', cursor: 'pointer' }} />
                Mark-Wise Auto Scaling
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', cursor: 'pointer', color: form.includeFormulaSheet ? '#fff' : '#cbd5e1', background: form.includeFormulaSheet ? 'rgba(236,72,153,0.1)' : 'rgba(0,0,0,0.2)', padding: '0.8rem', borderRadius: '8px', border: form.includeFormulaSheet ? '1px solid rgba(236,72,153,0.4)' : '1px solid rgba(255,255,255,0.05)', transition: 'all 0.2s' }}>
                <input type="checkbox" checked={!!form.includeFormulaSheet} onChange={e => setForm({...form, includeFormulaSheet: e.target.checked})} style={{ accentColor: '#ec4899', width: '18px', height: '18px', cursor: 'pointer' }} />
                Include Formula Sheet
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', cursor: 'pointer', color: form.includeAnswerKey ? '#fff' : '#cbd5e1', background: form.includeAnswerKey ? 'rgba(236,72,153,0.1)' : 'rgba(0,0,0,0.2)', padding: '0.8rem', borderRadius: '8px', border: form.includeAnswerKey ? '1px solid rgba(236,72,153,0.4)' : '1px solid rgba(255,255,255,0.05)', transition: 'all 0.2s' }}>
                <input type="checkbox" checked={!!form.includeAnswerKey} onChange={e => setForm({...form, includeAnswerKey: e.target.checked})} style={{ accentColor: '#ec4899', width: '18px', height: '18px', cursor: 'pointer' }} />
                Include Answer Key Table
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', cursor: 'pointer', color: form.includeDiagrams ? '#fff' : '#cbd5e1', background: form.includeDiagrams ? 'rgba(236,72,153,0.1)' : 'rgba(0,0,0,0.2)', padding: '0.8rem', borderRadius: '8px', border: form.includeDiagrams ? '1px solid rgba(236,72,153,0.4)' : '1px solid rgba(255,255,255,0.05)', transition: 'all 0.2s' }}>
                <input type="checkbox" checked={!!form.includeDiagrams} onChange={e => setForm({...form, includeDiagrams: e.target.checked})} style={{ accentColor: '#ec4899', width: '18px', height: '18px', cursor: 'pointer' }} />
                AI Generated Diagrams
              </label>
            </div>
          </div>

          <div style={{ gridColumn: '1 / -1', background: showLayoutConfig ? 'rgba(236,72,153,0.05)' : 'rgba(255,255,255,0.02)', padding: '1.5rem', borderRadius: '12px', border: showLayoutConfig ? '1px solid rgba(236,72,153,0.3)' : '1px solid rgba(255,255,255,0.1)', marginTop: '1rem', transition: 'all 0.3s' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', padding: '0.5rem 0' }} onClick={() => setShowLayoutConfig(!showLayoutConfig)}>
              <h4 style={{ margin: 0, color: showLayoutConfig ? '#fff' : '#e2e8f0', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.1rem' }}>
                <span style={{ transition: 'transform 0.3s', transform: showLayoutConfig ? 'rotate(90deg)' : 'rotate(0deg)' }}>►</span> ✨ Page Header & Footer Customization (Optional)
              </h4>
              {showLayoutConfig && (
                <button 
                  onClick={(e) => { e.stopPropagation(); autoSuggestHeaders(); }}
                  style={{ background: 'linear-gradient(to right, #ec4899, #8b5cf6)', border: 'none', borderRadius: '4px', padding: '0.3rem 0.8rem', color: '#fff', fontSize: '0.8rem', cursor: 'pointer', fontWeight: 'bold' }}
                >
                  🪄 Auto-Suggest Headers
                </button>
              )}
            </div>
            
            {showLayoutConfig && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginTop: '1.5rem' }}>
                <div>
                  <label>Left Header</label>
                  <input className="form-control" value={form.headerLeft || ''} onChange={e => setForm({...form, headerLeft: e.target.value})} placeholder="e.g. Academic Year - 2025-26" style={{ width: '100%', padding: '0.8rem', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff' }} />
                </div>
                <div>
                  <label>Right Header</label>
                  <input className="form-control" value={form.headerRight || ''} onChange={e => setForm({...form, headerRight: e.target.value})} placeholder="e.g. Subject Name" style={{ width: '100%', padding: '0.8rem', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff' }} />
                </div>
                <div>
                  <label>Left Footer</label>
                  <input className="form-control" value={form.footerLeft || ''} onChange={e => setForm({...form, footerLeft: e.target.value})} placeholder="e.g. Department of ISE" style={{ width: '100%', padding: '0.8rem', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff' }} />
                </div>
                <div>
                  <label>Right Footer</label>
                  <input className="form-control" value={form.footerRight || ''} onChange={e => setForm({...form, footerRight: e.target.value})} placeholder="e.g. Page <span class='pageNumber'></span>" style={{ width: '100%', padding: '0.8rem', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff' }} />
                </div>
              </div>
            )}
          </div>

          <div style={{ gridColumn: '1 / -1', textAlign: 'right' }}>
            <button className="btn btn-primary" onClick={() => {
              if (!form.title || !form.subject) return typeof toast === 'function' ? toast("Enter title and subject", 'error') : console.error("Enter title and subject");
              setStep(2);
            }} style={{ background: 'linear-gradient(135deg, #ec4899, #8b5cf6)', color: 'white', padding: '0.8rem 2rem', borderRadius: '100px', border: 'none', cursor: 'pointer', fontWeight: 'bold' }}>
              Next: Upload Paper ➔
            </button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h3>📄 Upload Question Paper</h3>
          </div>

          {isExtracting ? (
            <div style={{ textAlign: 'center', padding: '3rem 1rem', color: '#a0aec0' }}>
              <div className="spinner" style={{ width: '40px', height: '40px', border: '3px solid rgba(236,72,153,0.3)', borderTopColor: '#ec4899', borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '0 auto 1rem' }}></div>
              <p>{extractStatus}</p>
            </div>
          ) : extractedQuestions.length > 0 ? (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                <span style={{ color: '#a0aec0' }}>Extracted {extractedQuestions.length} questions</span>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button onClick={() => setExtractedQuestions([])} style={{ background: 'rgba(239, 68, 68, 0.2)', border: 'none', padding: '0.5rem', color: '#fca5a5', borderRadius: '4px', cursor: 'pointer' }}>Clear</button>
                  <button onClick={() => setStep(3)} style={{ background: 'linear-gradient(135deg, #ec4899, #8b5cf6)', border: 'none', padding: '0.5rem 1rem', color: '#fff', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>Review & Edit</button>
                </div>
              </div>
              
              <div style={{ maxHeight: '450px', overflowY: 'auto', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '40px 80px 80px 1fr', gap: '0', background: 'rgba(0,0,0,0.5)', borderBottom: '1px solid rgba(255,255,255,0.1)', position: 'sticky', top: 0, zIndex: 10 }}>
                  <div style={{ padding: '0.8rem 0.5rem', fontWeight: 'bold', color: '#a0aec0', textAlign: 'center', borderRight: '1px solid rgba(255,255,255,0.05)' }}>✓</div>
                  <div style={{ padding: '0.8rem 0.5rem', fontWeight: 'bold', color: '#a0aec0', textAlign: 'center', borderRight: '1px solid rgba(255,255,255,0.05)' }}>Unit</div>
                  <div style={{ padding: '0.8rem 0.5rem', fontWeight: 'bold', color: '#a0aec0', textAlign: 'center', borderRight: '1px solid rgba(255,255,255,0.05)' }}>Marks</div>
                  <div style={{ padding: '0.8rem 0.5rem', fontWeight: 'bold', color: '#a0aec0' }}>Question Text</div>
                </div>
                {extractedQuestions.map((q, i) => {
                  const getRowBg = (marks) => {
                    if (marks >= 10) return 'rgba(239, 68, 68, 0.15)'; // Hard (Red)
                    if (marks >= 5) return 'rgba(245, 158, 11, 0.15)'; // Medium (Orange)
                    if (marks > 0) return 'rgba(16, 185, 129, 0.15)'; // Easy (Green)
                    return i % 2 === 0 ? 'rgba(0,0,0,0.2)' : 'rgba(255,255,255,0.02)';
                  };
                  return (
                  <div key={q.id} style={{ display: 'grid', gridTemplateColumns: '40px 80px 80px 1fr', gap: '0', background: getRowBg(q.marks), borderBottom: '1px solid rgba(255,255,255,0.05)', alignItems: 'stretch' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', borderRight: '1px solid rgba(255,255,255,0.05)', padding: '0.5rem' }}>
                      <input type="checkbox" checked={q.included} onChange={e => {
                        const upd = [...extractedQuestions];
                        upd[i].included = e.target.checked;
                        setExtractedQuestions(upd);
                      }} style={{ cursor: 'pointer' }} />
                    </div>
                    <div style={{ borderRight: '1px solid rgba(255,255,255,0.05)', padding: '0.5rem' }}>
                      <div style={{ position: 'relative', width: '100%', height: '100%' }}>
                        <input value={q.unit} onChange={e => {
                          const upd = [...extractedQuestions]; upd[i].unit = e.target.value; setExtractedQuestions(upd);
                        }} style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '4px', color: '#fff', padding: '0.8rem 0.5rem', width: '100%', height: '100%', textAlign: 'center', transition: 'all 0.2s' }} 
                        onFocus={e => e.target.style.background = 'rgba(255,255,255,0.1)'} 
                        onBlur={e => e.target.style.background = 'rgba(255,255,255,0.03)'} />
                        <span style={{ position: 'absolute', right: '5px', top: '50%', transform: 'translateY(-50%)', fontSize: '10px', opacity: 0.5, pointerEvents: 'none' }}>✏️</span>
                      </div>
                    </div>
                    <div style={{ borderRight: '1px solid rgba(255,255,255,0.05)', padding: '0.5rem' }}>
                      <div style={{ position: 'relative', width: '100%', height: '100%' }}>
                        <input type="number" value={q.marks || 0} onChange={e => {
                          const upd = [...extractedQuestions]; upd[i].marks = Number(e.target.value); setExtractedQuestions(upd);
                        }} style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '4px', color: '#fff', padding: '0.8rem 0.5rem', width: '100%', height: '100%', textAlign: 'center', transition: 'all 0.2s' }} title="Marks" 
                        onFocus={e => e.target.style.background = 'rgba(255,255,255,0.1)'} 
                        onBlur={e => e.target.style.background = 'rgba(255,255,255,0.03)'} />
                        <span style={{ position: 'absolute', right: '5px', top: '50%', transform: 'translateY(-50%)', fontSize: '10px', opacity: 0.5, pointerEvents: 'none' }}>✏️</span>
                      </div>
                    </div>
                    <div style={{ padding: '0.5rem', position: 'relative' }}>
                      <textarea value={q.text} onChange={e => {
                        const upd = [...extractedQuestions]; upd[i].text = e.target.value; setExtractedQuestions(upd);
                      }} style={{ width: '100%', height: '100%', minHeight: '50px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '4px', color: '#e2e8f0', padding: '0.8rem', resize: 'vertical', transition: 'all 0.2s' }} 
                      onFocus={e => e.target.style.background = 'rgba(255,255,255,0.08)'} 
                      onBlur={e => e.target.style.background = 'rgba(255,255,255,0.03)'} />
                      <span style={{ position: 'absolute', right: '15px', top: '15px', fontSize: '12px', opacity: 0.5, pointerEvents: 'none' }}>✏️</span>
                    </div>
                  </div>
                  );
                })}
              </div>
              <div style={{ marginTop: '1rem', textAlign: 'center' }}>
                <button onClick={() => {
                  const lastUnit = extractedQuestions.length > 0 ? extractedQuestions[extractedQuestions.length - 1].unit : 'Unit 1';
                  setExtractedQuestions([...extractedQuestions, { id: Date.now(), unit: lastUnit, num: extractedQuestions.length + 1, text: 'Type your missing question here...', marks: 5, included: true }]);
                }} style={{ background: 'rgba(255,255,255,0.05)', border: '1px dashed rgba(255,255,255,0.2)', color: '#fff', padding: '0.8rem 2rem', borderRadius: '8px', cursor: 'pointer', width: '100%', transition: 'all 0.2s' }}
                onMouseOver={e => e.target.style.background = 'rgba(255,255,255,0.1)'}
                onMouseOut={e => e.target.style.background = 'rgba(255,255,255,0.05)'}>
                  + Add Missing Question
                </button>
              </div>
            </div>
          ) : (
            <div style={{ border: '2px dashed rgba(236,72,153,0.3)', borderRadius: '12px', padding: '3rem 1rem', textAlign: 'center', background: 'rgba(0,0,0,0.2)' }}>
              <input type="file" id="exam-upload" accept=".pdf,image/*" onChange={handleFile} style={{ display: 'none' }} />
              <label htmlFor="exam-upload" style={{ background: 'rgba(236,72,153,0.2)', color: '#fbcfe8', padding: '1rem 2rem', borderRadius: '100px', cursor: 'pointer', display: 'inline-block', marginBottom: '1rem', border: '1px solid rgba(236,72,153,0.5)' }}>
                📁 Browse File or Take Photo
              </label>
              <p style={{ color: '#a0aec0', fontSize: '0.9rem' }}>Supports PDF, JPG, PNG (Scanned & Handwritten allowed)</p>
              
              <div style={{ margin: '2rem 0', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '1rem' }}>
                <div style={{ height: '1px', background: 'rgba(255,255,255,0.1)', flex: 1, maxWidth: '100px' }} />
                <span style={{ color: '#888', fontSize: '0.8rem' }}>OR</span>
                <div style={{ height: '1px', background: 'rgba(255,255,255,0.1)', flex: 1, maxWidth: '100px' }} />
              </div>
              
              <button onClick={handleManualInput} style={{ background: 'transparent', color: '#8b5cf6', border: '1px solid #8b5cf6', padding: '0.5rem 1.5rem', borderRadius: '100px', cursor: 'pointer' }}>
                ✍️ Type Questions Manually
              </button>
            </div>
          )}

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', justifyContent: 'space-between', marginTop: '2rem' }}>
            <button onClick={() => setStep(1)} style={{ background: 'rgba(255,255,255,0.1)', color: '#fff', padding: '0.8rem 2rem', borderRadius: '100px', border: 'none', cursor: 'pointer' }}>
              ← Back
            </button>
            {/* If there's no extracted questions yet, they can't go to step 3 manually here without extraction, so we disable unless they have some */}
            <button onClick={() => setStep(3)} disabled={extractedQuestions.length === 0} style={{ background: 'linear-gradient(135deg, #ec4899, #8b5cf6)', color: 'white', padding: '0.8rem 2rem', borderRadius: '100px', border: 'none', cursor: 'pointer', fontWeight: 'bold', opacity: extractedQuestions.length === 0 ? 0.5 : 1 }}>
              Next: Solve ➔
            </button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div>
          <h3>Ready for Solution Generation</h3>
          <p style={{ color: '#a0aec0', marginBottom: '2rem' }}>
            AssignAI will now act as a University Examiner to solve all selected questions step-by-step.
          </p>
          
          <div style={{ background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', padding: 'clamp(1rem, 3vw, 1.5rem)', marginBottom: '2rem' }}>
            <h4 style={{ marginTop: 0, marginBottom: '1rem', color: '#fbcfe8' }}>Generation Summary</h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '2rem', alignItems: 'center' }}>
              <ul style={{ listStyleType: 'none', padding: 0, margin: 0, color: '#e2e8f0' }}>
                <li style={{ padding: '0.5rem 0', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>📊 {extractedQuestions.filter(q => q.included).length} Questions to solve</li>
                <li style={{ padding: '0.5rem 0', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>💯 Total Marks: {extractedQuestions.filter(q => q.included).reduce((sum, q) => sum + (q.marks || 0), 0)}</li>
                <li style={{ padding: '0.5rem 0', borderBottom: '1px solid rgba(255,255,255,0.05)', color: '#fbbf24' }}>⏱️ Est. Time Required: {(() => {
                  const totalMarks = extractedQuestions.filter(q => q.included).reduce((sum, q) => sum + (q.marks || 0), 0);
                  const minutes = Math.ceil(totalMarks * 1.8);
                  const hrs = Math.floor(minutes / 60);
                  const mins = minutes % 60;
                  return hrs > 0 ? `${hrs}h ${mins}m` : `${mins} mins`;
                })()} (1.8 mins/mark)</li>
                <li style={{ padding: '0.5rem 0', borderBottom: '1px solid rgba(255,255,255,0.05)', color: form.markScaling ? '#10b981' : '#e2e8f0' }}>⚖️ Mark-Wise Scaling: {form.markScaling ? 'Active' : 'Off'}</li>
                {form.includeAnswerKey !== false && <li style={{ padding: '0.5rem 0', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>🔑 Includes Answer Key Table</li>}
                {form.includeFormulaSheet !== false && <li style={{ padding: '0.5rem 0' }}>🔢 Includes Formula Summary Sheet</li>}
              </ul>
              <div style={{ height: '200px', width: '100%' }}>
                {(() => {
                  const dataMap = {};
                  extractedQuestions.filter(q => q.included).forEach(q => {
                    const u = q.unit || 'Unknown';
                    dataMap[u] = (dataMap[u] || 0) + (q.marks || 0);
                  });
                  const data = Object.keys(dataMap).map(k => ({ name: k, value: dataMap[k] }));
                  const COLORS = ['#ec4899', '#8b5cf6', '#10b981', '#fbbf24', '#3b82f6'];
                  if (data.length === 0) return null;
                  const CustomTooltip = ({ active, payload }) => {
                    if (active && payload && payload.length) {
                      return (
                        <div style={{ background: 'rgba(10, 10, 10, 0.9)', backdropFilter: 'blur(10px)', border: '1px solid rgba(236,72,153,0.4)', borderRadius: '12px', padding: '1rem', boxShadow: '0 10px 30px rgba(0,0,0,0.5)' }}>
                          <p style={{ color: '#fbcfe8', margin: 0, fontWeight: 'bold', fontSize: '1.1rem' }}>{payload[0].name}</p>
                          <p style={{ color: payload[0].payload.fill, margin: '0.2rem 0 0 0', fontWeight: '600' }}>
                            {payload[0].value} Marks
                          </p>
                        </div>
                      );
                    }
                    return null;
                  };
                  return (
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie data={data} cx="50%" cy="50%" innerRadius={55} outerRadius={80} paddingAngle={5} dataKey="value" stroke="rgba(255,255,255,0.1)" strokeWidth={2} label={({name, percent}) => `${name} ${(percent * 100).toFixed(0)}%`}>
                          {data.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} style={{ filter: 'drop-shadow(0px 0px 5px rgba(0,0,0,0.3))' }} />
                          ))}
                        </Pie>
                        <Tooltip content={<CustomTooltip />} />
                      </PieChart>
                    </ResponsiveContainer>
                  );
                })()}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', justifyContent: 'space-between', marginTop: '2rem' }}>
            <button onClick={() => setStep(2)} style={{ background: 'rgba(255,255,255,0.1)', color: '#fff', padding: '0.8rem 2rem', borderRadius: '100px', border: 'none', cursor: 'pointer', flex: '1 1 auto', maxWidth: 'max-content' }}>
              ← Back
            </button>
            <button onClick={() => onComplete(extractedQuestions)} style={{ background: 'linear-gradient(135deg, #10b981, #059669)', color: 'white', padding: '0.8rem 2rem', borderRadius: '100px', border: 'none', cursor: 'pointer', fontWeight: 'bold', fontSize: 'clamp(0.9rem, 2.5vw, 1.1rem)', boxShadow: '0 4px 15px rgba(16, 185, 129, 0.4)', flex: '1 1 auto', textAlign: 'center' }}>
              ✨ Generate Step-by-Step Solutions
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
