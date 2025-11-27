import { useEffect, useMemo, useRef, useState } from 'react';
import type { ChangeEvent, CSSProperties, KeyboardEvent } from 'react';
import { useEditorStore } from '../../store/editorStore';
import type { Element } from '../../types/preview.types';
import { getElementScreenRect } from '../../utils/canvasGeometry';

interface TextEditOverlayProps {
  containerSize: { width: number; height: number };
  renderScale: number;
  canvasContainer: HTMLDivElement | null;
  onTextChange?: (info: { element: string; text: string; modifications: Record<string, any> }) => void;
}

export function TextEditOverlay({ containerSize, renderScale, canvasContainer, onTextChange }: TextEditOverlayProps) {
  const {
    selectedElements,
    selectedElementIds,
    elements,
    currentModifications,
    updateModification,
    compositionWidth,
    compositionHeight,
    selectionVersion,
  } = useEditorStore();

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [localValue, setLocalValue] = useState('');
  const [activeElementName, setActiveElementName] = useState<string | null>(null);
  const [suspendedAtVersion, setSuspendedAtVersion] = useState<number | null>(null);

  const selectedTextElement = useMemo(() => {
    if (selectedElementIds.length === 1) {
      const element = elements.find((el) => el.id === selectedElementIds[0]);
      if (element && element.type === 'text') {
        return element;
      }
    }

    if (selectedElements.length === 1) {
      const element = elements.find((el) => el.name === selectedElements[0]);
      if (element && element.type === 'text') {
        return element;
      }
    }

    return null;
  }, [selectedElementIds, selectedElements, elements]);

  const effectiveElement = useMemo(() => {
    if (!selectedTextElement) return null;
    const elementName = selectedTextElement.name;
    if (!elementName) return selectedTextElement;
    const overrides = currentModifications[elementName];
    return overrides ? { ...selectedTextElement, ...overrides } : selectedTextElement;
  }, [selectedTextElement, currentModifications]);

  const effectiveText = selectedTextElement?.name
    ? currentModifications[selectedTextElement.name]?.text ?? selectedTextElement.text ?? ''
    : '';

  useEffect(() => {
    if (suspendedAtVersion !== null && selectionVersion !== suspendedAtVersion) {
      setSuspendedAtVersion(null);
    }
  }, [selectionVersion, suspendedAtVersion]);

  useEffect(() => {
    console.log('🟢 [TextEditOverlay] Effect rodou:', {
      selectedTextElement: selectedTextElement?.name,
      activeElementName,
      isEditing,
      suspendedAtVersion,
    });

    if (!selectedTextElement?.name) {
      console.log('🟢 [TextEditOverlay] Sem elemento texto selecionado - limpando estado');
      setActiveElementName(null);
      setLocalValue('');
      setIsEditing(false);
      setSuspendedAtVersion(null);
      return;
    }

    const elementName = selectedTextElement.name;

    // Se mudou de elemento, LIMPAR suspensão
    if (elementName !== activeElementName) {
      console.log('🟢 [TextEditOverlay] ✅ MUDOU DE ELEMENTO:', {
        de: activeElementName,
        para: elementName,
      });
      console.log('🟢 [TextEditOverlay] Limpando suspensão e iniciando edição');
      setSuspendedAtVersion(null);
      setActiveElementName(elementName);
      setLocalValue(effectiveText);
      setIsEditing(true); // Novo elemento → iniciar edição
      return;
    }

    console.log('🟢 [TextEditOverlay] Mesmo elemento - atualizando estado');

    // Mesmo elemento - atualizar texto se não estiver editando OU suspensão foi limpa
    if (!isEditing && suspendedAtVersion === null) {
      setLocalValue(effectiveText);
    }

    // Controlar modo de edição baseado em suspensão
    const shouldEdit = suspendedAtVersion === null;
    if (shouldEdit && !isEditing) {
      console.log('🟢 [TextEditOverlay] shouldEdit=true, isEditing=false → setIsEditing(true)');
      setIsEditing(true);
    } else if (!shouldEdit && isEditing) {
      console.log('🟢 [TextEditOverlay] shouldEdit=false, isEditing=true → setIsEditing(false)');
      setIsEditing(false);
    }
  }, [selectedTextElement, effectiveText, activeElementName, isEditing, suspendedAtVersion]);

  useEffect(() => {
    if (!isEditing || !textareaRef.current) {
      return;
    }

    const frame = requestAnimationFrame(() => {
      if (!textareaRef.current) return;
      textareaRef.current.focus();
      const valueLength = textareaRef.current.value.length;
      textareaRef.current.setSelectionRange(valueLength, valueLength);
    });

    return () => cancelAnimationFrame(frame);
  }, [isEditing, activeElementName]);

  const handleChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    const value = event.target.value;
    setLocalValue(value);

    if (activeElementName) {
      updateModification(activeElementName, { text: value });
      onTextChange?.({
        element: activeElementName,
        text: value,
        modifications: useEditorStore.getState().currentModifications,
      });
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Escape' && activeElementName) {
      event.preventDefault();
      setSuspendedAtVersion(selectionVersion);
      setIsEditing(false);
      textareaRef.current?.blur();
    }
  };

  // Sair do modo edição ao clicar fora do canvas
  useEffect(() => {
    const handleOutside = (event: Event) => {
      console.log('🟡 [TextEditOverlay] handleOutside disparou:', {
        isEditing,
        target: (event.target as HTMLElement)?.className,
        isTextarea: textareaRef.current?.contains(event.target as Node),
        isInCanvas: canvasContainer?.contains(event.target as Node),
      });

      if (!isEditing) {
        console.log('🟡 [TextEditOverlay] isEditing=false → ignorando');
        return;
      }

      if (textareaRef.current?.contains(event.target as Node)) {
        console.log('🟡 [TextEditOverlay] Clique no textarea → ignorando');
        return;
      }

      // Se clicou dentro do canvas, deixa Preview SDK gerenciar (não bloqueia)
      const target = event.target as HTMLElement;
      if (canvasContainer?.contains(target)) {
        console.log('🟡 [TextEditOverlay] Clique dentro do canvas → deixando Preview SDK gerenciar');
        return;
      }

      // Clicou fora do canvas - fechar edição
      console.log('🟡 [TextEditOverlay] ❌ Clique FORA do canvas → suspendendo edição');
      setSuspendedAtVersion(selectionVersion);
      setIsEditing(false);
      textareaRef.current?.blur();
    };

    window.addEventListener('pointerdown', handleOutside, true);
    return () => window.removeEventListener('pointerdown', handleOutside, true);
  }, [isEditing, selectionVersion, canvasContainer]);

  if (
    !effectiveElement ||
    !activeElementName ||
    containerSize.width === 0 ||
    containerSize.height === 0 ||
    !compositionWidth ||
    !compositionHeight
  ) {
    return null;
  }

  const rect = getElementScreenRect(
    effectiveElement,
    compositionWidth,
    compositionHeight,
    containerSize,
    renderScale
  );

  if (!rect) {
    return null;
  }

  if (!isEditing) {
    return null;
  }

  const textColor = typeof effectiveElement.color === 'string' ? effectiveElement.color : '#ffffff';
  const fontFamily = effectiveElement.font_family || 'sans-serif';
  const fontWeight = effectiveElement.font_weight || 'normal';
  const fontSizeValue = toNumeric(effectiveElement.font_size, 32);
  const fontSizePx = fontSizeValue * renderScale;
  const textAlign = (effectiveElement.text_align as CSSProperties['textAlign']) || 'left';

  return (
    <div className="absolute inset-0 pointer-events-none" style={{ zIndex: 20 }}>
      <div
        className="absolute pointer-events-none"
        style={{
          left: rect.left,
          top: rect.top,
          width: rect.width,
          height: rect.height,
          transform: `rotate(${rect.rotation}deg)`,
          transformOrigin: `${rect.anchorX * 100}% ${rect.anchorY * 100}%`,
        }}
      >
        <textarea
          ref={textareaRef}
          value={localValue}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          spellCheck={false}
          className="w-full h-full resize-none outline-none border-none bg-transparent text-transparent pointer-events-auto"
          style={{
            fontFamily,
            fontWeight: fontWeight as CSSProperties['fontWeight'],
            fontSize: fontSizePx,
            lineHeight: effectiveElement.line_height
              ? toNumeric(effectiveElement.line_height) * renderScale
              : fontSizePx * 1.2,
            textAlign,
            padding: 0,
            color: 'transparent',
            caretColor: textColor,
            letterSpacing: effectiveElement.letter_spacing
              ? toNumeric(effectiveElement.letter_spacing) * renderScale
              : undefined,
          }}
        />
      </div>
    </div>
  );
}

function toNumeric(value: Element[keyof Element], fallback = 0): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') {
    const parsed = parseFloat(value);
    return isNaN(parsed) ? fallback : parsed;
  }
  return fallback;
}
