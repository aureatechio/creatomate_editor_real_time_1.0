import { useState } from 'react';
import { FileVideo, Loader2 } from 'lucide-react';
import { useEditorStore } from '../../store/editorStore';
import { getAllElements } from '../../utils/previewHelpers';

export function TemplateLoader() {
  const [templateId, setTemplateId] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { setElements, setCompositionDimensions, setDuration, setError, setPreviewReady } = useEditorStore();

  const handleLoadTemplate = async () => {
    if (!templateId.trim()) {
      alert('Por favor, digite um Template ID válido');
      return;
    }

    setIsLoading(true);

    try {
      const previewInstance = (window as any).__creatomatePreviewInstance;
      if (!previewInstance || !previewInstance.loadTemplate) {
        throw new Error('Preview SDK não está pronto');
      }

      await previewInstance.loadTemplate(templateId.trim());
      console.log('[TemplateLoader] Template carregado:', templateId);

      // Extrair elementos e dimensões do template carregado
      const source = await previewInstance.getSource();
      const elements = getAllElements(source);
      setElements(elements);

      // Ajustar zoom para preencher o container com o novo template
      await previewInstance.setZoom('auto');

      // Limpar mensagens de erro ao carregar um template válido
      setError(null);
      setPreviewReady(true);

      // Atualizar dimensões da composição
      if (source.width && source.height) {
        console.log(`[TemplateLoader] Template dimensions: ${source.width}x${source.height}`);
        setCompositionDimensions(source.width, source.height);
      }

      // Atualizar duração
      if (previewInstance.state?.duration) {
        setDuration(previewInstance.state.duration);
      }

      // Limpar input após sucesso
      setTemplateId('');

      // Mostrar sucesso
      alert('✅ Template carregado com sucesso!');
    } catch (error) {
      console.error('[TemplateLoader] Erro ao carregar template:', error);
      const errorMsg = error instanceof Error ? error.message : 'Erro desconhecido';
      setError(errorMsg);
      alert(`❌ Erro ao carregar template:\n${errorMsg}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleLoadTemplate();
    }
  };

  return (
    <div className="flex items-center gap-2 px-4 py-2 bg-gray-800 border-b border-gray-700">
      <FileVideo className="w-5 h-5 text-gray-400" />

      <input
        type="text"
        value={templateId}
        onChange={(e) => setTemplateId(e.target.value)}
        onKeyPress={handleKeyPress}
        placeholder="Template ID (ex: abc123-def456...)"
        disabled={isLoading}
        className="flex-1 px-3 py-1.5 text-sm bg-gray-700 text-white border border-gray-600 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
      />

      <button
        onClick={handleLoadTemplate}
        disabled={isLoading || !templateId.trim()}
        className="flex items-center gap-2 px-4 py-1.5 text-sm bg-blue-600 hover:bg-blue-700 text-white rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isLoading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            Carregando...
          </>
        ) : (
          'Carregar Template'
        )}
      </button>
    </div>
  );
}
