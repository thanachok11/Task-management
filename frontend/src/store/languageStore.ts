import { create } from 'zustand';

interface LanguageState {
  language: string;
  previewLanguage: string | null;
  setLanguage: (lang: string) => void;
  setPreviewLanguage: (lang: string | null) => void;
  initLanguage: () => void;
}

export const useLanguageStore = create<LanguageState>((set) => ({
  language: 'en',
  previewLanguage: null,
  setLanguage: (lang) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('protasker_lang', lang);
    }
    set({ language: lang, previewLanguage: null });
  },
  setPreviewLanguage: (lang) => set({ previewLanguage: lang }),
  initLanguage: () => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('protasker_lang');
      if (saved) {
        set({ language: saved });
      }
    }
  }
}));
