import { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';

export function useAuthSession() {
  const [user, setUser] = useState(null);
  const [isAuthenticating, setIsAuthenticating] = useState(false);

  useEffect(() => {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
    
    if (supabaseUrl && supabaseAnonKey) {
      const supabase = createClient(supabaseUrl, supabaseAnonKey);
      
      supabase.auth.getSession().then(({ data: { session } }) => {
        if (session?.user) {
          setUser(session.user);
        } else {
          // Fallback to local storage for standard token based login
          const localToken = localStorage.getItem('assignai_token');
          const localUser = localStorage.getItem('assignai_user');
          if (localToken && localUser) {
            try {
              setUser(JSON.parse(localUser));
            } catch (e) {
              localStorage.removeItem('assignai_token');
              localStorage.removeItem('assignai_user');
            }
          }
        }
      });
    }
  }, []);

  const signOut = async () => {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
    
    if (supabaseUrl && supabaseAnonKey) {
      const supabase = createClient(supabaseUrl, supabaseAnonKey);
      await supabase.auth.signOut();
    }
    
    localStorage.removeItem('assignai_token');
    localStorage.removeItem('assignai_user');
    setUser(null);
  };

  return { user, setUser, isAuthenticating, setIsAuthenticating, signOut };
}
