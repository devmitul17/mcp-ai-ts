import { create } from "zustand";

interface UIStore {
    autoScroll: boolean
    toggleScroll: (value: boolean) => void
}

export const useUIStore = create<UIStore>((set) => ({
    autoScroll: false,
    toggleScroll: (value: boolean) => set({ autoScroll: value }),
}));