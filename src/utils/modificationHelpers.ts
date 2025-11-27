import type { Element, Modifications } from '../types/preview.types';

/**
 * Mescla modificações existentes com novas modificações
 */
export function mergeModifications(
  existing: Modifications,
  newMods: Modifications
): Modifications {
  const result: Modifications = { ...existing };

  for (const [elementName, modification] of Object.entries(newMods)) {
    if (result[elementName]) {
      // Merge com modificações existentes
      result[elementName] = {
        ...result[elementName],
        ...modification,
      };
    } else {
      // Nova modificação
      result[elementName] = modification;
    }
  }

  return result;
}

/**
 * Valida se uma modificação é válida
 */
export function validateModification(modification: Partial<Element>): boolean {
  // Validações básicas
  if (modification.width !== undefined) {
    const width = typeof modification.width === 'number' ? modification.width : parseFloat(modification.width as string);
    if (isNaN(width) || width < 0) return false;
  }

  if (modification.height !== undefined) {
    const height = typeof modification.height === 'number' ? modification.height : parseFloat(modification.height as string);
    if (isNaN(height) || height < 0) return false;
  }

  if (modification.opacity !== undefined) {
    if (modification.opacity < 0 || modification.opacity > 1) return false;
  }

  if (modification.rotation !== undefined) {
    // Normalizar rotação entre 0-360
    // (apenas validação, não normalização)
  }

  return true;
}

/**
 * Limpa modificações vazias ou inválidas
 */
export function cleanModifications(modifications: Modifications): Modifications {
  const result: Modifications = {};

  for (const [elementName, modification] of Object.entries(modifications)) {
    if (Object.keys(modification).length > 0 && validateModification(modification)) {
      result[elementName] = modification;
    }
  }

  return result;
}

/**
 * Converte propriedades de elemento para formato de modificação
 */
export function elementToModification(element: Element): Partial<Element> {
  const modification: Partial<Element> = {};

  // Copiar apenas propriedades modificáveis
  const modifiableProps = [
    'text',
    'x',
    'y',
    'width',
    'height',
    'rotation',
    'opacity',
    'font_family',
    'font_size',
    'color',
    'background_color',
    'source',
  ];

  for (const prop of modifiableProps) {
    if (element[prop] !== undefined) {
      modification[prop] = element[prop];
    }
  }

  return modification;
}
