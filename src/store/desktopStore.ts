import { create } from 'zustand';

export type AppId = 'hrapp' | 'weatherapp' | string;

export interface WindowState {
  isOpen: boolean;
  isMinimized: boolean;
  zIndex: number;
}

interface DesktopStore {
  windows: Record<string, WindowState>;
  activeWindowId: string | null;
  maxZIndex: number;
  openApp: (id: AppId) => void;
  closeApp: (id: AppId) => void;
  minimizeApp: (id: AppId) => void;
  focusApp: (id: AppId) => void;
}

export const useDesktopStore = create<DesktopStore>((set) => ({
  windows: {
    hrapp: { isOpen: true, isMinimized: false, zIndex: 10 },
    weatherapp: { isOpen: false, isMinimized: false, zIndex: 1 },
  },
  activeWindowId: 'hrapp',
  maxZIndex: 10,
  openApp: (id: AppId) =>
    set((state) => {
      const nextZ = state.maxZIndex + 1;
      return {
        windows: {
          ...state.windows,
          [id]: {
            isOpen: true,
            isMinimized: false,
            zIndex: nextZ,
          },
        },
        activeWindowId: id,
        maxZIndex: nextZ,
      };
    }),
  closeApp: (id: AppId) =>
    set((state) => ({
      windows: {
        ...state.windows,
        [id]: {
          ...(state.windows[id] || { isOpen: false, isMinimized: false, zIndex: 1 }),
          isOpen: false,
        },
      },
      activeWindowId: state.activeWindowId === id ? null : state.activeWindowId,
    })),
  minimizeApp: (id: AppId) =>
    set((state) => ({
      windows: {
        ...state.windows,
        [id]: {
          ...(state.windows[id] || { isOpen: true, isMinimized: false, zIndex: 1 }),
          isMinimized: true,
        },
      },
      activeWindowId: state.activeWindowId === id ? null : state.activeWindowId,
    })),
  focusApp: (id: AppId) =>
    set((state) => {
      const nextZ = state.maxZIndex + 1;
      return {
        windows: {
          ...state.windows,
          [id]: {
            ...(state.windows[id] || { isOpen: true, isMinimized: false, zIndex: 1 }),
            isOpen: true,
            isMinimized: false,
            zIndex: nextZ,
          },
        },
        activeWindowId: id,
        maxZIndex: nextZ,
      };
    }),
}));
