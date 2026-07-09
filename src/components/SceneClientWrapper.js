'use client';

import dynamic from 'next/dynamic';
import { useEffect } from 'react';
import { createClient } from '@/utils/supabase/client';

if (typeof console !== 'undefined') {
  // Suppress known THREE.js / WebGL development noise
  const SUPPRESSED_PATTERNS = [
    'THREE.Clock: This module has been deprecated',
    'THREE.WebGLProgram: Program Info Log',
    'THREE.WebGLRenderer: Context Lost',
    'THREE.THREE.Clock',
    'The width(',
  ];

  const patchConsole = (methodName) => {
    const original = console[methodName];
    console[methodName] = (...args) => {
      if (args[0] && typeof args[0] === 'string' &&
          SUPPRESSED_PATTERNS.some((pattern) => args[0].includes(pattern))) {
        return;
      }
      original.apply(console, args);
    };
  };

  ['warn', 'error', 'log', 'info'].forEach(patchConsole);
}

const Scene = dynamic(() => import('@/components/Scene'), { 
  ssr: false,
});

export default function SceneClientWrapper() {
  useEffect(() => {
    const sb = createClient();
    
    let guestKey = 'guest_' + Math.random().toString(36).substr(2, 9);
    
    const getPayload = () => {
      let userData = null;
      try {
        const stored = localStorage.getItem('assignai_user');
        if (stored) userData = JSON.parse(stored);
      } catch (e) {
        console.error('[SceneClientWrapper] localStorage parsing failed:', e);
      }

      return {
        online_at: new Date().toISOString(), 
        userId: userData?.email || guestKey,
        name: userData?.name || 'Anonymous Guest',
        email: userData?.email || 'N/A',
        is_guest: !userData
      };
    };

    const initialPayload = getPayload();
    
    const channel = sb.channel('global-presence', {
      config: {
        presence: {
          key: initialPayload.userId,
        },
      },
    });

    let isSubscribed = false;

    const handleAuthChange = async () => {
      if (isSubscribed) {
        await channel.track(getPayload());
      }
    };

    channel.on('presence', { event: 'sync' }, () => {
      if (typeof window !== 'undefined') {
        const state = channel.presenceState();
        window.dispatchEvent(new CustomEvent('assignai_presence_sync', { detail: state }));
      }
    }).subscribe(async (status) => {
      if (status === 'SUBSCRIBED') {
        isSubscribed = true;
        await channel.track(getPayload());
      }
    });

    if (typeof window !== 'undefined') {
      window.addEventListener('assignai_auth_change', handleAuthChange);
    }

    return () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener('assignai_auth_change', handleAuthChange);
      }
      sb.removeChannel(channel);
    };
  }, []);

  return <Scene />;
}
