# 🎬 Creatomate Interactive Editor

Editor de vídeo interativo completo construído com React, TypeScript e Creatomate Preview SDK. Oferece drag-and-drop, timeline, controles de playback, zoom, painel de propriedades, lista de layers e edição de texto em tempo real.

## ✨ Features

- ✅ **Canvas Interativo** - Modo `'interactive'` do Preview SDK com drag-and-drop nativo
- ✅ **Timeline com Playhead** - Scrubber arrastável para navegação temporal
- ✅ **Controles de Playback** - Play/pause e indicador de tempo
- ✅ **Zoom Controls** - Zoom in/out/fit com controles visuais
- ✅ **Painel de Propriedades** - Editar texto, posição, tamanho, cor, opacidade, rotação
- ✅ **Lista de Layers** - Visualizar e selecionar elementos da composição
- ✅ **Edição de Texto em Tempo Real** - Input no painel + overlay WYSIWYG
- ✅ **Resize Handles** - Redimensionar elementos com handles visuais (demo)
- ✅ **Bundle UMD** - Pronto para integração com Bubble.io
- ✅ **API Pública** - Interface programática para controle externo
- ✅ **Callback onModify** - Notificações de modificações em tempo real

---

## 📦 Instalação

```bash
# Navegar até o diretório do projeto
cd new-editor

# Instalar dependências
npm install

# Copiar .env.example para .env e configurar
cp .env.example .env
# Editar .env e adicionar seu token Creatomate
```

---

## 🚀 Uso

### Desenvolvimento Local

```bash
# Servidor de desenvolvimento (http://localhost:3000)
npm run dev

# Build de produção
npm run build

# Preview do build
npm run preview
```

### Uso como UMD Bundle (Bubble.io)

1. **Build do projeto:**

```bash
npm run build
```

2. **Usar o bundle gerado:**

```html
<!-- Carregar o bundle -->
<script src="dist/creatomate-interactive-editor.umd.cjs"></script>

<div id="editor-container" style="width: 100vw; height: 100vh;"></div>

<script>
  const editor = new CreatomateInteractiveEditor(
    document.getElementById('editor-container'),
    {
      token: 'your-public-token',
      templateId: 'your-template-id', // ou use initialSource

      // Callbacks
      onReady: () => {
        console.log('Editor pronto!');
      },

      onModify: (modifications) => {
        console.log('Modificações:', modifications);
        // Enviar para Bubble.io
      },

      onError: (error) => {
        console.error('Erro:', error);
      },

      onTimeChange: (time) => {
        console.log('Tempo:', time);
      }
    }
  );

  // Métodos públicos
  editor.play();
  editor.pause();
  editor.setTime(5);
  editor.setZoom(1.5);
  editor.getModifications();
</script>
```

---

## 📖 API Pública

### Constructor

```typescript
new CreatomateInteractiveEditor(container: HTMLElement, config: EditorConfig)
```

**EditorConfig:**

```typescript
interface EditorConfig {
  token: string;                    // Token público Creatomate (obrigatório)
  templateId?: string;              // ID do template (opcional)
  initialSource?: CompositionSource; // Composição JSON inicial (opcional)
  initialModifications?: Modifications; // Modificações iniciais (opcional)

  // Callbacks
  onReady?: () => void;
  onModify?: (modifications: Modifications) => void;
  onError?: (error: Error) => void;
  onTimeChange?: (time: number) => void;
  onSelectionChange?: (selected: string[]) => void;
}
```

### Métodos Públicos

#### `play(): Promise<void>`
Reproduzir vídeo.

```javascript
await editor.play();
```

#### `pause(): Promise<void>`
Pausar vídeo.

```javascript
await editor.pause();
```

#### `setTime(seconds: number): Promise<void>`
Ir para tempo específico.

```javascript
await editor.setTime(5.5); // 5.5 segundos
```

#### `setZoom(zoom: number | 'fit'): Promise<void>`
Definir zoom. Aceita número (0.25 a 3) ou 'fit' para ajustar ao container.

```javascript
await editor.setZoom(1.5);  // 150%
await editor.setZoom('fit'); // Ajustar ao container
```

#### `getModifications(): Modifications`
Obter modificações atuais.

```javascript
const mods = editor.getModifications();
console.log(mods);
```

#### `loadTemplate(templateId: string): Promise<void>`
Carregar um template diferente.

```javascript
await editor.loadTemplate('new-template-id');
```

#### `setSource(source: CompositionSource): Promise<void>`
Definir composição JSON.

```javascript
await editor.setSource({
  output_format: 'mp4',
  width: 1920,
  height: 1080,
  duration: 10,
  elements: [/* ... */]
});
```

#### `dispose(): void`
Limpar recursos e remover editor.

```javascript
editor.dispose();
```

---

## 🎨 Estrutura do Projeto

