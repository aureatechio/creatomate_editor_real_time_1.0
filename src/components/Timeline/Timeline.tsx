import { useEditorStore } from '../../store/editorStore';
import { Playhead } from './Playhead';
import { PlaybackControls } from '../Toolbar/PlaybackControls';

interface TimelineProps {
  onToggleFullscreen?: () => void;
  isFullscreen?: boolean;
}

export function Timeline({ onToggleFullscreen, isFullscreen }: TimelineProps) {
  const { duration, currentTime } = useEditorStore();

  // Gerar marcadores de tempo
  const markers = [];
  const safeDuration = duration || 1;
  const markerInterval = safeDuration > 60 ? 10 : safeDuration > 30 ? 5 : 1;

  for (let i = 0; i <= Math.ceil(safeDuration); i += markerInterval) {
    markers.push(i);
  }

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="w-full flex justify-center">
      <div className="w-full max-w-6xl bg-black/75 backdrop-blur-xl border border-white/10 rounded-xl shadow-[0_20px_40px_-24px_rgba(0,0,0,0.7)] overflow-hidden">
        <div className="flex items-center justify-between px-4 py-2 gap-3 text-sm text-gray-100">
          <PlaybackControls />
          <button
            onClick={onToggleFullscreen}
            className="px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs uppercase tracking-wide transition"
          >
            {isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
          </button>
        </div>
        <div className="relative px-4 pb-3 pt-1">
          <div className="relative w-full h-2 bg-gray-800 rounded-full">
            <div
              className="absolute top-0 left-0 h-full bg-blue-500 rounded-full"
              style={{ width: `${safeDuration ? (currentTime / safeDuration) * 100 : 0}%` }}
            />
          </div>
          <div className="relative w-full mt-2">
            {markers.map((time) => (
              <div
                key={time}
                className="absolute text-[10px] text-gray-400 -translate-x-1/2 whitespace-nowrap"
                style={{ left: `${(time / safeDuration) * 100}%` }}
              >
                <div className="w-px h-2 bg-gray-700 mx-auto mb-1" />
                {formatTime(time)}
              </div>
            ))}
          </div>
          <Playhead />
        </div>
      </div>
    </div>
  );
}
