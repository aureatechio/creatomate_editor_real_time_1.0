import type { Element } from '../types/preview.types';

export interface ElementScreenRect {
  left: number;
  top: number;
  width: number;
  height: number;
  rotation: number;
  anchorX: number;
  anchorY: number;
}

interface Size {
  width: number;
  height: number;
}

export function getElementScreenRect(
  element: Element,
  compositionWidth: number,
  compositionHeight: number,
  containerSize: Size,
  renderScale: number
): ElementScreenRect | null {
  if (!compositionWidth || !compositionHeight || renderScale === 0) {
    return null;
  }

  const width = valueToPixels(element.width, compositionWidth, compositionWidth * 0.5);
  const height = valueToPixels(element.height, compositionHeight, compositionHeight * 0.2);

  const anchorX = anchorToRatio(element.x_anchor);
  const anchorY = anchorToRatio(element.y_anchor);

  const x = valueToPixels(element.x, compositionWidth, compositionWidth / 2);
  const y = valueToPixels(element.y, compositionHeight, compositionHeight / 2);

  const topLeftX = x - width * anchorX;
  const topLeftY = y - height * anchorY;

  const canvasWidth = compositionWidth * renderScale;
  const canvasHeight = compositionHeight * renderScale;

  const offsetX = (containerSize.width - canvasWidth) / 2;
  const offsetY = (containerSize.height - canvasHeight) / 2;

  return {
    left: offsetX + topLeftX * renderScale,
    top: offsetY + topLeftY * renderScale,
    width: width * renderScale,
    height: height * renderScale,
    rotation: element.rotation || 0,
    anchorX,
    anchorY,
  };
}

function valueToPixels(
  value: Element['x'] | Element['y'] | Element['width'] | Element['height'],
  total: number,
  fallback: number
): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') {
    if (value.includes('%')) {
      return (parseFloat(value) / 100) * total;
    }
    const parsed = parseFloat(value);
    return isNaN(parsed) ? fallback : parsed;
  }
  return fallback;
}

function anchorToRatio(value: Element['x_anchor'] | Element['y_anchor']): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') {
    if (value.includes('%')) {
      const parsed = parseFloat(value);
      return isNaN(parsed) ? 0.5 : parsed / 100;
    }
    const parsed = parseFloat(value);
    return isNaN(parsed) ? 0.5 : parsed;
  }
  return 0.5;
}
