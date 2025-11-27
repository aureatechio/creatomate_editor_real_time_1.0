// Types para Creatomate Preview SDK

export type PreviewMode = 'player' | 'interactive';

export type ZoomBehavior = 'free' | 'auto' | 'fixed' | 'center';

export interface PreviewState {
  duration: number;
  time: number;
  width: number;
  height: number;
  playing: boolean;
  loading: boolean;
  modifications?: Record<string, any>;
  source?: CompositionSource;
}

export interface CompositionSource {
  output_format?: string;
  width?: number;
  height?: number;
  duration?: number | null;
  frame_rate?: number;
  elements?: Element[];
  [key: string]: any;
}

export interface Element {
  id?: string;
  name?: string;
  type: string;
  track?: number;
  time?: number;
  duration?: number | null;
  x?: string | number;
  y?: string | number;
  width?: string | number;
  height?: string | number;
  x_anchor?: string | number;
  y_anchor?: string | number;
  rotation?: number;
  opacity?: number;

  // Text element specific
  text?: string;
  font_family?: string;
  font_size?: string | number;
  font_weight?: string | number;
  font_style?: 'normal' | 'italic';
  color?: string;
  background_color?: string;
  text_align?: 'left' | 'center' | 'right';
  vertical_align?: 'top' | 'middle' | 'bottom';
  letter_spacing?: string | number;
  line_height?: string | number;

  // Image/Video element specific
  source?: string;
  source_type?: 'url' | 'file';

  // Shape element specific
  path?: string;
  fill_color?: string;
  stroke_color?: string;
  stroke_width?: number;

  // Animation
  animations?: Animation[];

  // Nested elements
  elements?: Element[];

  [key: string]: any;
}

export interface Animation {
  time?: number;
  duration?: number;
  easing?: string;
  type: string;
  [key: string]: any;
}

export interface Modifications {
  [elementName: string]: Partial<Element>;
}

export interface PreviewCallbacks {
  onReady?: () => void;
  onStateChange?: (state: PreviewState) => void;
  onTimeChange?: (time: number) => void;
  onLoad?: () => void;
  onLoadComplete?: () => void;
  onPlay?: () => void;
  onPause?: () => void;
  onError?: (error: Error) => void;
}

// Preview SDK class interface (aproximação da API real)
export interface IPreview {
  onReady: (() => void) | null;
  onStateChange: ((state: PreviewState) => void) | null;
  onTimeChange: ((time: number) => void) | null;
  onLoad: (() => void) | null;
  onLoadComplete: (() => void) | null;
  onPlay: (() => void) | null;
  onPause: (() => void) | null;
  onActiveCompositionChange: ((elementId: string | null) => void) | null;
  onActiveElementsChange: ((elementIds: string[]) => void) | null;
  onToolChange: ((tool: 'default' | 'pen' | 'text' | 'ellipse' | 'rectangle') => void) | null;
  onScaleChange: ((scale: number) => void) | null;
  onNavigate: ((elementIds: string[]) => void) | null;

  state: PreviewState;

  setSource(source: CompositionSource): Promise<void>;
  getSource(): Promise<CompositionSource>;
  loadTemplate(templateId: string): Promise<void>;
  setModifications(modifications: Modifications): Promise<void>;
  setTime(time: number): Promise<void>;
  setZoom(behavior: ZoomBehavior, value?: number): Promise<void>;
  setActiveComposition(elementId: string | null): Promise<void>;
  setActiveElements(elementIds: string[]): Promise<void>;
  setTool(tool: 'default' | 'pen' | 'text' | 'ellipse' | 'rectangle'): Promise<void>;
  play(): Promise<void>;
  pause(): Promise<void>;
  dispose(): void;
}
