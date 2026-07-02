import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function AuthModal({
  loginType,
  setLoginType,
  authName,
  setAuthName,
  authEmail,
  setAuthEmail,
  authOtp,
  setAuthOtp,
  isAuthenticating,
  requestOtp,
  verifyOtp,
  otpSent,
  setOtpSent
}) {
  const [emailFocused, setEmailFocused] = useState(false);
  const [nameFocused, setNameFocused] = useState(false);
  const [otpFocused, setOtpFocused] = useState(false);
  const [countdown, setCountdown] = useState(60);
  const otpInputRef = useRef(null);

  // Countdown timer
  useEffect(() => {
    let timer;
    if (otpSent && countdown > 0) {
      timer = setInterval(() => setCountdown(c => c - 1), 1000);
    }
    return () => clearInterval(timer);
  }, [otpSent, countdown]);

  // Reset countdown and focus OTP input when sent
  useEffect(() => {
    if (otpSent) {
      setTimeout(() => {
        setCountdown(60);
        if (otpInputRef.current) otpInputRef.current.focus();
      }, 300);
    }
  }, [otpSent]);

  return (
    <motion.div
      className="page active"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, filter: 'blur(20px)' }}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      style={{
        position: 'relative', display: 'flex', alignItems: 'center',
        justifyContent: 'center', minHeight: 'calc(100vh - 100px)', overflow: 'hidden',
      }}
    >
      {/* ── Ambient background glows ── */}
      <div className="ambient-glow glow-1" aria-hidden="true" style={{
        position: 'absolute', top: '10%', left: '15%', width: '35vw', height: '35vw',
        background: 'radial-gradient(circle, rgba(168,85,247,0.1) 0%, transparent 70%)',
        filter: 'blur(100px)', pointerEvents: 'none', zIndex: 0,
      }} />
      <div className="ambient-glow glow-2" aria-hidden="true" style={{
        position: 'absolute', bottom: '10%', right: '15%', width: '40vw', height: '40vw',
        background: 'radial-gradient(circle, rgba(236,72,153,0.08) 0%, transparent 70%)',
        filter: 'blur(120px)', pointerEvents: 'none', zIndex: 0,
      }} />

      {/* ── Auth Card ── */}
      <motion.div
        className="glass-card auth-card"
        initial={{ opacity: 0, y: 30, filter: 'blur(10px)' }}
        animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
        transition={{ duration: 0.9, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
        style={{
          zIndex: 10, width: '100%', maxWidth: '440px', padding: 'clamp(1.5rem, 5vw, 2.5rem)',
          textAlign: 'center', borderRadius: '28px', position: 'relative', overflow: 'hidden',
          boxSizing: 'border-box'
        }}
      >
        <div style={{
          position: 'absolute', top: '-60%', left: '50%', transform: 'translateX(-50%)',
          width: '300px', height: '300px', borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(168,85,247,0.18), transparent 65%)',
          pointerEvents: 'none',
        }} aria-hidden="true" />

        {/* ── Logo ── */}
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.6, type: 'spring', stiffness: 200 }}
          style={{
            width: '68px', height: '68px', margin: '0 auto 1.5rem', borderRadius: '20px',
            background: 'linear-gradient(135deg, rgba(168,85,247,0.15) 0%, rgba(236,72,153,0.12) 50%, rgba(0,229,255,0.1) 100%)',
            border: '1px solid rgba(168,85,247,0.2)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 8px 24px -4px rgba(168, 85, 247, 0.25), inset 0 1px 0 rgba(255,255,255,0.1)',
          }}
          aria-hidden="true"
        >
          <span style={{ fontSize: '2rem' }}>🎓</span>
        </motion.div>

        {/* ── Heading ── */}
        <motion.h1
          id="auth-modal-title"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.6 }}
          style={{
            fontSize: '1.65rem', fontWeight: 700, letterSpacing: '-0.03em',
            marginBottom: '0.4rem', fontFamily: "'Inter', sans-serif",
            background: 'linear-gradient(135deg, #fff 0%, #c4b5fd 100%)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
          }}
        >
          {loginType === 'login' ? 'Welcome Back' : 'Create Account'}
        </motion.h1>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          style={{ color: '#a1a1aa', marginBottom: '2rem', fontSize: '0.88rem' }}
        >
          {loginType === 'login'
            ? 'Sign in to access your workspace'
            : 'Get started with AssignAI for free'}
        </motion.p>

        {/* ── Tab Switcher ── */}
        <div 
          role="tablist" 
          aria-label="Authentication Type"
          style={{
            display: 'flex', position: 'relative', marginBottom: '2rem',
            background: 'rgba(0,0,0,0.35)', padding: '4px', borderRadius: '14px',
            border: '1px solid rgba(255,255,255,0.04)',
          }}
        >
          <motion.div
            layout
            style={{
              position: 'absolute', top: 4, bottom: 4,
              left: loginType === 'login' ? 4 : 'calc(50%)',
              width: 'calc(50% - 4px)',
              background: 'linear-gradient(135deg, rgba(168,85,247,0.2), rgba(236,72,153,0.15))',
              borderRadius: '10px',
              border: '1px solid rgba(168,85,247,0.2)',
              boxShadow: '0 2px 12px rgba(168,85,247,0.15)',
            }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            aria-hidden="true"
          />
          <button
            role="tab"
            aria-selected={loginType === 'login'}
            aria-controls="auth-form"
            className="premium-button"
            style={{
              flex: 1, zIndex: 1, background: 'transparent', border: 'none',
              padding: '0.65rem', color: loginType === 'login' ? '#e2e2ff' : '#555',
              cursor: 'pointer', fontWeight: 600, fontSize: '0.85rem'
            }}
            onClick={() => setLoginType('login')}
          >
            Sign In
          </button>
          <button
            role="tab"
            aria-selected={loginType === 'signup'}
            aria-controls="auth-form"
            className="premium-button"
            style={{
              flex: 1, zIndex: 1, background: 'transparent', border: 'none',
              padding: '0.65rem', color: loginType === 'signup' ? '#e2e2ff' : '#555',
              cursor: 'pointer', fontWeight: 600, fontSize: '0.85rem'
            }}
            onClick={() => setLoginType('signup')}
          >
            Create Account
          </button>
        </div>

        {/* ── Form ── */}
        <div id="auth-form" role="tabpanel" style={{ textAlign: 'left', position: 'relative' }}>
          <AnimatePresence mode="wait">
            {!otpSent ? (
              <motion.form
                key="form"
                initial={{ opacity: 0, x: -15 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 15 }}
                transition={{ duration: 0.3 }}
                onSubmit={(e) => { e.preventDefault(); requestOtp(); }}
              >
                {loginType === 'signup' && (
                  <div className="form-group">
                    <label htmlFor="authName" className="premium-label">Full Name</label>
                    <input
                      id="authName"
                      type="text"
                      className="premium-input"
                      placeholder="Enter your full name"
                      value={authName}
                      onChange={e => setAuthName(e.target.value)}
                      autoFocus={loginType === 'signup'}
                      disabled={isAuthenticating}
                      required={loginType === 'signup'}
                      aria-required={loginType === 'signup'}
                    />
                  </div>
                )}

                <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                  <label htmlFor="authEmail" className="premium-label">Email Address</label>
                  <input
                    id="authEmail"
                    type="email"
                    className="premium-input"
                    placeholder="you@gmail.com"
                    value={authEmail}
                    onChange={e => setAuthEmail(e.target.value)}
                    autoFocus={loginType === 'login'}
                    disabled={isAuthenticating}
                    required
                    aria-required="true"
                  />
                </div>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  className="premium-button"
                  style={{ width: '100%', padding: '15px', borderRadius: '14px' }}
                  disabled={isAuthenticating || (loginType === 'signup' && !authName.trim())}
                  aria-busy={isAuthenticating}
                >
                  {isAuthenticating ? (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
                      <motion.span
                        animate={{ rotate: 360 }}
                        transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                        style={{ display: 'inline-block', width: '14px', height: '14px', borderBottom: '2px solid rgba(255,255,255,0.3)', borderLeft: '2px solid rgba(255,255,255,0.3)', borderRight: '2px solid rgba(255,255,255,0.3)', borderTop: '2px solid #fff', borderRadius: '50%' }}
                      />
                      Sending code...
                    </span>
                  ) : (
                    <>Continue with Email &rarr;</>
                  )}
                </motion.button>

                <p style={{
                  textAlign: 'center', marginTop: '1.25rem', fontSize: '0.7rem',
                  color: '#555', fontFamily: "'JetBrains Mono', monospace"
                }}>
                  🔒 We&apos;ll send a secure one-time code to verify your identity
                </p>
              </motion.form>
            ) : (
              <motion.form
                key="otp"
                initial={{ opacity: 0, x: 15 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -15 }}
                transition={{ duration: 0.3 }}
                onSubmit={(e) => { e.preventDefault(); verifyOtp(); }}
              >
                <div style={{
                  textAlign: 'center', marginBottom: '1.5rem',
                  padding: '1rem', borderRadius: '14px',
                  background: 'rgba(168,85,247,0.06)', border: '1px solid rgba(168,85,247,0.1)'
                }}>
                  <p style={{ color: '#c084fc', fontSize: '0.82rem', fontWeight: 600, marginBottom: '0.25rem' }}>
                    <span aria-hidden="true">✉️</span> Code sent!
                  </p>
                  <p style={{ color: '#a1a1aa', fontSize: '0.78rem' }}>
                    Check <strong style={{ color: '#bbb' }}>{authEmail}</strong> for a 6-digit code<br/>
                    <span style={{ fontSize: '0.8rem', color: '#ffbd2e', marginTop: '5px', display: 'block' }}>Please check your spam/junk folder if not received.</span>
                  </p>
                </div>

                <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                    <label htmlFor="authOtp" className="premium-label" style={{ marginBottom: 0 }}>Verification Code</label>
                    <span aria-live="polite" style={{ fontSize: '0.7rem', color: countdown > 0 ? '#ec4899' : '#888', fontFamily: "'JetBrains Mono', monospace", fontWeight: 700 }}>
                      00:{countdown.toString().padStart(2, '0')}
                    </span>
                  </div>
                  <input
                    id="authOtp"
                    ref={otpInputRef}
                    type="text"
                    className="premium-input"
                    placeholder="000000"
                    maxLength={6}
                    value={authOtp}
                    onChange={e => setAuthOtp(e.target.value.replace(/\D/g, ''))}
                    disabled={isAuthenticating}
                    required
                    aria-required="true"
                    style={{ fontSize: '1.5rem', letterSpacing: '10px', textAlign: 'center', fontFamily: "'JetBrains Mono', monospace", fontWeight: 700 }}
                  />
                </div>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  className="premium-button"
                  style={{ width: '100%', padding: '15px', borderRadius: '14px', background: 'linear-gradient(135deg, #a855f7 0%, #6d28d9 100%)' }}
                  disabled={isAuthenticating}
                  aria-busy={isAuthenticating}
                >
                  {isAuthenticating ? (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
                      <motion.span
                        animate={{ rotate: 360 }}
                        transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                        style={{ display: 'inline-block', width: '14px', height: '14px', borderBottom: '2px solid rgba(255,255,255,0.3)', borderLeft: '2px solid rgba(255,255,255,0.3)', borderRight: '2px solid rgba(255,255,255,0.3)', borderTop: '2px solid #fff', borderRadius: '50%' }}
                      />
                      Verifying...
                    </span>
                  ) : (
                    <>Verify & Sign In &rarr;</>
                  )}
                </motion.button>

                <div style={{ textAlign: 'center', marginTop: '1.5rem' }}>
                  <button
                    type="button"
                    onClick={() => setOtpSent(false)}
                    style={{
                      background: 'none', border: 'none', fontSize: '0.82rem', 
                      color: '#a1a1aa', fontWeight: 500, fontFamily: "'Inter', sans-serif",
                      cursor: 'pointer', transition: 'color 0.3s'
                    }}
                    onMouseOver={(e) => e.target.style.color = '#c084fc'}
                    onMouseOut={(e) => e.target.style.color = '#a1a1aa'}
                    aria-label="Use a different email address"
                  >
                    &larr; Use different email
                  </button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>
        </div>

        <div style={{
          position: 'absolute', bottom: 0, left: '15%', right: '15%', height: '1px',
          background: 'linear-gradient(90deg, transparent, rgba(168,85,247,0.3), rgba(236,72,153,0.2), transparent)',
        }} aria-hidden="true" />
      </motion.div>
    </motion.div>
  );
}

