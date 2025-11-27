import { Editor } from './components/Editor';
import type { EditorConfig } from './types/editor.types';

const DEBUG_LOGS = import.meta.env.VITE_DEBUG_LOGS === 'true';
const debugLog = (...args: unknown[]) => {
  if (!DEBUG_LOGS) return;
  console.log(...args);
};

const rawTemplateId = import.meta.env.VITE_TEMPLATE_ID;
const TEMPLATE_ID = rawTemplateId && rawTemplateId !== 'your_template_id_here' ? rawTemplateId : undefined;

const DEV_CONFIG: EditorConfig = {
  token: import.meta.env.VITE_CREATOMATE_TOKEN || 'your-token-here',
  templateId: TEMPLATE_ID,
  onReady: () => {
    debugLog('[App] Editor ready!');
  },
  onModify: (modifications) => {
    debugLog('[App] Modifications:', modifications);
  },
  onError: (error) => {
    console.error('[App] Error:', error);
  },
  onTimeChange: (time) => {
    debugLog('[App] Time changed:', time);
  },
};

function App() {
  // playerMode=false restaura a UI completa de edição (controles do preview + overlays interativos).
  return <Editor config={DEV_CONFIG} playerMode={false} />;
}

export default App;
