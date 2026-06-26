"use client";

import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import dynamic from 'next/dynamic';
import { fetchSecure } from '@/utils/fetchSecure';
import { createClient } from '@/utils/supabase/client';
import { Mail, Loader2, Download, Archive, Edit3, X, Check, Search, Filter, Cpu, Database, Eye, FileText } from 'lucide-react';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import { motion, AnimatePresence } from 'framer-motion';
import DOMPurify from 'dompurify';
import { get, set } from 'idb-keyval';
import LandingPage from '../components/landing/LandingPage';
import GuideBot from '../components/GuideBot';
import AuthModal from '../components/auth/AuthModal';
import ReportWizard from '../components/wizard/ReportWizard';
import ProjectWizard from '../components/wizard/ProjectWizard';
import QuestionWizard from '../components/wizard/QuestionWizard';
import GenerationTerminal from '../components/wizard/shared/GenerationTerminal';
import TemplateGallery from '../components/templates/TemplateGallery';
import DocumentEditor from '../components/editor/DocumentEditor';
import ModeHeader from '../components/landing/ModeHeader';
import TopicRelatedDocumentFlow from '../components/wizard/TopicRelatedDocumentFlow';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
console.log('RUNTIME SUPABASE URL:', supabaseUrl);
console.log('RUNTIME SUPABASE KEY:', supabaseAnonKey ? 'EXISTS' : 'MISSING');
const sb = createClient(supabaseUrl, supabaseAnonKey);

import { askAI } from '../utils/aiClient';
import { extractImageBase64 } from '../utils/fileParser';

const cleanHtmlContent = (html) => {
  if (!html) return '';
  let cleaned = html;

  // Strip DeepSeek thought blocks
  cleaned = cleaned.replace(/<think>[\s\S]*?<\/think>/gi, '');

  // Eliminate standard wrapper tokens
  cleaned = cleaned.replace(/\[?START_REPORT\]?/gi, '');
  cleaned = cleaned.replace(/\[?END_REPORT\]?/gi, '');

  // Strip typesetter self-assessments / confidence scores
  cleaned = cleaned.replace(/(?:\*\*|<strong>)?AI\s+Confidence\s+Score:\s*\d+%\s*(?:\*\*|<\/strong>)?/gi, '');
  cleaned = cleaned.replace(/(?:\*\*|<strong>)?Confidence\s+Score:\s*\d+%\s*(?:\*\*|<\/strong>)?/gi, '');

  // Remove markdown backticks if any leaked
  cleaned = cleaned.replace(/```html/gi, '').replace(/```/g, '');

  // Remove entire <pre> blocks or <blockquote> blocks containing box-drawing ASCII art
  cleaned = cleaned.replace(/<(pre|blockquote)[^>]*>([\s\S]*?)<\/\1>/gi, (match, tag, content) => {
    const hasAsciiArt = /[-=]{3,}/.test(content) && /(\+|\|)/.test(content);
    if (hasAsciiArt) {
      return ''; // Strip the entire block
    }
    return match;
  });

  // Also strip any stray line-level ASCII art that might not be in pre/blockquote
  const lines = cleaned.split('\n');
  const filtered = lines.filter(line => {
    const hasAsciiLine = /(\+[-=]{2,})|([-=]{2,}\+)/.test(line) || (/\|\s*v\s*\|/i.test(line)) || (/\|\s*\^\s*\|/i.test(line));
    return !hasAsciiLine;
  });

  return filtered.join('\n').trim();
};

