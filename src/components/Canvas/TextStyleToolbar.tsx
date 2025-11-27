import { useEffect, useMemo, useState } from 'react';
import { AlignCenter, AlignLeft, AlignRight, Italic, Minus, Plus, Type as TypeIcon } from 'lucide-react';
import { useEditorStore } from '../../store/editorStore';
import { debounce } from '../../utils/previewHelpers';
import { getElementScreenRect } from '../../utils/canvasGeometry';
import type { Element } from '../../types/preview.types';

interface TextStyleToolbarProps {
  containerSize: { width: number; height: number };
  renderScale: number;
}

const FONT_OPTIONS = ['Inter', 'Montserrat', 'Poppins', 'Roboto', 'Lato', 'Arial'];
const ALIGN_OPTIONS: Array<{ value: 'left' | 'center' | 'right'; icon: typeof AlignLeft; label: string }> = [
  { value: 'left', icon: AlignLeft, label: 'Alinhar a esquerda' },
  { value: 'center', icon: AlignCenter, label: 'Centralizar' },
  { value: 'right', icon: AlignRight, label: 'Alinhar a direita' },
];

export function TextStyleToolbar({ containerSize, renderScale }: TextStyleToolbarProps) {
  const {
    selectedElements,
    selectedElementIds,
    elements,
    currentModifications,
    updateModification,
    compositionWidth,
    compositionHeight,
  } = useEditorStore();

  const selectedTextElement = useMemo(() => {
    if (selectedElementIds.length === 1) {
      const byId = elements.find((el) => el.id === selectedElementIds[0]);
      if (byId && byId.type === 'text') return byId;
    }
    if (selectedElements.length === 1) {
      const byName = elements.find((el) => el.name === selectedElements[0]);
      if (byName && byName.type === 'text') return byName;
    }
    return null;
  }, [selectedElementIds, selectedElements, elements]);

  const effectiveElement: Element | null = useMemo(() => {
    if (!selectedTextElement) return null;
    const elementName = selectedTextElement.name;
    if (!elementName) return selectedTextElement;
    const overrides = currentModifications[elementName];
    return overrides ? { ...selectedTextElement, ...overrides } : selectedTextElement;
  }, [selectedTextElement, currentModifications]);

  const elementName = selectedTextElement?.name ?? (selectedElements.length === 1 ? selectedElements[0] : null);

  const [textValue, setTextValue] = useState('');
  const [fontFamily, setFontFamily] = useState<string>('Inter');
  const [fontSize, setFontSize] = useState<number>(48);
  const [fontWeight, setFontWeight] = useState<'normal' | 'bold'>('normal');
  const [fontStyle, setFontStyle] = useState<'normal' | 'italic'>('normal');
  const [letterSpacing, setLetterSpacing] = useState<number>(0);
  const [textColor, setTextColor] = useState('#ffffff');
  const [textAlign, setTextAlign] = useState<'left' | 'center' | 'right'>('left');

  useEffect(() => {
    if (!effectiveElement || !elementName) {
      setTextValue('');
      return;
    }

    setTextValue(effectiveElement.text ?? '');
    setFontFamily((effectiveElement.font_family as string) || 'Inter');
    setFontSize(
      typeof effectiveElement.font_size === 'number'
        ? effectiveElement.font_size
        : parseFloat(effectiveElement.font_size || '48') || 48
    );
    setFontWeight((effectiveElement.font_weight as 'normal' | 'bold') || 'normal');
    setFontStyle((effectiveElement.font_style as 'normal' | 'italic') || 'normal');
    setLetterSpacing(
      typeof effectiveElement.letter_spacing === 'number'
        ? effectiveElement.letter_spacing
        : parseFloat(effectiveElement.letter_spacing || '0') || 0
    );
    setTextColor((effectiveElement.color as string) || '#ffffff');
    setTextAlign((effectiveElement.text_align as 'left' | 'center' | 'right') || 'left');
  }, [effectiveElement, elementName]);

  const debouncedUpdate = useMemo(
    () =>
      debounce((key: keyof Element, value: any) => {
        if (!elementName) return;
        updateModification(elementName, { [key]: value });
      }, 140),
    [elementName, updateModification]
  );

  const handleTextChange = (value: string) => {
    setTextValue(value);
    if (elementName) debouncedUpdate('text', value);
  };

  const handleFontFamilyChange = (value: string) => {
    setFontFamily(value);
    if (elementName) updateModification(elementName, { font_family: value });
  };

  const handleFontWeightToggle = () => {
    const nextWeight = fontWeight === 'bold' ? 'normal' : 'bold';
    setFontWeight(nextWeight);
    if (elementName) updateModification(elementName, { font_weight: nextWeight });
  };

  const handleFontSizeChange = (value: number) => {
    const normalized = Math.max(8, Math.min(200, value));
    setFontSize(normalized);
    if (elementName) updateModification(elementName, { font_size: normalized });
  };

  const handleFontStyleToggle = () => {
    const nextStyle = fontStyle === 'italic' ? 'normal' : 'italic';
    setFontStyle(nextStyle);
    if (elementName) updateModification(elementName, { font_style: nextStyle });
  };

  const handleLetterSpacingChange = (value: number) => {
    const normalized = Math.min(50, Math.max(-10, value));
    setLetterSpacing(normalized);
    if (elementName) updateModification(elementName, { letter_spacing: normalized });
  };

  const handleColorChange = (value: string) => {
    setTextColor(value);
    if (elementName) updateModification(elementName, { color: value });
  };

  const handleAlignChange = (value: 'left' | 'center' | 'right') => {
    setTextAlign(value);
    if (elementName) updateModification(elementName, { text_align: value });
  };

  if (
    !effectiveElement ||
    !elementName ||
    !compositionWidth ||
    !compositionHeight ||
    containerSize.width === 0 ||
    renderScale === 0
  ) {
    return null;
  }

  const rect = getElementScreenRect(effectiveElement, compositionWidth, compositionHeight, containerSize, renderScale);
  if (!rect) return null;

  const toolbarWidth = 320;
  const toolbarHeight = 200;
  const padding = 16;

  const preferredBelow = rect.top + rect.height + 12;
  const preferredAbove = rect.top - toolbarHeight - 12;

  let top = preferredBelow;
  if (top + toolbarHeight > containerSize.height - padding) {
    top = Math.max(padding, preferredAbove);
  }
  if (top < padding) {
    top = padding;
  }

  let left = rect.left + rect.width / 2 - toolbarWidth / 2;
  left = Math.max(padding, Math.min(left, containerSize.width - toolbarWidth - padding));

  return (
    <div className="absolute inset-0 pointer-events-none" style={{ zIndex: 30 }}>
      <div className="absolute pointer-events-auto transition-all duration-200" style={{ left, top, width: toolbarWidth }}>
        <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-slate-900/90 via-slate-900/70 to-slate-800/80 backdrop-blur-2xl shadow-[0_20px_60px_-24px_rgba(0,0,0,0.75)] ring-1 ring-white/5 p-3 space-y-3">
          <div className="absolute inset-0 pointer-events-none bg-gradient-to-tr from-white/4 via-transparent to-sky-400/5" />
          <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent" />

          <div className="relative flex items-center gap-2 text-[10px] uppercase tracking-[0.35em] text-gray-200">
            <TypeIcon className="w-4 h-4 text-white" />
            Texto
          </div>

          <textarea
            value={textValue}
            onChange={(e) => handleTextChange(e.target.value)}
            className="relative w-full text-sm text-white bg-white/5 rounded-xl border border-white/10 px-3 py-2 focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-400/40 transition duration-150 resize-none placeholder:text-gray-500"
            rows={2}
          />

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-[11px] uppercase tracking-wide text-gray-400">Fonte</label>
              <div className="relative">
                <select
                  value={fontFamily}
                  onChange={(e) => handleFontFamilyChange(e.target.value)}
                  className="w-full appearance-none rounded-xl bg-slate-900 text-white border border-white/10 pl-3 pr-8 py-2 text-sm focus:border-sky-400 focus:outline-none transition duration-150"
                  style={{ backgroundColor: '#0f172a', color: '#fff' }}
                >
                  {FONT_OPTIONS.map((font) => (
                    <option key={font} value={font} style={{ backgroundColor: '#0f172a', color: '#fff' }}>
                      {font}
                    </option>
                  ))}
                </select>
                <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-gray-400 text-xs">▾</span>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] uppercase tracking-wide text-gray-400">Tamanho</label>
              <div className="flex items-center gap-1 bg-white/5 border border-white/10 rounded-xl px-2 py-2 shadow-inner shadow-black/20">
                <button
                  onClick={() => handleFontSizeChange(fontSize - 2)}
                  className="p-1 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-colors"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <input
                  type="number"
                  min={8}
                  max={200}
                  value={Math.round(fontSize)}
                  onChange={(e) => handleFontSizeChange(parseFloat(e.target.value))}
                  className="w-full bg-transparent text-white text-sm focus:outline-none text-center"
                />
                <button
                  onClick={() => handleFontSizeChange(fontSize + 2)}
                  className="p-1 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleFontWeightToggle}
              className={`flex-1 h-9 rounded-xl border text-sm transition-colors ${
                fontWeight === 'bold'
                  ? 'border-amber-300/80 bg-amber-300/15 text-amber-100 shadow-[0_10px_30px_-18px_rgba(251,191,36,0.8)]'
                  : 'border-white/10 text-gray-300 hover:border-white/30 bg-white/5'
              }`}
            >
              Negrito
            </button>
            <button
              onClick={handleFontStyleToggle}
              className={`flex-1 h-9 rounded-xl border text-sm transition-colors flex items-center justify-center gap-1 ${
                fontStyle === 'italic'
                  ? 'border-amber-300/80 bg-amber-300/15 text-amber-100 shadow-[0_10px_30px_-18px_rgba(251,191,36,0.8)]'
                  : 'border-white/10 text-gray-300 hover:border-white/30 bg-white/5'
              }`}
            >
              <Italic className="w-4 h-4" />
              Italico
            </button>
            <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-xl px-3 py-2">
              <span className="text-[11px] uppercase tracking-wide text-gray-400">Cor</span>
              <input
                type="color"
                value={textColor}
                onChange={(e) => handleColorChange(e.target.value)}
                className="w-7 h-7 rounded-full border border-white/20 bg-transparent cursor-pointer shadow-inner shadow-black/30"
                style={{ padding: 0 }}
                onPointerDown={(e) => {
                  e.stopPropagation();
                  (e.target as HTMLInputElement).focus();
                }}
                onClick={(e) => e.stopPropagation()}
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {ALIGN_OPTIONS.map(({ value, icon: Icon, label }) => (
              <button
                key={value}
                onClick={() => handleAlignChange(value)}
                className={`flex items-center justify-center gap-1 rounded-xl border px-3 py-2 text-sm transition-colors ${
                  textAlign === value
                    ? 'border-sky-300/80 bg-sky-400/10 text-sky-100 shadow-[0_10px_30px_-18px_rgba(56,189,248,0.8)]'
                    : 'border-white/10 text-gray-300 hover:border-white/30 bg-white/5'
                }`}
                title={label}
              >
                <Icon className="w-4 h-4" />
              </button>
            ))}
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-[11px] uppercase tracking-wide text-gray-400">
              <span>Espacamento</span>
              <span className="text-gray-200 font-medium">{letterSpacing.toFixed(1)} px</span>
            </div>
            <div className="flex items-center gap-3">
              <input
                type="range"
                min={-10}
                max={50}
                step={0.5}
                value={letterSpacing}
                onChange={(e) => handleLetterSpacingChange(parseFloat(e.target.value))}
                className="w-full accent-sky-400"
              />
              <div className="w-14 h-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-sm text-gray-100 shadow-inner shadow-black/30">
                {letterSpacing.toFixed(1)}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
