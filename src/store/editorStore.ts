import { create } from 'zustand';
import type { EditorStore } from '../types/editor.types';
import type { Element, Modifications, PreviewState } from '../types/preview.types';

export const useEditorStore = create<EditorStore>((set, get) => ({
  // State
  previewReady: false,
  previewState: null,
  selectedElements: [],
  selectedElementIds: [],
  selectionVersion: 0,
  currentModifications: {},
  modificationSource: null,
  elements: [],
  isPlaying: false,
  currentTime: 0,
  duration: 0,
  zoom: 1,
  error: null,
  compositionWidth: 1920,
  compositionHeight: 1080,

  // Actions - Preview
  setPreviewReady: (ready: boolean) => set({ previewReady: ready }),

  setPreviewState: (state: PreviewState) => {
    set((current) => ({
      previewState: state,
      isPlaying: typeof state.playing === 'boolean' ? state.playing : current.isPlaying,
      currentTime: typeof state.time === 'number' ? state.time : current.currentTime,
      duration: typeof state.duration === 'number' ? state.duration : current.duration,
    }));
  },

  // Actions - Selection
  selectElement: ({ id, name }) => {
    set((state) => ({
      selectedElements: name ? [name] : [],
      selectedElementIds: id ? [id] : [],
      selectionVersion: state.selectionVersion + 1,
    }));
  },

  selectElements: (elements) => {
    set((state) => ({
      selectedElements: elements
        .map((element) => element.name)
        .filter((value): value is string => Boolean(value)),
      selectedElementIds: elements.map((element) => element.id).filter(Boolean),
      selectionVersion: state.selectionVersion + 1,
    }));
  },

  clearSelection: () => {
    set((state) => ({
      selectedElements: [],
      selectedElementIds: [],
      selectionVersion: state.selectionVersion + 1,
    }));
  },

  // Actions - Modifications
  updateModification: (elementName: string, modification: Partial<Element>, source: 'ui' | 'preview' = 'ui') => {
    const currentMods = get().currentModifications;
    const existingMod = currentMods[elementName] || {};

    set({
      currentModifications: {
        ...currentMods,
        [elementName]: {
          ...existingMod,
          ...modification,
        },
      },
      modificationSource: source,
    });
  },

  setModifications: (modifications: Modifications, source: 'ui' | 'preview' = 'ui') => {
    set({ currentModifications: modifications, modificationSource: source });
  },

  clearModifications: () => {
    set({ currentModifications: {}, modificationSource: null });
  },

  setModificationSource: (source: 'ui' | 'preview' | null) => {
    set({ modificationSource: source });
  },

  // Actions - Elements
  setElements: (elements: Element[]) => {
    set({ elements });
  },

  // Actions - Playback
  setPlaying: (playing: boolean) => {
    set({ isPlaying: playing });
  },

  setCurrentTime: (time: number) => {
    set({ currentTime: time });
  },

  setDuration: (duration: number) => {
    set({ duration });
  },

  // Actions - Zoom
  setZoom: (zoom: number) => {
    set({ zoom });
  },

  // Actions - Composition dimensions
  setCompositionDimensions: (width: number, height: number) => {
    set({ compositionWidth: width, compositionHeight: height });
  },

  // Actions - Error
  setError: (error: string | null) => {
    set({ error });
  },
}));
