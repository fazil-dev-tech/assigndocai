import { useState, useEffect } from 'react';

export function useAuthSession(toast, view, setView) {
  const [user, setUser] = useState(null);
  const [authEmail, setAuthEmail] = useState('');
  const [authName, setAuthName] = useState('');
  const [authOtp, setAuthOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [loginType, setLoginType] = useState('login'); // 'login' or 'signup'

  useEffect(() => {
    const checkUser = () => {
      try {
        const storedUserStr = localStorage.getItem('assignai_user');
        if (storedUserStr) {
          const storedUser = JSON.parse(storedUserStr);
          if (storedUser && storedUser.email) {
            setUser(storedUser);
            return;
          }
        }
      } catch (e) {
        console.warn('Failed to parse user from local storage');
      }

      setUser(null);
      // Only force auth view if they were trying to access protected areas
      if (view === 'dashboard' || view.startsWith('wizard')) {
        setView('auth');
        toast('Session expired. Please login again.', 'error');
      }
    };
    checkUser();
  }, [view, toast, setView]);

  // Magic Link Auto-Login
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const mEmail = params.get('email');
    const mOtp = params.get('otp');
    const mType = params.get('type') || 'login';

    if (mEmail && mOtp) {
      // Defer state updates to avoid synchronous cascading renders
      setTimeout(() => {
        setAuthEmail(mEmail);
        setAuthOtp(mOtp);
        setLoginType(mType);
      }, 0);

      const verifyMagicLink = async () => {
        setIsAuthenticating(true);
        try {
          const res = await fetch('/api/auth/verify-otp', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              email: mEmail,
              code: mOtp,
              name: '',
              type: mType
            })
          });

          const result = await res.json();
          if (!res.ok || !result.success) throw new Error(result.error || 'Invalid Magic Link');

          if (result.user) {
            if (result.token) localStorage.setItem('assignai_token', result.token);
            localStorage.setItem('assignai_user', JSON.stringify(result.user));
            window.dispatchEvent(new Event('assignai_auth_change'));
            setUser(result.user);
            setView('transition');
            toast('Logged in successfully via Magic Link!', 'success');

            // Clean up URL
            window.history.replaceState({}, document.title, window.location.pathname);

            setTimeout(() => setView('dashboard'), 2500);
          }
        } catch (e) {
          toast(e.message || 'Invalid or expired Magic Link', 'error');
          setView('auth');
        } finally {
          setIsAuthenticating(false);
        }
      };

      verifyMagicLink();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const requestOtp = async () => {
    if (!authEmail.includes('@')) { toast('Enter a valid email address', 'error'); return; }
    setIsAuthenticating(true);
    try {
      const res = await fetch('/api/auth/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: authEmail, type: loginType })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to send OTP');

      setOtpSent(true);
      toast('Magic link sent to your email! You can also enter the OTP.', 'success');
    } catch (e) {
      if (e.message === 'Account not found. Please create an account first.') {
        toast('Account not found. Redirecting to create account...', 'info');
        setLoginType('signup');
      } else if (e.message === 'Failed to fetch') {
        toast('Rate limit exceeded or network error. Please try again later.', 'error');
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
      const res = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: authEmail,
          code: authOtp,
          name: authName,
          type: loginType
        })
      });

      const result = await res.json();
      if (!res.ok || !result.success) throw new Error(result.error || 'Invalid OTP');

      if (result.user) {
        if (result.token) localStorage.setItem('assignai_token', result.token);
        localStorage.setItem('assignai_user', JSON.stringify(result.user));
        window.dispatchEvent(new Event('assignai_auth_change'));
        setUser(result.user);
        setView('transition');
        toast('Logged in successfully!', 'success');
        setTimeout(() => setView('dashboard'), 2500);
      }
    } catch (e) {
      toast(e.message || 'Invalid OTP', 'error');
    }
    setIsAuthenticating(false);
  };

  const signOut = () => {
    localStorage.removeItem('assignai_token');
    localStorage.removeItem('assignai_user');
    window.dispatchEvent(new Event('assignai_auth_change'));
    setUser(null);
    setView('landing');
    toast('Logged out successfully', 'success');
  };

  return {
    user, setUser,
    authEmail, setAuthEmail,
    authName, setAuthName,
    authOtp, setAuthOtp,
    otpSent, setOtpSent,
    isAuthenticating, setIsAuthenticating,
    loginType, setLoginType,
    requestOtp, verifyOtp, signOut
  };
}