const buildVisualPrompt = async (subject, questionText) => {
  try {
    const prompt = `You are a professional academic textbook illustrator.
I need a description of a technical schematic diagram, block diagram, or flowchart representing the following concept.
Subject Domain: ${subject}
Question/Topic: ${questionText}

Write a concise 1-sentence prompt for a text-to-image generator (like Stable Diffusion) describing this diagram.
CRITICAL:
1. Describe it as: "A high-quality, professional academic black-and-white or high-contrast schematic diagram on a solid white background, showing [specific visual components]."
2. Avoid any human faces, photorealism, or abstract concept art. It must look like a figure from a standard university textbook.
3. Keep the prompt under 35 words. Output ONLY the prompt text, no headers, no quotation marks, no explanations.`;
    const suggestedPrompt = await askAI(prompt);
    return suggestedPrompt.trim().replace(/^["']|["']$/g, '');
  } catch (err) {
    console.error("Failed to build visual prompt with AI, using fallback:", err);
    return `Professional academic style technical diagram. Subject: ${subject}. Topic: ${questionText.substring(0, 80)}`;
  }
};

export default function Home() {
  const [user, setUser] = useState(null);
  const [view, setView] = useState(() => {
    if (typeof window !== 'undefined') {
      return sessionStorage.getItem('assignai_view') || 'landing';
    }
    return 'landing';
  });

  useEffect(() => {
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('assignai_view', view);
    }
  }, [view]);
  const [theme, setTheme] = useState('dark');
  const [toasts, setToasts] = useState([]);
  const [savedReports, setSavedReports] = useState([]);
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [stats, setStats] = useState({ reports: 0, words: 0, emails: 0 });

  const loadReports = async () => {
    setIsLoadingData(true);
    try {
      const res = await fetchSecure('/api/reports');
      if (!res.ok) throw new Error('Failed to load reports');
      const data = await res.json();
      if (data.success && data.reports) {
        setSavedReports(data.reports);
      }
    } catch (e) {
      console.error('API load error', e);
    } finally {
      setIsLoadingData(false);
    }
  };

  useEffect(() => {
    if (user) {
      loadReports();
    } else {
      setIsLoadingData(false);
    }
  }, [view, user]);

  const saveReportToDB = async (repData) => {
    try {
      const res = await fetchSecure('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: form.title || 'Untitled Document',
          subject: form.subject || 'General',
          htmlContent: JSON.stringify(repData.answers || []),
          wordCount: repData.answers?.reduce((sum, a) => sum + String(a.answerHTML || '').replace(/<[^>]+>/g, '').split(/\s+/).length, 0) || 0
        })
      });
      if (!res.ok) throw new Error('API save failed');
      toast('Document auto-saved to cloud', 'success');
      loadReports();
    } catch (e) {
      console.error('Failed to save to Cloud', e);
      toast('Failed to auto-save document', 'error');
    }
  };

  const deleteReport = async (id) => {
    try {
      const res = await fetchSecure(`/api/reports?id=${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('API delete failed');
      toast('Report deleted successfully', 'success');
      loadReports();
    } catch (e) {
      console.error('Failed to delete', e);
      toast('Failed to delete report', 'error');
    }
  };

  // Dynamic import for the 3D Transition Scene
  const TransitionScene = useMemo(() => {
    return dynamic(() => import('../components/landing/Scene3D'), { ssr: false });
  }, []);

  const [authEmail, setAuthEmail] = useState('');
  const [authName, setAuthName] = useState('');
  const [authOtp, setAuthOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [loginType, setLoginType] = useState('login'); // 'login' or 'signup'
  const [includeImages, setIncludeImages] = useState(true);
  const [streamPreview, setStreamPreview] = useState('');
  const [wizardMode, setWizardMode] = useState('professional_report');
  const [isMounted, setIsMounted] = useState(false);
  const [isSplashActive, setIsSplashActive] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [layoutDensity, setLayoutDensity] = useState('standard'); // 'standard' or 'compact'
  const [isPolishing, setIsPolishing] = useState(false);
  const [showAnalyzer, setShowAnalyzer] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [isOptimizing, setIsOptimizing] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    const hasSeenSplash = sessionStorage.getItem('assignai_has_seen_splash');
    if (!hasSeenSplash) {
      const splashTimer = setTimeout(() => {
        setIsSplashActive(false);
        sessionStorage.setItem('assignai_has_seen_splash', 'true');
      }, 500);
      return () => clearTimeout(splashTimer);
    } else {
      setIsSplashActive(false);
    }
  }, []);

  /* ── THEME ── */
  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    document.documentElement.setAttribute('data-theme', next);
  };

  /* ── TOAST ── */
  const toast = useCallback((msg, type = 'info') => {
    const id = Date.now() + Math.random().toString(36).substring(2, 9);
    setToasts(t => [...t, { id, msg, type }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 4000);
  }, []);

  /* ── AUTH ── */

  useEffect(() => {
    const checkUser = async () => {
      const { data: { session } } = await sb.auth.getSession();
      if (session?.user) {
        setUser(session.user);
      }
      
      const { data: { subscription } } = sb.auth.onAuthStateChange((_event, currentSession) => {
        if (currentSession?.user) {
          setUser(currentSession.user);
        } else {
          setUser(null);
          // Only force auth view if they were trying to access protected areas
          if (view === 'dashboard' || view.startsWith('wizard')) {
            setView('auth');
            toast('Session expired. Please login again.', 'error');
          }
        }
      });
      return () => subscription?.unsubscribe();
    };
    checkUser();
  }, [view, toast]);

  const requestOtp = async () => {
    if (!authEmail.includes('@')) { toast('Enter a valid email address', 'error'); return; }
    setIsAuthenticating(true);
    try {
      const { error } = await sb.auth.signInWithOtp({
        email: authEmail,
        options: {
          data: { full_name: authName }
        }
      });
      
      if (error) throw error;
      setOtpSent(true);
      toast('Magic link sent to your email! You can also enter the OTP.', 'success');
    } catch (e) {
      if (e.message === 'Failed to fetch') {
        toast('Rate limit exceeded or invalid email. Please check your email format or try again later.', 'error');
      } else {
        toast(e.message || 'Network error', 'error');
      }
    }
    setIsAuthenticating(false);
  };

  const verifyOtp = async () => {
    if (authOtp.length !== 6) { toast('OTP must be 6 digits', 'error'); return; }
    setIsAuthenticating(true);
    try {
      const { data, error } = await sb.auth.verifyOtp({
        email: authEmail,
        token: authOtp,
        type: 'email'
      });
      
      if (error) throw error;
      
      if (data.user) {
        setUser(data.user);
        setView('transition');
        toast('Logged in successfully!', 'success');
        setTimeout(() => setView('dashboard'), 2500);
      }
    } catch (e) {
      toast(e.message || 'Invalid OTP', 'error');
    }
    setIsAuthenticating(false);
  };

  const signOut = async () => {
    await sb.auth.signOut();
    setUser(null);
    setView('landing');
    toast('Logged out successfully', 'success');
  };

  /* ── FETCH REAL STATS + REPORT HISTORY ── */
  useEffect(() => {
    if (!user?.id) return;

    const fetchReports = async () => {
      const { data, error } = await sb
        .from('reports')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching reports:', error);
        return;
      }

      if (data) {
        setSavedReports(data);
        setStats({
          reports: data.length,
          words: data.reduce((sum, r) => sum + (r.report_data?.word_count || 0), 0),
          emails: new Set(data.map(r => r.user_id)).size
        });
      }
      setIsLoadingData(false);
    };

    fetchReports();
  }, [user, view]);

  /* ── WIZARD STATE ── */
  const [wizStep, setWizStep] = useState(0);
  const INITIAL_FORM = {
    title: '', subject: 'Biology for Engineers', course: '', dept: 'ISE',
    inst: 'Siddaganga Institute of Technology, Tumakuru',
    contentLength: 'Medium',
    customInstructions: '',
    students: [{ name: '', roll: '' }],
    headerLeft: 'Academic year - 2025-26',
    headerRight: '',
    footerLeft: '',
    footerRight: 'Page <span class="pageNumber"></span>',
    fontFamily: 'Times New Roman'
  };
  const [form, setForm] = useState(INITIAL_FORM);
  const [magicTopic, setMagicTopic] = useState('');
  const [isMagicLoading, setIsMagicLoading] = useState(false);
  const [uploadedFile, setUploadedFile] = useState(null);
  const [isExtracting, setIsExtracting] = useState(false);
  const [extractStatus, setExtractStatus] = useState('');
  const [extractedQuestions, setExtractedQuestions] = useState([]);
  const [generating, setGenerating] = useState(false);
  const [genProgress, setGenProgress] = useState(0);
  const [showQNums, setShowQNums] = useState(true);
  const [showUnits, setShowUnits] = useState(true);
  const [docConfig, setDocConfig] = useState({
    marginTop: 35,
    marginBottom: 35,
    marginLeft: 15,
    marginRight: 15,
    fontSize: 12
  });

  // Upload UX Enhancements
  const [isDragging, setIsDragging] = useState(false);
  const [manualMode, setManualMode] = useState(false);
  const [manualQuestions, setManualQuestions] = useState('');

  const handleMagicFill = async () => {
    if (!magicTopic.trim()) { toast('Please enter a topic first!', 'error'); return; }
    setIsMagicLoading(true);
    try {
      const prompt = `Based on the loose topic "${magicTopic}", deduce the likely academic metadata for a college report. 
Return ONLY a valid JSON object (no markdown) with these exact keys: "title", "subject", "course", "dept".
For example, for "operating systems memory paging", title might be "Memory Paging and Virtual Memory", subject: "Operating Systems", course: "OS101", dept: "CSE". Make the guesses realistic.`;

      const jsonText = await askAI(prompt);
      const cleanJson = jsonText.replace(/```json/gi, '').replace(/```/g, '').trim();
      const parsed = JSON.parse(cleanJson);

      setForm(prev => ({
        ...prev,
        title: parsed.title || prev.title,
        subject: parsed.subject || prev.subject,
        course: parsed.course || prev.course,
        dept: parsed.dept || prev.dept
      }));
      toast('✨ Magic Fill Successful!', 'success');
      setMagicTopic('');
    } catch (err) {
      console.error(err);
      toast('Magic Fill failed, please try again.', 'error');
    } finally {
      setIsMagicLoading(false);
    }
  };
  const [genLogs, setGenLogs] = useState([]);
  const [report, setReport] = useState(null);

  /* ── LOCALSTORAGE AUTO-SAVE ── */
  useEffect(() => {
    const saved = localStorage.getItem('assignai-form');
    if (saved) {
      try {
        setForm({ ...INITIAL_FORM, ...JSON.parse(saved) });
      } catch { }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (form.title || form.subject) localStorage.setItem('assignai-form', JSON.stringify(form));
  }, [form]);

  const updateForm = (key, val) => setForm(f => ({ ...f, [key]: val }));
  const addStudent = () => setForm(f => ({ ...f, students: [...f.students, { name: '', roll: '' }] }));
  const removeStudent = (i) => setForm(f => ({ ...f, students: f.students.filter((_, idx) => idx !== i) }));
  const updateStudent = (i, key, val) => setForm(f => ({
    ...f, students: f.students.map((s, idx) => idx === i ? { ...s, [key]: val } : s)
  }));

  const startWizard = (mode = 'professional_report') => {
    setWizardMode(mode);
    setForm(f => ({ ...f, wizardMode: mode }));
    setView('mode_header');
    setWizStep(0);
    setReport(null);
    setGenLogs([]);
    setGenProgress(0);
    setShowQNums(mode === 'question_paper');
  };

  const handleSelectTemplate = (templateId) => {
    setForm(f => ({ ...f, selectedTemplate: templateId }));
    setView('wizard');
  };

  /* ── BATCH WIZARD STATE ── */
  const [batchStep, setBatchStep] = useState(0);
  const [batchMode, setBatchMode] = useState('question_paper');
  const [batchStudents, setBatchStudents] = useState([]);
  const [batchLogs, setBatchLogs] = useState([]);
  const [batchProgress, setBatchProgress] = useState(0);
  const [isBatchGenerating, setIsBatchGenerating] = useState(false);
  const [batchZipBlob, setBatchZipBlob] = useState(null);

  const startBatchWizard = () => { setView('batch-wizard'); setBatchStep(0); setBatchLogs([]); setBatchProgress(0); setBatchZipBlob(null); setBatchStudents([]); setBatchMode('question_paper'); };

  const startAdmin = () => { setView('admin'); };

  const handleCSVUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = ev.target.result;
      const lines = text.split('\n').filter(l => l.trim().length > 0);
      const students = lines.map((l, i) => {
        const parts = l.split(',');
        if (batchMode === 'professional_report') {
          return {
            id: i, // Added ID for selection tracking
            selected: true, // Default to selected
            name: parts[0]?.trim() || `Student ${i + 1}`,
            roll: parts[1]?.trim() || '',
            topic: parts[2]?.trim() || form.subject,
            instructions: parts[3]?.trim() || ''
          };
        } else if (batchMode === 'project_assignment') {
          return {
            id: i,
            selected: true,
            name: parts[0]?.trim() || `Student ${i + 1}`,
            roll: parts[1]?.trim() || '',
            projectIdea: parts[2]?.trim() || `${form.subject} Project`
          };
        } else {
          return { id: i, selected: true, name: parts[0]?.trim() || `Student ${i + 1}`, roll: parts[1]?.trim() || '' };
        }
      });
      setBatchStudents(students);
      setBatchStep(3.5); // New step for bulk selection
    };
    reader.readAsText(file);
  };

  const downloadCSVTemplate = () => {
    let csvContent = "";
    if (batchMode === 'professional_report') {
      csvContent = "Student Name,Roll Number,Topic,Custom Instructions\nJohn Doe,CS101,AI in Healthcare,Include recent 2024 statistics\nJane Smith,CS102,Blockchain Security,Focus on smart contract vulnerabilities";
    } else if (batchMode === 'project_assignment') {
      csvContent = "Student Name,Roll Number,Project Idea\nJohn Doe,CS101,Autonomous Drone Delivery System\nJane Smith,CS102,Smart Home IoT Network";
    } else {
      csvContent = "Student Name,Roll Number\nJohn Doe,CS101\nJane Smith,CS102";
    }
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `AssignAI_Template_${batchMode}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const startBatchGeneration = async () => {
    // Filter out unselected students
    const activeStudents = batchStudents.filter(s => s.selected !== false);

    if (!form.subject || !form.title || activeStudents.length === 0) {
      toast("Missing required details or no students selected", "error");
      return;
    }
    if (batchMode === 'question_paper' && extractedQuestions.length === 0) {
      toast("Missing extracted questions", "error");
      return;
    }

    setIsBatchGenerating(true);
    setBatchStep(4);
    setBatchLogs(["🚀 Starting High-Concurrency Batch Generation..."]);

    const zip = new JSZip();
    let completed = 0;
    
    // Concurrency Limit (Process 3 students simultaneously to avoid 1-hour waits)
    const CONCURRENCY = 3;
    const appendLog = (msg) => setBatchLogs(l => [...l.slice(-15), msg]);

    for (let i = 0; i < activeStudents.length; i += CONCURRENCY) {
      const chunk = activeStudents.slice(i, i + CONCURRENCY);
      appendLog(`[Batch] Processing chunk ${Math.floor(i/CONCURRENCY)+1}/${Math.ceil(activeStudents.length/CONCURRENCY)}...`);
      
      await Promise.all(chunk.map(async (student) => {
        appendLog(`⏳ Generating for ${student.name}...`);

        try {
          const answers = [];

        if (batchMode === 'question_paper') {
          for (let j = 0; j < extractedQuestions.length; j++) {
            const q = extractedQuestions[j];
            let rawHTML = '';
            let attempts = 0;
            let success = false;
            while (attempts < 3 && !success) {
              try {
                const res = await fetchSecure('/api/copilot/batch-generate', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${user?.token || ''}` },
                  body: JSON.stringify({
                    mode: 'question_paper',
                    studentName: student.name,
                    studentRoll: student.roll,
                    subject: form.subject,
                    questionText: q.text
                  })
                });

                if (!res.ok) throw new Error('Failed batch generation api call');
                const resData = await res.json();
                if (resData.success && resData.data) {
                  rawHTML = resData.data;
                  success = true;
                } else {
                  throw new Error("Answer too short or invalid");
                }
              } catch (e) {
                attempts++;
                if (attempts < 3) {
                  appendLog(`  ⚠️ Q${j + 1} failed. Retrying (${attempts}/3)...`);
                  await new Promise(r => setTimeout(r, 2000));
                }
              }
            }

            if (!success) {
              rawHTML = `<p><em>Failed to generate after 3 attempts.</em></p>`;
            }

            // Auto-generate diagram if requested and question mentions image/diagram
            let diagramHtml = '';
            const needsDiagram = includeImages && /diagram|architecture|flowchart|block\s*diagram|structure|draw|image|illustrate|sketch|figure|picture|table/i.test(q.text);
            if (needsDiagram) {
              let imgSrc = '';
              const visualPrompt = await buildVisualPrompt(form.subject || 'General Academic', q.text);

              try {
                const res = await fetchSecure('/api/copilot/image', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ prompt: visualPrompt })
                });
                if (res.ok) {
                  const data = await res.json();
                  if (data.base64) imgSrc = data.base64;
                }
              } catch (geminiErr) { console.warn('Gemini SVG Image API failed:', geminiErr); }

              if (!imgSrc) {
                try {
                  const res = await fetchSecure('/api/nvidia/image', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ prompt: visualPrompt })
                  });
                  if (res.ok) {
                    const data = await res.json();
                    if (data.base64) imgSrc = data.base64;
                  }
                } catch (nvidiaErr) { console.warn('NVIDIA Image API failed:', nvidiaErr); }
              }

              if (imgSrc) {
                diagramHtml = `<div style="text-align:center;margin:1rem 0"><img src="${imgSrc}" alt="Diagram" style="max-width:400px;width:100%;border:1px solid #ccc;border-radius:4px"/><p style="font-style:italic;font-size:10pt;color:#666">Fig: Illustration for ${q.text.substring(0, 40)}</p></div>`;
              }
            }

            answers.push({ ...q, num: j + 1, answerHTML: rawHTML + diagramHtml, wizardMode: 'question_paper' });
          }
        } else {
          // mode is professional_report or project_assignment
          let rawHTML = '';
          let attempts = 0;
          let success = false;
          while (attempts < 3 && !success) {
            try {
              const res = await fetchSecure('/api/copilot/batch-generate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${user?.token || ''}` },
                body: JSON.stringify({
                  mode: batchMode,
                  studentName: student.name,
                  studentRoll: student.roll,
                  subject: form.subject,
                  topic: student.topic,
                  instructions: student.instructions,
                  projectIdea: student.projectIdea
                })
              });

              if (!res.ok) throw new Error('Failed batch generation api call');
              
              const contentType = res.headers.get('content-type');
              if (contentType && contentType.includes('text/event-stream')) {
                const reader = res.body.getReader();
                const decoder = new TextDecoder();
                let accumulatedText = '';
                
                while (true) {
                  const { done, value } = await reader.read();
                  if (done) break;
                  const chunkStr = decoder.decode(value);
                  const lines = chunkStr.split('\n');
                  for (const line of lines) {
                    const trimmed = line.trim();
                    if (!trimmed || trimmed === 'data: [DONE]') continue;
                    if (trimmed.startsWith('data: ')) {
                      try {
                        const json = JSON.parse(trimmed.slice(6));
                        const content = json.choices?.[0]?.delta?.content || '';
                        accumulatedText += content;
                      } catch {}
                    }
                  }
                }
                rawHTML = accumulatedText;
                success = true;
              } else {
                const resData = await res.json();
                if (resData.success && resData.data) {
                  rawHTML = resData.data;
                  success = true;
                } else {
                  throw new Error("Answer too short or invalid");
                }
              }
            } catch (e) {
              attempts++;
              if (attempts < 3) {
                appendLog(`  ⚠️ Document generation failed. Retrying (${attempts}/3)...`);
                await new Promise(r => setTimeout(r, 2000));
              }
            }
          }

          if (!success) rawHTML = `<p><em>Failed to generate after 3 attempts.</em></p>`;

          answers.push({
            num: 1,
            text: batchMode === 'professional_report' ? student.topic : student.projectIdea,
            answerHTML: rawHTML,
            wizardMode: batchMode
          });
        }

        appendLog(`  - Compiling DOCX for ${student.name}...`);
        const docxResp = await fetchSecure('/api/export/docx', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            reportData: { ...form, students: [student] },
            answers
          })
        });

        if (!docxResp.ok) throw new Error("Failed to generate DOCX");
        const blob = await docxResp.blob();

        zip.file(`${student.roll}_${student.name.replace(/\s+/g, '_')}_Assignment.docx`, blob);
        
        appendLog(`  ✅ Finished ${student.name}`);
        
        if (user && form.saveToCloud) {
          try {
            await fetchSecure('/api/reports', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                course_name: form.subject || 'Unknown Course',
                assignment_title: form.title || 'Untitled Report',
                subject: `${form.subject} | Student: ${student.name}`,
                word_count: answers.reduce((acc, a) => acc + (a.answerHTML?.length || 0) / 6, 0),
                content: { answers, form, student }
              })
            });
          } catch(err2) { console.error("Could not backup to cloud:", err2); }
        }

      } catch (err) {
        appendLog(`❌ Error generating for ${student.name}: ${err.message}`);
      }

      completed++;
      setBatchProgress((completed / batchStudents.length) * 100);
      }));

      if (i + CONCURRENCY < activeStudents.length) {
        appendLog(`  - Cooling down AI API (4s) before next chunk...`);
        await new Promise(r => setTimeout(r, 4000));
      }
    }

    appendLog(`✅ Batch complete! Compiling ZIP...`);
    const zipBlob = await zip.generateAsync({ type: "blob" });
    setBatchZipBlob(zipBlob);
    setIsBatchGenerating(false);
    appendLog(`💾 Ready to download!`);
  };

  const parseQuestionsWithAI = async (rawText) => {
    toast('🤖 AI is perfectly structuring the document...', 'info');
    try {
      const res = await fetchSecure('/api/question-paper/extract', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${user?.token || ''}` },
        body: JSON.stringify({ rawText })
      });
      const resData = await res.json();

      if (res.ok && resData.success && Array.isArray(resData.data) && resData.data.length > 0) {
        setExtractedQuestions(resData.data);
        toast(`✨ AI perfectly extracted ${resData.data.length} questions!`, 'success');
        return true;
      }
    } catch (err) {
      console.warn('AI parse error:', err?.message || JSON.stringify(err));
      toast('AI Parsing failed, falling back to simple extraction.', 'error');
    }
    return false;
  };

  /* ── FILE UPLOAD (Real PDF.js & Tesseract OCR & AI Parsing) ── */
  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadedFile(file);
    setIsExtracting(true);
    setExtractStatus('Reading file structure...');

    if (file.type === 'application/pdf') {
      const reader = new FileReader();
      reader.onload = async (ev) => {
        try {
          if (!window.pdfjsLib) {
            setExtractStatus('Loading PDF Engine...');
            toast('Loading PDF Engine...', 'info');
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

          if (rawText.length < 50) { // Likely Scanned PDF
            setExtractStatus('Running AI Vision OCR on scanned PDF...');
            toast('Running AI Vision OCR on scanned PDF...', 'info');
            if (!window.Tesseract) {
              window.Tesseract = await import('tesseract.js');
            }
            rawText = '';
            for (let i = 1; i <= pdf.numPages; i++) {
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

          // Use AI to perfectly parse the raw text
          setExtractStatus('Parsing questions with AI...');
          const success = await parseQuestionsWithAI(rawText);
          if (!success) {
            // Fallback
            const lines = rawText.split('\n').filter(l => l.trim().length > 15);
            setExtractedQuestions(lines.map((l, i) => ({ unit: 'Unit 1', num: i + 1, text: l.trim(), included: true })));
            toast(`Extracted ${lines.length} questions using fallback.`, 'success');
          }

        } catch (err) { toast('PDF parse failed: ' + err.message, 'error'); }
        finally { setIsExtracting(false); }
      };
      reader.readAsArrayBuffer(file);
    } else if (file.type.startsWith('image/')) {
      setExtractStatus('Running AI Vision OCR on image...');
      toast('Running AI Vision OCR on image...', 'info');
      try {
        if (!window.Tesseract) {
          window.Tesseract = await import('tesseract.js');
        }
        const result = await window.Tesseract.recognize(file, 'eng');
        const success = await parseQuestionsWithAI(result.data.text);
        if (!success) {
          const lines = result.data.text.split('\n').filter(l => l.trim().length > 10);
          setExtractedQuestions(lines.map((l, i) => ({ unit: 'Unit 1', num: i + 1, text: l.trim(), included: true })));
          toast(`Extracted ${lines.length} questions from image fallback.`, 'success');
        }
      } catch (e) {
        toast('Failed to read text from image.', 'error');
      } finally { setIsExtracting(false); }
    } else {
      const reader = new FileReader();
      reader.onload = async (ev) => {
        setExtractStatus('Parsing questions with AI...');
        const success = await parseQuestionsWithAI(ev.target.result);
        if (!success) {
          const lines = ev.target.result.split('\n').filter(l => l.trim().length > 5);
          setExtractedQuestions(lines.map((l, i) => ({ unit: 'Unit 1', num: i + 1, text: l.trim(), included: true })));
          toast(`Loaded ${lines.length} questions using fallback.`, 'success');
        }
        setIsExtracting(false);
      };
      reader.readAsText(file);
    }
  };
  const handleStep1Next = async () => {
    if (extractedQuestions.length > 0) {
      setWizStep(2);
      return;
    }

    if (wizardMode === 'question_paper') {
      toast(uploadedFile ? 'No text extracted. If it is a scanned PDF, please upload a plain image instead for AI Vision.' : 'Upload an exam paper first or type questions manually.', 'error');
      return;
    }

    setIsExtracting(true);
    setExtractStatus('AI is generating the document structure based on your topic...');
    try {
      if (wizardMode === 'professional_report') {
        const res = await fetchSecure('/api/professional-report/outline', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${user?.token || ''}` },
          body: JSON.stringify({
            title: form.title,
            subject: form.subject,
            contentLength: form.contentLength,
            customInstructions: form.customInstructions
          })
        });
        const resData = await res.json();
        if (res.ok && resData.success) {
          setExtractedQuestions(resData.data);
          toast('✨ AI has generated a customized document outline!', 'success');
          setWizStep(2);
          return;
        }
      } else {
        // Keep the inline generator for Project Assignment Architecture if needed or refactor it later
        const prompt = `You are a Principal Software Architect. Generate a highly structured technical requirements outline for a software project assignment on the topic "${form.title}" for the subject "${form.subject}".
Technology Stack / Course Details: ${form.course || 'Not specified'}
${form.customInstructions ? `Custom guidelines: ${form.customInstructions}` : ''}
Generate 5-7 core technical architecture components/requirements (e.g. database schema, backend routes, frontend views, deployment config).
Return ONLY a valid JSON array of objects, with no markdown styling, backticks, or extra text.
Format: [{"unit": "Component Name", "num": 1, "text": "Detailed engineering implementation step/requirement details"}]`;

        const resText = await askAI(prompt);
        const cleanJson = resText.replace(/```json/gi, '').replace(/```/g, '').trim();
        const parsed = JSON.parse(cleanJson);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setExtractedQuestions(parsed.map((q, idx) => ({
            unit: q.unit || `Section ${idx + 1}`,
            num: q.num || idx + 1,
            text: q.text || 'Section detail',
            included: true
          })));
          toast('✨ AI has generated a customized document outline!', 'success');
          setWizStep(2);
        }
      }
    } catch (err) {
      console.error(err);
      const fallback = wizardMode === 'professional_report' ? [
        { unit: 'Introduction', num: 1, text: 'Executive Summary and Project Context', included: true },
        { unit: 'Analysis', num: 2, text: 'Theoretical Background and Main Explanation', included: true },
        { unit: 'Applications', num: 3, text: 'Key Practical Applications and Case Studies', included: true },
        { unit: 'Conclusion', num: 4, text: 'Summary of Key Findings and Future Outlook', included: true }
      ] : [
        { unit: 'Architecture', num: 1, text: 'System Overview and Technology Stack Configuration', included: true },
        { unit: 'Database', num: 2, text: 'Relational Database Schema Design and Constraints', included: true },
        { unit: 'Backend', num: 3, text: 'REST API Interfaces and Business Logic Implementation', included: true },
        { unit: 'Frontend', num: 4, text: 'Responsive UI Components and State Integration', included: true }
      ];
      setExtractedQuestions(fallback);
      toast('Structure generated using fallback.', 'warning');
      setWizStep(2);
    } finally {
      setIsExtracting(false);
    }
  };

  /* ── GENERATE (Real Puter AI + Wikipedia + Diagrams) ── */
  const handleGenerate = async (dataOverride = null) => {
    const dataToProcess = (dataOverride && Array.isArray(dataOverride)) ? dataOverride : extractedQuestions;
    if (dataToProcess.length === 0) { toast('No items to process!', 'error'); return; }
    setGenerating(true); setGenProgress(0);
    setGenLogs([{ text: '🔄 Initializing AssignAI Neural Engine...', status: 'active' }]);

    try {
      // 1. Initialize
      setGenLogs(l => [{ text: '✅ AssignAI Neural Engine loaded', status: 'done' }, ...l.slice(1)]);

      // 2. Wikipedia grounding
      setGenLogs(l => [...l, { text: '📚 Fetching Wikipedia context...', status: 'active' }]);
      let context = '';
      try {
        const res = await fetchSecure('/api/grounding', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ subject: form.subject, title: form.title })
        });
        const data = await res.json();
        context = data.context || '';
        setGenLogs(l => { const c = [...l]; c[c.length - 1] = { text: `📚 Loaded ${context.length} chars of context`, status: 'done' }; return c; });
      } catch { setGenLogs(l => { const c = [...l]; c[c.length - 1] = { text: '📚 Wikipedia unavailable', status: 'error' }; return c; }); }
      setGenProgress(10);

      // 3. Generate each answer
      const answers = [];
      const questionsToGenerate = dataToProcess.filter(q => q.included !== false);

      if (wizardMode === 'question_paper' && form.includeFormulaSheet !== false) {
        questionsToGenerate.push({
          id: 'formula-sheet',
          text: "Generate a comprehensive mathematical and scientific formula sheet summarizing all the core concepts and equations needed to solve the preceding questions in this exam. Structure it cleanly using markdown tables and well-formatted equations.",
          unit: "Formula Summary Sheet",
          num: questionsToGenerate.length + 1,
          marks: 0,
          isFormulaSheet: true
        });
      }

      if (wizardMode === 'professional_report') {
        if (form.includeAbstract !== false) {
          questionsToGenerate.unshift({
            id: 'abstract',
            text: "Generate an Executive Summary (Abstract) for the entire report based on the overall subject and chapter titles.",
            unit: "Executive Summary",
            num: 0,
            isAbstract: true
          });
        }
        if (form.includeTOC !== false) {
          questionsToGenerate.unshift({
            id: 'toc',
            text: "Generate a Table of Contents based on the chapter topics.",
            unit: "Table of Contents",
            num: -1,
            isTOC: true
          });
        }
      }

      if (wizardMode === 'project_assignment') {
        if (form.includeArchitectureDiagram !== false) {
          questionsToGenerate.unshift({
            id: 'arch',
            text: "Generate a high-level System Architecture Overview and Diagram.",
            unit: "System Architecture",
            num: 0,
            isArch: true
          });
        }
      }

      const total = questionsToGenerate.length;

      if (total === 0) { toast('No questions selected!', 'error'); setGenerating(false); return; }

      for (let i = 0; i < total; i++) {
        const q = questionsToGenerate[i];
        const seqNum = i + 1; // Always sequential: 1, 2, 3...
        const qStr = wizardMode === 'project_assignment' ? `Step ${seqNum}` : (wizardMode === 'professional_report' ? `Chapter ${seqNum}` : `Q${seqNum}`);
        setGenLogs(l => { const c = [...l]; if (c.length > 0) c[c.length - 1].status = 'done'; c.push({ text: `✨ ${qStr}: Preparing...`, status: 'active' }); return c; });

        const needsDiagram = includeImages && /diagram|architecture|flowchart|block\s*diagram|structure|draw|image|illustrate|sketch|figure|picture|table/i.test(q.text);

        // Content Length Logic (Unlimited by default)
        let minWords = form.contentLength === 'Short' ? 250 : form.contentLength === 'Medium' ? 500 : 1500;
        let lengthRule = "This is an UNLIMITED generation task. Write exhaustively, maximizing detail. Expand every concept deeply. DO NOT summarize or truncate.";
        if (form.contentLength === 'Short') {
          lengthRule = "Be concise and brief. Get straight to the point without excessive filler.";
        } else if (form.contentLength === 'Medium') {
          lengthRule = "Write a well-balanced, standard length academic answer.";
        }

        const seed = `${Date.now()}-${user?.email}-${Math.random().toString(36).slice(2)}`;

        // --- ACADEMIC CITATION ENGINE (SEMANTIC SCHOLAR DEEP GROUNDING) ---
        let citationsContext = '';
        if (wizardMode === 'professional_report') {
          try {
            setGenLogs(l => { const c = [...l]; if (c.length > 0) c[c.length - 1].status = 'done'; c.push({ text: `🔍 Fetching Semantic Scholar deep grounding citations for ${qStr}...`, status: 'active' }); return c; });
            const semanticRes = await fetch(`https://api.semanticscholar.org/graph/v1/paper/search?query=${encodeURIComponent(q.text)}&limit=3&fields=title,authors,year,url`);
            if (semanticRes.ok) {
              const semanticData = await semanticRes.json();
              if (semanticData.data && semanticData.data.length > 0) {
                const citations = semanticData.data.map(item => {
                  const authorStr = item.authors && item.authors.length > 0 ? item.authors.map(a => a.name).join('; ') : 'Unknown Author';
                  const year = item.year || 'n.d.';
                  return `- ${authorStr} (${year}). "${item.title || 'Untitled'}". URL: ${item.url || 'N/A'}`;
                }).join('\n');
                citationsContext = `\n[REAL ACADEMIC CONTEXT (SEMANTIC SCHOLAR)]\nMandatory Sources to Cite in Literature Overview and bibliography:\n${citations}\n`;
              }
            }
          } catch (e) {
            console.warn("Semantic Scholar fetch failed", e);
          }
        }

        // --- PASS 1: Content Agent (Researcher) ---
        let contentPrompt = '';
          if (wizardMode === 'professional_report') {
            if (q.isAbstract) {
              contentPrompt = `You are a Senior Academic Researcher writing an Executive Summary for a professional report titled "${form.title}".
Subject: ${form.subject}
Outline: ${JSON.stringify(questionsToGenerate.map(qq => qq.text))}
${form.customInstructions ? `USER SPECIFIC MAGIC INSTRUCTIONS:\n${form.customInstructions}\n` : ''}
CRITICAL STRUCTURE RULES:
Write ONLY a 150-250 word formal abstract summarizing what this report will cover based on the outline provided.
DO NOT use chapters or markdown headings. Just output the clean paragraph text.
YOU MUST ENCLOSE YOUR FINAL MARKDOWN BETWEEN EXACTLY "[START_REPORT]" AND "[END_REPORT]". DO NOT OUTPUT ANYTHING ELSE.`;
            } else if (q.isTOC) {
              contentPrompt = `You are a formatting assistant generating a Table of Contents for "${form.title}".
Outline: ${JSON.stringify(questionsToGenerate.filter(qq => !qq.isTOC && !qq.isAbstract).map(qq => qq.text))}
CRITICAL STRUCTURE RULES:
Write ONLY a neat, nested markdown list representing the Table of Contents.
Do not use headings, just bullet points.
YOU MUST ENCLOSE YOUR FINAL MARKDOWN BETWEEN EXACTLY "[START_REPORT]" AND "[END_REPORT]". DO NOT OUTPUT ANYTHING ELSE.`;
            } else {
              contentPrompt = `You are a Senior Academic Researcher and strict Academic Report Writer generating a professional, comprehensive chapter on "${q.text}" for a report on "${form.title}".
Subject: ${form.subject}
Variation seed: ${seed}
Factual context: ${context || 'Use your knowledge.'}
${citationsContext}

${form.contextPersona ? `CRITICAL CONTEXT PERSONA:\nRead this persona: "${form.contextPersona}". Automatically infer the perfect writing tone, target audience, and stylistic complexity based on this persona.\n` : ''}
${form.customInstructions ? `USER SPECIFIC MAGIC INSTRUCTIONS (CRITICAL PRIORITY):\n${form.customInstructions}\n` : ''}
CRITICAL STRUCTURE RULES:
You MUST structure this chapter with these exact sections (use Markdown ## headings):
1. Introduction
2. Literature Overview and Core Principles
3. Detailed Case Studies or Practical Applications
4. Summary and Key Findings

Write a comprehensive, professional academic chapter. Focus PURELY on facts, logic, and academic depth. Use formal, peer-reviewed language.
${lengthRule}
CRITICAL FORMATTING RULES:
- OUTPUT STRICTLY THE REQUESTED MARKDOWN. 
- DO NOT INCLUDE ANY CONVERSATIONAL FILLER (e.g., "Here is the report", "Let me know if you need anything else").
- DO NOT add a concluding summary paragraph unless it is specifically part of the structure above.
- DO NOT use HTML tags. Use basic markdown only (headers, lists, bold).
- DO NOT generate any image placeholders or markdown images (![alt](url)).
- STRICT RULE: DO NOT generate ANY ASCII art diagrams or text-based flowchart figures (e.g., using |, +, -). A real image is generated separately by the engine.
- YOU MUST ENCLOSE YOUR FINAL MARKDOWN BETWEEN EXACTLY "[START_REPORT]" AND "[END_REPORT]". DO NOT OUTPUT ANYTHING ELSE.`;
            }
          } else if (wizardMode === 'project_assignment') {
            if (q.isArch) {
              contentPrompt = `You are a Lead Software Architect generating a High-Level System Architecture Overview for "${form.title}".
Subject: ${form.subject}
Architecture Intent: ${form.unifiedIntent || 'Enterprise scale application'}
${form.customInstructions ? `USER SPECIFIC MAGIC INSTRUCTIONS:\n${form.customInstructions}\n` : ''}
CRITICAL STRUCTURE RULES:
Provide an overarching technical introduction. Describe the core stack choices, the scalability approach, and the deployment philosophy.
Use standard markdown formatting (## headings, bold, bullet points). Do not write "Step-by-step" sections.
YOU MUST ENCLOSE YOUR FINAL MARKDOWN BETWEEN EXACTLY "[START_REPORT]" AND "[END_REPORT]". DO NOT OUTPUT ANYTHING ELSE.`;
            } else {
              contentPrompt = `You are a Lead Software Architect and Technical Writer generating a detailed design and implementation section on "${q.text}" for a project assignment titled "${form.title}".
Subject: ${form.subject}
Architecture Intent: ${form.unifiedIntent || 'Enterprise scale application'}
Variation seed: ${seed}
Factual context: ${context || 'Use your knowledge.'}

${form.customInstructions ? `USER SPECIFIC MAGIC INSTRUCTIONS (CRITICAL PRIORITY):\n${form.customInstructions}\n` : ''}
CRITICAL STRUCTURE RULES:
You MUST structure this technical section with these exact sections (use Markdown ## headings):
1. Technical Overview and Architecture Decisions
2. Concrete Code Snippets or Database Schemas (using markdown table or pre code blocks)
3. Step-by-step Implementation Steps
4. Verification and Testing Guidelines

${form.deliverableScope >= 3 ? `ENTERPRISE LEVEL 3 SPECIFICATIONS:
- You MUST append a visual ASCII tree diagram of the ideal Git Repository structure for this feature.
- You MUST append a Bash scaffolding script (\`mkdir && touch\`) that creates the local file tree for this component.
- You MUST append a production-ready CI/CD Pipeline (GitHub Actions or GitLab CI) YAML snippet.
- You MUST append Unit Test boilerplate (e.g. Jest/PyTest/JUnit) for the core functions to enforce Test-Driven Development (TDD).` : ''}

Include realistic source code boilerplate, configs, or structured schema definitions where appropriate.
Write a comprehensive, engineering-focused technical blueprint (target ~${minWords} words).
${lengthRule}
CRITICAL FORMATTING RULES:
- OUTPUT STRICTLY THE REQUESTED MARKDOWN.
- DO NOT REPEAT THE SECTION TITLE OR TOPIC AS A HEADING. START DIRECTLY WITH THE CONTENT.
- DO NOT INCLUDE ANY CONVERSATIONAL FILLER (e.g., "Here is your technical design", "Happy coding!").
- DO NOT add a concluding paragraph unless it is part of the structure.
- DO NOT use HTML tags. Use basic markdown only (headers, lists, bold, pre blocks with code syntax, tables).
- DO NOT generate any image placeholders or markdown images.
- STRICT RULE: DO NOT generate ANY ASCII art diagrams or text-based flowchart figures. A real image is generated separately by the engine.
- YOU MUST ENCLOSE YOUR FINAL MARKDOWN BETWEEN EXACTLY "[START_REPORT]" AND "[END_REPORT]". DO NOT OUTPUT ANYTHING ELSE.`;
            }
          } else {
            // question_paper solver
            if (q.isFormulaSheet) {
              contentPrompt = `You are a Subject Matter Expert generating a Formula Sheet for "${form.subject}".
${form.customInstructions ? `USER SPECIFIC MAGIC INSTRUCTIONS:\n${form.customInstructions}\n` : ''}
CRITICAL STRUCTURE RULES:
Generate a clean, organized scientific/mathematical formula sheet summarizing the core concepts.
Structure it using markdown tables and well-formatted block equations (where possible).
DO NOT use Step-by-Step explanation format.
YOU MUST ENCLOSE YOUR FINAL MARKDOWN BETWEEN EXACTLY "[START_REPORT]" AND "[END_REPORT]". DO NOT OUTPUT ANYTHING ELSE.`;
            } else {
              // Auto-scaling logic based on marks
              if (form.markScaling && q.marks > 0) {
                minWords = q.marks * 80; // 80 words per mark
                if (minWords > 1200) minWords = 1200; // Cap
                if (minWords < 150) minWords = 150; // Floor
                if (q.marks >= 10) {
                  lengthRule = `This is a ${q.marks}-mark long essay question. Be EXTREMELY detailed, provide deep derivations, extensive explanations, and examples.`;
                } else if (q.marks <= 2) {
                  lengthRule = `This is a ${q.marks}-mark short question. Be concise, direct, and brief. DO NOT add filler.`;
                } else {
                  lengthRule = `This is a ${q.marks}-mark standard question. Write a balanced answer matching the marks weightage.`;
                }
              }

              contentPrompt = `You are an expert University Examiner and Academic Solver generating an accurate, step-by-step solution for the exam question: "${q.text}".
${q.marks ? `[MARKS WEIGHTAGE: ${q.marks} Marks]` : ''}
${q.difficulty ? `[DIFFICULTY INFERENCE: ${q.difficulty}] - Adjust the depth of your derivation to match this difficulty level.` : ''}
Subject: ${form.subject} (Course Code: ${form.course || 'N/A'})
Variation seed: ${seed}
Factual context: ${context || 'Use your knowledge.'}

${form.customInstructions ? `USER SPECIFIC MAGIC INSTRUCTIONS (CRITICAL PRIORITY):\n${form.customInstructions}\n` : ''}
CRITICAL STRUCTURE RULES:
Solve the question with rigorous academic correctness. Break down the answer as follows:
1. Question Analysis & Target Concepts
2. Core Explanation / Mathematical Derivation / Step-by-Step Proof
3. Tabulated Key Takeaways or Equations Summary

At the very end of your answer, you MUST evaluate your own factual accuracy and output a confidence score in this exact markdown format:
**AI Confidence Score: XX%** (where XX is between 80-100 based on certainty).

Write a direct, extremely accurate, and complete solution key (target ~${minWords} words).
${lengthRule}

CRITICAL FORMATTING RULES:
- OUTPUT STRICTLY THE REQUESTED MARKDOWN.
- DO NOT REPEAT THE QUESTION TEXT, TOPIC, OR UNIT NUMBER AS A HEADING. START DIRECTLY WITH THE ANSWER.
- DO NOT INCLUDE ANY CONVERSATIONAL FILLER (e.g., "Here is the step-by-step solution").
- DO NOT add a concluding paragraph unless it is part of the structure.
- DO NOT use HTML tags. Use basic markdown only.
- STRICT RULE: DO NOT generate ANY ASCII art diagrams or text-based flowchart figures (e.g., using |, +, -). A real image is generated separately by the engine.
- YOU MUST ENCLOSE YOUR FINAL MARKDOWN BETWEEN EXACTLY "[START_REPORT]" AND "[END_REPORT]". DO NOT OUTPUT ANYTHING ELSE.`;
            }
          }

        let answerText = '';
        let attempts = 0;
        let success = false;

        // Dual-Pass Retry loop
        while (attempts < 3 && !success) {
          try {
            setGenLogs(l => { const c = [...l]; if (c.length > 0) c[c.length - 1].status = 'done'; c.push({ text: `✨ ${qStr}: Pass 1 (Researching)...`, status: 'active' }); return c; });

            // Pass 1 Call
            setStreamPreview('');
            let rawMarkdown = await askAI(contentPrompt, (txt) => {
              const wordCount = txt.split(/\s+/).filter(Boolean).length;
              setStreamPreview(`${txt}\n\n📊 Words: ${wordCount}`);
            });

            if (rawMarkdown.length < 50) throw new Error("Pass 1: Content too short");

            // Extract content strictly between delimiters if present
            const delimMatch = rawMarkdown.match(/\[START_REPORT\]([\s\S]*?)\[END_REPORT\]/);
            if (delimMatch) {
              rawMarkdown = delimMatch[1].trim();
            } else {
              // Fallback: forcefully strip known fluff from the beginning and end
              rawMarkdown = rawMarkdown.replace(/^(Here is.*|Sure.*|I have generated.*|Here's the.*)[\r\n]+/i, '').trim();
            }

            // BULLETPROOF SANITIZATION: Eliminate any stray tags that could leak into PDF/DOCX
            rawMarkdown = rawMarkdown.replace(/\[START_REPORT\]/gi, '').replace(/\[END_REPORT\]/gi, '');
            rawMarkdown = rawMarkdown.replace(/<think>[\s\S]*?<\/think>/gi, ''); // Strip DeepSeek thought blocks
            rawMarkdown = rawMarkdown.trim();

            // --- CONFIDENCE REFINEMENT PASS (Question Paper Only) ---
            if (wizardMode === 'question_paper') {
              const confMatch = rawMarkdown.match(/\*\*AI Confidence Score:\s*(\d+)%\*\*/i);
              if (confMatch) {
                const confScore = parseInt(confMatch[1], 10);
                if (confScore < 85) {
                  throw new Error(`CONFIDENCE_LOW:${rawMarkdown}`);
                }
              }
            }
            // Strip the confidence score completely so it doesn't leak into the final document
            rawMarkdown = rawMarkdown.replace(/\*\*AI Confidence Score:\s*\d+%?\*\*/ig, '').trim();


            // --- PASS 1.5: Multi-Agent Fact Checking Auditor ---
            if (wizardMode === 'professional_report') {
              setGenLogs(l => { const c = [...l]; if (c.length > 0) c[c.length - 1].status = 'done'; c.push({ text: `🛡️ ${qStr}: Pass 1.5 (Fact Checking / Auditing)...`, status: 'active' }); return c; });
              const auditorPrompt = `You are a strict Enterprise Academic Auditor. Review the following report chapter draft. Verify all claims, ensure logical flow, and absolutely eliminate any hallucinated statistics. Output the fully sanitized and verified markdown chapter. Keep the same structure.\n\nDraft:\n${rawMarkdown}`;
              rawMarkdown = await askAI(auditorPrompt, (txt) => {
                setStreamPreview(`🛡️ Fact-Checking in progress...\n\n${txt}`);
              });
            }

            // --- PASS 2: Formatter Agent (Typesetter) ---
            setGenLogs(l => { const c = [...l]; if (c.length > 0) c[c.length - 1].status = 'done'; c.push({ text: `✨ ${qStr}: Pass 2 (Typesetting)...`, status: 'active' }); return c; });

            let formatPrompt = '';
            if (wizardMode === 'professional_report') {
              formatPrompt = `You are a strict Academic Document Typesetter formatting a publication-ready report. I will provide raw markdown text. You must convert it into perfectly structured, professional Academic HTML.

CRITICAL RULES:
1. ONLY output raw HTML. No \`\`\`html markdown blocks.
2. Convert all markdown headers (e.g. ## Introduction) into <h4 class="avoid-break" style="font-family: serif; font-size: 14pt; font-weight: bold; margin-top: 18pt; margin-bottom: 6pt;"> tags.
3. Convert text into <p> tags with text-align: justify. Wrap lists in <ul> or <ol> with <li>.
4. ALL TEXT MUST BE BLACK. Do NOT use colored backgrounds, colored borders, or colored text. Use <strong> for emphasis instead of colors.
5. REMOVE and IGNORE any markdown images or HTML <img> tags from the raw text.
6. Ensure properly closed HTML tags.
7. DO NOT include any conversational filler (e.g. "Here is the HTML"). DO NOT include AI metadata, "[START_REPORT]", or confidence scores.
8. Ensure ALL markdown symbols (*, **, #, -) are converted to HTML equivalents. No raw markdown should remain.
9. REMOVE and STRIP any ASCII art diagrams, text-based flowchart figures, or diagram boxes (e.g. using +---, |). DO NOT output them.

Raw Text:
${rawMarkdown}`;
            } else if (wizardMode === 'project_assignment') {
              formatPrompt = `You are a strict Developer Documentation Typesetter formatting a software architecture blueprint. I will provide raw markdown text. You must convert it into clean, high-density HTML.

CRITICAL RULES:
1. ONLY output raw HTML. No \`\`\`html markdown blocks.
2. Convert all markdown headers (e.g. ## Technical Overview) into <h4 class="avoid-break" style="font-family: monospace; font-size: 13pt; font-weight: bold; border-bottom: 1px solid #ddd; padding-bottom: 4px; margin-top: 18pt; margin-bottom: 6pt;"> tags.
3. Wrap code blocks in <pre style="font-family: 'JetBrains Mono', monospace; font-size: 9.5pt; background-color: #f8fafc; padding: 12px; border: 1px solid #e2e8f0; border-radius: 4px; overflow-x: auto; white-space: pre; line-height: 1.4;"><code> tags.
4. Convert tables into clean HTML <table> elements with border: 1px solid #e2e8f0; border-collapse: collapse; width: 100%. Add padding: 8px to th/td. Alternate row colors using light background shading like #f8fafc.
5. Ensure text is readable and aligned.
6. REMOVE and IGNORE any markdown images or HTML <img> tags.
7. DO NOT include any conversational filler (e.g. "Here is the HTML"). DO NOT include AI metadata, "[START_REPORT]", or confidence scores.
8. Ensure ALL markdown symbols (*, **, #, -) are converted to HTML equivalents. No raw markdown should remain.
9. REMOVE and STRIP any ASCII art diagrams, text-based flowchart figures, or diagram boxes (e.g. using +---, |). DO NOT output them.

Raw Text:
${rawMarkdown}`;
            } else {
              formatPrompt = `You are a strict Examination Solver Typesetter formatting a student answer key. I will provide raw markdown text. You must convert it into structured exam solver HTML.

CRITICAL RULES:
1. ONLY output raw HTML. No \`\`\`html markdown blocks.
2. Convert markdown headers (e.g. ## Core Explanation) into <h4 class="avoid-break" style="font-size: 12pt; font-weight: bold; color: #1d4ed8; margin-top: 14pt; margin-bottom: 6pt;"> tags.
3. Highlight equations and formulas in centered <div> blocks.
4. Convert bullet points and definitions into structured paragraphs and bullet lists.
5. Do NOT use markdown images or HTML <img> tags.
6. DO NOT include any conversational filler (e.g. "Here is the HTML"). DO NOT include AI metadata, "[START_REPORT]", or confidence scores.
7. Ensure ALL markdown symbols (*, **, #, -) are converted to HTML equivalents. No raw markdown should remain.
8. REMOVE and STRIP any ASCII art diagrams, text-based flowchart figures, or diagram boxes (e.g. using +---, |). DO NOT output them.

Raw Text:
${rawMarkdown}`;
            }

            setStreamPreview('');
            let currentText = await askAI(formatPrompt, (txt) => {
              const wordCount = txt.split(/\s+/).filter(Boolean).length;
              setStreamPreview(`${txt}\n\n📊 Words: ${wordCount} (Formatting...)`);
            });

            currentText = String(currentText).replace(/```html/gi, '').replace(/```/g, '').trim();

            // Final safety net: If typesetter failed and leaked markdown headings/bolding, wipe the markdown syntax
            // Only do this if it obviously failed to write HTML headers
            if (!currentText.includes('<h') && !currentText.includes('<p>')) {
              currentText = currentText.replace(/^###?\s+(.*)$/gm, '<h4>$1</h4>');
              currentText = currentText.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
            }
            // Strip any accidental markdown bolding if it sneaked into text
            currentText = currentText.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');

            setStreamPreview('');

            if (currentText.length > 50) {
              answerText = cleanHtmlContent(currentText);
              success = true;
            } else {
              throw new Error("Answer too short or blank");
            }
          } catch (err) {
            attempts++;
            if (attempts < 3) {
              const errMsg = err.message || '';
              if (errMsg.startsWith("CONFIDENCE_LOW:")) {
                setGenLogs(l => [...l, { text: `⚠️ Confidence score too low for ${qStr}. Triggering Deep Refinement Pass (${attempts}/3)...`, status: 'active' }]);
                const previousOutput = errMsg.replace("CONFIDENCE_LOW:", "");
                contentPrompt = `You are an expert University Examiner. Your previous answer to "${q.text}" lacked confidence.
Deeply analyze your previous steps, identify the mathematical or logical flaw, and provide a PERFECTLY corrected step-by-step derivation.
[PREVIOUS FLAWED DRAFT]:
${previousOutput}

CRITICAL RULES:
1. Question Analysis & Target Concepts
2. Core Explanation / Mathematical Derivation / Step-by-Step Proof
3. Tabulated Key Takeaways or Equations Summary
At the very end of your answer, you MUST evaluate your own factual accuracy and output a confidence score in this exact markdown format:
**AI Confidence Score: XX%** (where XX is between 80-100 based on certainty).
YOU MUST ENCLOSE YOUR FINAL MARKDOWN BETWEEN EXACTLY "[START_REPORT]" AND "[END_REPORT]".`;
              } else {
                setGenLogs(l => [...l, { text: `⚠️ Generation failed for ${qStr}. Retrying (${attempts}/3)...`, status: 'active' }]);
              }
              await new Promise(r => setTimeout(r, 2000));
            }
          }
        }

        if (!success) {
          answerText = `<p><em>Failed to generate answer for this question after 3 attempts. Please try regenerating.</em></p>`;
        }

        // 4. Auto-generate diagram if question mentions diagram/architecture/flowchart/image/draw
        let diagramHtml = '';
        if (needsDiagram) {
          setGenLogs(l => [...l, { text: `🎨 Generating diagram for ${qStr}...`, status: 'active' }]);
          try {
            let imgSrc = '';
            const visualPrompt = await buildVisualPrompt(form.subject || 'General Academic', q.text);

            // 1. Try Gemini SVG Generator first
            try {
              const res = await fetchSecure('/api/copilot/image', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ prompt: visualPrompt })
              });
              if (res.ok) {
                const data = await res.json();
                if (data.base64) {
                  imgSrc = data.base64;
                }
              }
            } catch (geminiErr) {
              console.warn('Gemini SVG Image API failed:', geminiErr);
            }

            // 2. Try NVIDIA Image API (NIM SDXL) fallback / procedural SVG
            if (!imgSrc) {
              try {
                const res = await fetchSecure('/api/nvidia/image', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ prompt: visualPrompt })
                });
                if (res.ok) {
                  const data = await res.json();
                  if (data.base64) {
                    imgSrc = data.base64;
                  }
                }
              } catch (nvidiaErr) {
                console.warn('NVIDIA Image API failed:', nvidiaErr);
              }
            }

            if (!imgSrc) throw new Error('All image generation methods failed');

            if (imgSrc) {
              diagramHtml = `<div style="text-align:center;margin:1rem 0"><img src="${imgSrc}" alt="Diagram" style="max-width:400px;width:100%;border:1px solid #ccc;border-radius:4px"/><p style="font-style:italic;font-size:10pt;color:#666">Fig: Illustration for ${q.text.substring(0, 40)}</p></div>`;
            }
            setGenLogs(l => { const c = [...l]; c[c.length - 1] = { text: `🎨 Diagram generated for ${qStr}`, status: 'done' }; return c; });
          } catch (e) {
            setGenLogs(l => { const c = [...l]; c[c.length - 1] = { text: `🎨 Diagram skipped (${e.message})`, status: 'error' }; return c; });
          }
        }

        answers.push({ unit: q.unit, num: seqNum, text: q.text, answerHTML: answerText + diagramHtml, wizardMode: wizardMode });
        setGenProgress(10 + Math.round(((i + 1) / total) * 80));
        setGenLogs(l => { const c = [...l]; const idx = c.findLastIndex(x => x.text.startsWith(`✨ ${qStr}`)); if (idx >= 0) c[idx] = { text: `✅ ${qStr} complete (${answerText.length} chars)`, status: 'done' }; return c; });
      }

      // 5. Save to Supabase
      setGenLogs(l => [...l, { text: '💾 Archiving to cloud database...', status: 'active' }]);
      const wordCount = answers.reduce((sum, a) => sum + String(a.answerHTML || '').replace(/<[^>]+>/g, '').split(/\s+/).length, 0);
      try {
        const studentNames = form.students.map(s => s.name).filter(Boolean).join(', ');
        const finalSubject = studentNames ? `${form.subject} | Student: ${studentNames}` : form.subject;
        const finalUserId = user?.id || `guest_${Math.random().toString(36).substring(2, 15)}`;

        // Always save using API endpoint to support real-time Admin Portal analytics
        const apiRes = await fetchSecure('/api/reports', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(user?.token ? { 'Authorization': `Bearer ${user.token}` } : {})
          },
          body: JSON.stringify({
            userId: finalUserId,
            title: form.title,
            subject: finalSubject,
            htmlContent: JSON.stringify(answers),
            wordCount: wordCount
          })
        });

        if (!apiRes.ok) {
          const errData = await apiRes.json();
          throw new Error(errData.error || 'Failed to sync to cloud database');
        }

        setGenLogs(l => { const c = [...l]; c[c.length - 1] = { text: '💾 Report archived!', status: 'done' }; return c; });
      } catch (e) {
        console.error("DB save error: ", JSON.stringify(e, null, 2) || e.message || e);
        setGenLogs(l => { const c = [...l]; c[c.length - 1] = { text: '⚠️ DB save skipped (RLS/Size Limit)', status: 'error' }; return c; });
      }

      setGenProgress(100);
      setReport({ reportData: form, answers });
      saveReportToDB({ reportData: form, answers });
      setGenLogs(l => [...l, { text: '🎉 All done! Report saved locally.', status: 'done' }]);
      toast('Report generated successfully!', 'success');
      localStorage.removeItem('assignai-form');

      // Auto download removed as requested
    } catch (err) {
      toast('Failed: ' + err.message, 'error');
      setGenLogs(l => [...l, { text: '❌ ' + err.message, status: 'error' }]);
    }
    setGenerating(false);
  };

  /* ── EXPORT: PDF (generates real base64 for email too) ── */
  const pdfBlobRef = useRef(null);
  const exportPdf = async (returnBlob = false) => {
    if (!returnBlob) toast('Generating PDF...', 'info');
    try {
      const el = document.getElementById('export-content');

      // Capture the current live-edited header/footer text from screen elements directly
      let activeHeaderLeft = form.headerLeft;
      let activeHeaderRight = form.headerRight;
      let activeFooterLeft = form.footerLeft;
      let activeFooterRight = form.footerRight;

      if (el) {
        const screenHeaderEl = el.querySelector('.report-header');
        if (screenHeaderEl) {
          const spans = screenHeaderEl.querySelectorAll('span');
          if (spans[0]) activeHeaderLeft = spans[0].innerText;
          if (spans[1]) activeHeaderRight = spans[1].innerText;
        }
        const screenFooterEl = el.querySelector('.report-footer');
        if (screenFooterEl) {
          const spans = screenFooterEl.querySelectorAll('span');
          if (spans[0]) activeFooterLeft = spans[0].innerText;
          if (spans[1]) activeFooterRight = spans[1].innerText;
        }
      }

      // Clone element and strip the screen-only preview header and footer
      const clone = el.cloneNode(true);

      // Strip the inline preview styles (shadows, borders, margins) so the PDF renders natively
      clone.removeAttribute('style');
      clone.classList.remove('a4-container', 'compact-density');

      const screenHeader = clone.querySelector('.report-header');
      if (screenHeader) screenHeader.remove();
      const screenFooter = clone.querySelector('.report-footer');
      if (screenFooter) screenFooter.remove();

      const payload = {
        htmlContent: clone.outerHTML,
        subject: form.subject,
        dept: form.dept,
        inst: form.inst,
        headerLeft: activeHeaderLeft,
        headerRight: activeHeaderRight,
        footerLeft: activeFooterLeft,
        footerRight: activeFooterRight,
        fontFamily: form.fontFamily,
        docConfig: docConfig,
        wizardMode: wizardMode
      };

      const res = await fetchSecure('/api/export/pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!res.ok) throw new Error('PDF Generation failed on server');
      const blob = await res.blob();

      if (returnBlob) {
        pdfBlobRef.current = blob;
        return blob;
      } else {
        saveAs(blob, `Report_${(form.subject || 'Assignment').replace(/\s+/g, '_')}.pdf`);
        toast('PDF downloaded!', 'success');
      }
    } catch (e) {
      console.error(e);
      toast('PDF generation failed: ' + e.message, 'error');
      if (returnBlob) throw e;
    } finally {
      const el = document.getElementById('report-preview-content');
      if (el) el.classList.remove('pdf-export-mode');
    }
  };

  /* ── EXPORT: DOCX ── */
  const exportDocx = async () => {
    toast('Generating Word document...', 'info');
    try {
      // CAPTURE LIVE EDITS BEFORE EXPORT
      const currentAnswers = [...(report?.answers || [])];
      const answerBlocks = document.querySelectorAll('.report-content');
      answerBlocks.forEach((block, idx) => {
        if (currentAnswers[idx]) {
          currentAnswers[idx].answerHTML = block.innerHTML;
        }
      });

      const el = document.getElementById('export-content');

      // Capture the current live-edited header/footer text from screen elements directly
      let activeHeaderLeft = form.headerLeft;
      let activeHeaderRight = form.headerRight;
      let activeFooterLeft = form.footerLeft;
      let activeFooterRight = form.footerRight;

      if (el) {
        const screenHeaderEl = el.querySelector('.report-header');
        if (screenHeaderEl) {
          const spans = screenHeaderEl.querySelectorAll('span');
          if (spans[0]) activeHeaderLeft = spans[0].innerText;
          if (spans[1]) activeHeaderRight = spans[1].innerText;
        }
        const screenFooterEl = el.querySelector('.report-footer');
        if (screenFooterEl) {
          const spans = screenFooterEl.querySelectorAll('span');
          if (spans[0]) activeFooterLeft = spans[0].innerText;
          if (spans[1]) activeFooterRight = spans[1].innerText;
        }
      }

      const clone = el.cloneNode(true);
      const screenHeader = clone.querySelector('.report-header');
      if (screenHeader) screenHeader.remove();
      const screenFooter = clone.querySelector('.report-footer');
      if (screenFooter) screenFooter.remove();

      const res = await fetchSecure('/api/export/docx', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          htmlContent: clone.outerHTML,
          reportData: {
            ...form,
            headerLeft: activeHeaderLeft,
            headerRight: activeHeaderRight,
            footerLeft: activeFooterLeft,
            footerRight: activeFooterRight,
            wizardMode
          },
          answers: currentAnswers
        })
      });
      if (!res.ok) throw new Error('Server error');
      const blob = await res.blob();
      saveAs(blob, `Report_${(form.subject || 'Assignment').replace(/\s+/g, '_')}.docx`);
      toast('Word document downloaded!', 'success');
    } catch (e) { toast('DOCX failed: ' + e.message, 'error'); }
  };

  const handleDownload = (type) => {
    if (type === 'pdf') exportPdf(false);
    if (type === 'docx') exportDocx();
  };

  /* ── EXPORT: EMAIL (sends HTML to backend to generate PDF internally) ── */
  const [emailTo, setEmailTo] = useState('');
  const [emailSending, setEmailSending] = useState(false);
  const sendEmail = async () => {
    if (!emailTo) { toast('Enter an email', 'error'); return; }
    setEmailSending(true);
    toast('Generating PDF for email attachment...', 'info');
    try {
      const el = document.getElementById('export-content');
      if (!el) throw new Error("Report content not found");

      // Capture the current live-edited header/footer text from screen elements directly
      let activeHeaderLeft = form.headerLeft;
      let activeHeaderRight = form.headerRight;
      let activeFooterLeft = form.footerLeft;
      let activeFooterRight = form.footerRight;

      const screenHeaderEl = el.querySelector('.report-header');
      if (screenHeaderEl) {
        const spans = screenHeaderEl.querySelectorAll('span');
        if (spans[0]) activeHeaderLeft = spans[0].innerText;
        if (spans[1]) activeHeaderRight = spans[1].innerText;
      }
      const screenFooterEl = el.querySelector('.report-footer');
      if (screenFooterEl) {
        const spans = screenFooterEl.querySelectorAll('span');
        if (spans[0]) activeFooterLeft = spans[0].innerText;
        if (spans[1]) activeFooterRight = spans[1].innerText;
      }

      const clone = el.cloneNode(true);
      const screenHeader = clone.querySelector('.report-header');
      if (screenHeader) screenHeader.remove();
      const screenFooter = clone.querySelector('.report-footer');
      if (screenFooter) screenFooter.remove();

      const payload = {
        recipient: emailTo,
        subject: `Assignment Report: ${form.subject || form.title || 'Document'}`,
        message: `Your AI-generated report for "${form.title || 'the document'}" is attached.`,
        attachmentType: 'pdf',
        htmlContent: clone.outerHTML,
        dept: form.dept,
        inst: form.inst,
        headerLeft: activeHeaderLeft,
        headerRight: activeHeaderRight,
        footerLeft: activeFooterLeft,
        footerRight: activeFooterRight,
        fontFamily: form.fontFamily,
        wizardMode: wizardMode
      };

      const res = await fetchSecure('/api/email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      // Attempt to parse JSON gracefully to avoid "Request Entity Too Large" crash
      let data;
      try {
        data = await res.json();
      } catch (jsonErr) {
        throw new Error("Server returned an invalid response (Payload likely too large)");
      }

      if (data.error) throw new Error(data.error);
      toast('Email sent with PDF attachment!', 'success');
    } catch (e) {
      console.error(e);
      toast('Email failed: ' + e.message, 'error');
    } finally {
      setEmailSending(false);
    }
  };

  const handleDownloadScaffold = () => {
    if (!report || !report.answers) return;
    let scriptContent = "@echo off\n:: AssignAI Scaffold Script - " + (form.subject || 'Project') + "\n";
    let found = false;
    report.answers.forEach(a => {
      const matches = a.answerHTML?.match(/<pre[^>]*><code>([\s\S]*?)<\/code><\/pre>/gi);
      if (matches) {
        matches.forEach(m => {
          const inner = m.replace(/<pre[^>]*><code>/, '').replace(/<\/code><\/pre>/, '');
          if (inner.includes('mkdir') || inner.includes('touch')) {
            found = true;
            scriptContent += "\n" + inner.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&') + "\n";
          }
        });
      }
    });
    if (found) {
      const blob = new Blob([scriptContent], { type: 'application/bat' });
      saveAs(blob, `Scaffold_${(form.subject || 'Project').replace(/\s+/g, '_')}.bat`);
      toast('Scaffold Script Downloaded!', 'success');
    } else {
      toast('No scaffold bash scripts found in report.', 'error');
    }
  };

  const downloadProjectBoilerplate = async () => {
    toast('Generating Project Boilerplate...', 'info');
    try {
      const zip = new JSZip();
      const techStack = form.techStack || [];
      const title = form.title || 'AssignAI Project';

      let devDeps = {};
      let dependencies = {};
      let scripts = {
        "start": "node src/index.js",
        "dev": "nodemon src/index.js"
      };

      let indexCode = `// ${title} - Generated Boilerplate\nconsole.log("Server starting...");\n`;
      let envExample = `PORT=3000\nNODE_ENV=development\n`;
      let readme = `# ${title}\n\nThis project boilerplate was generated automatically by AssignAI.\n\n## Tech Stack\n${techStack.map(s => `- ${s}`).join('\n')}\n\n## Get Started\n1. Run \`npm install\`\n2. Copy \`.env.example\` to \`.env\`\n3. Run \`npm run dev\`\n`;

      const stackStr = techStack.join(', ').toLowerCase();

      if (stackStr.includes('next.js') || stackStr.includes('nextjs')) {
        dependencies = { "next": "latest", "react": "latest", "react-dom": "latest" };
        scripts = { "dev": "next dev", "build": "next build", "start": "next start" };
        zip.file('src/app/page.js', `"use client";\nexport default function Home() {\n  return (\n    <main style={{ padding: '2rem', textAlign: 'center' }}>\n      <h1>Welcome to ${title}</h1>\n      <p>Powered by Next.js</p>\n    </main>\n  );\n}\n`);
        zip.file('src/app/layout.js', `export const metadata = {\n  title: '${title}',\n};\nexport default function RootLayout({ children }) {\n  return (\n    <html lang="en">\n      <body>{children}</body>\n    </html>\n  );\n}\n`);
      } else if (stackStr.includes('express')) {
        dependencies = { "express": "^4.19.2", "cors": "^2.8.5", "dotenv": "^16.4.5" };
        devDeps = { "nodemon": "^3.1.0" };
        indexCode = `require('dotenv').config();\nconst express = require('express');\nconst cors = require('cors');\n\nconst app = express();\nconst PORT = process.env.PORT || 3000;\n\napp.use(cors());\napp.use(express.json());\n\napp.get('/', (req, res) => {\n  res.json({ message: "Welcome to ${title} API" });\n});\n\napp.listen(PORT, () => {\n  console.log(\`Server is running on port \${PORT}\`);\n});\n`;
        envExample += `DATABASE_URL=mongodb://localhost:27017/db\n`;
      } else if (stackStr.includes('fastapi') || stackStr.includes('python')) {
        readme = `# ${title}\n\nThis python project boilerplate was generated by AssignAI.\n\n## Tech Stack\n${techStack.map(s => `- ${s}`).join('\n')}\n\n## Get Started\n1. Create virtual env: \`python -m venv venv\`\n2. Activate: \`source venv/bin/activate\` or \`venv\\Scripts\\activate\`\n3. Install deps: \`pip install -r requirements.txt\`\n4. Run app: \`uvicorn main:app --reload\`\n`;
        zip.file('requirements.txt', `fastapi\nuvicorn\npydantic\nsqlalchemy\npython-dotenv\n`);
        zip.file('main.py', `from fastapi import FastAPI\nimport os\nfrom dotenv import load_dotenv\n\nload_dotenv()\n\napp = FastAPI(title="${title}")\n\n@app.get("/")\ndef read_root():\n    return {"message": "Welcome to ${title} API"}\n`);
        zip.file('.env.example', `PORT=8000\nDATABASE_URL=sqlite:///./test.db\n`);
      } else if (stackStr.includes('react')) {
        dependencies = { "react": "latest", "react-dom": "latest", "vite": "latest" };
        scripts = { "dev": "vite", "build": "vite build", "preview": "vite preview" };
        zip.file('index.html', `<!DOCTYPE html>\n<html>\n<head>\n  <title>${title}</title>\n</head>\n<body>\n  <div id="root"></div>\n  <script type="module" src="/src/main.jsx"></script>\n</body>\n</html>\n`);
        zip.file('src/main.jsx', `import React from 'react';\nimport ReactDOM from 'react-dom/client';\nimport App from './App.jsx';\n\nReactDOM.createRoot(document.getElementById('root')).render(\n  <React.StrictMode>\n    <App />\n  </React.StrictMode>,\n);\n`);
        zip.file('src/App.jsx', `import React from 'react';\nexport default function App() {\n  return (\n    <div style={{ textAlign: 'center', marginTop: '50px' }}>\n      <h1>Welcome to ${title}</h1>\n      <p>React + Vite project starter</p>\n    </div>\n  );\n}\n`);
      }

      if (!stackStr.includes('python') && !stackStr.includes('fastapi')) {
        const packageJson = {
          name: title.toLowerCase().replace(/[^a-z0-9]/g, '-'),
          version: "1.0.0",
          description: `${title} generated package`,
          main: stackStr.includes('next.js') || stackStr.includes('nextjs') ? undefined : "src/index.js",
          scripts,
          dependencies,
          devDependencies: devDeps
        };
        zip.file('package.json', JSON.stringify(packageJson, null, 2));
        if (!stackStr.includes('next.js') && !stackStr.includes('nextjs') && !stackStr.includes('react')) {
          zip.file('src/index.js', indexCode);
        }
        zip.file('.env.example', envExample);
      }

      zip.file('README.md', readme);
      zip.file('.gitignore', `node_modules/\n.env\n.env.local\ndist/\nbuild/\n.next/\nvenv/\n*.pyc\n`);

      const content = await zip.generateAsync({ type: 'blob' });
      saveAs(content, `${title.toLowerCase().replace(/[^a-z0-9]/g, '_')}_boilerplate.zip`);
      toast('Project Boilerplate .zip downloaded!', 'success');
    } catch (e) {
      console.error(e);
      toast('Boilerplate generation failed: ' + e.message, 'error');
    }
  };

  const handleRerollSingle = async (index) => {
    if (!report || !report.answers) return;
    const q = report.answers[index];
    toast(`Rerolling AI for: ${q.text?.substring(0, 30)}...`, 'info');
    try {
      const prompt = `You are a strict Document Typesetter and AI Writer. Please regenerate a comprehensive and perfectly formatted HTML academic answer for the following question: "${q.text}".
Subject: ${form.subject}.
CRITICAL RULES:
1. ONLY output raw HTML. No \`\`\`html markdown blocks.
2. Convert headers into <h4 class="avoid-break" style="font-family: serif; font-size: 14pt; font-weight: bold; margin-top: 18pt; margin-bottom: 6pt;">.
3. Convert text into <p> tags with text-align: justify.
4. DO NOT add conversational fluff. Output ONLY the perfectly structured HTML answer.`;
      const newHtml = await askAI(prompt);
      const cleanHtml = String(newHtml).replace(/```html/gi, '').replace(/```/g, '').trim();
      if (cleanHtml.length > 50) {
        const cleanedText = cleanHtmlContent(cleanHtml);
        const newAnswers = [...report.answers];
        newAnswers[index].answerHTML = cleanedText;
        setReport({ ...report, answers: newAnswers });
        toast('Regeneration complete!', 'success');
      } else {
        toast('Regeneration failed, output too short.', 'error');
      }
    } catch (e) {
      toast('Regeneration failed.', 'error');
    }
  };

  const handleAIAnalysis = async () => {
    if (!report || !report.answers) return;
    setShowAnalyzer(true);
    setIsAnalyzing(true);
    setAnalysisResult(null);
    try {
      const textSample = report.answers.map(a => `## Q: ${a.text}\n${a.answerHTML.replace(/<[^>]+>/g, '').substring(0, 400)}`).join('\n\n');
      const prompt = `You are an expert Academic Reviewer and Quality Assurance Specialist. 
Analyze the following report summary and evaluate its academic quality:
${textSample.substring(0, 3000)}

Please return a valid JSON object with the following structure:
{
  "score": 85, 
  "tone": "Academic & Formal", 
  "strengths": ["list 3 key strengths of the explanation"],
  "gaps": ["list 3 areas that could be improved or detailed further"],
  "recommendations": ["list 3 action items to improve this document"]
}
Return ONLY the raw JSON. No markdown code blocks.`;
      const resText = await askAI(prompt);
      const clean = resText.replace(/```json/gi, '').replace(/```/g, '').trim();
      const parsed = JSON.parse(clean);
      setAnalysisResult(parsed);
    } catch (err) {
      console.error(err);
      toast('Failed to analyze document', 'error');
      setAnalysisResult({
        score: 78,
        tone: 'Standard Technical',
        strengths: ['Clear answer formatting', 'Questions address the primary topic'],
        gaps: ['Some paragraphs could use more detailed explanations', 'Academic citations are missing'],
        recommendations: ['Enhance descriptions with advanced terminology', 'Convert simple lists into tables']
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleAIAutoOptimize = async () => {
    if (!report || !report.answers) return;
    setIsOptimizing(true);
    toast('🧠 AI is running multi-pass optimization on document content...', 'info');
    try {
      const optimizedAnswers = [...report.answers];
      for (let i = 0; i < optimizedAnswers.length; i++) {
        const originalHTML = optimizedAnswers[i].answerHTML;
        const prompt = `You are a Senior Academic Editor. Clean up, format, and polish the following HTML chapter. 
Ensure it reads with extreme technical depth, corrects grammatical typos, structures formulas nicely, and ABSOLUTELY removes any ASCII art diagram blockages or box outlines. 
Output ONLY the clean, polished HTML body. No \`\`\`html tags.

HTML to polish:
${originalHTML}`;

        const result = await askAI(prompt);
        let cleaned = String(result).replace(/```html/gi, '').replace(/```/g, '').trim();
        cleaned = cleanHtmlContent(cleaned);
        optimizedAnswers[i].answerHTML = cleaned;
      }
      setReport({ ...report, answers: optimizedAnswers });
      toast('🧠 Optimization complete! Document fully polished.', 'success');

      // Re-run analysis to show the updated score
      const newTextSample = optimizedAnswers.map(a => `## Q: ${a.text}\n${a.answerHTML.replace(/<[^>]+>/g, '').substring(0, 400)}`).join('\n\n');
      const reAnalyzePrompt = `You are an expert Academic Reviewer. Re-evaluate this newly polished report:
${newTextSample.substring(0, 3000)}
Return ONLY a valid JSON object:
{
  "score": 95, 
  "tone": "Perfect Academic & Formal", 
  "strengths": ["Excellent structured layout", "Polished and precise language"],
  "gaps": ["No significant gaps remaining"],
  "recommendations": ["Document is ready for export"]
}`;
      const resText = await askAI(reAnalyzePrompt);
      const clean = resText.replace(/```json/gi, '').replace(/```/g, '').trim();
      const parsed = JSON.parse(clean);
      setAnalysisResult(parsed);
    } catch (e) {
      toast('Optimization failed: ' + e.message, 'error');
    } finally {
      setIsOptimizing(false);
    }
  };

  const handleFormatText = (command) => {
    document.execCommand(command, false, null);
  };

  /* ── KEYBOARD SHORTCUTS ── */
  useEffect(() => {
    const handler = (e) => {
      if (e.key === 'Escape') {
        if (view === 'preview') setView('dashboard');
        else if (view === 'wizard' && wizStep > 0) setWizStep(s => s - 1);
        else if (view === 'wizard') setView('dashboard');
      }
    };
    window.addEventListener('keydown', handler);

    return () => {
      window.removeEventListener('keydown', handler);
    };
  }, [view, wizStep]);

  /* ══════════════════════════════════════════════════════════════
     RENDER
     ══════════════════════════════════════════════════════════════ */
  if (!isMounted) {
    return <div style={{ minHeight: '100vh', backgroundColor: '#030106' }}></div>;
  }

  return (
    <>

      {/* ══════════════════════════════════════════
          INITIAL LOAD SPLASH SCREEN (6 Seconds)
          ══════════════════════════════════════════ */}
      <AnimatePresence>
        {isSplashActive && (
          <motion.div key="intro-splash" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, filter: 'blur(20px)', transition: { duration: 1.5, ease: "easeInOut" } }} style={{ position: 'fixed', inset: 0, zIndex: 99999, background: '#030106', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <TransitionScene />
            <div style={{ position: 'absolute', zIndex: 10, pointerEvents: 'none' }}>
              <motion.h2
                animate={{ opacity: [0.3, 1, 0.3], scale: [0.98, 1, 0.98] }}
                transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                style={{ fontFamily: 'var(--font-mono)', color: '#fbcfe8', letterSpacing: '4px', textTransform: 'uppercase', fontSize: 'clamp(1rem, 4vw, 1.5rem)', textShadow: '0 0 20px rgba(236,72,153,0.8)', textAlign: 'center' }}
              >
                Initializing Workspace...
              </motion.h2>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence mode="wait">
        {view === 'landing' ? (
          <motion.div key="landing-view" initial={{ opacity: 0, filter: 'blur(20px)', scale: 1.05 }} animate={{ opacity: 1, filter: 'blur(0px)', scale: 1 }} exit={{ opacity: 0, filter: 'blur(20px)', scale: 0.95 }} transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1] }} style={{ position: 'absolute', width: '100%', left: 0, top: 0, zIndex: 100, backgroundColor: '#030106', minHeight: '100vh' }}>
            <LandingPage onStart={() => user ? setView('dashboard') : setView('auth')} isLoggedIn={!!user} />
          </motion.div>
        ) : (
          <motion.div key="app-view" initial={{ opacity: 0, filter: 'blur(10px)', y: 20 }} animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }} exit={{ opacity: 0, filter: 'blur(10px)', y: -20 }} transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }} style={{ minHeight: '100vh', backgroundColor: 'var(--bg)' }}>
            {/* ── TOPBAR ── */}
            <nav className="topbar">
              <div className="brand" onClick={() => user ? setView('dashboard') : setView('landing')} style={{ cursor: 'pointer' }}>
                <span style={{ fontSize: '1.5rem' }}>🎓</span>
                <span className="text-gradient">AssignAI</span>
                <span className="badge badge-success" style={{ marginLeft: '0.5rem', fontSize: '0.6rem' }}>PRO</span>
              </div>
              <div className="topbar-actions">
                <button className="btn btn-icon btn-secondary" onClick={toggleTheme} title="Toggle theme">{theme === 'dark' ? '☀️' : '🌙'}</button>
                {user && (
                  <>
                    <div className="user-pill">
                      <div className="user-avatar">
                        {(user.user_metadata?.full_name || user.email)?.[0]?.toUpperCase() || 'G'}
                      </div>
                      <span className="user-email">{user.email?.split('@')[0]}</span>
                    </div>
                    <button className="btn btn-sm btn-secondary" onClick={signOut}>Sign Out</button>
                  </>
                )}
              </div>
            </nav>

            <main className="container" style={{ paddingTop: '1.5rem' }}>
              <AnimatePresence mode="wait">

                {/* ══════════════════════════════════════════
            AUTH PAGE (MAX GLASSMORPHISM)
            ══════════════════════════════════════════ */}
                {view === 'auth' && (
                  <AuthModal
                    loginType={loginType}
                    setLoginType={setLoginType}
                    authName={authName}
                    setAuthName={setAuthName}
                    authEmail={authEmail}
                    setAuthEmail={setAuthEmail}
                    authOtp={authOtp}
                    setAuthOtp={setAuthOtp}
                    isAuthenticating={isAuthenticating}
                    requestOtp={requestOtp}
                    verifyOtp={verifyOtp}
                    otpSent={otpSent}
                    setOtpSent={setOtpSent}
                  />
                )}

                {/* ══════════════════════════════════════════
            DASHBOARD
            ══════════════════════════════════════════ */}
                {view === 'dashboard' && (
                  <motion.div className="page active" key={view} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.5, ease: "easeOut" }} style={{ display: 'flex', flexDirection: 'column' }}>
                    <div className="liquid-glass-card stagger-enter hero-section">
                      <div className="hero-content">
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(236,72,153,0.1)', padding: '0.35rem 0.85rem', borderRadius: '20px', border: '1px solid rgba(236,72,153,0.3)', marginBottom: '1rem', boxShadow: '0 0 15px rgba(236,72,153,0.2)' }}>
                          <span style={{ width: '8px', height: '8px', background: '#ec4899', borderRadius: '50%', boxShadow: '0 0 10px #ec4899', animation: 'pulse-glow-ring 2s infinite' }}></span>
                          <span className="mono" style={{ color: 'var(--accent)', fontSize: '0.75rem', fontWeight: 600, letterSpacing: '1px' }}>WELCOME BACK</span>
                        </div>
                        <h1 className="hero-title">
                          Hello, <span className="text-gradient" style={{ filter: 'drop-shadow(0 0 10px rgba(217,70,239,0.4))' }}>{user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'User'}</span>
                        </h1>
                        <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem', maxWidth: '400px', fontSize: '1.05rem', lineHeight: 1.6 }}>
                          Generate professional, AI-powered academic reports with pixel-perfect SIT VTU formatting.
                        </p>
                      </div>
                      <div className="hero-bg-icon">📄</div>
                    </div>

                    {/* REAL Stats from Supabase */}
                    <div className="stats-grid" style={{ marginTop: '2rem' }}>
                      {[
                        { icon: '📊', label: 'Reports Generated', value: stats.reports, color: '#ec4899' },
                        { icon: '📝', label: 'Total Words', value: stats.words.toLocaleString(), color: '#10b981' },
                        { icon: '⚡', label: 'AI Engine', value: 'Neural Core', color: '#f59e0b' },
                        { icon: '📧', label: 'Emails Sent', value: stats.emails, color: '#8b5cf6' },
                      ].map((s, i) => (
                        <div key={i} className="stat-card stagger-enter glass-card" style={{ padding: '1rem', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                          <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>{s.icon}</div>
                          <div className="stat-value" style={{ color: s.color }}>{s.value}</div>
                          <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{s.label}</div>
                        </div>
                      ))}
                    </div>

                    {/* Quick Actions (The 3 Premium Modes) */}
                    <div id="create-new-section" style={{ paddingTop: '2rem' }}>
                      <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <span style={{ color: 'var(--accent)' }}>✦</span> Select Generation Module
                      </h3>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem', marginBottom: '3rem' }}>
                        <div
                          className="premium-module-card"
                          onClick={() => startWizard('professional_report')}
                          style={{ '--card-glow-color': 'rgba(236, 72, 153, 0.5)' }}
                        >
                          <div className="card-glow"></div>
                          <div className="icon-wrapper">
                            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#ec4899" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                              <polyline points="14 2 14 8 20 8"></polyline>
                              <line x1="16" y1="13" x2="8" y2="13"></line>
                              <line x1="16" y1="17" x2="8" y2="17"></line>
                              <polyline points="10 9 9 9 8 9"></polyline>
                            </svg>
                          </div>
                          <h4>Professional Report</h4>
                          <p>Generate a complete, highly structured academic or industry report from scratch.</p>
                          <div className="premium-module-btn-wrapper">
                            <div className="premium-module-btn">
                              Create Now <span>→</span>
                            </div>
                          </div>
                        </div>

                        <div
                          className="premium-module-card"
                          onClick={() => startWizard('project_assignment')}
                          style={{ '--card-glow-color': 'rgba(16, 185, 129, 0.5)' }}
                        >
                          <div className="card-glow"></div>
                          <div className="icon-wrapper">
                            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <circle cx="12" cy="12" r="10"></circle>
                              <circle cx="12" cy="12" r="6"></circle>
                              <circle cx="12" cy="12" r="2"></circle>
                              <line x1="22" y1="2" x2="15.5" y2="8.5"></line>
                            </svg>
                          </div>
                          <h4>Project Assignment</h4>
                          <p>Solve structured project constraints, code architectures, and technical plans.</p>
                          <div className="premium-module-btn-wrapper">
                            <div className="premium-module-btn">
                              Create Now <span>→</span>
                            </div>
                          </div>
                        </div>

                        <div
                          className="premium-module-card"
                          onClick={() => startWizard('question_paper')}
                          style={{ '--card-glow-color': 'rgba(59, 130, 246, 0.5)' }}
                        >
                          <div className="card-glow"></div>
                          <div className="icon-wrapper">
                            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                              <polyline points="14 2 14 8 20 8"></polyline>
                              <path d="M9 15l2 2 4-4"></path>
                            </svg>
                          </div>
                          <h4>Question Paper Solver</h4>
                          <p>Upload an exam PDF to automatically extract and generate accurate solutions.</p>
                          <div className="premium-module-btn-wrapper">
                            <div className="premium-module-btn">
                              Create Now <span>→</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Admin Actions */}
                    {user?.email === 'mohamedfazilpasha156@gmail.com' && (
                      <>
                        <h3 style={{ marginBottom: '1rem', color: '#f59e0b' }}>Admin Tools</h3>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
                          <div className="liquid-glass-card stagger-enter" style={{ padding: '1.5rem', cursor: 'pointer', borderColor: '#f59e0b44', transition: 'transform 0.2s' }} onClick={startBatchWizard} onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-4px)'} onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}>
                            <div style={{ fontSize: '2rem', marginBottom: '0.75rem' }}>📦</div>
                            <h4 style={{ marginBottom: '0.5rem' }}>Batch Generator</h4>
                            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Upload CSV of students for bulk unique report generation.</p>
                          </div>
                          <a href="/admin" className="liquid-glass-card stagger-enter" style={{ padding: '1.5rem', cursor: 'pointer', textDecoration: 'none', color: 'inherit', display: 'block', borderColor: '#f59e0b44', transition: 'transform 0.2s' }} onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-4px)'} onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}>
                            <div style={{ fontSize: '2rem', marginBottom: '0.75rem' }}>📊</div>
                            <h4 style={{ marginBottom: '0.5rem' }}>Admin Dashboard</h4>
                            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Analytics, audit logs, and global user management.</p>
                          </a>
                        </div>
                      </>
                    )}

                    {/* REAL Report History */}
                    <h3 style={{ marginBottom: '1rem' }}>Recent Reports</h3>
                    {isLoadingData ? (
                      <div className="report-grid">
                        {[1, 2, 3].map(i => (
                          <div key={i} className="liquid-glass-card stagger-enter report-item" style={{ height: '200px', animation: 'pulse-glow-ring 2s infinite' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                              <div style={{ height: '22px', width: '30%', background: 'rgba(255,255,255,0.05)', borderRadius: '4px' }} />
                              <div style={{ height: '22px', width: '25%', background: 'rgba(255,255,255,0.05)', borderRadius: '4px' }} />
                            </div>
                            <div style={{ height: '28px', width: '85%', background: 'rgba(255,255,255,0.05)', borderRadius: '4px', marginBottom: '0.75rem' }} />
                            <div style={{ height: '16px', width: '40%', background: 'rgba(255,255,255,0.05)', borderRadius: '4px', marginBottom: '2rem' }} />
                            <div style={{ height: '36px', width: '100%', background: 'rgba(255,255,255,0.03)', borderRadius: '8px' }} />
                          </div>
                        ))}
                      </div>
                    ) : savedReports.length === 0 ? (
                      <div className="liquid-glass-card stagger-enter" style={{ padding: '4rem 2rem', textAlign: 'center', background: 'linear-gradient(145deg, rgba(30,41,59,0.7) 0%, rgba(15,23,42,0.9) 100%)', border: '1px dashed rgba(139,92,246,0.3)' }}>
                        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1.5rem' }}>
                          <div style={{ padding: '1.5rem', background: 'rgba(236,72,153,0.1)', borderRadius: '50%', boxShadow: '0 0 30px rgba(236,72,153,0.2)' }}>
                            <FileText size={48} color="#ec4899" />
                          </div>
                        </div>
                        <h3 style={{ color: '#f8fafc', marginBottom: '0.5rem', fontSize: '1.5rem' }}>Your Workspace is Empty</h3>
                        <p style={{ color: '#94a3b8', fontSize: '1rem', maxWidth: '400px', margin: '0 auto 2rem auto', lineHeight: 1.6 }}>
                          No reports generated yet. Unlock the power of AI to generate your first professional assignment in seconds.
                        </p>
                        <button className="btn btn-primary" onClick={() => setView('wizard')} style={{ fontSize: '1.1rem', padding: '0.8rem 2.5rem', background: 'linear-gradient(to right, #ec4899, #8b5cf6)', boxShadow: '0 4px 15px rgba(236,72,153,0.4)', borderRadius: '30px' }}>
                          + Generate First Report
                        </button>
                      </div>
                    ) : (
                      <div className="report-grid">
                        {savedReports.map((r, i) => {
                          // Safe display fallbacks for legacy or corrupted objects
                          let totalWords = 0;
                          if (r.report && r.report.answers) {
                            totalWords = r.report.answers.reduce((sum, a) => sum + String(a.answerHTML || '').replace(/<[^>]+>/g, '').split(/\s+/).length, 0);
                          } else if (r.word_count) {
                            totalWords = r.word_count;
                          }
                          const displayDate = r.date || r.created_at || new Date().toISOString();
                          const displayTitle = r.title || r.assignment_title || 'Untitled Report';
                          const displaySubject = r.subject || r.course_name || 'General';

                          return (
                            <div key={r.id || i} className="liquid-glass-card stagger-enter report-item">
                              <div className="report-meta">
                                <span className="badge badge-success">Local Save</span>
                                <span>{new Date(displayDate).toLocaleDateString()}</span>
                              </div>
                              <h4 style={{ marginTop: '0.5rem', marginBottom: '0.5rem', fontSize: '1.1rem' }}>{displayTitle}</h4>
                              <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{displaySubject}</p>
                              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>{totalWords.toLocaleString()} words</div>
                              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
                                <button className="btn btn-primary" style={{ flex: 1, padding: '0.5rem', fontSize: '0.85rem' }} onClick={(e) => {
                                  e.stopPropagation();

                                  // Safe fallback for corrupted IDB objects or legacy Supabase objects
                                  let dummyForm = { title: r.title || r.assignment_title || 'Untitled', subject: r.subject || 'General', students: [{ name: '', roll: '' }] };
                                  let savedAnswers = [];

                                  if (r.report && r.report.reportData) {
                                    dummyForm = r.report.reportData;
                                    savedAnswers = r.report.answers || [];
                                  } else if (r.html_content) {
                                    try {
                                      savedAnswers = JSON.parse(r.html_content);
                                    } catch (err) {
                                      savedAnswers = [{ text: '', answerHTML: r.html_content }];
                                    }
                                  }

                                  setForm(dummyForm);
                                  const loadedMode = dummyForm.wizardMode || savedAnswers[0]?.wizardMode || r.wizard_mode || 'professional_report';
                                  setWizardMode(loadedMode);
                                  setShowQNums(loadedMode === 'question_paper');
                                  setReport({ reportData: dummyForm, answers: savedAnswers });
                                  setView('editor');
                                }}>👀 View Report</button>
                                
                                <button 
                                  className="btn btn-secondary" 
                                  style={{ padding: '0.5rem', fontSize: '0.85rem', background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', border: '1px solid rgba(239, 68, 68, 0.2)' }}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    if(window.confirm('Delete this report forever?')) {
                                      deleteReport(r.id);
                                    }
                                  }}
                                >🗑️</button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {/* Removed Support AssignAI Section */}
                  </motion.div>
                )}

                {/* ══════════════════════════════════════════
            MODE HEADER & TEMPLATES
            ══════════════════════════════════════════ */}
                {view === 'mode_header' && (
                  <motion.div className="page active" key={view} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.5, ease: "easeOut" }} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '80vh' }}>
                    <ModeHeader
                      mode={wizardMode}
                      onBack={() => setView('dashboard')}
                      onContinue={() => setView('templates')}
                    />
                  </motion.div>
                )}

                {view === 'templates' && (
                  <motion.div className="page active" key={view} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.5, ease: "easeOut" }} style={{ display: 'flex', flexDirection: 'column' }}>
                    <TemplateGallery onSelectTemplate={handleSelectTemplate} onBack={() => setView('mode_header')} wizardMode={wizardMode} />
                  </motion.div>
                )}

                {view === 'wizard' && (
                  <motion.div className="page active" key={view} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.5, ease: "easeOut" }} style={{ display: 'flex', flexDirection: 'column' }}>
                    {generating || genProgress === 100 ? (
                      <GenerationTerminal
                        progress={genProgress}
                        logs={genLogs}
                        streamPreview={streamPreview}
                        isComplete={genProgress === 100 && !generating}
                        onFinish={() => setView('editor')}
                        onDownloadTemplate={() => window.location.href = '/SIT_Front_Page.docx'}
                      />
                    ) : (
                      <>
                        {form.selectedTemplate === 'topic_related_document' ? (
                          <TopicRelatedDocumentFlow
                            form={form}
                            setForm={setForm}
                            askAI={askAI}
                            toast={toast}
                            onComplete={(data) => {
                              setExtractedQuestions(data);
                              handleGenerate(data);
                            }}
                          />
                        ) : (
                          <>
                            {wizardMode === 'professional_report' && (
                              <ReportWizard
                                form={form}
                                setForm={setForm}
                                askAI={askAI}
                                toast={toast}
                                onComplete={(data) => {
                                  setExtractedQuestions(data); // Sync state for DB saving later
                                  handleGenerate(data);
                                }}
                              />
                            )}
                            {wizardMode === 'project_assignment' && (
                              <ProjectWizard
                                form={form}
                                setForm={setForm}
                                askAI={askAI}
                                toast={toast}
                                onComplete={(data) => {
                                  setExtractedQuestions(data);
                                  handleGenerate(data);
                                }}
                              />
                            )}
                            {wizardMode === 'question_paper' && (
                              <QuestionWizard
                                form={form}
                                setForm={setForm}
                                askAI={askAI}
                                toast={toast}
                                onComplete={(data) => {
                                  setExtractedQuestions(data);
                                  handleGenerate(data);
                                }}
                              />
                            )}
                          </>
                        )}
                      </>
                    )}
                  </motion.div>
                )}
                {/* ══════════════════════════════════════════
            REPORT PREVIEW (Full SIT Format)
            ══════════════════════════════════════════ */}
                {view === 'editor' && report && (
                  <motion.div className="page active" key={view} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.5, ease: "easeOut" }} style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', boxSizing: 'border-box', overflow: 'visible' }}>
                    <DocumentEditor
                      report={report}
                      form={form}
                      setForm={setForm}
                      onBack={() => setView('dashboard')}
                      onDownloadPdf={() => handleDownload('pdf')}
                      onDownloadDocx={() => handleDownload('docx')}
                      onSendEmail={sendEmail}
                      emailTo={emailTo}
                      setEmailTo={setEmailTo}
                      emailSending={emailSending}
                    />
                  </motion.div>
                )}

                {view === 'preview' && report && (
                  <motion.div className="page active" key={view} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.5, ease: "easeOut" }} style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', padding: '2rem', boxSizing: 'border-box', overflow: 'visible' }}>

                    <div className="preview-actions-bar" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', marginBottom: '1.5rem', background: 'rgba(255,255,255,0.02)', padding: '1.5rem', borderRadius: 'var(--radius-lg)', border: '1px solid rgba(255,255,255,0.05)' }}>
                      <div className="preview-btn-group" style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap' }}>
                        <button className="btn btn-secondary" onClick={() => setView('dashboard')}>← Back</button>
                        <button className="btn btn-primary" onClick={() => handleDownload('pdf')}>📕 Download PDF</button>
                        <button className="btn btn-primary" onClick={() => handleDownload('docx')} style={{ background: 'linear-gradient(135deg, #2563eb, #1d4ed8)', display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
                          <span style={{ fontSize: '1.2rem' }}>📝</span> Export True DOCX
                        </button>
                        <button
                          className="btn btn-secondary"
                          onClick={handleAIAnalysis}
                          style={{ background: 'rgba(124, 58, 237, 0.2)', border: '1px solid rgba(124, 58, 237, 0.4)', color: '#ddd', display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}
                        >
                          🔬 AI Quality Analyzer
                        </button>
                        {wizardMode === 'project_assignment' && (
                          <button
                            className="btn btn-secondary"
                            onClick={downloadProjectBoilerplate}
                            style={{
                              background: 'linear-gradient(135deg, #10b981, #059669)',
                              color: '#fff',
                              border: 'none',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '0.5rem'
                            }}
                          >
                            <span style={{ fontSize: '1.2rem' }}>📦</span> Boilerplate (.zip)
                          </button>
                        )}
                        <button className={`btn ${isEditing ? 'btn-primary' : 'btn-secondary'}`} onClick={() => { setIsEditing(!isEditing); toast(isEditing ? 'Live Edit Mode Disabled' : 'Live Edit Mode Enabled! You can now type directly on the document.', 'info'); }} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
                          <span style={{ fontSize: '1.2rem' }}>{isEditing ? '🔒' : '✏️'}</span> {isEditing ? 'Lock Editing' : 'Live Edit'}
                        </button>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', marginLeft: '0.5rem' }}>
                          <span style={{ fontSize: '0.85rem', color: '#a0aec0' }}>Font:</span>
                          <select
                            className="form-control"
                            value={form.fontFamily || 'Times New Roman'}
                            onChange={(e) => {
                              setForm(prev => ({ ...prev, fontFamily: e.target.value }));
                              toast(`Font changed to ${e.target.value}`, 'success');
                            }}
                            style={{
                              background: 'rgba(0,0,0,0.5)',
                              color: '#fff',
                              borderColor: 'rgba(255,255,255,0.2)',
                              borderRadius: 'var(--radius-md)',
                              padding: '0.4rem 0.8rem',
                              cursor: 'pointer',
                              fontSize: '0.9rem',
                              width: 'auto',
                              minWidth: '150px'
                            }}
                          >
                            <option value="Times New Roman" style={{ background: '#1a1025' }}>Times New Roman</option>
                            <option value="Arial" style={{ background: '#1a1025' }}>Arial</option>
                            <option value="Courier New" style={{ background: '#1a1025' }}>Courier New</option>
                            <option value="Georgia" style={{ background: '#1a1025' }}>Georgia</option>
                            <option value="Handwritten" style={{ background: '#1a1025' }}>Handwritten (Caveat)</option>
                            <option value="Architects Daughter" style={{ background: '#1a1025' }}>Architects Daughter</option>
                          </select>
                        </div>

                        <AnimatePresence>
                          {isEditing && (
                            <motion.div
                              initial={{ opacity: 0, width: 0, x: -20 }}
                              animate={{ opacity: 1, width: 'auto', x: 0 }}
                              exit={{ opacity: 0, width: 0, x: -20 }}
                              style={{
                                display: 'flex',
                                gap: '0.25rem',
                                background: 'rgba(0,0,0,0.4)',
                                padding: '0.25rem',
                                borderRadius: 'var(--radius-md)',
                                border: '1px solid var(--accent)',
                                boxShadow: '0 0 15px rgba(236,72,153,0.3)',
                                marginLeft: '0.5rem'
                              }}
                            >
                              <button className="btn btn-secondary" onClick={() => handleFormatText('bold')} title="Bold" style={{ padding: '0.4rem 0.8rem', border: 'none', background: 'transparent', fontSize: '1.1rem', fontWeight: 'bold' }}>B</button>
                              <button className="btn btn-secondary" onClick={() => handleFormatText('italic')} title="Italic" style={{ padding: '0.4rem 0.8rem', border: 'none', background: 'transparent', fontSize: '1.1rem', fontStyle: 'italic' }}>I</button>
                              <button className="btn btn-secondary" onClick={() => handleFormatText('underline')} title="Underline" style={{ padding: '0.4rem 0.8rem', border: 'none', background: 'transparent', fontSize: '1.1rem', textDecoration: 'underline' }}>U</button>
                              <div style={{ width: '1px', height: '24px', background: 'rgba(255,255,255,0.2)', margin: '0 0.5rem' }}></div>
                              <button className="btn btn-secondary" onClick={() => handleFormatText('justifyLeft')} title="Align Left" style={{ padding: '0.4rem 0.6rem', border: 'none', background: 'transparent', fontSize: '1rem' }}>⇤</button>
                              <button className="btn btn-secondary" onClick={() => handleFormatText('justifyCenter')} title="Align Center" style={{ padding: '0.4rem 0.6rem', border: 'none', background: 'transparent', fontSize: '1rem' }}>↔</button>
                              <button className="btn btn-secondary" onClick={() => handleFormatText('justifyRight')} title="Align Right" style={{ padding: '0.4rem 0.6rem', border: 'none', background: 'transparent', fontSize: '1rem' }}>⇥</button>
                              <div style={{ width: '1px', height: '24px', background: 'rgba(255,255,255,0.2)', margin: '0 0.5rem' }}></div>
                              <button className="btn btn-secondary" onClick={() => handleFormatText('removeFormat')} title="Clear Formatting" style={{ padding: '0.4rem 0.6rem', border: 'none', background: 'transparent', color: '#f87171' }}>Tₓ</button>
                              <button className="btn btn-secondary" onClick={() => {
                                const next = layoutDensity === 'standard' ? 'compact' : 'standard';
                                setLayoutDensity(next);
                                toast(`Layout switched to ${next} density`, 'success');
                              }} style={{ padding: '0.4rem 0.6rem', border: 'none', background: 'transparent', fontSize: '0.85rem', color: '#60a5fa', marginLeft: '0.25rem' }}>
                                {layoutDensity === 'standard' ? '↙️ Shrink' : '↗️ Standard'}
                              </button>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                      <div className="preview-email-group" style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap', width: '100%' }}>
                        <input type="email" className="form-control" placeholder="email@uni.edu" value={emailTo} onChange={e => setEmailTo(e.target.value)} style={{ maxWidth: '300px', width: '100%' }} />
                        <button className="btn btn-secondary" onClick={sendEmail} disabled={emailSending} style={{ flexShrink: 0 }}>{emailSending ? '⏳ Sending...' : '✉️ Email PDF'}</button>
                      </div>
                    </div>

                    {/* A4 Professional Preview Workspace */}
                    <div className="report-page-container" style={{
                      background: 'rgba(0, 0, 0, 0.4)',
                      backdropFilter: 'blur(10px)',
                      borderRadius: 'var(--radius-lg)',
                      border: '1px solid rgba(255,255,255,0.1)',
                      boxShadow: 'inset 0 10px 30px rgba(0,0,0,0.5)',
                      width: '100%',
                      overflow: 'visible',
                      WebkitOverflowScrolling: 'touch',
                      flex: 1
                    }}>
                      <div style={{ display: 'flex', width: '100%', justifyContent: 'center', padding: '3rem 2rem 5rem 2rem' }}>
                        <div id="report-preview-content" className={`a4-container ${layoutDensity === 'compact' ? 'compact-density' : ''}`} style={{
                          margin: 0,
                          boxShadow: '0 25px 50px -12px rgba(0,0,0,0.8), 0 0 40px rgba(0,0,0,0.3)',
                          borderRadius: '4px',
                          border: '1px solid #e2e8f0',
                          transformOrigin: 'top center',
                          position: 'relative',
                          fontFamily: form.fontFamily === 'Handwritten' ? "'Caveat', cursive" : (form.fontFamily === 'Architects Daughter' ? "'Architects Daughter', cursive" : form.fontFamily || '"Times New Roman", Times, serif')
                        }}>

                          {/* ── CONTINUOUS DOCUMENT ── */}
                          <div className="report-document" style={{ borderRadius: '4px', overflow: 'hidden' }}>

                            {/* Single HTML header for screen preview (hidden during PDF export) */}
                            <div className={`report-header ${isEditing ? 'is-editing' : ''}`} style={{ display: 'flex', justifyContent: 'space-between', borderBottom: `1.5px solid ${wizardMode === 'project_assignment' ? '#10b981' : (wizardMode === 'question_paper' ? '#1d4ed8' : '#8b0000')}`, paddingBottom: '5px', marginBottom: '15px' }}>
                              <span
                                contentEditable={isEditing}
                                suppressContentEditableWarning={true}
                                onBlur={(e) => { if (isEditing) setForm({ ...form, headerLeft: e.currentTarget.innerText }) }}
                                dangerouslySetInnerHTML={{ __html: form.headerLeft !== undefined ? form.headerLeft : `Academic year - ${form.year || '2025-26'}` }}
                              />
                              <span
                                contentEditable={isEditing}
                                suppressContentEditableWarning={true}
                                onBlur={(e) => { if (isEditing) setForm({ ...form, headerRight: e.currentTarget.innerText }) }}
                                dangerouslySetInnerHTML={{ __html: form.headerRight !== undefined ? form.headerRight : (form.subject?.split(' | Student:')[0] || '') }}
                              />
                            </div>

                            <div className="report-body">
                              {report.answers.map((a, i) => {
                                const isNewUnit = i === 0 || a.unit !== report.answers[i - 1].unit;
                                return (
                                  <React.Fragment key={i}>
                                    {/* 1. QUESTION PAPER FORMAT */}
                                    {wizardMode === 'question_paper' && (
                                      <div className={`question-block ${isNewUnit && i !== 0 ? 'new-unit-break' : ''}`} style={{ position: 'relative' }}>
                                        {isEditing && (
                                          <button
                                            className="btn btn-secondary"
                                            style={{ position: 'absolute', top: '-10px', right: '0px', fontSize: '0.8rem', padding: '4px 8px', zIndex: 10, background: 'var(--bg-card)', borderColor: 'var(--accent)' }}
                                            onClick={(e) => { e.stopPropagation(); handleRerollSingle(i); }}
                                          >
                                            🔄 Reroll AI
                                          </button>
                                        )}
                                        {showUnits && isNewUnit && a.unit && (
                                          <h1 className="unit-heading avoid-break" style={{ textAlign: 'center', fontSize: '18pt', marginTop: '0px', marginBottom: '10pt', textTransform: 'uppercase', fontFamily: 'inherit', fontWeight: 'bold', color: '#000', pageBreakAfter: 'avoid' }}>
                                            {a.unit}
                                          </h1>
                                        )}
                                        <div style={{ marginBottom: '1.5rem', pageBreakInside: 'avoid', pageBreakAfter: 'avoid' }}>
                                          <p className="q-heading" style={{ fontFamily: 'inherit', fontSize: '13pt', margin: '0 0 1rem 0', lineHeight: '1.4', pageBreakAfter: 'avoid' }}>
                                            {showQNums && (
                                              <em style={{ color: '#2b6cb0', fontWeight: 'bold', marginRight: '6px' }}>Q{a.num || i + 1}:</em>
                                            )}
                                            <strong style={{ color: '#000' }}>{a.text}</strong>
                                          </p>
                                        </div>
                                        <div className={`report-content ${isEditing ? 'is-editing' : ''}`} contentEditable={isEditing} suppressContentEditableWarning={true} onBlur={(e) => { if (!isEditing) return; const newHtml = e.currentTarget.innerHTML; const newAnswers = [...report.answers]; newAnswers[i].answerHTML = newHtml; setReport({ ...report, answers: newAnswers }); }} dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(a.answerHTML || 'Error generating answer. Please try again.') }} />
                                      </div>
                                    )}

                                    {/* 2. PROFESSIONAL REPORT FORMAT */}
                                    {wizardMode === 'professional_report' && (
                                      <div className={`chapter-block ${i !== 0 ? 'new-unit-break' : ''}`} style={{ position: 'relative', pageBreakBefore: i !== 0 ? 'always' : 'auto' }}>
                                        {isEditing && (
                                          <button className="btn btn-secondary" style={{ position: 'absolute', top: '-10px', right: '0px', fontSize: '0.8rem', padding: '4px 8px', zIndex: 10, background: 'var(--bg-card)', borderColor: 'var(--accent)' }} onClick={(e) => { e.stopPropagation(); handleRerollSingle(i); }}>
                                            🔄 Reroll AI
                                          </button>
                                        )}
                                        <div style={{ marginBottom: '2rem', pageBreakInside: 'avoid', pageBreakAfter: 'avoid', textAlign: 'center' }}>
                                          {!a.isAbstract && !a.isTOC && (
                                            <div style={{ fontSize: '14pt', color: '#64748b', textTransform: 'uppercase', letterSpacing: '2px', marginBottom: '0.5rem', fontFamily: 'sans-serif' }}>
                                              Chapter {a.num}
                                            </div>
                                          )}
                                          <h2 className="chapter-heading" style={{ fontFamily: 'Georgia, serif', fontSize: '24pt', margin: '0', color: '#0f172a', fontWeight: 'bold' }}>
                                            {a.text}
                                          </h2>
                                          <div style={{ width: '50px', height: '3px', background: '#ec4899', margin: '1rem auto' }}></div>
                                        </div>
                                        <div className={`report-content ${isEditing ? 'is-editing' : ''}`} style={{ fontFamily: 'Georgia, serif', fontSize: '12pt', lineHeight: '1.8' }} contentEditable={isEditing} suppressContentEditableWarning={true} onBlur={(e) => { if (!isEditing) return; const newHtml = e.currentTarget.innerHTML; const newAnswers = [...report.answers]; newAnswers[i].answerHTML = newHtml; setReport({ ...report, answers: newAnswers }); }} dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(a.answerHTML || 'Error generating answer. Please try again.') }} />
                                      </div>
                                    )}

                                    {/* 3. PROJECT ASSIGNMENT FORMAT */}
                                    {wizardMode === 'project_assignment' && (
                                      <div className={`tech-block ${i !== 0 ? 'new-unit-break' : ''}`} style={{ position: 'relative', marginBottom: '3rem', pageBreakBefore: i !== 0 ? 'always' : 'auto' }}>
                                        {isEditing && (
                                          <button className="btn btn-secondary" style={{ position: 'absolute', top: '-10px', right: '0px', fontSize: '0.8rem', padding: '4px 8px', zIndex: 10, background: 'var(--bg-card)', borderColor: 'var(--accent)' }} onClick={(e) => { e.stopPropagation(); handleRerollSingle(i); }}>
                                            🔄 Reroll AI
                                          </button>
                                        )}
                                        <div style={{ marginBottom: '1.5rem', pageBreakInside: 'avoid', pageBreakAfter: 'avoid', borderBottom: '2px solid #e2e8f0', paddingBottom: '0.5rem' }}>
                                          <h2 className="tech-heading" style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: '18pt', margin: '0', color: '#0f172a', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                                            <span style={{ background: '#10b981', color: '#fff', padding: '0.2rem 0.6rem', borderRadius: '4px', fontSize: '12pt' }}>
                                              {a.isArch ? 'SYS' : `STEP ${a.num}`}
                                            </span>
                                            {a.text}
                                          </h2>
                                        </div>
                                        <div className={`report-content ${isEditing ? 'is-editing' : ''}`} style={{ fontFamily: 'system-ui, sans-serif', fontSize: '11pt', lineHeight: '1.6' }} contentEditable={isEditing} suppressContentEditableWarning={true} onBlur={(e) => { if (!isEditing) return; const newHtml = e.currentTarget.innerHTML; const newAnswers = [...report.answers]; newAnswers[i].answerHTML = newHtml; setReport({ ...report, answers: newAnswers }); }} dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(a.answerHTML || 'Error generating answer. Please try again.') }} />
                                      </div>
                                    )}
                                  </React.Fragment>
                                );
                              })}
                            </div>

                            {/* Single HTML footer for screen preview (hidden during PDF export) */}
                            <div className={`report-footer ${isEditing ? 'is-editing' : ''}`} style={{ display: 'flex', justifyContent: 'space-between', borderTop: `1.5px solid ${wizardMode === 'project_assignment' ? '#10b981' : (wizardMode === 'question_paper' ? '#1d4ed8' : '#8b0000')}`, paddingTop: '5px', marginTop: '25px' }}>
                              <span
                                contentEditable={isEditing}
                                suppressContentEditableWarning={true}
                                onBlur={(e) => { if (isEditing) setForm({ ...form, footerLeft: e.currentTarget.innerText }) }}
                                dangerouslySetInnerHTML={{ __html: form.footerLeft !== undefined ? form.footerLeft : `Dept of ${form.dept || ''}, ${form.inst || ''}` }}
                              />
                              <span
                                contentEditable={isEditing}
                                suppressContentEditableWarning={true}
                                onBlur={(e) => { if (isEditing) setForm({ ...form, footerRight: e.currentTarget.innerText }) }}
                                dangerouslySetInnerHTML={{ __html: form.footerRight !== undefined ? form.footerRight : 'Page Preview' }}
                              />
                            </div>

                          </div>

                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* ══════════════════════════════════════════
            BATCH WIZARD
            ══════════════════════════════════════════ */}
                {view === 'batch-wizard' && (
                  <motion.div className="page active" key={view} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.5, ease: "easeOut" }} style={{ display: 'flex', flexDirection: 'column' }}>
                    <div className="stepper">
                      <div className="stepper-line"><div className="stepper-progress" style={{ width: `${(batchStep / 4) * 100}%` }} /></div>
                      {['Details', 'Questions', 'Class CSV', 'Review', 'Generate'].map((label, i) => (
                        <div key={i} className={`step ${batchStep === i ? 'active' : ''} ${batchStep > i ? 'done' : ''}`}>
                          <div className="step-dot">{batchStep > i ? '✓' : i + 1}</div>
                          <div className="step-label">{label}</div>
                        </div>
                      ))}
                    </div>

                    {/* STEP 0: Details */}
                    {batchStep === 0 && (
                      <div className="liquid-glass-card stagger-enter" style={{ maxWidth: '700px', margin: '0 auto', width: '100%', padding: '2.5rem' }}>
                        <h2 style={{ marginBottom: '0.5rem' }}>Batch Details</h2>
                        <div className="form-grid">
                          <div className="form-group col-span-2">
                            <label className="form-label">Batch Mode</label>
                            <select className="form-control" value={batchMode} onChange={e => setBatchMode(e.target.value)}>
                              <option value="question_paper">Question Paper Solver (PDF Upload)</option>
                              <option value="professional_report">Professional Report (Unique CSV Topics)</option>
                              <option value="project_assignment">Project Assignment (Unique CSV Ideas)</option>
                            </select>
                          </div>
                          <div className="form-group col-span-2">
                            <label className="form-label">Assignment Title</label>
                            <input className="form-control" placeholder="e.g. Assignment on Data Structures" value={form.title} onChange={e => updateForm('title', e.target.value)} />
                          </div>
                          <div className="form-group">
                            <label className="form-label">Subject</label>
                            <input className="form-control" placeholder="e.g. Biology" value={form.subject} onChange={e => updateForm('subject', e.target.value)} />
                          </div>
                          <div className="form-group">
                            <label className="form-label">Course Code</label>
                            <input className="form-control" value={form.course} onChange={e => updateForm('course', e.target.value)} />
                          </div>
                          <div className="form-group">
                            <label className="form-label">Department</label>
                            <select className="form-control" value={form.dept} onChange={e => updateForm('dept', e.target.value)}>
                              <option>ISE</option><option>CSE</option><option>ECE</option>
                            </select>
                          </div>
                          <div className="form-group">
                            <label className="form-label">Institution</label>
                            <input className="form-control" value={form.inst} onChange={e => updateForm('inst', e.target.value)} />
                          </div>
                        </div>

                        <div style={{ marginTop: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem', background: 'rgba(236,72,153,0.05)', padding: '1rem', borderRadius: 'var(--radius-md)', border: '1px solid rgba(236,72,153,0.2)' }}>
                          <input type="checkbox" id="includeImagesBatch" checked={includeImages} onChange={e => setIncludeImages(e.target.checked)} style={{ width: '1.2rem', height: '1.2rem', cursor: 'pointer' }} />
                          <label htmlFor="includeImagesBatch" style={{ cursor: 'pointer', fontSize: '0.95rem', color: 'var(--text-primary)' }}>
                            <strong>Generate AI Diagrams & Images</strong> <span style={{ color: 'var(--text-secondary)' }}>(when explicitly asked in a question)</span>
                          </label>
                        </div>

                        <div style={{ marginTop: '2rem', display: 'flex', justifyContent: 'space-between' }}>
                          <button className="btn btn-secondary" onClick={() => setView('dashboard')}>← Dashboard</button>
                          <button className="btn btn-primary" onClick={() => {
                            if (!form.title || !form.subject) return toast('Title & Subject required', 'error');
                            if (batchMode === 'question_paper') {
                              setBatchStep(1);
                            } else {
                              setBatchStep(2); // Skip PDF upload for Report & Project modes
                            }
                          }}>Next →</button>
                        </div>
                      </div>
                    )}

                    {/* STEP 1: Questions Upload */}
                    {batchStep === 1 && (
                      <div className="liquid-glass-card stagger-enter" style={{ maxWidth: '700px', margin: '0 auto', width: '100%', padding: '2.5rem' }}>
                        <h2 style={{ marginBottom: '0.5rem' }}>Upload Question Paper</h2>
                        <div className="upload-zone">
                          <input type="file" accept=".pdf,.txt,.png,.jpg" onChange={handleFile} />
                          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📄</div>
                          <h3>Drop Question Paper</h3>
                        </div>
                        {extractedQuestions.length > 0 && (
                          <div style={{ marginTop: '1.5rem' }}>
                            <h4 style={{ marginBottom: '0.75rem' }}>Extracted ({extractedQuestions.length})</h4>
                            <div className="q-editor" style={{ maxHeight: '200px', overflowY: 'auto' }}>
                              {extractedQuestions.map((q, i) => (
                                <div key={i} className="q-card">
                                  <div className="q-num">{q.num}</div>
                                  <div className="q-text">
                                    <textarea className="q-textarea" value={q.text} onChange={e => { const u = [...extractedQuestions]; u[i].text = e.target.value; setExtractedQuestions(u); }} />
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                        <div style={{ marginTop: '2rem', display: 'flex', justifyContent: 'space-between' }}>
                          <button className="btn btn-secondary" onClick={() => setBatchStep(0)}>← Back</button>
                          <button className="btn btn-primary" onClick={() => { if (extractedQuestions.length === 0) return toast(uploadedFile ? 'No text extracted from PDF. Please upload an image instead for AI Vision.' : 'Upload file first', 'error'); setBatchStep(2); }}>Next →</button>
                        </div>
                      </div>
                    )}

                    {/* STEP 2: CSV Upload */}
                    {batchStep === 2 && (
                      <div className="liquid-glass-card stagger-enter" style={{ maxWidth: '700px', margin: '0 auto', width: '100%', padding: '2.5rem' }}>
                        <h2 style={{ marginBottom: '0.5rem' }}>Upload Class List (CSV)</h2>
                        <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem', lineHeight: 1.5 }}>
                          {batchMode === 'question_paper' && "Format: Name, USN (e.g., John Doe, 1SI21IS001)"}
                          {batchMode === 'professional_report' && "Format: Name, USN, Report Topic, Custom Instructions (e.g., John, 001, AI Systems, Focus on ML)"}
                          {batchMode === 'project_assignment' && "Format: Name, USN, Project Idea (e.g., John, 001, E-Commerce Platform)"}
                        </p>
                        <div className="upload-zone">
                          <input type="file" accept=".csv,.txt" onChange={handleCSVUpload} />
                          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>👥</div>
                          <h3>Drop CSV Here</h3>
                        </div>
                        <div style={{ marginTop: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <button className="btn btn-secondary" onClick={() => setBatchStep(batchMode === 'question_paper' ? 1 : 0)}>← Back</button>
                          <button className="btn" onClick={downloadCSVTemplate} style={{ border: '1px solid #3b82f6', color: '#3b82f6', background: 'transparent' }}>📥 Download Template</button>
                        </div>
                      </div>
                    )}

                    {/* STEP 3.5: Bulk Selection */}
                    {batchStep === 3.5 && (
                      <div className="liquid-glass-card stagger-enter" style={{ maxWidth: '800px', margin: '0 auto', width: '100%', padding: '2.5rem' }}>
                        <h2 style={{ marginBottom: '0.5rem' }}>Select Students</h2>
                        <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
                          Choose which students to generate reports for in this batch.
                        </p>

                        <div style={{ background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', maxHeight: '400px', overflowY: 'auto', padding: '1rem' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '0.5rem' }}>
                            <label style={{ display: 'flex', gap: '1rem', alignItems: 'center', cursor: 'pointer', fontWeight: 'bold' }}>
                              <input
                                type="checkbox"
                                checked={batchStudents.every(s => s.selected !== false)}
                                onChange={(e) => {
                                  const val = e.target.checked;
                                  setBatchStudents(batchStudents.map(s => ({ ...s, selected: val })));
                                }}
                              />
                              <span>Select All ({batchStudents.length})</span>
                            </label>
                          </div>

                          {batchStudents.map((student, idx) => (
                            <label key={student.id} style={{ display: 'flex', gap: '1rem', alignItems: 'center', padding: '0.8rem', borderBottom: '1px solid rgba(255,255,255,0.05)', cursor: 'pointer' }}>
                              <input
                                type="checkbox"
                                checked={student.selected !== false}
                                onChange={(e) => {
                                  const updated = [...batchStudents];
                                  updated[idx].selected = e.target.checked;
                                  setBatchStudents(updated);
                                }}
                              />
                              <div style={{ display: 'flex', flexDirection: 'column' }}>
                                <span style={{ fontWeight: 'bold', color: '#fff' }}>{student.name} ({student.roll || 'No USN'})</span>
                                {batchMode === 'professional_report' && <span style={{ fontSize: '0.8rem', color: '#a0aec0' }}>Topic: {student.topic}</span>}
                                {batchMode === 'project_assignment' && <span style={{ fontSize: '0.8rem', color: '#a0aec0' }}>Project: {student.projectIdea}</span>}
                              </div>
                            </label>
                          ))}
                        </div>

                        <div style={{ position: 'sticky', bottom: '0', background: 'rgba(15, 23, 42, 0.9)', padding: '1rem', marginTop: '2rem', display: 'flex', justifyContent: 'space-between', borderTop: '1px solid rgba(255,255,255,0.1)', backdropFilter: 'blur(10px)', zIndex: 10 }}>
                          <button className="btn btn-secondary" onClick={() => setBatchStep(2)}>← Back</button>
                          <button className="btn btn-primary" onClick={() => setBatchStep(3)} style={{ boxShadow: '0 4px 15px rgba(236, 72, 153, 0.3)' }}>Next: Review →</button>
                        </div>
                      </div>
                    )}

                    {/* STEP 3: Review */}
                    {batchStep === 3 && (
                      <div className="liquid-glass-card stagger-enter" style={{ maxWidth: '700px', margin: '0 auto', width: '100%', padding: '2.5rem' }}>
                        <h2 style={{ marginBottom: '0.5rem' }}>Ready for Batch Generation</h2>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '2rem' }}>
                          <div><span className="mono">SUBJECT</span><br /><strong>{form.subject}</strong></div>
                          <div><span className="mono">STUDENTS</span><br /><strong>{batchStudents.length} Students</strong></div>
                          {batchMode === 'question_paper' && (
                            <div><span className="mono">QUESTIONS</span><br /><strong>{extractedQuestions.length} Questions</strong></div>
                          )}
                          <div><span className="mono">TOTAL AI CALLS</span><br /><strong>{batchMode === 'question_paper' ? batchStudents.length * extractedQuestions.length : batchStudents.length} API Calls</strong></div>
                        </div>

                        <div style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)', padding: '1rem', borderRadius: 'var(--radius-md)', marginBottom: '2rem' }}>
                          <p style={{ margin: 0, color: '#fca5a5', fontSize: '0.9rem' }}>
                            <strong>⚠️ Important Notice:</strong> To prevent hitting AI rate limits while generating reports for multiple students, please use different Gmail logins across multiple tabs or browsers. Generating too many reports on a single account may cause the AI provider to temporarily block your requests.
                          </p>
                        </div>

                        <div style={{ position: 'sticky', bottom: '0', background: 'rgba(15, 23, 42, 0.9)', padding: '1rem', marginTop: '2rem', display: 'flex', justifyContent: 'space-between', borderTop: '1px solid rgba(255,255,255,0.1)', backdropFilter: 'blur(10px)', zIndex: 10 }}>
                          <button className="btn btn-secondary" onClick={() => setBatchStep(2)}>← Back</button>
                          <button className="btn btn-primary" onClick={startBatchGeneration} style={{ background: 'linear-gradient(135deg, #10b981, #059669)', boxShadow: '0 4px 15px rgba(16, 185, 129, 0.3)' }}>🚀 Start Batch Generation</button>
                        </div>
                      </div>
                    )}

                    {/* STEP 4: Generating */}
                    {batchStep === 4 && (
                      <div className="loader-container" style={{ minHeight: '60vh' }}>
                        {isBatchGenerating && <div className="spinner" />}
                        {!isBatchGenerating && <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>📦</div>}
                        <h2>{isBatchGenerating ? 'Batch Generating Class Reports...' : 'Batch Generation Complete!'}</h2>
                        <div className="progress-bar"><div className="progress-fill" style={{ width: `${batchProgress}%` }} /></div>
                        <p className="mono">{Math.round(batchProgress)}%</p>
                        <div className="log-box">
                          {batchLogs.map((log, i) => <div key={i} className="log-line">{log}</div>)}
                        </div>
                        {!isBatchGenerating && batchZipBlob && (
                          <div style={{ marginTop: '2rem', display: 'flex', flexDirection: 'column', gap: '2rem', alignItems: 'center' }}>
                            <button className="btn btn-primary" style={{ padding: '1rem 2rem' }} onClick={() => saveAs(batchZipBlob, `${form.subject}_Class_Reports.zip`)}>
                              📥 Download ZIP ({batchStudents.length} Reports)
                            </button>

                            <div className="liquid-glass-card stagger-enter" style={{ padding: '1.5rem', textAlign: 'center', width: '100%', maxWidth: '500px' }}>
                              <h4 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', color: 'var(--accent)' }}>📄 Official SIT Front Page</h4>
                              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>Download the editable SIT Front Page template to distribute or attach.</p>
                              <a href="/SIT_Front_Page.docx" download className="btn btn-secondary" style={{ display: 'inline-block', textDecoration: 'none' }}>📥 Download SIT Template (DOCX)</a>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </motion.div>
                )}


              </AnimatePresence>
            </main>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── AI DOCUMENT ANALYZER MODAL ── */}
      <AnimatePresence>
        {showAnalyzer && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              background: 'rgba(0, 0, 0, 0.75)',
              backdropFilter: 'blur(10px)',
              zIndex: 9999,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '2rem'
            }}
          >
            <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
            <motion.div
              initial={{ scale: 0.9, y: 30 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 30 }}
              style={{
                background: 'rgba(15, 10, 25, 0.9)',
                border: '1px solid rgba(139, 92, 246, 0.3)',
                boxShadow: '0 20px 50px rgba(0, 0, 0, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.1)',
                borderRadius: '16px',
                padding: '2rem',
                width: '100%',
                maxWidth: '650px',
                maxHeight: '85vh',
                overflowY: 'auto',
                color: '#fff',
                position: 'relative'
              }}
            >
              <button
                onClick={() => setShowAnalyzer(false)}
                style={{
                  position: 'absolute',
                  top: '1rem',
                  right: '1rem',
                  background: 'transparent',
                  border: 'none',
                  color: '#a0aec0',
                  fontSize: '1.5rem',
                  cursor: 'pointer'
                }}
              >
                ✕
              </button>

              <h3 style={{ marginTop: 0, marginBottom: '1.5rem', fontSize: '1.6rem', color: '#c084fc', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span>🔬</span> AI Document Analyzer & Quality Inspector
              </h3>

              {isAnalyzing ? (
                <div style={{ textAlign: 'center', padding: '4rem 1rem' }}>
                  <div className="spinner" style={{ width: '50px', height: '50px', border: '3px solid rgba(139, 92, 246, 0.2)', borderTopColor: '#8b5cf6', borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '0 auto 1.5rem' }}></div>
                  <p style={{ color: '#c084fc', fontWeight: 'bold' }}>Running advanced linguistic & academic QA checks...</p>
                  <p style={{ fontSize: '0.85rem', color: '#a0aec0' }}>Evaluating formatting, layout parameters, tone and completeness.</p>
                </div>
              ) : analysisResult ? (
                <div>
                  <div style={{ display: 'flex', gap: '2rem', alignItems: 'center', background: 'rgba(255,255,255,0.02)', padding: '1.5rem', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)', marginBottom: '1.5rem' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', width: '100px', height: '100px', borderRadius: '50%', background: `conic-gradient(#8b5cf6 ${analysisResult.score * 3.6}deg, rgba(255,255,255,0.05) 0deg)`, position: 'relative', boxShadow: '0 0 20px rgba(139,92,246,0.3)' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', width: '84px', height: '84px', borderRadius: '50%', background: '#0f0a19', position: 'absolute' }}>
                        <span style={{ fontSize: '1.8rem', fontWeight: 'bold', color: '#c084fc' }}>{analysisResult.score}</span>
                        <span style={{ fontSize: '0.7rem', color: '#a0aec0' }}>Quality Score</span>
                      </div>
                    </div>
                    <div>
                      <h4 style={{ margin: 0, fontSize: '1.2rem', color: '#fff' }}>Assessment Overview</h4>
                      <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.95rem', color: '#a0aec0' }}>
                        Tone Detected: <strong style={{ color: '#818cf8' }}>{analysisResult.tone}</strong>
                      </p>
                      <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.85rem', color: '#a0aec0' }}>
                        {analysisResult.score >= 90 ? '🏆 Exceptional Academic Rigor!' : '📈 Good work! Standard academic structure found.'}
                      </p>
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
                    <div>
                      <h5 style={{ margin: '0 0 0.75rem 0', color: '#34d399', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                        <span>✓</span> Key Strengths
                      </h5>
                      <ul style={{ paddingLeft: '1.25rem', margin: 0, fontSize: '0.85rem', color: '#d1d5db', lineHeight: 1.6 }}>
                        {analysisResult.strengths?.map((s, i) => (
                          <li key={i}>{s}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <h5 style={{ margin: '0 0 0.75rem 0', color: '#fb7185', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                        <span>⚠</span> Critical Gaps
                      </h5>
                      <ul style={{ paddingLeft: '1.25rem', margin: 0, fontSize: '0.85rem', color: '#d1d5db', lineHeight: 1.6 }}>
                        {analysisResult.gaps?.map((g, i) => (
                          <li key={i}>{g}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div style={{ background: 'rgba(139,92,246,0.05)', border: '1px solid rgba(139,92,246,0.2)', padding: '1rem', borderRadius: '8px', marginBottom: '2rem' }}>
                    <h5 style={{ margin: '0 0 0.5rem 0', color: '#a78bfa' }}>🤖 Actionable Recommendations</h5>
                    <ul style={{ paddingLeft: '1.25rem', margin: 0, fontSize: '0.85rem', color: '#e9d5ff', lineHeight: 1.5 }}>
                      {analysisResult.recommendations?.map((r, i) => (
                        <li key={i}>{r}</li>
                      ))}
                    </ul>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
                    <button
                      onClick={() => setShowAnalyzer(false)}
                      style={{ background: 'rgba(255,255,255,0.05)', color: '#fff', border: '1px solid rgba(255,255,255,0.1)', padding: '0.6rem 1.5rem', borderRadius: '100px', cursor: 'pointer' }}
                    >
                      Dismiss
                    </button>
                    <button
                      onClick={handleAIAutoOptimize}
                      disabled={isOptimizing}
                      style={{ background: 'linear-gradient(135deg, #8b5cf6, #ec4899)', color: '#fff', border: 'none', padding: '0.6rem 1.8rem', borderRadius: '100px', cursor: 'pointer', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                    >
                      {isOptimizing ? (
                        <>
                          <span className="spinner" style={{ width: '16px', height: '16px', border: '2px solid rgba(255,255,255,0.2)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></span>
                          Optimizing...
                        </>
                      ) : (
                        <>
                          <span>✨</span> Apply Auto-Optimizations
                        </>
                      )}
                    </button>
                  </div>
                </div>
              ) : (
                <div style={{ textAlign: 'center', padding: '2rem' }}>
                  <p>No analysis loaded. Please try again.</p>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── TOASTS ── */}
      <div className="toast-container">
        {toasts.map(t => (
          <div key={t.id} className={`toast ${t.type}`}>
            <span>{t.type === 'success' ? '✅' : t.type === 'error' ? '❌' : 'ℹ️'}</span>
            <span>{t.msg}</span>
          </div>
        ))}
      </div>

      {isMounted && !!user && (
        <GuideBot
          onNavigate={(v) => setView(v)}
        />
      )}
    </>
  );
}
