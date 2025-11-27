interface VolumeControlProps {
  volume: number;
  isMuted: boolean;
  onChange: (volume: number) => void;
  visible: boolean;
}

export function VolumeControl({ volume, isMuted, onChange, visible }: VolumeControlProps) {
  return (
    <div
      className={`transition-all duration-200 origin-left ${
        visible ? 'w-24 opacity-100' : 'w-0 opacity-0'
      } overflow-hidden`}
    >
      <input
        type="range"
        min="0"
        max="1"
        step="0.01"
        value={isMuted ? 0 : volume}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="w-full h-1 bg-white/30 rounded-lg appearance-none cursor-pointer slider"
        style={{
          background: `linear-gradient(to right, white ${(isMuted ? 0 : volume) * 100}%, rgba(255,255,255,0.3) ${(isMuted ? 0 : volume) * 100}%)`,
        }}
      />
    </div>
  );
}
