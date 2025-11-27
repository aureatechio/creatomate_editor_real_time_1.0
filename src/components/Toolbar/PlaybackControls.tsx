import { Play, Pause, Volume2, VolumeX } from 'lucide-react';
import { useEditorStore } from '../../store/editorStore';
import { formatTime } from '../../utils/previewHelpers';
import { useState } from 'react';

export function PlaybackControls() {
  const { isPlaying, currentTime, duration, setPlaying } = useEditorStore();
  const [muted, setMuted] = useState(false);

  const handlePlayPause = async () => {
    const previewInstance = (window as any).__creatomatePreviewInstance;
    if (!previewInstance) return;

    try {
      const previewIsPlaying =
        typeof previewInstance.state?.playing === 'boolean'
          ? previewInstance.state.playing
          : isPlaying;

      if (previewIsPlaying) {
        await previewInstance.pause();
        setPlaying(false);
      } else {
        if (typeof previewInstance.setActiveComposition === 'function') {
          previewInstance
            .setActiveComposition(null)
            .catch((navError: unknown) =>
              console.warn('[PlaybackControls] Failed to reset active composition before playback:', navError)
            );
        }

        await previewInstance.play();
        setPlaying(true);
      }
    } catch (err) {
      console.error('Error toggling playback:', err);
    }
  };

  const handleMuteToggle = async () => {
    const previewInstance = (window as any).__creatomatePreviewInstance;
    if (!previewInstance) return;
    try {
      // Melhor esforço: tentar setVolume(0/1) ou setMuted(true/false) se existir
      if (typeof previewInstance.setVolume === 'function') {
        await previewInstance.setVolume(muted ? 1 : 0);
      } else if (typeof previewInstance.setMuted === 'function') {
        await previewInstance.setMuted(!muted);
      }
      setMuted((m) => !m);
    } catch (err) {
      console.warn('Mute not supported by preview instance', err);
    }
  };

  return (
    <div className="flex items-center gap-3">
      <button
        onClick={handlePlayPause}
        className="flex items-center justify-center w-10 h-10 bg-blue-600 hover:bg-blue-700 rounded-full transition-colors"
        title={isPlaying ? 'Pause' : 'Play'}
      >
        {isPlaying ? (
          <Pause className="w-5 h-5 text-white" fill="currentColor" />
        ) : (
          <Play className="w-5 h-5 text-white ml-0.5" fill="currentColor" />
        )}
      </button>

      <button
        onClick={handleMuteToggle}
        className="flex items-center justify-center w-10 h-10 bg-white/10 hover:bg-white/20 rounded-full transition-colors border border-white/10"
        title={muted ? 'Unmute' : 'Mute'}
      >
        {muted ? <VolumeX className="w-5 h-5 text-white" /> : <Volume2 className="w-5 h-5 text-white" />}
      </button>

      <div className="flex items-center gap-2 text-sm text-gray-200 font-mono bg-white/5 rounded-lg px-3 py-1 border border-white/10">
        <span>{formatTime(currentTime)}</span>
        <span className="text-gray-500">/</span>
        <span>{formatTime(duration)}</span>
      </div>
    </div>
  );
}
