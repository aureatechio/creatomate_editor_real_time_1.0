import { useCallback, useEffect, useState } from 'react';
import { useEditorStore } from '../../store/editorStore';
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize,
  Settings,
  PictureInPicture,
} from 'lucide-react';
import { VolumeControl } from './VolumeControl';
import { PlaybackSpeedMenu } from './PlaybackSpeedMenu';
import { ProgressBar } from './ProgressBar';
import './VideoControls.css';

interface VideoControlsProps {
  previewRef: React.RefObject<any>;
  containerRef: React.RefObject<HTMLDivElement>;
}

export function VideoControls({ previewRef, containerRef }: VideoControlsProps) {
  const { isPlaying, currentTime, duration } = useEditorStore();
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [showVolumeSlider, setShowVolumeSlider] = useState(false);
  const [showSpeedMenu, setShowSpeedMenu] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [isHovering, setIsHovering] = useState(false);
  const [hideControlsTimeout, setHideControlsTimeout] = useState<number | null>(null);

  // Auto-hide controls após 3 segundos sem movimento
  useEffect(() => {
    if (hideControlsTimeout) {
      window.clearTimeout(hideControlsTimeout);
    }

    if (isHovering || !isPlaying) {
      return;
    }

    const timeout = window.setTimeout(() => {
      setIsHovering(false);
    }, 3000);

    setHideControlsTimeout(timeout);

    return () => {
      if (timeout) window.clearTimeout(timeout);
    };
  }, [isHovering, isPlaying]);

  const handlePlayPause = useCallback(() => {
    if (!previewRef.current) return;

    if (isPlaying) {
      previewRef.current.pause();
    } else {
      previewRef.current.play();
    }
  }, [isPlaying, previewRef]);

  const handleVolumeChange = useCallback(
    (newVolume: number) => {
      setVolume(newVolume);
      setIsMuted(newVolume === 0);
      if (previewRef.current?.setVolume) {
        previewRef.current.setVolume(newVolume);
      }
    },
    [previewRef]
  );

  const handleMuteToggle = useCallback(() => {
    if (isMuted) {
      handleVolumeChange(volume || 0.5);
      setIsMuted(false);
    } else {
      handleVolumeChange(0);
      setIsMuted(true);
    }
  }, [isMuted, volume, handleVolumeChange]);

  const handleSpeedChange = useCallback(
    (speed: number) => {
      setPlaybackSpeed(speed);
      if (previewRef.current?.setPlaybackRate) {
        previewRef.current.setPlaybackRate(speed);
      }
      setShowSpeedMenu(false);
    },
    [previewRef]
  );

  const handleFullscreen = useCallback(() => {
    if (!containerRef.current) return;

    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen();
    } else {
      document.exitFullscreen();
    }
  }, [containerRef]);

  const handlePictureInPicture = useCallback(async () => {
    const videoElement = containerRef.current?.querySelector('video');
    if (!videoElement) return;

    try {
      if (document.pictureInPictureElement) {
        await document.exitPictureInPicture();
      } else {
        await videoElement.requestPictureInPicture();
      }
    } catch (err) {
      console.error('[VideoControls] Picture-in-Picture error:', err);
    }
  }, [containerRef]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleMouseMove = () => {
    setIsHovering(true);
  };

  const shouldShowControls = isHovering || !isPlaying;

  return (
    <div
      className="custom-video-controls absolute bottom-0 left-0 right-0 z-30"
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
    >
      {/* Gradiente de fundo */}
      <div
        className={`absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent pointer-events-none transition-opacity duration-300 ${
          shouldShowControls ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Timeline Slider (ProgressBar) */}
      <div
        className={`relative px-4 pt-2 transition-opacity duration-300 ${
          shouldShowControls ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <ProgressBar previewRef={previewRef} />
      </div>

      {/* Controles */}
      <div
        className={`relative flex items-center gap-3 px-4 py-3 transition-transform duration-300 ${
          shouldShowControls ? 'translate-y-0' : 'translate-y-full'
        }`}
      >
        {/* Play/Pause */}
        <button
          onClick={handlePlayPause}
          className="text-white hover:bg-white/20 rounded-full p-2 transition-colors"
          title={isPlaying ? 'Pause (Space)' : 'Play (Space)'}
        >
          {isPlaying ? <Pause size={24} /> : <Play size={24} />}
        </button>

        {/* Volume */}
        <div
          className="relative flex items-center gap-2"
          onMouseEnter={() => setShowVolumeSlider(true)}
          onMouseLeave={() => setShowVolumeSlider(false)}
        >
          <button
            onClick={handleMuteToggle}
            className="text-white hover:bg-white/20 rounded-full p-2 transition-colors"
            title={isMuted ? 'Unmute (M)' : 'Mute (M)'}
          >
            {isMuted || volume === 0 ? <VolumeX size={20} /> : <Volume2 size={20} />}
          </button>

          <VolumeControl
            volume={volume}
            isMuted={isMuted}
            onChange={handleVolumeChange}
            visible={showVolumeSlider}
          />
        </div>

        {/* Tempo atual / Duração */}
        <div className="text-white text-sm font-medium">
          {formatTime(currentTime)} / {formatTime(duration)}
        </div>

        {/* Espaçador */}
        <div className="flex-1" />

        {/* Velocidade */}
        <div className="relative">
          <button
            onClick={() => setShowSpeedMenu(!showSpeedMenu)}
            className="text-white hover:bg-white/20 rounded px-3 py-1 text-sm font-medium transition-colors"
            title="Playback Speed"
          >
            {playbackSpeed}x
          </button>

          <PlaybackSpeedMenu
            currentSpeed={playbackSpeed}
            onSpeedChange={handleSpeedChange}
            visible={showSpeedMenu}
          />
        </div>

        {/* Picture-in-Picture */}
        <button
          onClick={handlePictureInPicture}
          className="text-white hover:bg-white/20 rounded-full p-2 transition-colors"
          title="Picture-in-Picture (P)"
        >
          <PictureInPicture size={20} />
        </button>

        {/* Settings */}
        <button
          className="text-white hover:bg-white/20 rounded-full p-2 transition-colors"
          title="Settings"
        >
          <Settings size={20} />
        </button>

        {/* Fullscreen */}
        <button
          onClick={handleFullscreen}
          className="text-white hover:bg-white/20 rounded-full p-2 transition-colors"
          title="Fullscreen (F)"
        >
          <Maximize size={20} />
        </button>
      </div>
    </div>
  );
}
