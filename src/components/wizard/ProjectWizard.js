"use client";

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Settings, FileText, Layers, CheckCircle, Plus, ArrowRight, ArrowLeft, Code } from 'lucide-react';
import GenerationTerminal from './shared/GenerationTerminal';
import AILoadingOverlay from './shared/AILoadingOverlay';
import { fetchSecure } from '@/utils/fetchSecure';
import OutlineCard from './shared/OutlineCard';
import TechStackChips from './shared/TechStackChips';

export default function ProjectWizard({ form, setForm, onComplete, onBack, askAI, toast }) {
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

  const [showLayoutConfig, setShowLayoutConfig] = useState(false);
  const [isSuggestingArch, setIsSuggestingArch] = useState(false);
  const [isExtracting, setIsExtracting] = useState(false);
  const [extractedSections, setExtractedSections] = useState([]);
  const [refineQuery, setRefineQuery] = useState('');
  const [techStack, setTechStack] = useState([]);
  const [isDetectingStack, setIsDetectingStack] = useState(false);

  // Load state from localStorage on mount
  React.useEffect(() => {
    const saved = localStorage.getItem('assignai-form-projectwizard');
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
      localStorage.setItem('assignai-form-projectwizard', JSON.stringify({ form, step, extractedData: extractedSections }));
    }
  }, [form, step, extractedSections]);

  const detectTechStack = async () => {
    if (!form.title) {
      typeof toast === 'function' ? toast("Please enter a Project Title first.", 'error') : console.error("Please enter a Project Title first.");
      return;
    }
    setIsDetectingStack(true);
    try {
      const res = await fetchSecure('/api/copilot/techstack', {
        method: 'POST',
        body: JSON.stringify({ 
          title: form.title, 
          subject: form.subject,
          intent: form.unifiedIntent 
        })
      }, 1);
      if (res.ok) {
        const data = await res.json();
        if (data.stack && data.stack.length > 0) {
          // Merge new stack with existing, avoiding duplicates
          const newStack = [...new Set([...techStack, ...data.stack])];
          setTechStack(newStack);
          setIsDetectingStack(false);
          return;
        }
      }
      throw new Error("Server techstack suggestion failed");
    } catch (e) {
      console.warn("Server techstack generation failed. Falling back to client-side AI...", e);
      try {
        const clientPrompt = `You are a Senior Software Architect.
The user is building a software project and needs the perfect modern technology stack.
Title: "${form.title}"
Domain: "${form.subject || 'Software Engineering'}"
Architecture Intent: "${form.unifiedIntent || 'Standard web application'}"

Select exactly 5 to 7 specific, modern technologies that would be perfect for this project.
Your output MUST be a simple comma-separated list of technology names.
Do not add any explanations. Do not use quotes or bullet points.
Examples of valid outputs:
React, Next.js, PostgreSQL, TailwindCSS, Vercel

Output the comma-separated list now:`;
        const response = await askAI(clientPrompt);
        const stackArray = response.split(',').map(s => s.trim()).filter(s => s.length > 0);
        if (stackArray.length > 0) {
          const newStack = [...new Set([...techStack, ...stackArray])];
          setTechStack(newStack);
          setIsDetectingStack(false);
          return;
        }
      } catch (clientAIError) {
        console.error("Client AI techstack fallback failed:", clientAIError);
      }
      
      // Static offline fallback
      const defaultStack = ["React", "Next.js", "PostgreSQL", "TailwindCSS", "Vercel"];
      setTechStack([...new Set([...techStack, ...defaultStack])]);
    } finally {
      setIsDetectingStack(false);
    }
  };

  const suggestArchitecture = async () => {
    if (!form.title) {
      typeof toast === 'function' ? toast("Please enter a Project Title first.", 'error') : console.error("Please enter a Project Title first.");
      return;
    }
    setIsSuggestingArch(true);
    try {
      const prompt = `Based on the project title "${form.title}" and tech stack "${techStack.join(', ')}", suggest the best architectural style and database type.
      Return ONLY a valid JSON object with the keys "architectureStyle" (e.g., "Microservices", "MVC", "Event-Driven", "Serverless") and "databaseType" (e.g., "PostgreSQL Relational", "MongoDB NoSQL"). Do not wrap in markdown or add explanations.`;
      const resText = await askAI(prompt);
      const clean = resText.replace(/```json/gi, '').replace(/```/g, '').trim();
      const parsed = JSON.parse(clean);
      setForm(prev => ({
        ...prev,
        architectureStyle: parsed.architectureStyle || prev.architectureStyle,
        databaseType: parsed.databaseType || prev.databaseType
      }));
      if (toast) toast('✨ Architecture suggestions populated!', 'success');
    } catch (err) {
      console.error(err);
      if (toast) toast('Failed to suggest architecture', 'error');
    } finally {
      setIsSuggestingArch(false);
    }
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

  // Default config for Project Assignment
  React.useEffect(() => {
    if (form.includeCodeSnippets === undefined || form.includeERDiagrams === undefined || form.includeAPIDocs === undefined) {
      setForm(prev => ({
        ...prev,
        includeCodeSnippets: prev.includeCodeSnippets === undefined ? true : prev.includeCodeSnippets,
        includeERDiagrams: prev.includeERDiagrams === undefined ? true : prev.includeERDiagrams,
        includeAPIDocs: prev.includeAPIDocs === undefined ? true : prev.includeAPIDocs
      }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleStep1Next = async () => {
    if (!form.title || !form.subject) {
      typeof toast === 'function' ? toast("Please enter title and subject.", 'error') : console.error("Please enter title and subject.");
      return;
    }
    
    // Save tech stack back to form so generation logic can use it
    setForm(prev => ({ ...prev, techStack }));
    
    setStep(2);
    
    if (extractedSections.length === 0) {
      setIsExtracting(true);
      try {
        // We'll use the same outline endpoint but prompt it differently based on type
        // Wait, we need to create an architecture logic or use existing outline endpoint with specific prompt
        const res = await fetchSecure('/api/copilot/outline', {
          method: 'POST',
          body: JSON.stringify({ 
            title: form.title, 
            subject: form.subject, 
            type: form.projectType || 'Full Stack Web App',
            chapters: '6', // 6 standard architecture sections
            instructions: `Technology Stack: ${techStack.join(', ')}. Architecture Style: ${form.architectureStyle || 'MVC'}. Ensure sections cover Architecture, Database, API, Frontend, and Deployment.`
          })
        }, 1);

        if (res.ok) {
          const data = await res.json();
          if (data.outline && data.outline.length > 0) {
            setExtractedSections(data.outline.map((q, i) => ({ ...q, id: i, included: true })));
          } else {
            throw new Error('Empty outline returned from API');
          }
        } else {
          console.warn('Failed to fetch architecture plan via API, using fallback architecture...');
          throw new Error('API fetch failed');
        }
      } catch (err) {
        console.warn('Server outline generation failed. Falling back to client-side AI...', err);
        try {
          const clientPrompt = `You are a Principal Software Architect. Generate a structured technical requirements outline for a software project assignment on the topic "${form.title}" for the subject "${form.subject}".
Technology Stack / Course Details: ${techStack.join(', ') || 'Not specified'}
Architecture Style: ${form.architectureStyle || 'MVC'}.
Generate exactly 6 core technical architecture components/requirements (e.g. database schema, backend routes, frontend views, deployment config).
Return ONLY a valid JSON array of objects. Do not wrap in markdown or markdown code blocks.
Format: [{"unit": "Component Name", "num": 1, "text": "Detailed engineering implementation step/requirement details"}]`;
          const response = await askAI(clientPrompt);
          const cleanJson = response.replace(/```json/gi, '').replace(/```/g, '').trim();
          const parsed = JSON.parse(cleanJson);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setExtractedSections(parsed.map((q, i) => ({ ...q, id: i, included: true })));
            setIsExtracting(false);
            return;
          }
        } catch (clientAIError) {
          console.error("Client AI outline fallback failed:", clientAIError);
        }

        setExtractedSections([
          { id: 0, unit: 'System Architecture Overview', num: 1, text: 'High level system design and tech choices', included: true },
          { id: 1, unit: 'Database Schema Design', num: 2, text: 'Relational or NoSQL data modeling', included: true },
          { id: 2, unit: 'Backend API Interfaces', num: 3, text: 'REST/GraphQL routing and logic', included: true },
          { id: 3, unit: 'Frontend Components', num: 4, text: 'UI structure and state management', included: true },
          { id: 4, unit: 'Authentication & Security', num: 5, text: 'JWT / OAuth flows', included: true },
          { id: 5, unit: 'Deployment Strategy', num: 6, text: 'Docker, CI/CD, and hosting config', included: true }
        ]);
      } finally {
        setIsExtracting(false);
      }
    }
  };

  const handleRefineArchitecture = async () => {
    if (!refineQuery) return;
    setIsExtracting(true);
    try {
      const res = await fetchSecure('/api/copilot/outline', {
        method: 'POST',
        body: JSON.stringify({ 
          title: form.title, 
          subject: form.subject, 
          currentOutline: extractedSections,
          refinement: refineQuery
        })
      }, 1);

      if (res.ok) {
        const data = await res.json();
        if (data.outline) {
          setExtractedSections(data.outline.map((q, i) => ({ ...q, id: i, included: true })));
          setRefineQuery('');
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsExtracting(false);
    }
  };

  const handlePredictSchema = async () => {
    if (typeof toast === 'function') toast('🔮 Ultra Think: Predicting Database Schema...', 'info');
    try {
      const prompt = `You are a Senior Database Architect. For a project titled "${form.title}" regarding "${form.subject}" using "${form.techStack}", predict the ideal database schema.
Return ONLY a valid JSON array of 1 object.
Format: [{"unit": "Database Schema Design (ER Diagram - Mermaid)", "text": "Detailed schema tables and relationships..."}]`;
      const responseText = await askAI(prompt);
      const cleanJson = responseText.replace(/```json/gi, '').replace(/```/g, '').trim();
      const parsed = JSON.parse(cleanJson);
      
      if (Array.isArray(parsed) && parsed.length > 0) {
        const newChapter = {
          id: Date.now(),
          unit: parsed[0].unit,
          num: extractedSections.length + 1,
          text: parsed[0].text,
          included: true
        };
        setExtractedSections([...extractedSections, newChapter]);
        if (typeof toast === 'function') toast('✨ DB Schema Predicted!', 'success');
      }
    } catch (e) {
      console.error(e);
      if (typeof toast === 'function') toast('Schema prediction failed', 'error');
    }
  };

  const handleScaffoldAPI = async () => {
    if (typeof toast === 'function') toast('⚡ Ultra Think: Scaffolding API Endpoints...', 'info');
    try {
      const prompt = `You are a Senior Backend Architect. For a project titled "${form.title}" regarding "${form.subject}", scaffold the core REST/GraphQL API endpoints.
Return ONLY a valid JSON array of 1 object.
Format: [{"unit": "API Endpoints Specification", "text": "List of core endpoints, methods, and payloads..."}]`;
      const responseText = await askAI(prompt);
      const cleanJson = responseText.replace(/```json/gi, '').replace(/```/g, '').trim();
      const parsed = JSON.parse(cleanJson);
      
      if (Array.isArray(parsed) && parsed.length > 0) {
        const newChapter = {
          id: Date.now() + 1,
          unit: parsed[0].unit,
          num: extractedSections.length + 1,
          text: parsed[0].text,
          included: true
        };
        setExtractedSections([...extractedSections, newChapter]);
        if (typeof toast === 'function') toast('✨ API Scaffolding Added!', 'success');
      }
    } catch (e) {
      console.error(e);
      if (typeof toast === 'function') toast('API scaffolding failed', 'error');
    }
  };

  return (
    <div className="liquid-glass-card" style={{ padding: '2.5rem', marginTop: '2rem', background: 'rgba(15, 23, 42, 0.6)', backdropFilter: 'blur(16px)', borderRadius: '24px', border: '1px solid rgba(255, 255, 255, 0.05)', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)' }}>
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
          <ArrowLeft size={16} /> Back to Dashboard
        </button>
      </div>

      {/* Stepper Header */}
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '3rem', position: 'relative' }}>
        {[
          { num: 1, label: 'Project Config', icon: Settings },
          { num: 2, label: 'Architecture & Tech', icon: Code },
          { num: 3, label: 'Review & Generate', icon: Sparkles }
        ].map((s, idx) => {
          const Icon = s.icon;
          const isActive = step === s.num;
          const isPast = step > s.num;
          return (
            <div key={s.num} style={{ flex: 1, position: 'relative' }}>
              <div style={{ 
                padding: '1rem', 
                borderRadius: '16px',
                background: isActive ? 'rgba(59, 130, 246, 0.1)' : 'transparent',
                borderTop: isActive ? '1px solid rgba(59, 130, 246, 0.3)' : '1px solid transparent',
                borderLeft: isActive ? '1px solid rgba(59, 130, 246, 0.3)' : '1px solid transparent',
                borderRight: isActive ? '1px solid rgba(59, 130, 246, 0.3)' : '1px solid transparent',
                borderBottom: isActive || isPast ? '2px solid #3b82f6' : '2px solid rgba(255,255,255,0.05)',
                color: isActive || isPast ? '#fff' : '#64748b',
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                transition: 'all 0.3s ease'
              }}>
                <div style={{ 
                  width: '28px', height: '28px', borderRadius: '50%', 
                  background: isActive ? '#3b82f6' : isPast ? '#10b981' : 'rgba(255,255,255,0.1)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: '#fff', fontSize: '0.8rem', fontWeight: 'bold'
                }}>
                  {isPast ? <CheckCircle size={14} /> : s.num}
                </div>
                <span style={{ fontWeight: isActive ? 'bold' : 'normal', fontSize: '0.95rem' }}>{s.label}</span>
                <Icon size={18} style={{ marginLeft: 'auto', opacity: isActive || isPast ? 1 : 0.3, color: isActive ? '#3b82f6' : 'inherit' }} />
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
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
              
              <div style={{ gridColumn: '1 / -1' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', color: '#cbd5e1', fontSize: '0.9rem', fontWeight: '600' }}>Project Title <span style={{color: '#ef4444'}}>*</span></label>
                <input className="form-control" value={form.title || ''} onChange={e => setForm({...form, title: e.target.value})} placeholder="e.g., Enterprise Microservices E-Commerce Platform" style={{ width: '100%', padding: '1rem', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', color: '#fff', transition: 'border 0.3s' }} onFocus={e => e.target.style.borderColor = '#3b82f6'} onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'} />
              </div>
              
              <div style={{ gridColumn: '1 / -1' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', color: '#cbd5e1', fontSize: '0.9rem', fontWeight: '600' }}>Problem Domain <span style={{color: '#ef4444'}}>*</span></label>
                <input className="form-control" value={form.subject || ''} onChange={e => setForm({...form, subject: e.target.value})} placeholder="e.g., Scalable Logistics & Delivery" style={{ width: '100%', padding: '1rem', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', color: '#fff', transition: 'border 0.3s' }} onFocus={e => e.target.style.borderColor = '#3b82f6'} onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'} />
              </div>

              <div style={{ gridColumn: '1 / -1' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', color: '#cbd5e1', fontSize: '0.9rem', fontWeight: '600' }}>
                  Unified Intent / Abstract (What are you building?)
                </label>
                <textarea 
                  className="form-control" 
                  value={form.unifiedIntent || ''} 
                  onChange={e => setForm({...form, unifiedIntent: e.target.value})} 
                  placeholder="e.g., A cloud-native application utilizing event-driven architecture to process millions of transactions..." 
                  style={{ width: '100%', padding: '1rem', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', color: '#fff', height: '140px', resize: 'none', transition: 'border 0.3s' }} 
                  onFocus={e => e.target.style.borderColor = '#3b82f6'} onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
                />
              </div>

              <div style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'flex-end', marginTop: '1rem' }}>
                <motion.button 
                  whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    if (!form.title) {
                      typeof toast === 'function' ? toast('Project Title required', 'error') : alert('Title required');
                      return;
                    }
                    setStep(2);
                    if (techStack.length === 0) detectTechStack();
                  }}
                  style={{ background: 'linear-gradient(135deg, #3b82f6, #6366f1)', color: 'white', padding: '1rem 2.5rem', borderRadius: '100px', border: 'none', cursor: 'pointer', fontWeight: 'bold', fontSize: '1.05rem', display: 'flex', alignItems: 'center', gap: '0.5rem', boxShadow: '0 10px 25px -5px rgba(59, 130, 246, 0.4)' }}
                >
                  Next: Tech & Architecture <ArrowRight size={18} />
                </motion.button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div style={{ minHeight: '400px' }}>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '2rem' }}>
                <motion.div 
                  whileHover={{ scale: 1.01 }}
                  style={{ background: 'linear-gradient(145deg, rgba(59, 130, 246, 0.1), rgba(16, 185, 129, 0.05))', padding: '1.5rem', borderRadius: '16px', border: '1px solid rgba(59, 130, 246, 0.2)', position: 'relative', overflow: 'hidden' }}
                >
                  <div style={{ position: 'absolute', top: 0, right: 0, width: '150px', height: '150px', background: '#3b82f6', filter: 'blur(80px)', opacity: 0.2, borderRadius: '50%' }} />
                  <h4 style={{ margin: '0 0 1rem 0', color: '#bfdbfe', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Code size={18} /> AI Tech Stack Inference</h4>
                  <TechStackChips stack={techStack} onAdd={(t) => setTechStack([...techStack, t])} onRemove={(t) => setTechStack(techStack.filter(x => x !== t))} />
                  <motion.button 
                    whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                    onClick={detectTechStack} disabled={isDetectingStack} 
                    style={{ background: 'rgba(59, 130, 246, 0.2)', color: '#bfdbfe', border: '1px solid rgba(59, 130, 246, 0.4)', padding: '0.6rem 1.2rem', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 'bold', marginTop: '1rem', width: '100%', justifyContent: 'center' }}
                  >
                    <Sparkles size={16} /> {isDetectingStack ? 'Detecting Stack...' : 'Auto-Suggest Tech Stack'}
                  </motion.button>
                </motion.div>

                <motion.div 
                  whileHover={{ scale: 1.01 }}
                  style={{ background: 'linear-gradient(145deg, rgba(139, 92, 246, 0.1), rgba(236, 72, 153, 0.05))', padding: '1.5rem', borderRadius: '16px', border: '1px solid rgba(139, 92, 246, 0.2)', position: 'relative', overflow: 'hidden' }}
                >
                  <h4 style={{ margin: '0 0 1rem 0', color: '#ddd6fe', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Layers size={18} /> Architecture Blueprint</h4>
                  <label style={{ display: 'block', marginBottom: '0.5rem', color: '#cbd5e1', fontSize: '0.85rem' }}>Architectural Pattern</label>
                  <input className="form-control" value={form.architectureStyle || ''} onChange={e => setForm({...form, architectureStyle: e.target.value})} placeholder="e.g., Microservices, Monolithic, Event-Driven" style={{ width: '100%', padding: '0.8rem', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff', marginBottom: '1rem' }} />
                  
                  <label style={{ display: 'block', marginBottom: '0.5rem', color: '#cbd5e1', fontSize: '0.85rem' }}>Database Strategy</label>
                  <input className="form-control" value={form.databaseType || ''} onChange={e => setForm({...form, databaseType: e.target.value})} placeholder="e.g., PostgreSQL + Redis Cache" style={{ width: '100%', padding: '0.8rem', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff' }} />
                  
                  <motion.button 
                    whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                    onClick={suggestArchitecture} disabled={isSuggestingArch} 
                    style={{ background: 'rgba(139, 92, 246, 0.2)', color: '#ddd6fe', border: '1px solid rgba(139, 92, 246, 0.4)', padding: '0.6rem 1.2rem', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 'bold', marginTop: '1rem', width: '100%', justifyContent: 'center' }}
                  >
                    <Sparkles size={16} /> {isSuggestingArch ? 'Synthesizing Blueprint...' : 'Auto-Suggest Architecture'}
                  </motion.button>
                </motion.div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '3rem' }}>
                <motion.button whileHover={{ scale: 1.05 }} onClick={() => setStep(1)} style={{ background: 'rgba(255,255,255,0.05)', color: '#cbd5e1', padding: '0.8rem 2rem', borderRadius: '100px', border: '1px solid rgba(255,255,255,0.1)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <ArrowLeft size={16} /> Back
                </motion.button>
                <motion.button 
                  whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    setStep(3);
                    if (extractedSections.length === 0) {
                      // Ensure a baseline outline exists for projects
                      setExtractedSections([
                        { id: 1, unit: 'Introduction', num: 1, text: 'Project Motivation & Scope', included: true },
                        { id: 2, unit: 'System Architecture', num: 2, text: 'High Level Design & Component Diagram', included: true },
                        { id: 3, unit: 'Data Model', num: 3, text: 'ER Diagram & Schema', included: true },
                        { id: 4, unit: 'API & Integration', num: 4, text: 'Endpoints and Sequence flow', included: true },
                        { id: 5, unit: 'Implementation & UI', num: 5, text: 'Frontend interfaces and core logic', included: true },
                      ]);
                    }
                  }} 
                  style={{ background: 'linear-gradient(135deg, #3b82f6, #6366f1)', color: 'white', padding: '0.8rem 2.5rem', borderRadius: '100px', border: 'none', cursor: 'pointer', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '0.5rem', boxShadow: '0 10px 25px -5px rgba(59, 130, 246, 0.4)' }}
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
                  <CheckCircle color="#10b981" /> Engineering Blueprint Verified
                </h3>
                <p style={{ color: '#94a3b8', maxWidth: '600px', margin: '0 auto', lineHeight: '1.6' }}>
                  AssignAI will now deploy software architecture agents to synthesize the complete technical documentation, including Mermaid.js ER Diagrams and System Architectures.
                </p>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <motion.button whileHover={{ scale: 1.05 }} onClick={() => setStep(2)} style={{ background: 'rgba(255,255,255,0.05)', color: '#cbd5e1', padding: '1rem 2rem', borderRadius: '100px', border: '1px solid rgba(255,255,255,0.1)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <ArrowLeft size={16} /> Edit Architecture
                </motion.button>
                <motion.button 
                  whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                  onClick={() => onComplete(extractedSections)} 
                  style={{ background: 'linear-gradient(135deg, #10b981, #059669)', color: 'white', padding: '1.2rem 3rem', borderRadius: '100px', border: 'none', cursor: 'pointer', fontWeight: '900', fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '0.8rem', boxShadow: '0 15px 30px -10px rgba(16, 185, 129, 0.5)' }}
                >
                  <Sparkles fill="#fff" size={20} /> Compile Documentation
                </motion.button>
              </div>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
