import { useState } from 'react';
import { Film, Loader2, Download, CheckCircle, AlertCircle } from 'lucide-react';
import { useEditorStore } from '../../store/editorStore';
import { formatModificationsForSDK } from '../../utils/modificationsFormatter';

interface RenderStatus {
  status: 'idle' | 'rendering' | 'success' | 'error';
  message?: string;
  url?: string;
  renderId?: string;
}

export function RenderButton() {
  const [renderStatus, setRenderStatus] = useState<RenderStatus>({ status: 'idle' });
  const { currentModifications } = useEditorStore();

  const handleRender = async () => {
    try {
      setRenderStatus({ status: 'rendering', message: 'Preparando renderização...' });

      // Obter source e modificações do preview
      const previewInstance = (window as any).__creatomatePreviewInstance;
      if (!previewInstance) {
        throw new Error('Preview não está disponível');
      }

      console.log('[RenderButton] Obtendo source do preview...');
      const source = await previewInstance.getSource();

      console.log('[RenderButton] Source obtido:', source);

      console.log('[RenderButton] ========================================');
      console.log('[RenderButton] 📝 VERIFICANDO MODIFICAÇÕES:');
      console.log('[RenderButton] currentModifications existe?', !!currentModifications);
      console.log('[RenderButton] currentModifications é objeto?', typeof currentModifications === 'object');
      console.log('[RenderButton] Modificações (formato interno):', JSON.stringify(currentModifications, null, 2));
      console.log('[RenderButton] Número de elementos modificados:', Object.keys(currentModifications || {}).length);

      // Verificar se há modificações
      if (!currentModifications || Object.keys(currentModifications).length === 0) {
        console.warn('[RenderButton] ⚠️ AVISO: Nenhuma modificação detectada!');
        console.warn('[RenderButton] O vídeo será renderizado sem modificações personalizadas.');
      }

      // Converter modificações para formato SDK do Creatomate
      const sdkModifications = formatModificationsForSDK(currentModifications || {});
      console.log('[RenderButton] Modificações (formato SDK):', JSON.stringify(sdkModifications, null, 2));
      console.log('[RenderButton] Número de propriedades SDK:', Object.keys(sdkModifications).length);

      // Obter template ID
      // NOTA: Se VITE_TEMPLATE_ID não estiver definido, usamos o template padrão
      const envTemplateId = import.meta.env.VITE_TEMPLATE_ID;
      const defaultTemplateId = '79a297c6-cbf7-4c1d-8b33-e7432b543e33';
      const templateId = envTemplateId || defaultTemplateId;

      console.log('[RenderButton] 🆔 Template ID:');
      console.log('[RenderButton] VITE_TEMPLATE_ID from env:', envTemplateId || '(not defined)');
      console.log('[RenderButton] Using template ID:', templateId);

      // Preparar payload para API do Creatomate
      // Documentação: https://creatomate.com/docs/api/rest-api/the-render-object
      const renderPayload = {
        template_id: templateId,
        output_format: 'mp4',
        frame_rate: 30,
        modifications: sdkModifications,
      };

      console.log('[RenderButton] ========================================');
      console.log('[RenderButton] 📦 PAYLOAD COMPLETO ENVIADO PARA API:');
      console.log(JSON.stringify(renderPayload, null, 2));
      console.log('[RenderButton] ========================================');
      console.log('[RenderButton] 📊 RESUMO DO REQUEST:');
      console.log('[RenderButton] - Template ID:', templateId);
      console.log('[RenderButton] - Elementos modificados:', Object.keys(currentModifications || {}).join(', ') || '(nenhum)');
      console.log('[RenderButton] - Total de propriedades SDK:', Object.keys(sdkModifications).length);
      console.log('[RenderButton] - Output format:', 'mp4');
      console.log('[RenderButton] - Frame rate:', 30);
      console.log('[RenderButton] ========================================');

      setRenderStatus({ status: 'rendering', message: 'Enviando para renderização...' });

      // IMPORTANTE: A API Key precisa estar no .env como VITE_CREATOMATE_API_KEY
      const apiKey = import.meta.env.VITE_CREATOMATE_API_KEY;

      if (!apiKey) {
        throw new Error('API Key do Creatomate não configurada. Adicione VITE_CREATOMATE_API_KEY no arquivo .env');
      }

      // Enviar para API do Creatomate
      console.log('[RenderButton] Enviando request para:', 'https://api.creatomate.com/v1/renders');
      console.log('[RenderButton] Headers:', { 'Authorization': `Bearer ${apiKey.substring(0, 20)}...` });

      const response = await fetch('https://api.creatomate.com/v1/renders', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(renderPayload),
      });

      console.log('[RenderButton] Response status:', response.status);
      console.log('[RenderButton] Response ok:', response.ok);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('[RenderButton] Erro na API (text):', errorText);

        let errorData;
        try {
          errorData = JSON.parse(errorText);
        } catch (e) {
          errorData = { message: errorText };
        }

        console.error('[RenderButton] Erro na API (parsed):', errorData);
        throw new Error(errorData.message || `Erro na renderização: ${response.status} - ${errorText}`);
      }

      const renderData = await response.json();
      console.log('[RenderButton] ========================================');
      console.log('[RenderButton] RESPOSTA COMPLETA DA API:');
      console.log(JSON.stringify(renderData, null, 2));
      console.log('[RenderButton] Tipo de renderData:', Array.isArray(renderData) ? 'array' : 'object');
      console.log('[RenderButton] Keys de renderData:', Object.keys(renderData));

      // A API do Creatomate retorna um array de renders
      const render = Array.isArray(renderData) ? renderData[0] : renderData;

      console.log('[RenderButton] Render extraído:', JSON.stringify(render, null, 2));
      console.log('[RenderButton] Render.id:', render?.id);
      console.log('[RenderButton] Tipo de render.id:', typeof render?.id);

      if (!render || !render.id) {
        console.error('[RenderButton] ❌ Resposta inválida da API - sem ID:', render);
        throw new Error('Resposta inválida da API: ID do render não encontrado');
      }

      console.log('[RenderButton] ✅ Render ID VÁLIDO obtido:', render.id);
      console.log('[RenderButton] ========================================');

      setRenderStatus({
        status: 'rendering',
        message: 'Renderizando vídeo... Aguarde!',
        renderId: render.id
      });

      // Poll para verificar status da renderização
      await pollRenderStatus(render.id, apiKey);

    } catch (error) {
      console.error('[RenderButton] Erro ao renderizar:', error);
      const message = error instanceof Error ? error.message : 'Erro desconhecido';
      setRenderStatus({ status: 'error', message });
    }
  };

  const pollRenderStatus = async (renderId: string, apiKey: string) => {
    const maxAttempts = 120; // 10 minutos (5s * 120)
    let attempts = 0;

    const checkStatus = async (): Promise<void> => {
      try {
        console.log('[RenderButton] Verificando status do render:', renderId);

        const response = await fetch(`https://api.creatomate.com/v1/renders/${renderId}`, {
          headers: {
            'Authorization': `Bearer ${apiKey}`,
          },
        });

        console.log('[RenderButton] Poll response status:', response.status);

        if (!response.ok) {
          const errorText = await response.text();
          console.error('[RenderButton] Erro ao verificar status (text):', errorText);

          let errorData;
          try {
            errorData = JSON.parse(errorText);
          } catch (e) {
            errorData = { message: errorText };
          }

          throw new Error(`Erro ao verificar status: ${response.status} - ${errorData.message || errorText}`);
        }

        const data = await response.json();
        console.log('[RenderButton] Status da renderização:', data.status);
        console.log('[RenderButton] Dados completos:', data);

        if (data.status === 'succeeded') {
          setRenderStatus({
            status: 'success',
            message: 'Vídeo renderizado com sucesso!',
            url: data.url,
            renderId: renderId,
          });
          return;
        } else if (data.status === 'failed') {
          throw new Error(data.error_message || 'Renderização falhou');
        } else if (data.status === 'rendering' || data.status === 'queued') {
          attempts++;
          if (attempts >= maxAttempts) {
            throw new Error('Timeout: renderização demorou muito tempo');
          }

          // Atualizar mensagem com progresso
          const progressMsg = data.progress
            ? `Renderizando vídeo... ${Math.round(data.progress * 100)}%`
            : 'Renderizando vídeo... Aguarde!';

          setRenderStatus({
            status: 'rendering',
            message: progressMsg,
            renderId: renderId,
          });

          // Aguardar 5 segundos antes de verificar novamente
          await new Promise(resolve => setTimeout(resolve, 5000));
          return checkStatus();
        }
      } catch (error) {
        console.error('[RenderButton] Erro ao verificar status:', error);
        const message = error instanceof Error ? error.message : 'Erro ao verificar status';
        setRenderStatus({ status: 'error', message });
      }
    };

    await checkStatus();
  };

  const handleDownload = () => {
    if (renderStatus.url) {
      window.open(renderStatus.url, '_blank');
    }
  };

  const handleReset = () => {
    setRenderStatus({ status: 'idle' });
  };

  return (
    <div className="flex items-center gap-3 px-4 py-2 bg-gray-800 border-b border-gray-700">
      {/* Render button */}
      {renderStatus.status === 'idle' && (
        <button
          onClick={handleRender}
          className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 rounded-lg transition-colors text-white font-medium"
          title="Renderizar vídeo final"
        >
          <Film className="w-5 h-5" />
          <span>Renderizar Vídeo</span>
        </button>
      )}

      {/* Rendering status */}
      {renderStatus.status === 'rendering' && (
        <div className="flex items-center gap-3 px-4 py-2 bg-blue-600 rounded-lg text-white">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span className="font-medium">{renderStatus.message}</span>
        </div>
      )}

      {/* Success status */}
      {renderStatus.status === 'success' && (
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-4 py-2 bg-green-600 rounded-lg text-white">
            <CheckCircle className="w-5 h-5" />
            <span className="font-medium">{renderStatus.message}</span>
          </div>
          <button
            onClick={handleDownload}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors text-white font-medium"
            title="Baixar vídeo renderizado"
          >
            <Download className="w-5 h-5" />
            <span>Download</span>
          </button>
          <button
            onClick={handleReset}
            className="px-3 py-2 bg-gray-600 hover:bg-gray-700 rounded-lg transition-colors text-white text-sm"
          >
            Nova Renderização
          </button>
        </div>
      )}

      {/* Error status */}
      {renderStatus.status === 'error' && (
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-4 py-2 bg-red-600 rounded-lg text-white">
            <AlertCircle className="w-5 h-5" />
            <span className="font-medium">Erro: {renderStatus.message}</span>
          </div>
          <button
            onClick={handleReset}
            className="px-3 py-2 bg-gray-600 hover:bg-gray-700 rounded-lg transition-colors text-white text-sm"
          >
            Tentar Novamente
          </button>
        </div>
      )}
    </div>
  );
}
