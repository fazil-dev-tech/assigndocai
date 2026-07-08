'use client';

import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { RefreshCw, AlertTriangle } from 'lucide-react';

export default function GlobalError({ error, reset }) {
  useEffect(() => {
    // Optionally log the error to an error reporting service
    console.error("Global Error Caught:", error);
  }, [error]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0a0a0a] text-white p-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-8 text-center"
      >
        <div className="flex justify-center mb-6">
          <div className="p-4 bg-red-500/10 rounded-full">
            <AlertTriangle className="w-12 h-12 text-red-400" />
          </div>
        </div>
        
        <h2 className="text-2xl font-bold mb-4 text-transparent bg-clip-text bg-gradient-to-r from-red-400 to-pink-500">
          Something went wrong!
        </h2>
        
        <p className="text-gray-400 mb-8 text-sm">
          A critical system error occurred. Our automated monitors have been notified. Please try refreshing the interface.
        </p>

        <button
          onClick={() => reset()}
          className="w-full group relative inline-flex items-center justify-center px-6 py-3 font-semibold text-white transition-all duration-200 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 overflow-hidden"
        >
          <div className="absolute inset-0 w-full h-full -mt-1 rounded-lg opacity-30 bg-gradient-to-b from-transparent via-transparent to-black" />
          <RefreshCw className="w-4 h-4 mr-2 group-hover:rotate-180 transition-transform duration-500" />
          <span className="relative">Recover Session</span>
        </button>
      </motion.div>
    </div>
  );
}
