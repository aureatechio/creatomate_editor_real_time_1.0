import { useEffect, useMemo, useState } from 'react';
import { CloudUpload } from 'lucide-react';
import { useEditorStore } from '../../store/editorStore';
import { supabase, SUPABASE_BUCKET } from '../../lib/supabaseClient';

interface ImageUploadOverlayProps {
  onUpload?: (info: { element: string; url: string; path: string; data?: any }) => void;
}

const ACCEPTED_TYPES = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp', 'image/gif'];

export function ImageUploadOverlay({ onUpload }: ImageUploadOverlayProps) {
  const { selectedElements, selectedElementIds, elements, updateModification } = useEditorStore();
  const [isDragging, setIsDragging] = useState(false);
  const [status, setStatus] = useState<string | null>(null);

  const selectedImageElement = useMemo(() => {
    if (selectedElementIds.length === 1) {
      const element = elements.find((el) => el.id === selectedElementIds[0]);
      if (element && element.type === 'image') {
        return element;
      }
    }

    if (selectedElements.length === 1) {
      const element = elements.find((el) => el.name === selectedElements[0]);
      if (element && element.type === 'image') {
        return element;
      }
    }

    return null;
  }, [selectedElementIds, selectedElements, elements]);

  useEffect(() => {
    const hasFiles = (event: DragEvent) => event.dataTransfer?.types?.includes('Files');

    const handleWindowDragEnter = (event: DragEvent) => {
      if (!hasFiles(event)) return;
      event.preventDefault();
      if (selectedImageElement) {
        setIsDragging(true);
      }
    };

    const handleWindowDragOver = (event: DragEvent) => {
      if (!hasFiles(event)) return;
      event.preventDefault();
      if (!event.dataTransfer) return;
      event.dataTransfer.dropEffect = selectedImageElement ? 'copy' : 'none';
    };

    const handleWindowDrop = (event: DragEvent) => {
      if (!hasFiles(event)) return;
      event.preventDefault();
      if (!selectedImageElement) {
        setIsDragging(false);
        setStatus('Selecione uma camada de imagem para substituir.');
      }
    };

    window.addEventListener('dragenter', handleWindowDragEnter, true);
    window.addEventListener('dragover', handleWindowDragOver, true);
    window.addEventListener('drop', handleWindowDrop, true);

    return () => {
      window.removeEventListener('dragenter', handleWindowDragEnter, true);
      window.removeEventListener('dragover', handleWindowDragOver, true);
      window.removeEventListener('drop', handleWindowDrop, true);
    };
  }, [selectedImageElement]);

  useEffect(() => {
    if (!selectedImageElement) {
      setIsDragging(false);
      setStatus(null);
    }
  }, [selectedImageElement]);

  const handleDrop = async (event: React.DragEvent<HTMLDivElement>) => {
    if (!selectedImageElement) return;
    event.preventDefault();
    setIsDragging(false);
    setStatus(null);

    const transfer = event.dataTransfer;
    if (!transfer) {
      setStatus('Nenhum arquivo detectado.');
      return;
    }

    const file = transfer.files?.[0];
    if (!file) {
      setStatus('Nenhum arquivo detectado.');
      return;
    }

    if (!ACCEPTED_TYPES.includes(file.type)) {
      setStatus('Formato não suportado. Use PNG, JPG, WEBP ou GIF.');
      return;
    }

    if (!supabase) {
      setStatus('Supabase não configurado. Defina VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY.');
      return;
    }

    const elementName = selectedImageElement.name;
    if (!elementName) {
      setStatus('Elemento sem nome. Não foi possível atualizar a imagem.');
      return;
    }

    try {
      setStatus('Enviando imagem...');
      const extension = file.name.split('.').pop() || 'png';
      const timestamp = Date.now();
      const randomStr = Math.random().toString(36).substring(7);
      const filePath = `uploads/${elementName}-${timestamp}-${randomStr}.${extension}`;

      console.log('[ImageUploadOverlay] Uploading to:', filePath);

      const { data: uploadData, error: uploadError } = await supabase.storage
        .from(SUPABASE_BUCKET)
        .upload(filePath, file, {
          upsert: true,
          cacheControl: '3600',
          contentType: file.type,
        });

      if (uploadError) {
        console.error('[ImageUploadOverlay] Upload error:', uploadError);

        // Se falhar, tenta usar base64 como fallback
        console.log('[ImageUploadOverlay] Tentando base64 como fallback...');
        const reader = new FileReader();

        reader.onload = (e) => {
          const dataUrl = e.target?.result as string;
          if (!dataUrl) {
            setStatus('Erro ao processar a imagem.');
            return;
          }

          updateModification(elementName, {
            source: dataUrl,
            source_type: 'url',
          });

          setStatus('Imagem atualizada (base64)!');
          setTimeout(() => setStatus(null), 2000);
        };

        reader.onerror = () => {
          const message =
            typeof uploadError === 'object' && uploadError !== null && 'message' in uploadError
              ? String((uploadError as { message?: string }).message)
              : JSON.stringify(uploadError);
          setStatus(`Erro: ${message}. Verifique políticas RLS no Supabase.`);
        };

        reader.readAsDataURL(file);
        return;
      }

      console.log('[ImageUploadOverlay] Upload successful:', uploadData);

      const { data } = supabase.storage.from(SUPABASE_BUCKET).getPublicUrl(filePath);
      if (!data?.publicUrl) {
        setStatus('Não foi possível obter a URL pública.');
        return;
      }

      console.log('[ImageUploadOverlay] Public URL:', data.publicUrl);

      updateModification(elementName, {
        source: data.publicUrl,
        source_type: 'url',
      });

      onUpload?.({ element: elementName, url: data.publicUrl, path: filePath, data: uploadData });

      setStatus('Imagem atualizada!');
      setTimeout(() => setStatus(null), 2000);
    } catch (error) {
      console.error('[ImageUploadOverlay] Unexpected error:', error);
      const message = error instanceof Error ? error.message : String(error);
      setStatus(`Erro inesperado: ${message}`);
    }
  };

  if (!selectedImageElement) {
    return null;
  }

  return (
    <div
      className="absolute inset-0 z-30"
      style={{ pointerEvents: isDragging ? 'auto' : 'none' }}
      onDragOver={(event) => {
        if (!selectedImageElement) return;
        event.preventDefault();
        if (!event.dataTransfer) return;
        event.dataTransfer.dropEffect = 'copy';
      }}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node)) {
          setIsDragging(false);
          setStatus(null);
        }
      }}
      onDrop={handleDrop}
    >
      {(isDragging || status) && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-900/70 backdrop-blur-sm border-2 border-dashed border-blue-400 rounded-lg pointer-events-none">
          <div className="flex flex-col items-center gap-2 text-center text-gray-200 px-6 py-4">
            <CloudUpload className="w-10 h-10 text-blue-300 animate-bounce" />
            <p className="text-sm font-medium">
              Solte uma imagem para atualizar <span className="text-white font-semibold">{selectedImageElement.name}</span>
            </p>
            <p className="text-xs text-gray-400">
              Aceitamos PNG, JPG, WEBP ou GIF. Upload enviado para o bucket <code className="text-blue-200">midias</code>.
            </p>
            {status && <p className="text-xs text-yellow-300">{status}</p>}
          </div>
        </div>
      )}
    </div>
  );
}
