import type { Element, CompositionSource } from '../types/preview.types';

/**
 * Extrai todos os elementos de uma composição (recursivamente)
 */
export function getAllElements(source: CompositionSource | null): Element[] {
  if (!source || !source.elements) {
    return [];
  }

  const elements: Element[] = [];

  function traverse(elementList: Element[]) {
    for (const element of elementList) {
      elements.push(element);

      // Elementos podem ter elementos aninhados
      if (element.elements && Array.isArray(element.elements)) {
        traverse(element.elements);
      }
    }
  }

  traverse(source.elements);
  return elements;
}

/**
 * Encontra um elemento por nome
 */
export function findElementByName(
  source: CompositionSource | null,
  name: string
): Element | null {
  const elements = getAllElements(source);
  return elements.find((el) => el.name === name) || null;
}

/**
 * Formata tempo em segundos para MM:SS
 */
export function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

/**
 * Debounce function
 */
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timeoutId: ReturnType<typeof setTimeout> | undefined;

  return (...args: Parameters<T>) => {
    if (timeoutId) {
      clearTimeout(timeoutId);
    }
    timeoutId = setTimeout(() => func(...args), delay);
  };
}

/**
 * Throttle function
 */
export function throttle<T extends (...args: any[]) => any>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle: boolean;

  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
}

/**
 * Converte valor de string/number para número
 */
export function toNumber(value: string | number | undefined, defaultValue = 0): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') {
    // Remove unidades (px, %, etc)
    const num = parseFloat(value);
    return isNaN(num) ? defaultValue : num;
  }
  return defaultValue;
}

/**
 * Gera ID único
 */
export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}
