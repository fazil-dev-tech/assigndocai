import { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

// Singleton Supabase Client
export const supabase = (supabaseUrl && supabaseAnonKey) 
  ? createClient(supabaseUrl, supabaseAnonKey) 
  : null;

function isTokenExpired(token) {
  if (!token) return true;
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    // Check if token expires within the next 5 minutes
    return (payload.exp * 1000) < (Date.now() + 300000);
  } catch (e) {
    return true; // invalid format
  }
}

export function useAuthSession() {
  const [user, setUser] = useState(null);
  const [isAuthenticating, setIsAuthenticating] = useState(false);

  const checkLocalToken = () => {
    const localToken = localStorage.getItem('assignai_token');
    const localUser = localStorage.getItem('assignai_user');
    
    if (localToken && localUser) {
      if (isTokenExpired(localToken)) {
        // Token is expired, clear auth
        localStorage.removeItem('assignai_token');
        localStorage.removeItem('assignai_user');
        setUser(null);
      } else {
        try {
          setUser(JSON.parse(localUser));
        } catch (e) {
          localStorage.removeItem('assignai_token');
          localStorage.removeItem('assignai_user');
          setUser(null);
        }
      }
    } else {
      setUser(null);
    }
  };

  useEffect(() => {
    if (supabase) {
      supabase.auth.getSession().then(({ data: { session } }) => {
        if (session?.user) {
          setUser(session.user);
        } else {
          setTimeout(() => checkLocalToken(), 0);
        }
      });
      
      const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
        if (session?.user) {
          setUser(session.user);
        } else {
          setTimeout(() => checkLocalToken(), 0);
        }
      });
      return () => subscription.unsubscribe();
    } else {
      setTimeout(() => checkLocalToken(), 0);
    }
  }, []);



  const signOut = async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    
    localStorage.removeItem('assignai_token');
    localStorage.removeItem('assignai_user');
    setUser(null);
  };

  return { user, setUser, isAuthenticating, setIsAuthenticating, signOut };
}
