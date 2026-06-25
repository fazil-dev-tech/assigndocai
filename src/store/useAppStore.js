import { create } from 'zustand';
import { persist } from 'zustand/middleware';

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

const useAppStore = create(
  persist(
    (set, get) => ({
      // Application View State
      view: 'landing', // 'landing', 'dashboard', 'wizard', 'editor', 'auth'
      setView: (view) => set({ view }),

      // User State
      user: null,
      setUser: (user) => set({ user }),
      
      // Wizard Configuration State
      wizardMode: 'professional_report',
      setWizardMode: (mode) => set({ wizardMode: mode }),

      // Form State
      form: INITIAL_FORM,
      setForm: (newForm) => set({ form: { ...get().form, ...newForm } }),
      resetForm: () => set({ form: INITIAL_FORM }),

      // Generated Reports State
      savedReports: [],
      setSavedReports: (reports) => set({ savedReports: reports }),
      stats: { reports: 0, words: 0, emails: 0 },
      setStats: (stats) => set({ stats: { ...get().stats, ...stats } }),
    }),
    {
      name: 'assignai-global-store',
      // Only persist certain state parts to localStorage to prevent massive JSON stringify errors
      partialize: (state) => ({ 
        view: state.view,
        user: state.user,
        wizardMode: state.wizardMode,
        form: state.form 
      }),
    }
  )
);

export default useAppStore;
