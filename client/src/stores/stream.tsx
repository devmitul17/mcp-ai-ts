
import { create } from 'zustand'

interface StreamStore {
    streaming: boolean;
    thinking: boolean;
    response: string;
    thought: string;
    id: string;
    toggleStreaming: (value: boolean) => void;
    toggleThinking: (value: boolean) => void;
    writeResponse: (value: string) => void;
    writeThought: (value: string) => void;
    setId: (value: string) => void,
}

// Create the store with the interface
export const useStreamStore = create<StreamStore>((set, get) => ({
    streaming: false,
    thinking: false,
    response: "",
    thought: "",
    id: "",
    toggleStreaming: (value: boolean) => set({ streaming: value, response: "", thought: "" }),
    toggleThinking: (value: boolean) => set({ thinking: value }),
    setId: (value: string) => set({ id: value }),
    writeResponse: (value: string) =>
        set({ response: get().response + value }),
    writeThought: (value: string) =>
        set({ thought: get().thought + value }),
}));