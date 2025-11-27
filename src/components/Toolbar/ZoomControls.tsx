import { ZoomIn, ZoomOut, Maximize2 } from 'lucide-react';
import { useEditorStore } from '../../store/editorStore';

export function ZoomControls() {
  const { zoom, setZoom } = useEditorStore();

  const handleZoom = async (action: 'in' | 'out' | 'fit') => {
    const previewInstance = (window as any).__creatomatePreviewInstance;
    if (!previewInstance) return;

    try {
      let newZoom = zoom;

      switch (action) {
        case 'in':
          newZoom = Math.min(zoom + 0.25, 3); // Max 300%
          await previewInstance.setZoom('fixed', newZoom);
          setZoom(newZoom);
          break;

        case 'out':
          newZoom = Math.max(zoom - 0.25, 0.1); // Min 10%
          await previewInstance.setZoom('fixed', newZoom);
          setZoom(newZoom);
          break;

        case 'fit':
          // Usar zoom automático do SDK
          await previewInstance.setZoom('auto');
          setZoom(1); // Display 100% (o SDK calcula o zoom real)
          console.log('[ZoomControls] Fit zoom applied');
          break;
      }
    } catch (err) {
      console.error('Error setting zoom:', err);
    }
  };

  return (
    <div className="flex items-center gap-2 px-4 py-2 bg-gray-800 border-b border-gray-700">
      {/* Zoom Out */}
      <button
        onClick={() => handleZoom('out')}
        className="flex items-center justify-center w-8 h-8 bg-gray-700 hover:bg-gray-600 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        title="Zoom Out"
        disabled={zoom <= 0.1}
      >
        <ZoomOut className="w-4 h-4 text-gray-300" />
      </button>

      {/* Zoom percentage */}
      <span className="min-w-[60px] text-center text-sm text-gray-300 font-mono">
        {Math.round(zoom * 100)}%
      </span>

      {/* Zoom In */}
      <button
        onClick={() => handleZoom('in')}
        className="flex items-center justify-center w-8 h-8 bg-gray-700 hover:bg-gray-600 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        title="Zoom In"
        disabled={zoom >= 3}
      >
        <ZoomIn className="w-4 h-4 text-gray-300" />
      </button>

      {/* Fit to screen */}
      <button
        onClick={() => handleZoom('fit')}
        className="flex items-center justify-center w-8 h-8 bg-gray-700 hover:bg-gray-600 rounded transition-colors ml-2"
        title="Fit to Screen"
      >
        <Maximize2 className="w-4 h-4 text-gray-300" />
      </button>
    </div>
  );
}
