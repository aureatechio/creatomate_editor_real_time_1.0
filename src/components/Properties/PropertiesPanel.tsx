import { useState, useEffect } from 'react';
import { useEditorStore } from '../../store/editorStore';
import { debounce, toNumber } from '../../utils/previewHelpers';
import type { Element } from '../../types/preview.types';

export function PropertiesPanel() {
  const {
    selectedElements,
    selectedElementIds,
    elements,
    currentModifications,
    updateModification,
  } = useEditorStore();

  // Encontrar elemento selecionado
  let selectedElement: Element | null = null;
  if (selectedElementIds.length === 1) {
    selectedElement = elements.find((el) => el.id === selectedElementIds[0]) || null;
  }
  if (!selectedElement && selectedElements.length === 1) {
    selectedElement = elements.find((el) => el.name === selectedElements[0]) || null;
  }

  // State local para inputs (para performance)
  const [localValues, setLocalValues] = useState<Record<string, any>>({});

  // Sincronizar local values com elemento selecionado
  useEffect(() => {
    if (selectedElement) {
      const elementName = selectedElement.name || '';
      const modifications = currentModifications[elementName] || {};

      console.log('[PropertiesPanel] Selected element:', selectedElement);
      console.log('[PropertiesPanel] Element text:', selectedElement.text);
      console.log('[PropertiesPanel] Modifications:', modifications);

      setLocalValues({
        text: modifications.text ?? selectedElement.text ?? '',
        x: modifications.x ?? selectedElement.x ?? 0,
        y: modifications.y ?? selectedElement.y ?? 0,
        width: modifications.width ?? selectedElement.width ?? 0,
        height: modifications.height ?? selectedElement.height ?? 0,
        rotation: modifications.rotation ?? selectedElement.rotation ?? 0,
        opacity: modifications.opacity ?? selectedElement.opacity ?? 1,
        color: modifications.color ?? selectedElement.color ?? '#ffffff',
        font_size: modifications.font_size ?? selectedElement.font_size ?? 16,
      });
    }
  }, [selectedElement, currentModifications]);

  // Debounced update
  const debouncedUpdate = debounce((elementName: string, key: string, value: any) => {
    updateModification(elementName, { [key]: value });
  }, 200);

  const handleChange = (key: string, value: any) => {
    if (!selectedElement?.name) return;

    setLocalValues((prev) => ({ ...prev, [key]: value }));
    debouncedUpdate(selectedElement.name, key, value);
  };

  if (!selectedElement) {
    return (
      <div className="w-64 bg-gray-800 border-l border-gray-700 p-4">
        <h3 className="text-sm font-semibold text-gray-400 mb-4">Propriedades</h3>
        <p className="text-sm text-gray-500">Nenhum elemento selecionado</p>
      </div>
    );
  }

  return (
    <div className="w-64 bg-gray-800 border-l border-gray-700 p-4 overflow-y-auto">
      <h3 className="text-sm font-semibold text-gray-300 mb-4">Propriedades</h3>

      {/* Element name */}
      <div className="mb-4">
        <label className="block text-xs text-gray-400 mb-1">Nome</label>
        <input
          type="text"
          value={selectedElement.name || 'Sem nome'}
          disabled
          className="w-full px-2 py-1 text-sm bg-gray-700 text-gray-400 border border-gray-600 rounded"
        />
      </div>

      {/* Element type */}
      <div className="mb-4">
        <label className="block text-xs text-gray-400 mb-1">Tipo</label>
        <input
          type="text"
          value={selectedElement.type || 'Desconhecido'}
          disabled
          className="w-full px-2 py-1 text-sm bg-gray-700 text-gray-400 border border-gray-600 rounded"
        />
      </div>

      <div className="border-t border-gray-700 my-4" />

      {/* Text content (if text element) */}
      {selectedElement.type === 'text' && (
        <div className="mb-4 bg-blue-900 border-2 border-blue-500 p-3 rounded">
          <label className="block text-xs text-yellow-300 font-bold mb-1">
            ⚠️ CAMPO DE TEXTO - EDITE AQUI! ⚠️
          </label>
          <textarea
            value={localValues.text || ''}
            onChange={(e) => handleChange('text', e.target.value)}
            className="w-full px-2 py-1 text-sm bg-gray-700 text-white border-2 border-yellow-400 rounded resize-none focus:border-blue-500 focus:outline-none"
            rows={4}
            placeholder="Digite o texto aqui..."
          />
          <p className="text-xs text-yellow-200 mt-1 font-semibold">
            ✏️ Este é o campo correto para editar o texto!
          </p>
        </div>
      )}

      {/* Position */}
      <div className="mb-4">
        <label className="block text-xs text-gray-400 mb-2">Posição</label>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-xs text-gray-500 mb-1">X</label>
            <input
              type="number"
              value={toNumber(localValues.x)}
              onChange={(e) => handleChange('x', parseFloat(e.target.value))}
              className="w-full px-2 py-1 text-sm bg-gray-700 text-white border border-gray-600 rounded"
            />
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">Y</label>
            <input
              type="number"
              value={toNumber(localValues.y)}
              onChange={(e) => handleChange('y', parseFloat(e.target.value))}
              className="w-full px-2 py-1 text-sm bg-gray-700 text-white border border-gray-600 rounded"
            />
          </div>
        </div>
      </div>

      {/* Size */}
      <div className="mb-4">
        <label className="block text-xs text-gray-400 mb-2">Tamanho</label>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-xs text-gray-500 mb-1">Largura</label>
            <input
              type="number"
              value={toNumber(localValues.width)}
              onChange={(e) => handleChange('width', parseFloat(e.target.value))}
              className="w-full px-2 py-1 text-sm bg-gray-700 text-white border border-gray-600 rounded"
            />
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">Altura</label>
            <input
              type="number"
              value={toNumber(localValues.height)}
              onChange={(e) => handleChange('height', parseFloat(e.target.value))}
              className="w-full px-2 py-1 text-sm bg-gray-700 text-white border border-gray-600 rounded"
            />
          </div>
        </div>
      </div>

      {/* Rotation */}
      <div className="mb-4">
        <label className="block text-xs text-gray-400 mb-1">Rotação (°)</label>
        <input
          type="number"
          value={toNumber(localValues.rotation)}
          onChange={(e) => handleChange('rotation', parseFloat(e.target.value))}
          className="w-full px-2 py-1 text-sm bg-gray-700 text-white border border-gray-600 rounded"
        />
      </div>

      {/* Opacity */}
      <div className="mb-4">
        <label className="block text-xs text-gray-400 mb-1">Opacidade</label>
        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={localValues.opacity || 1}
          onChange={(e) => handleChange('opacity', parseFloat(e.target.value))}
          className="w-full"
        />
        <span className="text-xs text-gray-500">{Math.round((localValues.opacity || 1) * 100)}%</span>
      </div>

      {/* Color (if text element) */}
      {selectedElement.type === 'text' && (
        <>
          <div className="mb-4">
            <label className="block text-xs text-gray-400 mb-1">Cor do Texto</label>
            <input
              type="color"
              value={localValues.color || '#ffffff'}
              onChange={(e) => handleChange('color', e.target.value)}
              className="w-full h-8 bg-gray-700 border border-gray-600 rounded cursor-pointer"
            />
          </div>

          <div className="mb-4">
            <label className="block text-xs text-gray-400 mb-1">Tamanho da Fonte</label>
            <input
              type="number"
              value={toNumber(localValues.font_size, 16)}
              onChange={(e) => handleChange('font_size', parseFloat(e.target.value))}
              className="w-full px-2 py-1 text-sm bg-gray-700 text-white border border-gray-600 rounded"
            />
          </div>
        </>
      )}
    </div>
  );
}
