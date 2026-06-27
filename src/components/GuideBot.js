"use client";
import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float } from '@react-three/drei';

// Mini 3D Core for the Header
const MiniCore = () => {
  const coreRef = useRef();
  useFrame((state) => {
    if (coreRef.current) {
      coreRef.current.rotation.y = state.clock.elapsedTime * 0.5;
      coreRef.current.rotation.x = state.clock.elapsedTime * 0.2;
    }
  });

  return (
    <Float speed={2} rotationIntensity={0.5} floatIntensity={1}>
      <mesh ref={coreRef} scale={1.5}>
        <icosahedronGeometry args={[1, 1]} />
        <meshPhysicalMaterial 
          color="#ec4899"
          emissive="#db2777"
          emissiveIntensity={0.8}
          wireframe={true}
          transparent
          opacity={0.8}
        />
      </mesh>
      <mesh scale={0.6}>
        <sphereGeometry args={[1, 16, 16]} />
        <meshBasicMaterial color="#fbcfe8" />
      </mesh>
    </Float>
  );
};

// Simple Markdown Parser for GuideBot
const renderMarkdown = (text) => {
  if (!text) return null;
  const lines = text.split('\n');
  return lines.map((line, lineIdx) => {
    const parts = line.split(/(\*\*.*?\*\*|\*.*?\*|`.*?`)/g);
    const renderedLine = parts.map((part, i) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={i} style={{ color: '#fff', fontWeight: 800 }}>{part.slice(2, -2)}</strong>;
      }
      if (part.startsWith('*') && part.endsWith('*')) {
        return <em key={i} style={{ color: '#fbcfe8' }}>{part.slice(1, -1)}</em>;
      }
      if (part.startsWith('`') && part.endsWith('`')) {
        return <code key={i} style={{ background: 'rgba(255,255,255,0.1)', padding: '2px 4px', borderRadius: '4px', color: '#10b981', fontSize: '0.85em' }}>{part.slice(1, -1)}</code>;
      }
      return <span key={i}>{part}</span>;
    });
    return (
      <div key={lineIdx} style={{ minHeight: '1rem', marginBottom: line.startsWith('-') ? '0.5rem' : '0' }}>
        {line.startsWith('-') ? <span style={{ marginLeft: '1rem' }}>• {renderedLine.slice(1)}</span> : renderedLine}
      </div>
    );
  });
};

