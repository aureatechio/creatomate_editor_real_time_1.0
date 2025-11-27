import React from 'react';
import ReactDOM from 'react-dom/client';
import { Editor } from '../components/Editor';
import type { EditorConfig, CreatomateInteractiveEditorAPI } from '../types/editor.types';
import type { Modifications, CompositionSource } from '../types/preview.types';

/**
 * Creatomate Interactive Editor
 *
 * Editor de vídeo interativo com drag-and-drop, timeline, controles de playback,
 * zoom, painel de propriedades, lista de layers e edição de texto em tempo real.
 *
 * @example
 * ```javascript
 * const editor = new CreatomateInteractiveEditor(
 *   document.getElementById('container'),
 *   {
 *     token: 'public-token',
 *     templateId: 'template-id',
 *     onReady: () => console.log('Ready!'),
 *     onModify: (modifications) => console.log('Modified:', modifications)
 *   }
 * );
 * ```
 */
export class CreatomateInteractiveEditor implements CreatomateInteractiveEditorAPI {
  private root: ReactDOM.Root | null = null;
  private container: HTMLElement;
  private config: EditorConfig;

  constructor(container: HTMLElement, config: EditorConfig) {
    if (!container) {
      throw new Error('Container element is required');
    }

    // Permitir que o token/templateId venham do plugin (config) ou de variáveis de ambiente.
    const envDefaults: Partial<EditorConfig> = {
      token: (import.meta as any)?.env?.VITE_CREATOMATE_TOKEN,
      templateId: (import.meta as any)?.env?.VITE_TEMPLATE_ID,
      apiKey: (import.meta as any)?.env?.VITE_CREATOMATE_API_KEY,
    };

    const mergedConfig: EditorConfig = {
      ...envDefaults,
      ...config,
    };

    if (!mergedConfig.token) {
      throw new Error('Creatomate token is required (via config ou VITE_CREATOMATE_TOKEN)');
    }

    this.container = container;
    this.config = mergedConfig;

    // Inicializar React app
    this.init();
  }

  private init() {
    try {
      // Criar React root
      this.root = ReactDOM.createRoot(this.container);

      // Renderizar Editor component
      this.root.render(
        React.createElement(Editor, {
          config: this.config,
        })
      );
    } catch (error) {
      console.error('[CreatomateInteractiveEditor] Error initializing:', error);
      throw error;
    }
  }

  /**
   * Reproduzir vídeo
   */
  async play(): Promise<void> {
    const preview = (window as any).__creatomatePreviewInstance;
    if (preview && preview.play) {
      await preview.play();
    }
  }

  /**
   * Pausar vídeo
   */
  async pause(): Promise<void> {
    const preview = (window as any).__creatomatePreviewInstance;
    if (preview && preview.pause) {
      await preview.pause();
    }
  }

  /**
   * Ir para tempo específico
   * @param seconds Tempo em segundos
   */
  async setTime(seconds: number): Promise<void> {
    const preview = (window as any).__creatomatePreviewInstance;
    if (preview && preview.setTime) {
      await preview.setTime(seconds);
    }
  }

  /**
   * Definir zoom
   * @param zoom Valor do zoom (número) ou 'fit' para ajustar ao container
   */
  async setZoom(zoom: number | 'fit'): Promise<void> {
    const preview = (window as any).__creatomatePreviewInstance;
    if (!preview || !preview.setZoom) return;

    if (zoom === 'fit') {
      await preview.setZoom('auto');
    } else {
      await preview.setZoom('fixed', zoom);
    }
  }

  /**
   * Obter modificações atuais
   */
  getModifications(): Modifications {
    // Obter do store Zustand via window global
    const store = (window as any).__editorStore as { getState?: () => { currentModifications?: Modifications } } | undefined;
    const state = store?.getState?.();
    if (state?.currentModifications) {
      return state.currentModifications;
    }
    return {};
  }

  /**
   * Carregar template
   * @param templateId ID do template Creatomate
   */
  async loadTemplate(templateId: string): Promise<void> {
    const preview = (window as any).__creatomatePreviewInstance;
    if (preview && preview.loadTemplate) {
      await preview.loadTemplate(templateId);
    }
  }

  /**
   * Definir source (composição JSON)
   * @param source Composição Creatomate
   */
  async setSource(source: CompositionSource): Promise<void> {
    const preview = (window as any).__creatomatePreviewInstance;
    if (preview && preview.setSource) {
      await preview.setSource(source);
    }
  }

  /**
   * Limpar recursos e remover editor
   */
  dispose(): void {
    if (this.root) {
      this.root.unmount();
      this.root = null;
    }

    // Limpar preview instance
    const preview = (window as any).__creatomatePreviewInstance;
    if (preview && preview.dispose) {
      preview.dispose();
    }

    // Limpar container
    this.container.innerHTML = '';
  }

  /**
   * Aplicar modificações externamente (JSON de modificações no formato interno).
   */
  applyModifications(mods: Modifications): void {
    const store = (window as any).__editorStore as {
      getState?: () => { setModifications?: (m: Modifications, s?: 'ui' | 'preview') => void };
    } | undefined;
    const state = store?.getState?.();
    if (state?.setModifications) {
      state.setModifications(mods, 'ui');
    }
  }

  /**
   * Renderizar via Creatomate API (requer apiKey e templateId).
   * Atenção: use apenas em ambiente seguro; não exponha apiKey privada no front público.
   */
  async render(payload?: Record<string, any>): Promise<any> {
    if (!this.config.apiKey) {
      throw new Error('apiKey não fornecida. Use backend seguro para render final.');
    }
    const templateId = payload?.template_id ?? this.config.templateId;
    if (!templateId) {
      throw new Error('templateId é obrigatório para render.');
    }

    const store = (window as any).__editorStore as { getState?: () => { currentModifications?: Modifications } } | undefined;
    const state = store?.getState?.();
    const currentMods = state?.currentModifications ?? ({} as Modifications);

    const body = {
      template_id: templateId,
      modifications: currentMods,
      output_format: 'mp4',
      frame_rate: 30,
      ...payload,
    };

    try {
      const res = await fetch('https://api.creatomate.com/v1/renders', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${this.config.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      });

      const text = await res.text();
      let data: any;
      try {
        data = text ? JSON.parse(text) : {};
      } catch {
        data = text;
      }

      if (!res.ok) {
        this.config.onRenderError?.(data);
        throw new Error(`Render falhou (${res.status}): ${text}`);
      }

      this.config.onRenderComplete?.(data);
      return data;
    } catch (err) {
      this.config.onRenderError?.(err);
      throw err;
    }
  }
}

// Expor globalmente no window
if (typeof window !== 'undefined') {
  (window as any).CreatomateInteractiveEditor = CreatomateInteractiveEditor;
}

// Export default para uso como módulo
export default CreatomateInteractiveEditor;
