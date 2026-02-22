import { create } from 'zustand';

interface EditorState {
  code: string;
  previewUrl: string | null;
  isLoading: boolean;
  setCode: (code: string) => void;
  setPreviewUrl: (url: string | null) => void;
  setIsLoading: (loading: boolean) => void;
}

export const useEditorStore = create<EditorState>((set) => ({
  code: '',
  previewUrl: null,
  isLoading: false,
  setCode: (code) => set({ code }),
  setPreviewUrl: (previewUrl) => set({ previewUrl }),
  setIsLoading: (isLoading) => set({ isLoading }),
}));