export default function GuideBot({ onNavigate }) {
  const [isOpen, setIsOpen] = useState(false);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [messages, setMessages] = useState([
    { id: 1, type: 'bot', text: 'Hi! I am the AssignAI Guide Core. How can I assist your workflow today?' }
  ]);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isOpen]);

  const handleAction = (action) => {
    setMessages(prev => [...prev, { id: Date.now(), type: 'user', text: action.label }]);
    setIsTyping(true);
    setTimeout(() => {
      setMessages(prev => [...prev, { id: Date.now() + 1, type: 'bot', text: action.response, btnLabel: action.btnLabel, btnAction: action.btnAction }]);
      setIsTyping(false);
    }, 600);
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    
    const userMsg = inputText.trim();
    setInputText('');
    setMessages(prev => [...prev, { id: Date.now(), type: 'user', text: userMsg }]);
    setIsTyping(true);

    try {
      const token = (() => {
        try {
          return JSON.parse(window.localStorage.getItem('assignai_user') || '{}')?.token || '';
        } catch {
          return '';
        }
      })();

      const res = await fetch('/api/nvidia', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ 
          stream: true,
          prompt: `You are AssignAI GuideBot, a multi-functional, charming, and highly intelligent AI companion. 
You are here to assist the user with anything they need—ranging from guiding them on how to use the AssignAI platform (login, dashboard, report generation, exports) to answering general knowledge questions, writing code, brainstorming, explaining complex topics, or having friendly casual conversations, small talk, and gossips.
Respond to the user's input directly, helpfully, and with high intelligence. Keep answers readable and engaging.
The user asks: ${userMsg}`
        })
      });

      if (!res.ok) throw new Error('Network response was not ok');

      const botMessageId = Date.now() + 1;
      setMessages(prev => [...prev, { id: botMessageId, type: 'bot', text: '' }]);
      setIsTyping(false);

      const reader = res.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let done = false;
      let fullResponse = '';
      let buffer = '';

      while (!done) {
        const { value, done: readerDone } = await reader.read();
        done = readerDone;
        if (value) {
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop(); // Keep the last incomplete line in buffer

          for (const line of lines) {
            if (line.trim() === '') continue;
            if (line.startsWith('data: ')) {
              const dataStr = line.replace('data: ', '').trim();
              if (dataStr === '[DONE]') continue;
              try {
                const parsed = JSON.parse(dataStr);
                const content = parsed.choices?.[0]?.delta?.content || '';
                if (content) {
                  fullResponse += content;
                  setMessages(prev => prev.map(m => m.id === botMessageId ? { ...m, text: fullResponse } : m));
                }
              } catch (e) {
                // Ignore incomplete JSON parses natively
              }
            }
          }
        }
      }
    } catch (err) {
      console.error('GuideBot AI Error:', err);
      setMessages(prev => [...prev, { id: Date.now() + 1, type: 'bot', text: "I'm having trouble connecting to my neural net right now. Please try one of the suggested topics below!" }]);
      setIsTyping(false);
    }
  };

  const actions = [
    {
      label: 'How to Login?',
      response: 'AssignAI uses secure authentication and cloud storage. Click the button below to go to the login portal. You will be briefly redirected to our secure identity provider to authorize, then instantly routed back securely.',
      btnLabel: 'Go to Secure Login ➔',
      btnAction: 'login'
    },
    {
      label: 'How to Generate Reports?',
      response: 'It is fully automated! Go to the Dashboard, click "New Report", and enter your Topic, Subject, and desired Tone. The AI Engine will handle the rest.',
      btnLabel: 'Go To Dashboard ➔',
      btnAction: 'dashboard'
    },
    {
      label: 'How to Download/Export?',
      response: 'Once your report is generated, you will see a live preview. At the top of the preview, you can click "Export PDF" or "Export True DOCX" to download it directly to your device.',
      btnLabel: 'Generate a Report First ➔',
      btnAction: 'wizard'
    },
    {
      label: 'Tell me a Secret/Gossip 🤫',
      response: 'Lean in close... rumor has it that our founder, Mohamed Fazil Pasha, coded this entire 3D cosmos backdrop in a single night fueled by five double-espressos! Also, our neural engines secretly compose futuristic poetry when the server is idle. Ask me anything else, or let me know what you want to gossip about!',
    }
  ];

  const executeAction = (actionType) => {
    if (onNavigate) {
      if (actionType === 'login') onNavigate('auth');
      if (actionType === 'dashboard') onNavigate('dashboard');
      if (actionType === 'wizard') onNavigate('wizard');
    }
    setIsOpen(false);
  };

  return (
    <div className="guidebot-wrapper">
      <style>{`
        .guidebot-wrapper {
          position: fixed;
          bottom: 30px;
          right: 30px;
          z-index: 99999;
        }
        .guidebot-popup {
          position: absolute;
          bottom: 80px;
          right: 0;
          width: calc(100dvw - 60px);
          max-width: 380px;
          height: 550px;
          background: rgba(10, 10, 10, 0.8);
          backdrop-filter: blur(20px);
          border: 1px solid rgba(236,72,153,0.3);
          border-radius: 24px;
          display: flex;
          flex-direction: column;
          box-shadow: 0 20px 50px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.05) inset;
          overflow: hidden;
        }
        .guidebot-btn {
          width: 64px;
          height: 64px;
          border-radius: 50%;
          background: linear-gradient(135deg, #ec4899, #8b5cf6);
          border: none;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.8rem;
          box-shadow: 0 0 30px rgba(236,72,153,0.5);
          color: #fff;
          z-index: 99999;
        }
        @media (max-width: 768px) {
          .guidebot-wrapper {
            bottom: 15px;
            right: 15px;
          }
          .guidebot-btn {
            width: 48px;
            height: 48px;
            font-size: 1.3rem;
          }
          .guidebot-popup {
            bottom: 60px;
            right: 0;
            width: calc(100dvw - 30px);
            height: 70vh;
            max-height: 500px;
          }
        }
      `}</style>
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            className="guidebot-popup"
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.9, transition: { duration: 0.2 } }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
          >
            {/* Header */}
            <div style={{ height: '100px', background: 'linear-gradient(135deg, rgba(236,72,153,0.1), rgba(139,92,246,0.1))', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', padding: '0 1.5rem', position: 'relative' }}>
              <div style={{ width: '60px', height: '60px', position: 'relative', marginRight: '1rem' }}>
                <Canvas camera={{ position: [0, 0, 5] }}>
                  <ambientLight intensity={1} />
                  <pointLight position={[10, 10, 10]} intensity={2} color="#ec4899" />
                  <MiniCore />
                </Canvas>
              </div>
              <div>
                <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 700, color: '#fff', letterSpacing: '-0.5px' }}>GuideBot Core</h3>
                <span style={{ fontSize: '0.8rem', color: '#10b981', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#10b981', display: 'inline-block', boxShadow: '0 0 10px #10b981' }} /> Online
                </span>
              </div>
              <div style={{ position: 'absolute', right: '1.5rem', top: '50%', transform: 'translateY(-50%)', display: 'flex', gap: '0.5rem' }}>
                <button 
                  onClick={() => setMessages([{ id: Date.now(), type: 'bot', text: 'Workflow reset. How can I assist you now?' }])}
                  title="Clear Chat"
                  style={{ background: 'transparent', border: '1px solid rgba(255,255,255,0.2)', color: '#fff', width: '32px', height: '32px', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.9rem' }}
                >
                  ↻
                </button>
                <button 
                  onClick={() => setIsOpen(false)}
                  style={{ background: 'rgba(255,255,255,0.1)', border: 'none', color: '#fff', width: '32px', height: '32px', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem' }}
                >
                  &times;
                </button>
              </div>
            </div>

            {/* Chat Area */}
            <div style={{ flex: 1, padding: '1.5rem', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {messages.map((m) => (
                <motion.div 
                  key={m.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  style={{ 
                    alignSelf: m.type === 'bot' ? 'flex-start' : 'flex-end',
                    background: m.type === 'bot' ? 'rgba(255,255,255,0.05)' : 'linear-gradient(135deg, #ec4899, #8b5cf6)',
                    color: '#fff',
                    padding: '1rem',
                    borderRadius: '16px',
                    borderBottomLeftRadius: m.type === 'bot' ? '4px' : '16px',
                    borderBottomRightRadius: m.type === 'user' ? '4px' : '16px',
                    maxWidth: '85%',
                    fontSize: '0.95rem',
                    lineHeight: 1.5,
                    border: m.type === 'bot' ? '1px solid rgba(255,255,255,0.05)' : 'none',
                    boxShadow: m.type === 'user' ? '0 10px 20px rgba(236,72,153,0.3)' : 'none',
                    wordBreak: 'break-word'
                  }}
                >
                  {m.type === 'bot' ? renderMarkdown(m.text) : m.text}
                  {m.btnLabel && (
                    <button 
                      onClick={() => executeAction(m.btnAction)}
                      style={{ 
                        display: 'block', 
                        marginTop: '1rem', 
                        padding: '0.6rem 1rem', 
                        background: '#10b981', 
                        color: '#000', 
                        border: 'none', 
                        borderRadius: '8px', 
                        fontWeight: 'bold', 
                        cursor: 'pointer',
                        width: '100%',
                        transition: 'transform 0.1s'
                      }}
                      onMouseDown={e => e.currentTarget.style.transform = 'scale(0.95)'}
                      onMouseUp={e => e.currentTarget.style.transform = 'scale(1)'}
                    >
                      {m.btnLabel}
                    </button>
                  )}
                </motion.div>
              ))}
              {isTyping && (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  style={{ 
                    alignSelf: 'flex-start',
                    background: 'rgba(255,255,255,0.05)',
                    padding: '1rem',
                    borderRadius: '16px',
                    borderBottomLeftRadius: '4px',
                    border: '1px solid rgba(255,255,255,0.05)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}
                >
                  <motion.div animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }} style={{ width: '8px', height: '8px', background: '#ec4899', borderRadius: '50%' }} />
                  <motion.div animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut", delay: 0.2 }} style={{ width: '8px', height: '8px', background: '#ec4899', borderRadius: '50%' }} />
                  <motion.div animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut", delay: 0.4 }} style={{ width: '8px', height: '8px', background: '#ec4899', borderRadius: '50%' }} />
                </motion.div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Quick Actions Area */}
            <div style={{ padding: '1rem', borderTop: '1px solid rgba(255,255,255,0.05)', background: 'rgba(0,0,0,0.3)' }}>
              <div style={{ display: 'flex', overflowX: 'auto', gap: '0.5rem', paddingBottom: '0.5rem', scrollbarWidth: 'none' }}>
                {actions.map((act, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleAction(act)}
                    style={{
                      background: 'rgba(236,72,153,0.1)',
                      border: '1px solid rgba(236,72,153,0.3)',
                      color: '#fbcfe8',
                      padding: '0.4rem 0.8rem',
                      borderRadius: '100px',
                      fontSize: '0.75rem',
                      cursor: 'pointer',
                      whiteSpace: 'nowrap',
                      flexShrink: 0
                    }}
                  >
                    {act.label}
                  </button>
                ))}
              </div>
              <form onSubmit={handleSend} style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
                <input 
                  type="text" 
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="Ask GuideBot anything..." 
                  style={{ flex: 1, background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', padding: '0.8rem 1rem', borderRadius: '100px', outline: 'none' }}
                />
                <button type="submit" disabled={!inputText.trim() || isTyping} style={{ background: inputText.trim() ? '#8b5cf6' : 'rgba(255,255,255,0.1)', color: '#fff', border: 'none', borderRadius: '100px', width: '42px', height: '42px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: inputText.trim() ? 'pointer' : 'default', opacity: inputText.trim() && !isTyping ? 1 : 0.5 }}>
                  ↑
                </button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Trigger Button */}
      <motion.button
        className="guidebot-btn"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
      >
        {isOpen ? '×' : '🤖'}
      </motion.button>
    </div>
  );
}
