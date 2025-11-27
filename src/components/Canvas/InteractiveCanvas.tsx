import { useCallback, useEffect, useRef, useState } from 'react';
import { Preview } from '@creatomate/preview';
import { useEditorStore } from '../../store/editorStore';
import { getAllElements } from '../../utils/previewHelpers';
import { formatModificationsForSDK } from '../../utils/modificationsFormatter';
import type { CompositionSource, Element, IPreview } from '../../types/preview.types';
import type { EditorConfig } from '../../types/editor.types';
import { TextEditOverlay } from './TextEditOverlay';
import { TextStyleToolbar } from './TextStyleToolbar';
import { ImageUploadOverlay } from './ImageUploadOverlay';
import { VideoControls } from './VideoControls';
import { useVideoKeyboardShortcuts } from '../../hooks/useVideoKeyboardShortcuts';
import './InteractiveCanvas.css';

interface InteractiveCanvasProps {
  config: EditorConfig;
}

const DEBUG_LOGS = import.meta.env.VITE_DEBUG_LOGS === 'true';
const LOG_MODIFICATIONS = import.meta.env.VITE_LOG_MODIFICATIONS === 'true';
const debugLog = (...args: unknown[]) => {
  if (!(DEBUG_LOGS || LOG_MODIFICATIONS)) return;
  console.log(...args);
};

const arraysShallowEqual = (a: string[], b: string[]) => {
  if (a.length !== b.length) return false;
  return a.every((value, index) => value === b[index]);
};

