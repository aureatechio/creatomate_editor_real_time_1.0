## Plugin Bubble — opções e callbacks

### Propriedades (entradas)
- `token` *(obrigatório)*: token público do Creatomate (Preview).
- `templateId` *(opcional)*: UUID do template. Se não setar, use `initialSource`.
- `initialSource` *(opcional)*: JSON da composição (CompositionSource).
- `initialModifications` *(opcional)*: modificações iniciais no formato interno `{ [elemento]: { prop: valor } }`.
- `playerMode` *(opcional, default true)*: exibe barra de player/timeline. Se `false`, mostra UI completa de edição.

Fallback: se `token`/`templateId` não forem passados, o bundle usa `VITE_CREATOMATE_TOKEN` e `VITE_TEMPLATE_ID` do ambiente.

### Callbacks (saídas para workflows)
- `onReady()`: editor carregou.
- `onError(error)`: erro genérico.
- `onModify(modifications)`: toda vez que alterações são aplicadas.
- `onTimeChange(time:number)`: tempo atualizado.
- `onSelectionChange(selected:string[])`: ids/names selecionados.
- `onUpload({ element, url, path, data })`: upload concluído; `element` é o nome do elemento alvo, `url` é a pública.
- `onTextChange({ element, text, modifications })`: texto editado; inclui snapshot das modificações atuais.
- `onLoadingChange(isLoading:boolean)`: útil para mostrar/hide pop-ups/spinners enquanto o preview carrega ou aplica mudanças.
- `onRenderComplete(renderData:any)`: retorno da Creatomate API ao renderizar via `render()`.
- `onRenderError(error:any)`.

### Ações (API exposta pelo objeto UMD)
- `play()`
- `pause()`
- `setTime(seconds:number)`
- `setZoom(value:number | 'fit')`
- `loadTemplate(templateId:string)`
- `setSource(source:CompositionSource)`
- `applyModifications(mods:Modifications)` — injeta modificações externas.
- `getModifications()` — retorna o JSON interno.
- `render(payload?)` — dispara render via Creatomate API (requer `apiKey` e `templateId`). Não exponha `apiKey` no front; use backend seguro.
- `dispose()`

### Notas de segurança
- Não exponha `VITE_CREATOMATE_API_KEY` no front; use backend/Bubble server-side para render final se precisar da chave privada.
- Upload usa Supabase com `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_SUPABASE_BUCKET`.
