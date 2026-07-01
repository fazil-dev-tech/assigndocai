"use client";
import { parseJsonSafe } from '@/utils/jsonUtils';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Settings, FileText, Layers, CheckCircle, Plus, ArrowRight, ArrowLeft } from 'lucide-react';
import OutlineCard from './shared/OutlineCard';
import { fetchSecure } from '@/utils/fetchSecure';
import GenerationModeSelector from '../generation/GenerationModeSelector';

export default function ReportWizard({ form, setForm, onComplete, askAI, toast, onBack }) {
  const [step, setStep] = useState(1); // 1: Config, 2: Outline, 3: Review
  const [showLayoutConfig, setShowLayoutConfig] = useState(false);
  const [isExtracting, setIsExtracting] = useState(false);
  const [extractedChapters, setExtractedChapters] = useState([]);
  const [refineQuery, setRefineQuery] = useState('');
  
  const [isGeneratingPersonas, setIsGeneratingPersonas] = useState(false);
  const [personaSuggestions, setPersonaSuggestions] = useState([]);

  const generatePersonas = async () => {
    if (!form.title) {
      typeof toast === 'function' ? toast("Please enter a Report Title first.", 'error') : console.error("Please enter a Report Title first.");
      return;
    }
    setIsGeneratingPersonas(true);
    setPersonaSuggestions([]);
    try {
      const res = await fetchSecure('/api/copilot/persona', {
        method: 'POST',
        body: JSON.stringify({ title: form.title, subject: form.subject })
      }, 1);
      if (res.ok) {
        const data = await res.json();
        if (data.personas && data.personas.length > 0) {
          setPersonaSuggestions(data.personas);
          setIsGeneratingPersonas(false);
          return;
        }
      }
      throw new Error("Server persona suggestion failed");
    } catch (e) {
      console.warn("Server persona generation failed. Falling back to client-side AI...", e);
      try {
        const clientPrompt = `You are an expert academic advisor.
The user is writing a report/assignment.
Title: "${form.title}"
Subject: "${form.subject || 'General'}"

Generate exactly 3 diverse, highly specific "Context Personas" that the user could use to prompt an AI for this report.
Each persona should be 1-2 sentences. 
Example format: "I am a senior PhD researcher in quantum physics writing a highly technical paper for peer review."

Output the 3 personas separated by a "|||" delimiter. Do not number them. Do not include quotes.`;
        const response = await askAI(clientPrompt);
        const personas = response.split('|||').map(s => s.trim()).filter(s => s.length > 0);
        if (personas.length > 0) {
          setPersonaSuggestions(personas);
          setIsGeneratingPersonas(false);
          return;
        }
      } catch (clientAIError) {
        console.error("Client AI persona fallback failed:", clientAIError);
      }
      
      // Static offline fallback
      setPersonaSuggestions([
        `I am a student writing a report on "${form.title}" for "${form.subject || 'General'}" coursework.`,
        `I am a senior academic researcher conducting a formal analysis of "${form.title}".`,
        `I am a technical consultant preparing a professional brief on "${form.title}".`
      ]);
    } finally {
      setIsGeneratingPersonas(false);
    }
  };

  const handleStep1Next = async () => {
    if (!form.title || !form.subject) {
      typeof toast === 'function' ? toast("Please enter title and subject.", 'error') : console.error("Please enter title and subject.");
      return;
    }
    
    setStep(2);
    
    if (extractedChapters.length === 0) {
      setIsExtracting(true);
      try {
        let chaptersCount = '5-7';
        if (form.contentLength === 'Short') chaptersCount = '3-4';
        if (form.contentLength === 'Detailed') chaptersCount = '8-12';

        const res = await fetchSecure('/api/copilot/outline', {
          method: 'POST',
          body: JSON.stringify({ 
            title: form.title, 
            subject: form.subject, 
            type: form.reportType,
            chapters: chaptersCount,
            instructions: form.customInstructions
          })
        }, 1);

        if (res.ok) {
          const data = await res.json();
          if (data.outline) {
            setExtractedChapters((data.outline || []).map((q, i) => ({ ...q, id: i, included: true })));
          }
        } else {
          throw new Error('Failed to fetch outline');
        }
      } catch (err) {
        console.warn("Server outline generation failed. Falling back to client-side AI...", err);
        try {
          const clientPrompt = `You are a Senior Academic Researcher. Generate a structured chapter-by-chapter outline for a report on "${form.title}" for "${form.subject}".
Type of report: ${form.reportType || 'General'}.
Generate exactly ${chaptersCount} chapters.
Return ONLY a valid JSON array of objects. Do not wrap in markdown or markdown code blocks.
Format: [{"unit": "Chapter Name", "num": 1, "text": "Detailed chapter description"}]`;
          const response = await askAI(clientPrompt);
          const cleanJson = response.replace(/```json/gi, '').replace(/```/g, '').trim();
          const parsed = parseJsonSafe(cleanJson);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setExtractedChapters((parsed || []).map((q, i) => ({ ...q, id: i, included: true })));
            setIsExtracting(false);
            return;
          }
        } catch (clientAIError) {
          console.error("Client AI outline fallback failed:", clientAIError);
        }
        
        // Static offline fallback
        setExtractedChapters([
          { id: 0, unit: 'Introduction', num: 1, text: 'Executive Summary and Project Context', included: true },
          { id: 1, unit: 'Literature Review', num: 2, text: 'Theoretical Background and Main Explanation', included: true },
          { id: 2, unit: 'Methodology', num: 3, text: 'Research methods and approach', included: true },
          { id: 3, unit: 'Analysis & Results', num: 4, text: 'Data analysis and core findings', included: true },
          { id: 4, unit: 'Conclusion', num: 5, text: 'Summary of Key Findings and Future Outlook', included: true }
        ]);
      } finally {
        setIsExtracting(false);
      }
    }
  };

  const handleRefineOutline = async () => {
    if (!refineQuery) return;
    setIsExtracting(true);
    try {
      const res = await fetchSecure('/api/copilot/outline', {
        method: 'POST',
        body: JSON.stringify({ 
          title: form.title, 
          subject: form.subject, 
          currentOutline: extractedChapters,
          refinement: refineQuery
        })
      }, 1);

      if (res.ok) {
        const data = await res.json();
        if (data.outline) {
          setExtractedChapters((data.outline || []).map((q, i) => ({ ...q, id: i, included: true })));
          setRefineQuery('');
        }
      }
    } catch (e) {
      console.error(e);
      typeof toast === 'function' ? toast("Refinement failed.", 'error') : console.error("Refinement failed.");
    } finally {
      setIsExtracting(false);
    }
  };

  const handleUpdateChapter = (index, newChapter) => {
    const updated = [...extractedChapters];
    updated[index] = newChapter;
    setExtractedChapters(updated);
  };

  const handleDeleteChapter = (index) => {
    setExtractedChapters(extractedChapters.filter((_, i) => i !== index));
  };

  const handleExpandChapter = async (index) => {
    const chapter = extractedChapters[index];
    if (typeof toast === 'function') toast('🧠 Ultra Think: Expanding chapter deeply...', 'info');
    
    try {
      const prompt = `You are a Senior Academic Architect. Take the following report chapter: "${chapter.unit}: ${chapter.text}"
And break it down into 3 highly specific, deep academic sub-chapters.
Return ONLY a valid JSON array of objects. Do not wrap in markdown.
Format: [{"unit": "Sub-topic name", "text": "Detailed description of the sub-topic"}]`;
      
      const responseText = await askAI(prompt);
      const cleanJson = responseText.replace(/```json/gi, '').replace(/```/g, '').trim();
      const parsed = parseJsonSafe(cleanJson);
      
      if (Array.isArray(parsed) && parsed.length > 0) {
        const newChapters = (parsed || []).map((sub, i) => ({
          id: Date.now() + i,
          unit: sub.unit,
          num: chapter.num + (i * 0.1),
          text: sub.text,
          included: true
        }));
        const updated = [...extractedChapters];
        updated.splice(index, 1, ...newChapters);
        setExtractedChapters(updated);
        if (typeof toast === 'function') toast('✨ Chapter expanded successfully!', 'success');
        return;
      }
    } catch (e) {
      console.error("Sub-chapter expansion failed:", e);
    }
    
    // Fallback if AI fails
    if (typeof toast === 'function') toast('AI expansion failed, using standard split', 'warning');
    const newSub1 = { id: Date.now(), unit: `${chapter.unit} - Part 1`, num: chapter.num, text: `${chapter.text} (Part 1)`, included: true };
    const newSub2 = { id: Date.now()+1, unit: `${chapter.unit} - Part 2`, num: chapter.num + 1, text: `${chapter.text} (Part 2)`, included: true };
    const updated = [...extractedChapters];
    updated.splice(index, 1, newSub1, newSub2);
    setExtractedChapters(updated);
  };

  const autoSuggestHeaders = () => {
    const year = new Date().getFullYear();
    const nextYear = (year + 1) % 100;
    setForm(prev => ({
      ...prev,
      headerLeft: prev.course ? `${prev.course} | AY ${year}-${nextYear}` : `AY ${year}-${nextYear}`,
      headerRight: prev.title ? (prev.title.length > 30 ? prev.title.substring(0, 30) + '...' : prev.title) : prev.subject || '',
      footerLeft: `Dept of ${prev.dept || 'Engineering'}, ${prev.inst || 'University'}`,
      footerRight: 'Page <span class="pageNumber"></span>'
    }));
    if (toast) toast('✨ Academic headers & footers suggested!', 'success');
  };

  return (
    <div className="wizard-card">
      {/* Back Button */}
      <div style={{ display: 'flex', justifyContent: 'flex-start', marginBottom: '2rem' }}>
        <button 
          className="btn btn-secondary" 
          onClick={onBack || (() => window.location.reload())}
          style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', padding: '0.5rem 1rem', borderRadius: '8px', color: '#cbd5e1', cursor: 'pointer', transition: 'all 0.2s' }}
          onMouseOver={e => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}
          onMouseOut={e => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}
        >
          <ArrowLeft size={16} /> Back to Dashboard
        </button>
      </div>

      {/* Stepper Header */}
      <div className="wizard-stepper">
        {[
          { num: 1, label: 'Configuration', icon: Settings },
          { num: 2, label: 'AI Outline Builder', icon: Layers },
          { num: 3, label: 'Review & Generate', icon: Sparkles }
        ].map((s, idx) => {
          const Icon = s.icon;
          const isActive = step === s.num;
          const isPast = step > s.num;
          return (
            <div key={s.num} className="wizard-step-item" aria-current={isActive ? 'step' : undefined}>
              <div style={{ 
                padding: '1rem', 
                borderRadius: '16px',
                background: isActive ? 'rgba(236, 72, 153, 0.1)' : 'transparent',
                borderTop: isActive ? '1px solid rgba(236, 72, 153, 0.3)' : '1px solid transparent',
                borderRight: isActive ? '1px solid rgba(236, 72, 153, 0.3)' : '1px solid transparent',
                borderLeft: isActive ? '1px solid rgba(236, 72, 153, 0.3)' : '1px solid transparent',
                borderBottom: isActive || isPast ? '2px solid #ec4899' : '2px solid rgba(255,255,255,0.05)',
                color: isActive || isPast ? '#fff' : '#94a3b8',
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                transition: 'all 0.3s ease'
              }}>
                <div style={{ 
                  width: '28px', height: '28px', borderRadius: '50%', 
                  background: isActive ? '#ec4899' : isPast ? '#10b981' : 'rgba(255,255,255,0.1)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: '#fff', fontSize: '0.8rem', fontWeight: 'bold'
                }}>
                  {isPast ? <CheckCircle size={14} /> : s.num}
                </div>
                <span style={{ fontWeight: isActive ? 'bold' : 'normal', fontSize: '0.95rem' }}>{s.label}</span>
                <Icon size={18} style={{ marginLeft: 'auto', opacity: isActive || isPast ? 1 : 0.3, color: isActive ? '#ec4899' : 'inherit' }} />
              </div>
            </div>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          initial={{ opacity: 0, y: 20, filter: 'blur(10px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          exit={{ opacity: 0, y: -20, filter: 'blur(10px)' }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        >
          {step === 1 && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
              {/* ULTRA THINK MAGIC FILL */}
              <motion.div 
                whileHover={{ scale: 1.01 }}
                style={{ gridColumn: '1 / -1', background: 'linear-gradient(145deg, rgba(236, 72, 153, 0.1), rgba(139, 92, 246, 0.05))', padding: '1.5rem', borderRadius: '16px', border: '1px solid rgba(236, 72, 153, 0.2)', position: 'relative', overflow: 'hidden' }}
              >
                <div style={{ position: 'absolute', top: 0, right: 0, width: '150px', height: '150px', background: '#ec4899', filter: 'blur(80px)', opacity: 0.2, borderRadius: '50%' }} />
                
                <label style={{ color: '#fbcfe8', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.1rem' }}>
                  <Sparkles size={20} color="#ec4899" /> Ultra Think AI Auto-Fill
                </label>
                <p style={{ fontSize: '0.9rem', color: '#94a3b8', marginBottom: '1rem', marginTop: '0.4rem', maxWidth: '80%' }}>Enter a rough idea, and our elite AI will instantly expand it into a fully professional academic profile.</p>
                
                <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                  <input 
                    className="form-control" 
                    placeholder="e.g., The Impact of Quantum Computing on Modern Cryptography..." 
                    id="magicFillInput"
                    style={{ flex: 1, padding: '1rem 1.2rem', background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', color: '#fff', fontSize: '1rem', boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.2)' }} 
                  />
                  <motion.button 
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={async (e) => {
                      const btn = e.currentTarget;
                      const input = document.getElementById('magicFillInput').value;
                      if (!input) return typeof toast === 'function' ? toast('Please enter an idea first', 'error') : alert('Enter an idea');
                      const originalText = btn.innerHTML;
                      btn.innerHTML = '<span class="spinner" style="display:inline-block; width:16px; height:16px; border:2px solid #fff; border-top-color:transparent; border-radius:50%; animation:spin 1s linear infinite; margin-right:8px;"></span> Ultra Thinking...';
                      btn.style.opacity = 0.8;
                      btn.disabled = true;
                      try {
                        const res = await fetchSecure('/api/copilot/magic-fill', {
                          method: 'POST',
                          body: JSON.stringify({ topic: input })
                        });
                        const data = await res.json();
                        if (data.metadata) {
                          setForm(prev => ({...prev, ...data.metadata}));
                          if (typeof toast === 'function') toast('Inputs magically enhanced!', 'success');
                        }
                      } catch (err) {
                        console.error(err);
                        if (typeof toast === 'function') toast('Magic Fill failed', 'error');
                      }
                      btn.innerHTML = originalText;
                      btn.style.opacity = 1;
                      btn.disabled = false;
                    }}
                    style={{ background: 'linear-gradient(135deg, #ec4899, #8b5cf6)', border: 'none', borderRadius: '12px', padding: '0 2rem', color: '#fff', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem', boxShadow: '0 10px 25px -5px rgba(236, 72, 153, 0.4)' }}
                  >
                    <Sparkles size={18} /> Enhance Inputs
                  </motion.button>
                </div>
              </motion.div>

              <div style={{ gridColumn: '1 / -1' }}>
                <GenerationModeSelector 
                  selectedMode={form.generationMode || 'professional'} 
                  onSelectMode={(mode) => setForm({...form, generationMode: mode})} 
                />
              </div>

              {/* Form Fields */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', color: '#cbd5e1', fontSize: '0.9rem', fontWeight: '600' }}>Report Title <span style={{color: '#ef4444'}}>*</span></label>
                  <input className="form-control" value={form.title || ''} onChange={e => setForm({...form, title: e.target.value})} placeholder="e.g., The Impact of AI on Global Economics" style={{ width: '100%', padding: '1rem', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', color: '#fff', transition: 'border 0.3s' }} onFocus={e => e.target.style.borderColor = '#ec4899'} onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'} />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', color: '#cbd5e1', fontSize: '0.9rem', fontWeight: '600' }}>Subject / Domain <span style={{color: '#ef4444'}}>*</span></label>
                  <input className="form-control" value={form.subject || ''} onChange={e => setForm({...form, subject: e.target.value})} placeholder="e.g., Economics" style={{ width: '100%', padding: '1rem', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', color: '#fff', transition: 'border 0.3s' }} onFocus={e => e.target.style.borderColor = '#ec4899'} onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'} />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', color: '#cbd5e1', fontSize: '0.9rem', fontWeight: '600' }}>Course Code (Optional)</label>
                  <input className="form-control" value={form.course || ''} onChange={e => setForm({...form, course: e.target.value})} placeholder="e.g., ECO101" style={{ width: '100%', padding: '1rem', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', color: '#fff', transition: 'border 0.3s' }} onFocus={e => e.target.style.borderColor = '#ec4899'} onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'} />
                </div>

                {/* TEMPLATE-SPECIFIC INPUTS */}
                {form.selectedTemplate === 'research' && (
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', background: 'rgba(236, 72, 153, 0.05)', padding: '1rem', borderRadius: '12px', border: '1px solid rgba(236, 72, 153, 0.2)' }}>
                    <div style={{ gridColumn: '1 / -1' }}>
                      <label style={{ display: 'block', marginBottom: '0.5rem', color: '#cbd5e1', fontSize: '0.85rem' }}>Target Journal / Conference</label>
                      <input className="form-control" value={form.targetJournal || ''} onChange={e => setForm({...form, targetJournal: e.target.value})} placeholder="e.g., IEEE Transactions on Quantum Engineering" style={{ width: '100%', padding: '0.8rem', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff' }} />
                    </div>
                    <div>
                      <label style={{ display: 'block', marginBottom: '0.5rem', color: '#cbd5e1', fontSize: '0.85rem' }}>Core Hypothesis / Finding</label>
                      <input className="form-control" value={form.coreHypothesis || ''} onChange={e => setForm({...form, coreHypothesis: e.target.value})} placeholder="e.g., Qubits resolve SHA-256 in polynomial time" style={{ width: '100%', padding: '0.8rem', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff' }} />
                    </div>
                    <div>
                      <label style={{ display: 'block', marginBottom: '0.5rem', color: '#cbd5e1', fontSize: '0.85rem' }}>Literature Focus</label>
                      <input className="form-control" value={form.literatureFocus || ''} onChange={e => setForm({...form, literatureFocus: e.target.value})} placeholder="e.g., Shor's Algorithm" style={{ width: '100%', padding: '0.8rem', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff' }} />
                    </div>
                  </div>
                )}

                {form.selectedTemplate === 'internship' && (
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', background: 'rgba(236, 72, 153, 0.05)', padding: '1rem', borderRadius: '12px', border: '1px solid rgba(236, 72, 153, 0.2)' }}>
                    <div>
                      <label style={{ display: 'block', marginBottom: '0.5rem', color: '#cbd5e1', fontSize: '0.85rem' }}>Company Name</label>
                      <input className="form-control" value={form.companyName || ''} onChange={e => setForm({...form, companyName: e.target.value})} placeholder="e.g., Google, Tesla" style={{ width: '100%', padding: '0.8rem', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff' }} />
                    </div>
                    <div>
                      <label style={{ display: 'block', marginBottom: '0.5rem', color: '#cbd5e1', fontSize: '0.85rem' }}>Role / Designation</label>
                      <input className="form-control" value={form.roleName || ''} onChange={e => setForm({...form, roleName: e.target.value})} placeholder="e.g., Software Engineering Intern" style={{ width: '100%', padding: '0.8rem', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff' }} />
                    </div>
                    <div style={{ gridColumn: '1 / -1' }}>
                      <label style={{ display: 'block', marginBottom: '0.5rem', color: '#cbd5e1', fontSize: '0.85rem' }}>Key Technologies / Tools Used</label>
                      <input className="form-control" value={form.keyTech || ''} onChange={e => setForm({...form, keyTech: e.target.value})} placeholder="e.g., React, Node, AWS" style={{ width: '100%', padding: '0.8rem', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff' }} />
                    </div>
                  </div>
                )}

                {form.selectedTemplate === 'sit_report' && (
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', background: 'rgba(236, 72, 153, 0.05)', padding: '1rem', borderRadius: '12px', border: '1px solid rgba(236, 72, 153, 0.2)' }}>
                    <div>
                      <label style={{ display: 'block', marginBottom: '0.5rem', color: '#cbd5e1', fontSize: '0.85rem' }}>Lab Name</label>
                      <input className="form-control" value={form.labName || ''} onChange={e => setForm({...form, labName: e.target.value})} placeholder="e.g., DBMS Lab, Data Structures Lab" style={{ width: '100%', padding: '0.8rem', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff' }} />
                    </div>
                    <div>
                      <label style={{ display: 'block', marginBottom: '0.5rem', color: '#cbd5e1', fontSize: '0.85rem' }}>Experiment Number</label>
                      <input className="form-control" value={form.expNumber || ''} onChange={e => setForm({...form, expNumber: e.target.value})} placeholder="e.g., Experiment 1" style={{ width: '100%', padding: '0.8rem', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff' }} />
                    </div>
                  </div>
                )}
              </div>

              {/* Persona Section */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <label style={{ color: '#cbd5e1', fontSize: '0.9rem', fontWeight: '600' }}>
                    Context Persona (Who are you?) <br/>
                    <span style={{color: '#94a3b8', fontSize: '0.8rem', fontWeight: 'normal'}}>AI will auto-infer Tone, Style & Audience</span>
                  </label>
                  <motion.button 
                    whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                    onClick={generatePersonas} 
                    disabled={isGeneratingPersonas}
                    style={{ background: 'rgba(236, 72, 153, 0.1)', border: '1px solid rgba(236, 72, 153, 0.3)', borderRadius: '8px', padding: '0.5rem 1rem', color: '#fbcfe8', fontSize: '0.8rem', cursor: isGeneratingPersonas ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', gap: '0.4rem' }}
                  >
                    <Sparkles size={14} /> {isGeneratingPersonas ? 'Generating...' : 'Auto-Suggest'}
                  </motion.button>
                </div>
                
                <AnimatePresence>
                  {personaSuggestions.length > 0 && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                      {personaSuggestions.map((p, i) => (
                        <motion.div 
                          key={i} 
                          whileHover={{ x: 5, backgroundColor: 'rgba(236, 72, 153, 0.15)' }}
                          onClick={() => { setForm({...form, contextPersona: p}); setPersonaSuggestions([]); }}
                          style={{ background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(236, 72, 153, 0.2)', padding: '0.8rem 1rem', borderRadius: '8px', fontSize: '0.85rem', color: '#cbd5e1', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                        >
                          <Plus size={14} color="#ec4899" /> {p}
                        </motion.div>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>

                <textarea 
                  className="form-control" 
                  value={form.contextPersona || ''} 
                  onChange={e => setForm({...form, contextPersona: e.target.value})} 
                  placeholder="e.g., I am a PhD student in BioTech writing my final dissertation chapter..." 
                  style={{ width: '100%', padding: '1rem', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', color: '#fff', height: '170px', resize: 'none', transition: 'border 0.3s' }} 
                  onFocus={e => e.target.style.borderColor = '#ec4899'} onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
                />
              </div>

              {/* Toggles */}
              <div style={{ gridColumn: '1 / -1', background: 'rgba(255,255,255,0.02)', padding: '1.5rem', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.05)' }}>
                <h4 style={{ marginTop: 0, marginBottom: '1.5rem', color: '#f8fafc', fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Settings size={18} color="#94a3b8" /> Document Formatting & Specs</h4>
                
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
                  <div>
                    <label style={{ display: 'block', marginBottom: '0.5rem', color: '#cbd5e1' }}>Content Length / Depth</label>
                    <select className="form-control" value={form.contentLength || 'Standard'} onChange={e => setForm({...form, contentLength: e.target.value})} style={{ width: '100%', padding: '0.8rem', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff' }}>
                      <option value="Short">Short (3-4 Chapters, Concise)</option>
                      <option value="Standard">Standard (5-7 Chapters, Balanced)</option>
                      <option value="Detailed">Detailed (8-12 Chapters, In-Depth Analysis)</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', marginBottom: '0.5rem', color: '#cbd5e1' }}>Citation Style</label>
                    <select className="form-control" value={form.citationStyle || 'IEEE'} onChange={e => setForm({...form, citationStyle: e.target.value})} style={{ width: '100%', padding: '0.8rem', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff' }}>
                      <option value="IEEE">IEEE (Numbered)</option>
                      <option value="APA">APA (Author-Date)</option>
                      <option value="MLA">MLA (Author-Page)</option>
                      <option value="Harvard">Harvard Format</option>
                      <option value="Chicago">Chicago Style</option>
                    </select>
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                  <label style={{ color: '#cbd5e1', fontWeight: 'bold' }}>Additional Features</label>
                  <button 
                    onClick={() => {
                      const allChecked = form.includeAbstract && form.includeTOC && form.includeBibliography && form.includeDiagrams;
                      setForm({
                        ...form,
                        includeAbstract: !allChecked,
                        includeTOC: !allChecked,
                        includeBibliography: !allChecked,
                        includeDiagrams: !allChecked
                      });
                    }}
                    style={{ background: 'rgba(236,72,153,0.1)', color: '#ec4899', border: '1px solid rgba(236,72,153,0.3)', borderRadius: '6px', padding: '0.3rem 0.8rem', fontSize: '0.85rem', cursor: 'pointer', fontWeight: 'bold' }}
                  >
                    {form.includeAbstract && form.includeTOC && form.includeBibliography && form.includeDiagrams ? 'Uncheck All' : 'Check All'}
                  </button>
                </div>
                
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                  {[
                    { key: 'includeAbstract', label: 'Include Executive Summary (Abstract)' },
                    { key: 'includeTOC', label: 'Auto-Generate Table of Contents' },
                    { key: 'includeBibliography', label: 'Generate Bibliography & Citations' },
                    { key: 'includeDiagrams', label: 'Include AI Generated Flowcharts/Diagrams' }
                  ].map(toggle => (
                    <label key={toggle.key} style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', cursor: 'pointer', color: form[toggle.key] ? '#fff' : '#cbd5e1', background: form[toggle.key] ? 'rgba(236,72,153,0.1)' : 'rgba(0,0,0,0.2)', padding: '0.8rem', borderRadius: '8px', border: form[toggle.key] ? '1px solid rgba(236,72,153,0.4)' : '1px solid rgba(255,255,255,0.05)', transition: 'all 0.2s', fontSize: '0.95rem' }}>
                      <input 
                        type="checkbox" 
                        checked={!!form[toggle.key]} 
                        onChange={e => setForm({...form, [toggle.key]: e.target.checked})} 
                        style={{ width: '18px', height: '18px', accentColor: '#ec4899', cursor: 'pointer' }}
                      />
                      {toggle.label}
                    </label>
                  ))}
                </div>
              </div>

              <div style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'flex-end', marginTop: '1rem' }}>
                <motion.button 
                  whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                  onClick={handleStep1Next} 
                  style={{ background: 'linear-gradient(135deg, #ec4899, #8b5cf6)', color: 'white', padding: '1rem 2.5rem', borderRadius: '100px', border: 'none', cursor: 'pointer', fontWeight: 'bold', fontSize: '1.05rem', display: 'flex', alignItems: 'center', gap: '0.5rem', boxShadow: '0 10px 25px -5px rgba(236, 72, 153, 0.4)' }}
                >
                  Next: Build Outline <ArrowRight size={18} />
                </motion.button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div style={{ minHeight: '400px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#f8fafc' }}><Layers size={24} color="#3b82f6" /> AI Outline Builder</h3>
                <span style={{ fontSize: '0.9rem', background: 'rgba(59, 130, 246, 0.1)', border: '1px solid rgba(59, 130, 246, 0.3)', color: '#93c5fd', padding: '0.3rem 0.8rem', borderRadius: '100px' }}>{extractedChapters.length} Chapters Generated</span>
              </div>

              {isExtracting ? (
                <div style={{ textAlign: 'center', padding: '4rem 1rem', color: '#94a3b8', background: 'rgba(0,0,0,0.2)', borderRadius: '16px', border: '1px dashed rgba(255,255,255,0.1)' }}>
                  <div className="spinner" style={{ width: '48px', height: '48px', borderTop: '3px solid #3b82f6', borderRight: '3px solid rgba(59,130,246,0.2)', borderBottom: '3px solid rgba(59,130,246,0.2)', borderLeft: '3px solid rgba(59,130,246,0.2)', borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '0 auto 1.5rem' }}></div>
                  <p style={{ fontSize: '1.1rem', color: '#e2e8f0' }}>Analyzing topic structure...</p>
                  <p style={{ fontSize: '0.9rem', marginTop: '0.5rem' }}>Synthesizing optimal academic flow from multi-agent consensus</p>
                </div>
              ) : (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                  <div style={{ background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(59,130,246,0.3)', borderRadius: '12px', padding: '0.5rem', marginBottom: '2rem', display: 'flex', gap: '0.5rem', boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.2)' }}>
                    <input 
                      value={refineQuery}
                      onChange={e => setRefineQuery(e.target.value)}
                      placeholder="Instruct AI: Add a chapter on historical context..." 
                      style={{ flex: 1, background: 'transparent', border: 'none', color: '#fff', outline: 'none', padding: '0.8rem 1rem', fontSize: '0.95rem' }}
                      onKeyDown={e => e.key === 'Enter' && handleRefineOutline()}
                    />
                    <motion.button 
                      whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                      onClick={handleRefineOutline} disabled={!refineQuery} 
                      style={{ background: 'rgba(59,130,246,0.2)', color: '#bfdbfe', border: '1px solid rgba(59,130,246,0.4)', padding: '0 1.5rem', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 'bold' }}
                    >
                      <Sparkles size={16} /> Refine Outline
                    </motion.button>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {extractedChapters.map((chapter, idx) => (
                      <OutlineCard 
                        key={chapter.id} 
                        chapter={chapter} 
                        index={idx} 
                        onUpdate={handleUpdateChapter}
                        onDelete={handleDeleteChapter}
                        onExpand={handleExpandChapter}
                      />
                    ))}
                  </div>

                  <div style={{ marginTop: '1.5rem', textAlign: 'center' }}>
                    <motion.button 
                      whileHover={{ backgroundColor: 'rgba(255,255,255,0.05)', borderColor: 'rgba(255,255,255,0.3)' }}
                      onClick={() => setExtractedChapters([...extractedChapters, { id: Date.now(), unit: 'New Chapter', num: extractedChapters.length + 1, text: 'Description...', included: true }])} 
                      style={{ background: 'transparent', border: '1px dashed rgba(255,255,255,0.2)', color: '#cbd5e1', padding: '1rem 2rem', borderRadius: '12px', cursor: 'pointer', width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', transition: 'all 0.2s' }}
                    >
                      <Plus size={18} /> Add Custom Chapter
                    </motion.button>
                  </div>
                </motion.div>
              )}

              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '3rem' }}>
                <motion.button whileHover={{ scale: 1.05 }} onClick={() => setStep(1)} style={{ background: 'rgba(255,255,255,0.05)', color: '#cbd5e1', padding: '0.8rem 2rem', borderRadius: '100px', border: '1px solid rgba(255,255,255,0.1)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <ArrowLeft size={16} /> Back
                </motion.button>
                <motion.button 
                  whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                  onClick={() => setStep(3)} disabled={isExtracting || extractedChapters.length === 0} 
                  style={{ background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)', color: 'white', padding: '0.8rem 2.5rem', borderRadius: '100px', border: 'none', cursor: 'pointer', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '0.5rem', boxShadow: '0 10px 25px -5px rgba(59, 130, 246, 0.4)' }}
                >
                  Next: Final Review <ArrowRight size={16} />
                </motion.button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div>
              <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
                <h3 style={{ fontSize: '1.8rem', color: '#f8fafc', marginBottom: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                  <CheckCircle color="#10b981" /> Ready for AI Synthesis
                </h3>
                <p style={{ color: '#94a3b8', maxWidth: '600px', margin: '0 auto', lineHeight: '1.6' }}>
                  AssignAI will now deploy multiple intelligent agents to research, draft, format, and synthesize your complete professional report using the verified outline.
                </p>
              </div>
              
              <div style={{ background: 'linear-gradient(180deg, rgba(16, 185, 129, 0.05) 0%, rgba(0,0,0,0.2) 100%)', border: '1px solid rgba(16, 185, 129, 0.2)', borderRadius: '16px', padding: '2rem', marginBottom: '3rem', position: 'relative', overflow: 'hidden' }}>
                <div style={{ position: 'absolute', top: '-50px', right: '-50px', width: '200px', height: '200px', background: '#10b981', filter: 'blur(100px)', opacity: 0.1, borderRadius: '50%' }} />
                
                <h4 style={{ marginTop: 0, marginBottom: '1.5rem', color: '#a7f3d0', fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <FileText size={18} /> Final Document Structure
                </h4>
                <ul style={{ listStyleType: 'none', padding: 0, margin: 0, color: '#e2e8f0', display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
                  <li style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}><div style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#94a3b8' }}/> 📄 Cover Page</li>
                  {form.includeAbstract !== false && <li style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}><div style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#94a3b8' }}/> 📝 Executive Summary (Abstract)</li>}
                  {form.includeTOC !== false && <li style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}><div style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#94a3b8' }}/> 📑 Table of Contents</li>}
                  <li style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', color: '#34d399', fontWeight: 'bold' }}><div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10b981', boxShadow: '0 0 10px #10b981' }}/> 📚 {extractedChapters.length} Core Chapters</li>
                  {form.includeBibliography !== false && <li style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}><div style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#94a3b8' }}/> 📌 Bibliography ({form.citationStyle || 'IEEE'} Format)</li>}
                </ul>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
                <motion.button whileHover={{ scale: 1.05 }} onClick={() => setStep(2)} style={{ background: 'rgba(255,255,255,0.05)', color: '#cbd5e1', padding: 'clamp(0.8rem, 3vw, 1rem) clamp(1rem, 4vw, 2rem)', borderRadius: '100px', border: '1px solid rgba(255,255,255,0.1)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem', flex: '1 1 auto', justifyContent: 'center' }}>
                  <ArrowLeft size={16} /> Edit Outline
                </motion.button>
                <motion.button 
                  whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                  onClick={() => onComplete(extractedChapters)} 
                  style={{ background: 'linear-gradient(135deg, #10b981, #059669)', color: 'white', padding: 'clamp(1rem, 3vw, 1.2rem) clamp(1.5rem, 5vw, 3rem)', borderRadius: '100px', border: 'none', cursor: 'pointer', fontWeight: '900', fontSize: 'clamp(1rem, 4vw, 1.2rem)', display: 'flex', alignItems: 'center', gap: '0.8rem', boxShadow: '0 15px 30px -10px rgba(16, 185, 129, 0.5)', flex: '1 1 auto', justifyContent: 'center' }}
                >
                  <Sparkles fill="#fff" size={20} /> Deploy Generation Engine
                </motion.button>
              </div>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
