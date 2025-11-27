import type { Element, Modifications, PreviewState, CompositionSource } from './preview.types';

// Editor configuration
export interface EditorConfig {
  token: string;
  templateId?: string;
  initialSource?: CompositionSource;
  initialModifications?: Modifications;
  onReady?: () => void;
  onModify?: (modifications: Modifications) => void;
  onError?: (error: Error) => void;
  onTimeChange?: (time: number) => void;
  onSelectionChange?: (selectedElements: string[]) => void;
  onUpload?: (info: { element: string; url: string; path: string; data?: any }) => void;
  onTextChange?: (info: { element: string; text: string; modifications: Modifications }) => void;
  onLoadingChange?: (isLoading: boolean) => void;
  onRenderComplete?: (renderData: any) => void;
  onRenderError?: (error: any) => void;
  apiKey?: string; // Para render via API (usar somente em backend seguro)
}

// Editor state
export interface EditorState {
  previewReady: boolean;
  previewState: PreviewState | null;
  selectedElements: string[];
  selectedElementIds: string[];
  selectionVersion: number;
  currentModifications: Modifications;
  modificationSource: 'ui' | 'preview' | null;
  elements: Element[];
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  zoom: number;
  error: string | null;
  compositionWidth: number;
  compositionHeight: number;
}

// Store actions
export interface EditorActions {
  // Preview
  setPreviewReady: (ready: boolean) => void;
  setPreviewState: (state: PreviewState) => void;

  // Selection
  selectElement: (element: { id: string; name?: string | null }) => void;
  selectElements: (elements: Array<{ id: string; name?: string | null }>) => void;
  clearSelection: () => void;

  // Modifications
  updateModification: (
    elementName: string,
    modification: Partial<Element>,
    source?: 'ui' | 'preview'
  ) => void;
  setModifications: (modifications: Modifications, source?: 'ui' | 'preview') => void;
  clearModifications: () => void;
  setModificationSource: (source: 'ui' | 'preview' | null) => void;

  // Elements
  setElements: (elements: Element[]) => void;

  // Playback
  setPlaying: (playing: boolean) => void;
  setCurrentTime: (time: number) => void;
  setDuration: (duration: number) => void;

  // Zoom
  setZoom: (zoom: number) => void;

  // Composition dimensions
  setCompositionDimensions: (width: number, height: number) => void;

  // Error
  setError: (error: string | null) => void;
}

// Combined store type
export type EditorStore = EditorState & EditorActions;

// Text editing overlay
export interface TextEditState {
  isEditing: boolean;
  elementName: string | null;
  currentText: string;
  position: { x: number; y: number };
}

// Resize handle
export interface ResizeHandle {
  position: 'nw' | 'n' | 'ne' | 'e' | 'se' | 's' | 'sw' | 'w';
  cursor: string;
}

// Resize state
export interface ResizeState {
  isResizing: boolean;
  elementName: string | null;
  handlePosition: ResizeHandle['position'] | null;
  startPosition: { x: number; y: number };
  startSize: { width: number; height: number };
  aspectRatio: number;
  maintainAspectRatio: boolean;
}

// Public API for UMD bundle
export interface CreatomateInteractiveEditorAPI {
  play(): Promise<void>;
  pause(): Promise<void>;
  setTime(seconds: number): Promise<void>;
  setZoom(zoom: number | 'fit'): Promise<void>;
  getModifications(): Modifications;
  loadTemplate(templateId: string): Promise<void>;
  setSource(source: CompositionSource): Promise<void>;
  dispose(): void;
  applyModifications(mods: Modifications): void;
  render(payload?: Record<string, any>): Promise<any>;
}
