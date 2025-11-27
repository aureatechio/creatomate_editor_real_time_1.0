import { useEffect, useCallback } from 'react';
import { useEditorStore } from '../store/editorStore';

interface UseVideoKeyboardShortcutsProps {
  previewRef: React.RefObject<any>;
  containerRef: React.RefObject<HTMLDivElement>;
  onVolumeChange: (volume: number) => void;
  onMuteToggle: () => void;
  volume: number;
}

export function useVideoKeyboardShortcuts({
  previewRef,
  containerRef,
  onVolumeChange,
  onMuteToggle,
  volume,
}: UseVideoKeyboardShortcutsProps) {
  const { isPlaying, currentTime, duration } = useEditorStore();

  const handleKeyPress = useCallback(
    (event: KeyboardEvent) => {
      // Ignorar atalhos quando estiver editando texto
      const target = event.target as HTMLElement;
      if (
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.contentEditable === 'true'
      ) {
        return;
      }

      const preview = previewRef.current;
      if (!preview) return;

      switch (event.key.toLowerCase()) {
        case ' ':
        case 'k':
          // Play/Pause
          event.preventDefault();
          if (isPlaying) {
            preview.pause();
          } else {
            preview.play();
          }
          break;

        case 'arrowleft':
          // Retroceder 5 segundos
          event.preventDefault();
          preview.setTime(Math.max(0, currentTime - 5));
          break;

        case 'arrowright':
          // Avançar 5 segundos
          event.preventDefault();
          preview.setTime(Math.min(duration, currentTime + 5));
          break;

        case 'arrowup':
          // Aumentar volume
          event.preventDefault();
          onVolumeChange(Math.min(1, volume + 0.1));
          break;

        case 'arrowdown':
          // Diminuir volume
          event.preventDefault();
          onVolumeChange(Math.max(0, volume - 0.1));
          break;

        case 'm':
          // Mute/Unmute
          event.preventDefault();
          onMuteToggle();
          break;

        case 'f':
          // Fullscreen
          event.preventDefault();
          if (!containerRef.current) return;
          if (!document.fullscreenElement) {
            containerRef.current.requestFullscreen();
          } else {
            document.exitFullscreen();
          }
          break;

        case 'p':
          // Picture-in-Picture
          event.preventDefault();
          const videoElement = containerRef.current?.querySelector('video');
          if (videoElement) {
            if (document.pictureInPictureElement) {
              document.exitPictureInPicture();
            } else {
              videoElement.requestPictureInPicture().catch((err) => {
                console.error('[Keyboard] PiP error:', err);
              });
            }
          }
          break;

        case 'home':
          // Voltar ao início
          event.preventDefault();
          preview.setTime(0);
          break;

        case 'end':
          // Ir para o final
          event.preventDefault();
          preview.setTime(duration);
          break;

        case '0':
        case '1':
        case '2':
        case '3':
        case '4':
        case '5':
        case '6':
        case '7':
        case '8':
        case '9':
          // Pular para porcentagem (0% - 90%)
          event.preventDefault();
          const percentage = parseInt(event.key) / 10;
          preview.setTime(duration * percentage);
          break;

        case ',':
          // Frame anterior (quando pausado)
          if (!isPlaying) {
            event.preventDefault();
            preview.setTime(Math.max(0, currentTime - 1 / 30)); // Assumindo 30fps
          }
          break;

        case '.':
          // Próximo frame (quando pausado)
          if (!isPlaying) {
            event.preventDefault();
            preview.setTime(Math.min(duration, currentTime + 1 / 30)); // Assumindo 30fps
          }
          break;

        case 'j':
          // Retroceder 10 segundos
          event.preventDefault();
          preview.setTime(Math.max(0, currentTime - 10));
          break;

        case 'l':
          // Avançar 10 segundos
          event.preventDefault();
          preview.setTime(Math.min(duration, currentTime + 10));
          break;

        default:
          break;
      }
    },
    [isPlaying, currentTime, duration, previewRef, containerRef, onVolumeChange, onMuteToggle, volume]
  );

  useEffect(() => {
    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [handleKeyPress]);
}