export function InteractiveCanvas({ config }: InteractiveCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mainContainerRef = useRef<HTMLDivElement | null>(null);
  const previewRef = useRef<IPreview | null>(null);
  const [isPreviewReady, setIsPreviewReady] = useState(false);
  const elementIdToNameMap = useRef<Map<string, string>>(new Map());
  const elementNameToIdMap = useRef<Map<string, string>>(new Map());
  const sourceSyncTimeout = useRef<number | null>(null);
  const previewSelectionRef = useRef<string[]>([]);
  const lastTextSelectionTimeRef = useRef<number>(0);
  const [containerEl, setContainerEl] = useState<HTMLDivElement | null>(null);
  const [containerSize, setContainerSize] = useState({ width: 0, height: 0 });
  const [renderScale, setRenderScale] = useState(1);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);

  // Armazena o estado ORIGINAL dos elementos (antes de qualquer modificação)
  const originalElementsRef = useRef<Map<string, Element>>(new Map());
  const isInitialLoadRef = useRef<boolean>(true);

  const {
    error,
    setError: setGlobalError,
    previewReady,
    setPreviewReady,
    setPreviewState,
    setPlaying,
    setElements,
    setCurrentTime,
    setDuration,
    currentTime,
    setCompositionDimensions,
    compositionWidth,
    compositionHeight,
    currentModifications,
    modificationSource,
    setModificationSource,
    selectElements,
    clearSelection,
    setZoom,
    updateModification,
    selectedElementIds,
  } = useEditorStore();

  useEffect(() => {
    (window as any).__editorStore = useEditorStore;
  }, []);

  const containerCallbackRef = useCallback((node: HTMLDivElement | null) => {
    containerRef.current = node;
    setContainerEl(node);
  }, []);

  // Detecta mudanças de transformação (posição, tamanho, rotação, etc.)
  const detectTransformChanges = useCallback(
    (elements: Element[]) => {
      elements.forEach((element) => {
        if (!element.name) return;

        const originalElement = originalElementsRef.current.get(element.name);

        // Se for o load inicial, armazena o estado original
        if (isInitialLoadRef.current && !originalElement) {
          originalElementsRef.current.set(element.name, { ...element });
          return;
        }

        // Se não temos estado original, pula
        if (!originalElement) return;

        // Propriedades de transformação que queremos capturar
        const transformProps = ['x', 'y', 'width', 'height', 'rotation', 'opacity', 'x_anchor', 'y_anchor'];
        const changes: Partial<Element> = {};
        let hasChanges = false;

        transformProps.forEach((prop) => {
          const key = prop as keyof Element;
          const currentValue = element[key];
          const originalValue = originalElement[key];

          // Se o valor mudou em relação ao original
          if (currentValue !== originalValue && currentValue !== undefined) {
            changes[key] = currentValue;
            hasChanges = true;
          }
        });

        // Se houve mudanças, salvar em currentModifications
        if (hasChanges) {
          debugLog(`[InteractiveCanvas] 🔄 Detectada mudança de transformação em "${element.name}":`, changes);
          updateModification(element.name, changes, 'preview');
        }
      });
    },
    [updateModification]
  );

  const hydrateStoreFromSource = useCallback(
    (source: CompositionSource | null | undefined) => {
      if (!source) return;

      const elements = getAllElements(source);
      setElements(elements);

      if (source.width && source.height) {
        setCompositionDimensions(source.width, source.height);
      }

      elementIdToNameMap.current.clear();
      elementNameToIdMap.current.clear();
      elements.forEach((element) => {
        if (element.id && element.name) {
          elementIdToNameMap.current.set(element.id, element.name);
          elementNameToIdMap.current.set(element.name, element.id);
        }
      });

      // Detectar mudanças de transformação (posição, tamanho, etc.)
      if (!isInitialLoadRef.current) {
        detectTransformChanges(elements);
      } else {
        // Primeira carga - apenas armazena estado original
        detectTransformChanges(elements);
        isInitialLoadRef.current = false;
      }
    },
    [setElements, setCompositionDimensions, detectTransformChanges]
  );

  const scheduleSourceSync = useCallback(() => {
    if (sourceSyncTimeout.current) {
      window.clearTimeout(sourceSyncTimeout.current);
    }

    sourceSyncTimeout.current = window.setTimeout(async () => {
      sourceSyncTimeout.current = null;
      if (!previewRef.current) return;
      try {
        const source = await previewRef.current.getSource();
        hydrateStoreFromSource(source);
      } catch (err) {
        console.error('[InteractiveCanvas] Failed to sync elements from preview state', err);
      }
    }, 160);
  }, [hydrateStoreFromSource]);

  useEffect(() => {
    return () => {
      if (sourceSyncTimeout.current) {
        window.clearTimeout(sourceSyncTimeout.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!containerEl) return;

    const updateSize = () => {
      const { width, height } = containerEl.getBoundingClientRect();
      setContainerSize({ width, height });
    };

    updateSize();

    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (entry) {
        const { width, height } = entry.contentRect;
        setContainerSize({ width, height });
      }
    });

    observer.observe(containerEl);

    return () => observer.disconnect();
  }, [containerEl]);

  useEffect(() => {
    setIsPreviewReady(previewReady);
    config.onLoadingChange?.(!previewReady);
  }, [previewReady]);

  // Ajuste de zoom para evitar estado estranho; usa zoom automático padrão do preview.
  useEffect(() => {
    if (!isPreviewReady || !previewRef.current) return;
    previewRef.current
      .setZoom('auto' as any)
      .catch(() => {
        // ignora se o SDK não aceitar
      });
  }, [isPreviewReady]);

  // Handlers de volume para VideoControls
  const handleVolumeChange = useCallback((newVolume: number) => {
    setVolume(newVolume);
    setIsMuted(newVolume === 0);
  }, []);

  const handleMuteToggle = useCallback(() => {
    if (isMuted) {
      setVolume(volume || 0.5);
      setIsMuted(false);
    } else {
      setVolume(0);
      setIsMuted(true);
    }
  }, [isMuted, volume]);

  // Atalhos de teclado estilo YouTube
  useVideoKeyboardShortcuts({
    previewRef,
    containerRef: mainContainerRef,
    onVolumeChange: handleVolumeChange,
    onMuteToggle: handleMuteToggle,
    volume,
  });

  // O Preview SDK já gerencia cliques - não precisamos de listener customizado.
  // Apenas confiamos no onActiveElementsChange para detectar mudanças de seleção.

  useEffect(() => {
    if (!containerRef.current) {
      return;
    }

    let preview: IPreview | null = null;

    const initializePreview = async () => {
      try {
        preview = new Preview(containerRef.current!, 'interactive', config.token) as unknown as IPreview;
        previewRef.current = preview;

        preview.onReady = async () => {
          debugLog('[InteractiveCanvas] Preview ready - starting initialization');

          try {
            if (config.templateId) {
              await preview!.loadTemplate(config.templateId);
            } else if (config.initialSource) {
              await preview!.setSource(config.initialSource);
            }

            if (config.initialModifications) {
              await preview!.setModifications(config.initialModifications);
            }

            let sourceLoaded = false;
            if (preview!.state?.source) {
              try {
                const source = await preview!.getSource();
                hydrateStoreFromSource(source);
                sourceLoaded = true;
              } catch (getSourceErr) {
                console.warn('[InteractiveCanvas] Unable to obtain source during onReady:', getSourceErr);
              }
            }

            if (!sourceLoaded) {
              setElements([]);
            }

            // Ajustar o canvas para preencher o container inicial
            try {
              await preview!.setZoom('auto');
            } catch (zoomErr) {
              console.warn('[InteractiveCanvas] Unable to set initial zoom:', zoomErr);
            }

            // Limpar mensagens de erro anteriores (se houver)
            setGlobalError(null);

            if (preview!.state?.duration) {
              setDuration(preview!.state.duration);
            }

            debugLog('[InteractiveCanvas] Preview fully ready - can accept modifications now');
            setIsPreviewReady(true);
            setPreviewReady(true);

            // 🎨 Eliminar bordas pretas do iframe do Creatomate
            setTimeout(() => {
              if (!containerRef.current) return;

              // Encontrar o iframe criado pelo Preview SDK
              const iframe = containerRef.current.querySelector('iframe');
              const iframeContainer = containerRef.current.querySelector('div[style*="overflow"]');

              if (iframe) {
                // Garantir que iframe preenche 100% sem bordas
                iframe.style.width = '100%';
                iframe.style.height = '100%';
                iframe.style.display = 'block';
                iframe.style.border = 'none';
                iframe.style.margin = '0';
                iframe.style.padding = '0';

                // 🎯 Aplicar zoom crop para eliminar bordas pretas
                iframe.style.transform = 'scale(1.30)'; // Zoom 30% para cortar bordas
                iframe.style.transformOrigin = 'center';

                console.log('[InteractiveCanvas] 🎨 Estilos aplicados ao iframe com zoom crop 30%');
              }

              if (iframeContainer) {
                // Garantir que container do iframe não tem espaços vazios
                (iframeContainer as HTMLElement).style.overflow = 'hidden';
                (iframeContainer as HTMLElement).style.margin = '0';
                (iframeContainer as HTMLElement).style.padding = '0';
              }

              // Garantir que o containerRef também está sem espaços
              containerRef.current.style.overflow = 'hidden';
              containerRef.current.style.margin = '0';
              containerRef.current.style.padding = '0';
            }, 150); // Delay para garantir que iframe foi criado

            config.onReady?.();
          } catch (err) {
            const errorMsg = err instanceof Error ? err.message : 'Failed to load template';
            console.error('[InteractiveCanvas] Error in onReady:', err);
            setGlobalError(errorMsg);
            config.onError?.(err instanceof Error ? err : new Error(errorMsg));
          }
        };

        preview.onStateChange = (state) => {
          debugLog('[InteractiveCanvas] State changed:', state);
          setPreviewState(state);
          scheduleSourceSync();
        };

        preview.onScaleChange = (scale) => {
          debugLog('[InteractiveCanvas] Scale changed:', scale);
          setRenderScale(scale);
          setZoom(scale);
        };

        preview.onTimeChange = (time) => {
          setCurrentTime(time);
          config.onTimeChange?.(time);
        };

        preview.onActiveElementsChange = (elementIds) => {
          console.log('🔵 [InteractiveCanvas] onActiveElementsChange - IDs recebidos:', elementIds);
          previewSelectionRef.current = elementIds.slice();

          const currentElements = useEditorStore.getState().elements;
          console.log('🔵 [InteractiveCanvas] Elementos no store:', currentElements.length);

          const elementRefs = elementIds
            .map((id) => {
              const name = elementIdToNameMap.current.get(id) ?? null;
              const elementFromStore = name
                ? currentElements.find((element) => element.name === name)
                : undefined;
              console.log(`🔵 [InteractiveCanvas] Mapeando ID ${id}:`, { name, type: elementFromStore?.type });
              return {
                id,
                name,
                type: elementFromStore?.type ?? null,
              };
            })
            .filter((ref) => Boolean(ref.id));

          console.log('🔵 [InteractiveCanvas] elementRefs após mapeamento:', elementRefs);

          const hasNamedText = elementRefs.some((ref) => ref.name && ref.type === 'text');
          const elementsToSelect = hasNamedText
            ? elementRefs.filter((ref) => ref.name && ref.type === 'text')
            : elementRefs;

          console.log('🔵 [InteractiveCanvas] hasNamedText:', hasNamedText);
          console.log('🔵 [InteractiveCanvas] elementsToSelect:', elementsToSelect);

          if (elementsToSelect.length > 0) {
            console.log('🔵 [InteractiveCanvas] Chamando selectElements com:', elementsToSelect);

            // Se é texto, marcar timestamp para ignorar clears imediatos
            if (hasNamedText) {
              lastTextSelectionTimeRef.current = Date.now();
              console.log('🔵 [InteractiveCanvas] Texto selecionado - marcando timestamp:', lastTextSelectionTimeRef.current);
            }

            selectElements(elementsToSelect);
          } else {
            // Se clearSelection vem logo após selecionar texto, ignorar (Preview SDK roubando foco)
            const timeSinceTextSelection = Date.now() - lastTextSelectionTimeRef.current;
            if (timeSinceTextSelection < 200) {
              console.log('🔵 [InteractiveCanvas] ⚠️ Ignorando clearSelection - veio', timeSinceTextSelection, 'ms após selecionar texto');
              return;
            }

            console.log('🔵 [InteractiveCanvas] Chamando clearSelection()');
            clearSelection();
          }
        };

        preview.onNavigate = (elementIds) => {
          debugLog('[InteractiveCanvas] 🚧 Navigation detected! Element IDs:', elementIds);
          debugLog('[InteractiveCanvas] Note: User navigated into a composition. This is expected behavior in interactive mode.');
        };

        preview.onPlay = () => setPlaying(true);
        preview.onPause = () => setPlaying(false);
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : 'Failed to initialize preview';
        console.error('[InteractiveCanvas] Error initializing:', err);
        setGlobalError(errorMsg);
        config.onError?.(err instanceof Error ? err : new Error(errorMsg));
      }
    };

    initializePreview();

    return () => {
      if (preview) {
        try {
          preview.dispose();
        } catch (err) {
          console.error('[InteractiveCanvas] Error disposing preview:', err);
        }
      }
    };
  }, [
    config.token,
    config.templateId,
    config.initialSource,
    config.initialModifications,
    config.onReady,
    config.onError,
    config.onTimeChange,
    hydrateStoreFromSource,
    scheduleSourceSync,
    selectElements,
    clearSelection,
    setZoom,
    setPlaying,
    setPreviewState,
    setCurrentTime,
    setDuration,
  ]);

  // Aplicar modificacoes quando mudarem (apenas se preview estiver pronto)
  useEffect(() => {
    if (!previewRef.current || !isPreviewReady) {
      debugLog('[InteractiveCanvas] Skipping modifications - preview not ready:', {
        previewRef: !!previewRef.current,
        isPreviewReady,
      });
      return;
    }

    const applyModifications = async () => {
      const originatedFromPreview = modificationSource === 'preview';

      try {
        // Quando o próprio preview gerou a mudança (drag/resize), não reenvie setModifications
        // para evitar sobrescrever a posição recém-aplicada pelo usuário.
        if (!originatedFromPreview) {
          debugLog('[InteractiveCanvas] ========================================');
          debugLog(
            '[InteractiveCanvas] Original modifications (internal format):',
            JSON.stringify(currentModifications, null, 2)
          );

          // Converter para o formato do SDK
          const sdkModifications = formatModificationsForSDK(currentModifications);
          debugLog(
            '[InteractiveCanvas] SDK modifications (Creatomate format):',
            JSON.stringify(sdkModifications, null, 2)
          );
          debugLog('[InteractiveCanvas] Number of SDK modifications:', Object.keys(sdkModifications).length);

          const timeFromPreview = previewRef.current?.state?.time;
          const currentTimeValue =
            typeof timeFromPreview === 'number'
              ? timeFromPreview
              : typeof currentTime === 'number'
                ? currentTime
                : null;

          // Aplicar modificacoes no formato correto do SDK
          await previewRef.current!.setModifications(sdkModifications);
          debugLog('[InteractiveCanvas] setModifications() completed successfully');

          // Forcar re-render movendo o time um pouco e voltando
          if (typeof currentTimeValue === 'number') {
            await previewRef.current!.setTime(currentTimeValue + 0.001);
            await previewRef.current!.setTime(currentTimeValue);
          }

          debugLog('[InteractiveCanvas] Canvas refreshed!');
          debugLog('[InteractiveCanvas] ========================================');
        } else {
          debugLog('[InteractiveCanvas] Skipping setModifications() because change originated from preview');
        }

        // Callback onModify do config (com formato original)
        config.onModify?.(currentModifications);
      } catch (err) {
        console.error('[InteractiveCanvas] Error applying modifications:', err);
        config.onError?.(err instanceof Error ? err : new Error('Failed to apply modifications'));
      } finally {
        // Mantém a origem 'preview' para não disparar nova aplicação automática com valores antigos.
        if (modificationSource === 'ui') {
          setModificationSource(null);
        }
      }
    };

    applyModifications();
  }, [currentModifications, config, isPreviewReady, modificationSource, setModificationSource]);

  // Sincronizar seleção feita via UI (layers/timeline) com o Preview nativo
  useEffect(() => {
    if (!previewRef.current || !isPreviewReady) {
      return;
    }

    const targetIds = selectedElementIds.slice();

    if (arraysShallowEqual(previewSelectionRef.current, targetIds)) {
      return;
    }

    previewSelectionRef.current = targetIds.slice();

    previewRef
      .current!.setActiveElements(targetIds)
      .catch((err) => console.error('[InteractiveCanvas] Failed to sync selected elements', err));
  }, [selectedElementIds, isPreviewReady]);

  // Expor métodos do preview para o editor
  useEffect(() => {
    if (previewRef.current) {
      // Armazenar referência global para acesso pelo wrapper UMD
      (window as any).__creatomatePreviewInstance = previewRef.current;
    }
  }, [previewRef.current]);

  if (error) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-gray-900 text-white p-4">
        <div className="text-center">
          <h3 className="text-xl font-bold mb-2">Error</h3>
          <p className="text-gray-400">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div ref={mainContainerRef} className="absolute inset-0 bg-black overflow-hidden">
      <div ref={containerCallbackRef} className="absolute inset-0" />
      <TextEditOverlay
        containerSize={containerSize}
        renderScale={renderScale}
        canvasContainer={containerEl}
        onTextChange={config.onTextChange}
      />
      <ImageUploadOverlay onUpload={config.onUpload} />
      <TextStyleToolbar containerSize={containerSize} renderScale={renderScale} />
      <VideoControls previewRef={previewRef} containerRef={mainContainerRef} />
    </div>
  );
}

