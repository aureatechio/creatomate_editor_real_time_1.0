import { Type, Image, Square, Circle } from 'lucide-react';
import { useEditorStore } from '../../store/editorStore';
import type { Element } from '../../types/preview.types';

const getElementIcon = (type: string) => {
  switch (type) {
    case 'text':
      return <Type className="w-4 h-4" />;
    case 'image':
    case 'video':
      return <Image className="w-4 h-4" />;
    case 'shape':
      return <Square className="w-4 h-4" />;
    case 'ellipse':
      return <Circle className="w-4 h-4" />;
    default:
      return <Square className="w-4 h-4" />;
  }
};

export function LayersList() {
  const { elements, selectedElements, selectedElementIds, selectElement, clearSelection } =
    useEditorStore();

  const handleSelectElement = (element: Element) => {
    if (element.id) {
      selectElement({ id: element.id, name: element.name ?? null });
    } else if (element.name) {
      // Fallback quando ID não estiver disponível
      selectElement({ id: element.name, name: element.name });
    }
  };

  const isSelected = (element: Element): boolean => {
    if (element.id) {
      return selectedElementIds.includes(element.id);
    }
    return element.name ? selectedElements.includes(element.name) : false;
  };

  return (
    <div className="w-64 bg-gray-800 border-r border-gray-700 overflow-y-auto">
      <div className="p-4">
        <h3 className="text-sm font-semibold text-gray-300 mb-4">Layers</h3>

        {elements.length === 0 ? (
          <p className="text-sm text-gray-500">Nenhum elemento disponível</p>
        ) : (
          <div className="space-y-1">
            {elements.map((element, index) => {
              const elementName = element.name || `Element ${index + 1}`;
              const selected = isSelected(element);

              return (
                <button
                  key={element.id || index}
                  onClick={() => handleSelectElement(element)}
                  className={`
                    w-full flex items-center gap-2 px-3 py-2 text-left text-sm rounded
                    transition-colors
                    ${
                      selected
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                    }
                  `}
                >
                  {/* Icon */}
                  <span className={selected ? 'text-white' : 'text-gray-400'}>
                    {getElementIcon(element.type)}
                  </span>

                  {/* Name */}
                  <span className="flex-1 truncate">{elementName}</span>

                  {/* Type badge */}
                  <span
                    className={`
                      text-xs px-1.5 py-0.5 rounded
                      ${selected ? 'bg-blue-700' : 'bg-gray-600'}
                    `}
                  >
                    {element.type}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* Clear selection button */}
        {selectedElementIds.length > 0 && (
          <button
            onClick={clearSelection}
            className="w-full mt-4 px-3 py-2 text-sm bg-gray-700 hover:bg-gray-600 text-gray-300 rounded transition-colors"
          >
            Limpar Seleção
          </button>
        )}
      </div>
    </div>
  );
}
