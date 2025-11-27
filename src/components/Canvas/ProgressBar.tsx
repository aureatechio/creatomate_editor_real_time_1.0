import { useCallback, useEffect, useRef, useState } from 'react';
import { useEditorStore } from '../../store/editorStore';

interface ProgressBarProps {
  previewRef: React.RefObject<any>;
}

export function ProgressBar({ previewRef }: ProgressBarProps) {
  const { currentTime, duration } = useEditorStore();
  const [isDragging, setIsDragging] = useState(false);
  const [hoverTime, setHoverTime] = useState<number | null>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  const handleSeek = useCallback(
    (clientX: number) => {
      if (!progressBarRef.current || !previewRef.current) return;

      const rect = progressBarRef.current.getBoundingClientRect();
      const percent = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
      const newTime = (percent / 100) * duration;

      previewRef.current.setTime(newTime);
    },
    [duration, previewRef]
  );

  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      setIsDragging(true);
      handleSeek(e.clientX);
    },
    [handleSeek]
  );

  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      if (isDragging) {
        handleSeek(e.clientX);
      }
    },
    [isDragging, handleSeek]
  );

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  const handleMouseMoveHover = useCallback(
    (e: React.MouseEvent) => {
      if (!progressBarRef.current) return;

      const rect = progressBarRef.current.getBoundingClientRect();
      const percent = ((e.clientX - rect.left) / rect.width) * 100;
      const time = (percent / 100) * duration;

      setHoverTime(Math.max(0, Math.min(duration, time)));
    },
    [duration]
  );

  const handleMouseLeave = useCallback(() => {
    setHoverTime(null);
  }, []);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Global mouse events para dragging
  useEffect(() => {
    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
      return () => {
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging, handleMouseMove, handleMouseUp]);

  return (
    <div className="relative w-full group">
      {/* Tooltip de preview do tempo */}
      {hoverTime !== null && (
        <div
          className="absolute bottom-full mb-2 px-2 py-1 bg-black/90 text-white text-xs rounded pointer-events-none"
          style={{
            left: `${(hoverTime / duration) * 100}%`,
            transform: 'translateX(-50%)',
          }}
        >
          {formatTime(hoverTime)}
        </div>
      )}

      {/* Barra de progresso */}
      <div
        ref={progressBarRef}
        className="relative w-full h-1 bg-white/30 cursor-pointer transition-all group-hover:h-1.5"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMoveHover}
        onMouseLeave={handleMouseLeave}
      >
        {/* Progresso preenchido */}
        <div
          className="absolute top-0 left-0 h-full bg-red-600 transition-all"
          style={{ width: `${progress}%` }}
        />

        {/* Thumb (bolinha que aparece ao passar mouse) */}
        <div
          className="absolute top-1/2 -translate-y-1/2 w-3 h-3 bg-red-600 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
          style={{ left: `${progress}%`, transform: 'translate(-50%, -50%)' }}
        />
      </div>
    </div>
  );
}
