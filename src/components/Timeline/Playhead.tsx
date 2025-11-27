import { useRef, useCallback, useState, useEffect } from 'react';
import { useEditorStore } from '../../store/editorStore';
import { throttle } from '../../utils/previewHelpers';

export function Playhead() {
  const { duration, currentTime, setCurrentTime } = useEditorStore();
  const containerRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const clampTime = useCallback(
    (time: number) => {
      if (!duration || duration <= 0) return 0;
      return Math.max(0, Math.min(time, duration));
    },
    [duration]
  );

  const updateTimeFromPosition = useCallback(
    (clientX: number) => {
      if (!containerRef.current || !duration) return;
      const bounds = containerRef.current.getBoundingClientRect();
      const relX = Math.max(0, Math.min(clientX - bounds.left, bounds.width));
      const newTime = clampTime((relX / bounds.width) * duration);
      setCurrentTime(newTime);

      const previewInstance = (window as any).__creatomatePreviewInstance;
      if (previewInstance?.setTime) {
        previewInstance.setTime(newTime).catch((err: Error) => {
          console.error('Error setting time:', err);
        });
      }
    },
    [clampTime, duration, setCurrentTime]
  );

  const handlePointerMove = useCallback(
    throttle((event: PointerEvent) => {
      if (!isDragging) return;
      updateTimeFromPosition(event.clientX);
    }, 16),
    [isDragging, updateTimeFromPosition]
  );

  useEffect(() => {
    if (!isDragging) return;

    const handlePointerUp = () => setIsDragging(false);
    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp, { once: true });

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };
  }, [isDragging, handlePointerMove]);

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragging(true);
    updateTimeFromPosition(event.clientX);
  };

  const position =
    containerRef.current && duration
      ? (currentTime / duration) * containerRef.current.offsetWidth
      : 0;

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 pointer-events-none px-4 flex items-center"
      onPointerDown={handlePointerDown}
    >
      <div
        className="absolute pointer-events-auto cursor-ew-resize"
        style={{ left: position, top: '35%', transform: 'translate(-50%, -50%)' }}
      >
        <div className="flex flex-col items-center">
          <div className="w-0 h-0 border-l-[8px] border-r-[8px] border-t-[12px] border-l-transparent border-r-transparent border-t-blue-500 drop-shadow-[0_4px_6px_rgba(37,99,235,0.6)]" />
          <div className="w-0.5 h-14 bg-blue-500 drop-shadow-[0_4px_6px_rgba(37,99,235,0.6)]" />
        </div>
      </div>
    </div>
  );
}
