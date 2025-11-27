import type { Modifications } from '../types/preview.types';

const DEBUG_LOGS = import.meta.env.VITE_DEBUG_LOGS === 'true';
const LOG_MODIFICATIONS = import.meta.env.VITE_LOG_MODIFICATIONS === 'true';
const debugLog = (...args: unknown[]) => {
  if (!(DEBUG_LOGS || LOG_MODIFICATIONS)) return;
  console.log(...args);
};

/**
 * Converte modificacoes do formato interno para o formato do Creatomate SDK.
 *
 * O SDK espera:
 * - Texto: { 'ElementName': 'novo texto' }
 * - Props: { 'ElementName.property': value }
 */
export function formatModificationsForSDK(modifications: Modifications): Record<string, any> {
  const sdkModifications: Record<string, any> = {};

  debugLog('[modificationsFormatter] Convertendo modificacoes para formato SDK...');
  debugLog('[modificationsFormatter] Input (formato interno):', JSON.stringify(modifications, null, 2));

  for (const [elementName, props] of Object.entries(modifications)) {
    debugLog(`[modificationsFormatter] Processando elemento: "${elementName}"`);

    for (const [key, value] of Object.entries(props)) {
      if (value === undefined || value === null) {
        debugLog(`[modificationsFormatter]   Pulando "${key}" (valor null/undefined)`);
        continue;
      }

      switch (key) {
        case 'text':
          debugLog(`[modificationsFormatter]   "${key}": "${value}" -> "${elementName}"`);
          sdkModifications[elementName] = value;
          break;

        case 'color':
          debugLog(`[modificationsFormatter]   "${key}": "${value}" -> "${elementName}.fill_color"`);
          sdkModifications[`${elementName}.fill_color`] = value;
          break;

        case 'font_size':
          debugLog(`[modificationsFormatter]   "${key}": ${value} -> "${elementName}.font_size"`);
          sdkModifications[`${elementName}.font_size`] = value;
          break;

        case 'x':
        case 'y':
        case 'width':
        case 'height':
        case 'rotation':
        case 'opacity':
        case 'x_anchor':
        case 'y_anchor':
          debugLog(`[modificationsFormatter]   "${key}": ${value} -> "${elementName}.${key}"`);
          sdkModifications[`${elementName}.${key}`] = value;
          break;

        default:
          debugLog(`[modificationsFormatter]   "${key}": ${value} -> "${elementName}.${key}"`);
          sdkModifications[`${elementName}.${key}`] = value;
          break;
      }
    }
  }

  debugLog('[modificationsFormatter] Conversao completa!');
  debugLog('[modificationsFormatter] Output (formato SDK):', JSON.stringify(sdkModifications, null, 2));

  return sdkModifications;
}
