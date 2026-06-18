import { create } from "zustand";

const STORAGE_KEY = "gesture-password";

export type AppMode = "unlock" | "setting" | "confirm";
export type FeedbackState = "idle" | "success" | "error";

interface GestureStore {
  mode: AppMode;
  feedback: FeedbackState;
  savedPattern: number[] | null;
  firstPattern: number[] | null;
  hint: string;

  setMode: (mode: AppMode) => void;
  setFeedback: (feedback: FeedbackState) => void;
  setHint: (hint: string) => void;
  setFirstPattern: (pattern: number[] | null) => void;
  loadSavedPattern: () => void;
  savePattern: (pattern: number[]) => void;
  clearPattern: () => void;
  resetToUnlock: () => void;
  enterSetting: () => void;
}

function loadFromStorage(): number[] | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw) as number[];
    }
  } catch {
    // ignore
  }
  return null;
}

function saveToStorage(pattern: number[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(pattern));
}

function removeFromStorage() {
  localStorage.removeItem(STORAGE_KEY);
}

export const useGestureStore = create<GestureStore>((set, get) => ({
  mode: "unlock",
  feedback: "idle",
  savedPattern: loadFromStorage(),
  firstPattern: null,
  hint: loadFromStorage() ? "绘制手势以解锁" : "请绘制手势密码",

  setMode: (mode) => {
    const hints: Record<AppMode, string> = {
      unlock: "绘制手势以解锁",
      setting: "请绘制新手势密码",
      confirm: "请再次绘制以确认",
    };
    set({ mode, hint: hints[mode], feedback: "idle" });
  },

  setFeedback: (feedback) => set({ feedback }),
  setHint: (hint) => set({ hint }),
  setFirstPattern: (firstPattern) => set({ firstPattern }),

  loadSavedPattern: () => {
    const pattern = loadFromStorage();
    set({
      savedPattern: pattern,
      mode: pattern ? "unlock" : "setting",
      hint: pattern ? "绘制手势以解锁" : "请绘制手势密码",
    });
  },

  savePattern: (pattern) => {
    saveToStorage(pattern);
    set({ savedPattern: pattern, firstPattern: null });
  },

  clearPattern: () => {
    removeFromStorage();
    set({ savedPattern: null, firstPattern: null });
  },

  resetToUnlock: () => {
    const pattern = get().savedPattern;
    if (pattern) {
      set({ mode: "unlock", hint: "绘制手势以解锁", feedback: "idle", firstPattern: null });
    } else {
      set({ mode: "setting", hint: "请绘制手势密码", feedback: "idle", firstPattern: null });
    }
  },

  enterSetting: () => {
    set({ mode: "setting", hint: "请绘制新手势密码", feedback: "idle", firstPattern: null });
  },
}));