```
new-editor/
├── src/
│   ├── components/
│   │   ├── Canvas/
│   │   │   ├── InteractiveCanvas.tsx    # Canvas com Preview SDK
│   │   │   ├── ResizeHandles.tsx        # Handles de redimensionamento
│   │   │   └── TextOverlayInput.tsx     # Input WYSIWYG para texto
│   │   ├── Timeline/
│   │   │   ├── Timeline.tsx             # Barra de timeline
│   │   │   └── Playhead.tsx             # Scrubber arrastável
│   │   ├── Toolbar/
│   │   │   ├── PlaybackControls.tsx     # Play/pause
│   │   │   └── ZoomControls.tsx         # Zoom in/out/fit
│   │   ├── Properties/
│   │   │   └── PropertiesPanel.tsx      # Painel de propriedades
│   │   ├── Layers/
│   │   │   └── LayersList.tsx           # Lista de elementos
│   │   └── Editor.tsx                   # Componente principal
│   ├── store/
│   │   └── editorStore.ts               # Zustand state management
│   ├── types/
│   │   ├── preview.types.ts             # Types do Preview SDK
│   │   └── editor.types.ts              # Types do editor
│   ├── utils/
│   │   ├── previewHelpers.ts            # Helpers Preview SDK
│   │   └── modificationHelpers.ts       # Helpers modificações
│   ├── lib/
│   │   └── CreatomateInteractiveEditor.ts # Wrapper UMD
│   ├── App.tsx                          # App principal (dev)
│   ├── main.tsx                         # Entry point (dev)
│   └── index.css                        # Estilos globais + Tailwind
├── public/
│   └── demo.html                        # Página de demo UMD
├── dist/                                # Build output
├── package.json
├── vite.config.ts
├── tailwind.config.js
├── tsconfig.json
└── README.md
```

---

## 🔧 Stack Tecnológica

- **React 18** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool (rápido, moderno)
- **Tailwind CSS** - Styling
- **Zustand** - State management (leve, 1KB)
- **Lucide React** - Icons
- **react-draggable** - Playhead arrastável
- **@creatomate/preview** - Preview SDK

---

## 🎯 Integração com Bubble.io

### Passo 1: Hospedar o Bundle

Opções:
1. **Vercel/Netlify** - Deploy estático do `/dist`
2. **CDN** - Upload do bundle para CDN
3. **Self-host** - Hospedar no seu servidor

### Passo 2: Adicionar no Bubble

1. Adicionar script tag no header:

```html
<script src="https://seu-dominio.com/creatomate-interactive-editor.umd.cjs"></script>
```

2. Criar elemento HTML no Bubble:

```html
<div id="editor-container" style="width: 100%; height: 600px;"></div>
```

3. Adicionar código JavaScript no Bubble:

```javascript
const editor = new CreatomateInteractiveEditor(
  document.getElementById('editor-container'),
  {
    token: bubble_fn_token(), // Token do Bubble
    templateId: bubble_fn_template(), // Template do Bubble

    onModify: (modifications) => {
      // Enviar de volta para Bubble
      bubble_fn_save_modifications(modifications);
    }
  }
);
```

---

## 📝 Exemplo de Composição

```javascript
const composition = {
  output_format: 'mp4',
  width: 1920,
  height: 1080,
  duration: 10,
  frame_rate: 30,
  elements: [
    // Background
    {
      type: 'shape',
      name: 'Background',
      path: 'M 0 0 L 1920 0 L 1920 1080 L 0 1080 Z',
      fill_color: '#1e3a8a',
      time: 0,
      duration: 10
    },
    // Título
    {
      type: 'text',
      name: 'Title',
      text: 'Hello World!',
      x: '50%',
      y: '30%',
      x_anchor: '50%',
      y_anchor: '50%',
      width: 800,
      height: 200,
      font_size: 80,
      font_family: 'Arial',
      color: '#ffffff',
      text_align: 'center',
      time: 0,
      duration: 10
    },
    // Subtítulo
    {
      type: 'text',
      name: 'Subtitle',
      text: 'Creatomate Interactive Editor',
      x: '50%',
      y: '70%',
      x_anchor: '50%',
      y_anchor: '50%',
      width: 600,
      height: 100,
      font_size: 40,
      font_family: 'Arial',
      color: '#93c5fd',
      text_align: 'center',
      time: 0,
      duration: 10
    }
  ]
};
```

---

## 🐛 Troubleshooting

### Erro: "Token inválido"
- Verifique se o token é público (não API key)
- Obtenha token em: https://creatomate.com/docs/api/rest-api/authentication

### Erro: "Template não encontrado"
- Verifique o template ID
- Use `initialSource` em vez de `templateId` para composições custom

### Preview não carrega
- Verifique console do navegador
- Certifique-se de que está usando navegador desktop moderno (Chrome, Firefox, Edge, Safari)
- Mobile não é suportado pelo Preview SDK

### Bundle não funciona
- Execute `npm run build` antes de testar
- Verifique o caminho do script no HTML
- Abra console para ver erros

---

## 📄 Licença

MIT

---

## 🤝 Contribuindo

Pull requests são bem-vindos! Para mudanças grandes, abra uma issue primeiro.

---

## 📞 Suporte

- **Documentação Creatomate**: https://creatomate.com/docs
- **Preview SDK**: https://github.com/Creatomate/creatomate-preview
- **Support**: support@creatomate.com

---

**Desenvolvido com ❤️ usando React + TypeScript + Creatomate**
