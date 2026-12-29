# WHISPER FLOW

<img width="4096" height="1024" alt="Gemini_Generated_Image_0ab78299fd13c74b" src="https://github.com/user-attachments/assets/9e8880ea-62f8-461f-953d-27552f8679c6" />

**WHISPER FLOW** é um aplicativo desktop para Windows de **ditado por voz com inteligência artificial**, focado em velocidade, privacidade e uso pessoal sem bloqueios ou assinaturas.

Ele foi construído em arquitetura *clean-room* (código escrito do zero) como um **clone / réplica fiel do Wispr Flow original** — preservando o mesmo motor desktop (**Electron 43.8.8 / Chromium 150**), a estética editorial (*Sand / Vast / Aurora*), a tipografia aberta (**Figtree**, **EB Garamond** e **Google Sans Code** sob licença SIL OFL 1.1) e a fluidez da pílula flutuante — mas redesenhado para funcionar **sem login, sem área financeira e sob total controle local**.

---

## Principais Alterações em Relação ao Wispr Flow Original

| Recurso | Wispr Flow Original | **WHISPER FLOW** |
| :--- | :--- | :--- |
| **Conta, Login & Paywall** | Exige conta WorkOS/Supabase e plano pago para uso ilimitado | **Zero login, zero área financeira, zero limites** — todos os recursos liberados |
| **Motor de Transcrição** | Nuvem proprietária fechada | **3 modos selecionáveis em Ajustes:**<br>• **Groq Ultra-Rápido** (`whisper-large-v3-turbo` + `llama-3.3-70b`, `< 1s`, API Key gratuita)<br>• **Gemini 2.5 Flash** (áudio direto + reescrita contextual, `~1s`, API Key gratuita)<br>• **100% Local Offline** (Whisper ONNX `q8` na CPU + Ollama opcional) |
| **Áudio Sujo / Voz Baixa** | Processamento proprietário | **Filtro ativo em tempo real:** High-Pass `85Hz` + Compressor Dinâmico + corte de silêncio + normalização de ganho |
| **Pílula Flutuante** | Rodapé da tela | **Topo centralizado**, fundo 100% transparente, com **auto-sleep animado subindo após 10s** de inatividade (acorda no hover ou atalho) |
| **Atalhos Globais** | Padrão do app original | **`Caps Lock`** (Push-to-Talk: segurar, falar e soltar) e **`Ctrl+Alt+Space`** (Mãos Livres contínuo) |
| **Pós-gravação (Mãos Livres)** | Apenas cola texto | Cola na janela ativa **e abre automaticamente o Histórico de Ditados** com o texto pronto |
| **Inicialização com Windows** | Abre app completo | Acorda silenciosamente **somente a pílula no topo e o ícone da bandeja** (`--background`) |
| **Persistência & Privacidade** | Sincronização em nuvem + telemetria Sentry | **100% SQLite local (`node:sqlite`)**, zero telemetria; chaves API ficam apenas no banco local |
| **Identidade Visual** | Marca Wispr Flow | Marca própria **`WHISPER FLOW`** com novo ícone e paridade responsiva mobile-first |

---

## Funcionalidades Incluídas

- **Ditado global em qualquer app do Windows** (navegador, WhatsApp, VS Code, Word, Slack, e-mail) com colagem automática (`Ctrl+V`) preservando acentuação PT-BR.
- **Pílula flutuante sempre-no-topo** com barras de áudio animadas em tempo real (`idle`, `ouvindo`, `mãos livres`, `transcrevendo`, `inserido`, `erro`).
- **Histórico completo e pesquisável** com métricas de palavras ditadas, **WPM médio** e tempo economizado.
- **Dicionário Pessoal** para corrigir nomes próprios, siglas e jargões automaticamente.
- **Snippets de Voz** para expandir gatilhos curtos em textos completos.
- **Estilos de Escrita** (`Natural`, `Formal`, `Direto`, `Técnico / Código`).
- **Scratchpad Flutuante** sincronizado com a aba de Notas no SQLite local.
- **Tema Claro e Escuro** com troca instantânea.

---

## Instalação (Windows x64)

1. Baixe e execute o instalador **`WHISPER FLOW Setup.exe`** gerado na aba *Releases* (ou em `release/` após o build local).
2. Ao abrir pela primeira vez, vá em **Ajustes** e escolha seu motor:
   - Para máxima velocidade (`< 1s`) e reescrita inteligente: selecione **Groq Ultra-Rápido** (`console.groq.com`) ou **Gemini 2.5 Flash** (`aistudio.google.com`) e cole sua chave gratuita.
   - Para uso sem internet: selecione **Local Offline (CPU)**.
3. Segure **`Caps Lock`** para ditar rapidamente ou pressione **`Ctrl+Alt+Space`** para o modo **Mãos Livres**.

---

## Desenvolvimento e Build Local

Requisitos: **Node.js 22+**, Windows 10/11 (x64).

```powershell
# Instalar dependências
npm install

# Rodar testes automatizados (polidor, SQLite, WAV 16kHz e regressões)
npm test

# Compilar frontend (Vite) + backend Electron (esbuild)
npm run build

# Executar em modo desktop
npm start

# Gerar instalador Windows (.exe NSIS)
npm run dist:win
```

---

## Arquitetura & Licenças

- **Stack:** `Electron 43.8.8`, `React 19`, `TypeScript`, `Vite 8`, `Tailwind CSS 4`, `node:sqlite`, `uiohook-napi`, `@huggingface/transformers`.
- **Fontes:** `Figtree`, `EB Garamond` e `Google Sans Code` (todas **SIL Open Font License 1.1**).
- **Uso:** Projeto pessoal *clean-room* sem vínculo, endosso ou código proprietário da Wispr AI, Inc.
