interface PlaybackSpeedMenuProps {
  currentSpeed: number;
  onSpeedChange: (speed: number) => void;
  visible: boolean;
}

const SPEEDS = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];

export function PlaybackSpeedMenu({ currentSpeed, onSpeedChange, visible }: PlaybackSpeedMenuProps) {
  if (!visible) return null;

  return (
    <div className="absolute bottom-full right-0 mb-2 bg-gray-900 rounded-lg shadow-xl border border-gray-700 overflow-hidden">
      <div className="py-2">
        <div className="px-4 py-2 text-xs text-gray-400 font-semibold uppercase">
          Playback Speed
        </div>
        {SPEEDS.map((speed) => (
          <button
            key={speed}
            onClick={() => onSpeedChange(speed)}
            className={`w-full px-4 py-2 text-sm text-left transition-colors ${
              speed === currentSpeed
                ? 'bg-blue-600 text-white'
                : 'text-gray-300 hover:bg-gray-800'
            }`}
          >
            {speed === 1 ? 'Normal' : `${speed}x`}
          </button>
        ))}
      </div>
    </div>
  );
}
