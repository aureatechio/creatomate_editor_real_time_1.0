import { InteractiveCanvas } from './Canvas/InteractiveCanvas';
import { Timeline } from './Timeline/Timeline';
import type { EditorConfig } from '../types/editor.types';
import { useRef, useState, useCallback, useEffect } from 'react';

interface EditorProps {
  config: EditorConfig;
  playerMode?: boolean;
}

// Versão enxuta para plugin: apenas canvas e timeline sobreposta dentro dele.
export function Editor({ config, playerMode = true }: EditorProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const toggleFullscreen = useCallback(async () => {
    try {
      if (!document.fullscreenElement && containerRef.current) {
        await containerRef.current.requestFullscreen();
        setIsFullscreen(true);
      } else if (document.fullscreenElement) {
        await document.exitFullscreen();
        setIsFullscreen(false);
      }
    } catch (err) {
      console.warn('Fullscreen not available', err);
    }
  }, []);

  useEffect(() => {
    const handler = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', handler);
    return () => document.removeEventListener('fullscreenchange', handler);
  }, []);

  return (
    <div className="w-full h-screen bg-black overflow-hidden flex flex-col">
      <div ref={containerRef} className="relative flex-1 overflow-hidden">
        <InteractiveCanvas config={config} />
      </div>

      {playerMode && (
        <div className="pointer-events-auto px-4 pb-3">
          <Timeline onToggleFullscreen={toggleFullscreen} isFullscreen={isFullscreen} />
        </div>
      )}
    </div>
  );
}
