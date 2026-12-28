# ⚔️ Rasta — Fale com o mundo

App mobile-first (PWA instalável) para aprender **inglês** e **espanhol** do **Básico ao Avançado**, com o Rasta: seu guerreiro poliglota que explica tudo em português, ensina pronúncia, ouve sua voz e corrige.

Feito em HTML, CSS e JavaScript puros — **sem build, sem dependências, sem servidor**.

## ✨ O que tem dentro

- **6 cursos**: Inglês e Espanhol nos níveis Básico, Médio e Avançado (4 desafios por nível + prova).
- **Desafios interativos**: ouvir e escolher, completar frase, montar frase, escrever e falar (com correção de pronúncia).
- **Botão de escutar nas opções**: em “escolher” e “completar”, cada alternativa tem um botão de alto-falante ao lado para ouvir a pronúncia antes de responder.
- **Rasta nos desafios**: o mascote reage a cada resposta (comemora quando você acerta, fica pensativo/ouvindo e faz carinha triste quando erra). Toque no Rasta para receber uma frase de incentivo (falada em português).
- **Provas de Nível**: liberadas quando todos os desafios do nível são concluídos; acerte **7 de 10** para destravar o próximo nível.
- **Rasta, o tutor**: chat em português que traduz palavras e frases, explica pronúncia com som aproximado, dá exemplos e tira dúvidas.
- **Prática de fala**: o Rasta escolhe uma palavra/frase, ouve você pelo microfone (ou deixa digitar) e devolve uma nota de 0% a 100% com as palavras certas e as que faltaram.
- **Conquistas, XP, ofensiva (streak) e meta diária**.
- **Funciona offline** depois da primeira visita (service worker).
- **Voz natural**: escolha entre voz natural online (Google Tradutor), voz da IA (OpenAI TTS), **Minha voz** (voz clonada na ElevenLabs a partir de uma amostra — inclusive a amostra do Rasta em `reference/voz-rasta-amostra.mp3`) ou voz do aparelho — com seleção de voz e teste no Perfil.
- **IA avançada opcional** (traga sua própria chave) para conversas livres.

## 📁 Estrutura

```
loro/
├── index.html              # entrada do app
├── manifest.webmanifest    # manifest PWA
├── sw.js                   # service worker (cache offline)
├── css/styles.css          # todo o visual e animações
├── js/
│   ├── data.js             # cursos, lições, dicionário, conquistas
│   ├── state.js            # estado, progresso, desafios, avaliação de fala
│   ├── speech.js           # voz (Google TTS, OpenAI TTS, voz clonada ElevenLabs, voz do aparelho) e escuta
│   ├── ui.js               # SVG do Rasta, toasts, sheets, confete
│   ├── tutor.js            # tutor offline + integração com IA
│   ├── player.js           # motor de lições e provas
│   ├── chat.js             # tela de conversa com o Rasta
│   ├── screens.js          # onboarding, início, trilha, conquistas, perfil
│   └── app.js              # roteador, abas e inicialização
├── icons/                  # ícones do PWA
└── reference/              # foto de referência do Rasta e amostra de voz para clonagem
```

O Rasta é um SVG original (em `js/ui.js`) inspirado na foto de `reference/rasta-referencia.jpg` — por isso é animável (pisca, fala, acena, muda de humor) e funciona offline.

A ordem dos scripts em `index.html` importa: `data → state → speech → ui → tutor → player → chat → screens → app`.

## 🚀 Rodando no computador

Na pasta `loro/`:

```bash
python3 -m http.server 8080
```

Depois abra <http://localhost:8080> no navegador (de preferência com o modo mobile nas ferramentas de desenvolvedor, em ~390×844).

> Em `localhost` o microfone e o service worker funcionam. Em um IP da rede local (`http://192.168.x.x:8080`), o navegador **bloqueia o microfone** — nesse caso use o botão **“Prefiro digitar”** / **“Digitar”**. Para testar voz no celular, publique em HTTPS ou use um túnel HTTPS.

## 📲 Instalando no celular

O app precisa estar em **HTTPS** (ou localhost) para ser instalável e para o microfone funcionar de verdade. As opções mais fáceis, sem configurar nada:

1. **Netlify Drop** — <https://app.netlify.com/drop>: arraste a pasta `loro/` para a página. Você recebe um link HTTPS na hora.
2. **Cloudflare Pages** / **Vercel** — importe o repositório apontando o diretório de saída para `loro` (não há build).
3. **GitHub Pages** — publique o conteúdo de `loro/` na branch do Pages.
4. **Túnel para teste local** — com o servidor rodando:
   ```bash
   cloudflared tunnel --url http://localhost:8080
   # ou
   ngrok http 8080
   ```
   Abra o endereço `https://...` gerado no celular.

Com o link HTTPS aberto no celular:

- **Android (Chrome)**: menu ⋮ → **Adicionar à tela inicial** / **Instalar app**.
- **iPhone (Safari)**: botão **Compartilhar** → **Adicionar à Tela de Início**.

Também aparece um botão de instalação no próprio app quando o navegador oferece suporte.

## 🤖 IA avançada (opcional)

Sem configurar nada, o tutor roda **100% offline** com o dicionário dos cursos e regras de correção — é o modo padrão.

No **Perfil → IA avançada** você pode ligar uma IA de verdade (qualquer API compatível com OpenAI: OpenAI, Groq, OpenRouter, etc.):

- **Endereço da API**: ex. `https://api.openai.com/v1`
- **Modelo**: ex. `gpt-4o-mini`
- **Chave da API**: fica salva **somente no `localStorage`** deste aparelho e é enviada direto ao provedor, sem passar por nenhum servidor nosso. Se o provedor bloquear chamadas do navegador (CORS) ou a chave falhar, o Rasta volta sozinho ao modo offline.

> Para um produto público, o ideal é trocar a chave no navegador por um proxy no servidor. Aqui a chave é do próprio usuário.

Com a chave configurada, você também pode escolher a **Voz da IA** no Perfil: o Rasta usa o endpoint `/audio/speech` da mesma API (modelo `gpt-4o-mini-tts`). Se o provedor não tiver esse endpoint ou a chamada falhar, ele cai automaticamente para a voz natural online e depois para a voz do aparelho.

## 🔊 Voz do Rasta

No **Perfil → Voz do Rasta** dá para escolher o motor de voz e testar com uma frase de exemplo:

- **Automática (recomendada)**: tenta a voz natural online (Google Tradutor) e, se ela falhar ou estiver offline, usa a voz do aparelho.
- **Natural online**: voz natural do Google Tradutor (`translate.google.com/translate_tts`). Precisa de internet; costuma ser bem menos robótica que as vozes padrão do sistema, principalmente no Windows/Linux/Android.
- **Voz da IA**: OpenAI TTS (`gpt-4o-mini-tts`) com 8 vozes para escolher (Nova, Shimmer, Coral, Alloy, Sage, Ash, Onyx, Echo). Usa a chave da IA avançada e precisa de internet.
- **Minha voz (clone)**: usa a sua voz clonada na ElevenLabs. No Perfil, cole sua chave da API ElevenLabs, toque em **Clonar com a amostra do Rasta** (áudio de ~55 s extraído do vídeo de referência, só voz, sem música) ou envie outro áudio/vídeo; também dá para colar um `voice_id` já criado ou buscar as vozes da sua conta. A clonagem instantânea da ElevenLabs exige plano pago (Starter ou superior). Ao clonar, a voz vira o padrão do Rasta e o teste é falado na hora. Cada frase gerada fica em cache no aparelho (IndexedDB) para economizar créditos e funcionar offline nas frases repetidas. Confirme que a voz é sua ou de alguém que autorizou o uso.
- **Do aparelho**: usa `SpeechSynthesis` do navegador; funciona offline. O app já tenta evitar as vozes robóticas e prioriza vozes naturais/neurais/Google instaladas, mas o timbre varia conforme o dispositivo. Também é possível escolher a voz do aparelho para cada idioma (inglês, espanhol e português).

No modo **Natural online**, a velocidade “devagar” (🐢) usa `playbackRate` para reduzir a velocidade do áudio. Em todos os modos, o Rasta mexe a boca enquanto fala.

## 💾 Dados e privacidade

- Todo o progresso (XP, lições, provas, chat, configurações) fica no `localStorage` do aparelho, na chave `loro_state_v1` (o nome interno foi mantido para não perder o progresso de versões anteriores).
- Nada é enviado a servidores, exceto:
  - as mensagens do chat quando a **IA avançada** está ativa (vão direto para o provedor escolhido);
  - o **texto lido em voz alta** quando o motor de voz é **Natural online** (vai para o Google Tradutor), **Voz da IA** (vai para o provedor de IA configurado) ou **Minha voz** (vai para a ElevenLabs com a sua chave); na clonagem, a amostra escolhida é enviada à ElevenLabs. A voz do aparelho não envia texto para nenhum serviço de voz.
- As chaves da IA avançada e da ElevenLabs ficam somente no `localStorage` deste aparelho, nunca são gravadas no código nem enviadas a outro servidor além do respectivo provedor.
- **Perfil → Zerar meu progresso** apaga tudo e volta ao onboarding.
- Áudios/gravações do microfone não são armazenados: o microfone só alimenta o reconhecimento de voz do próprio navegador no momento da prática. A amostra enviada para clonagem é processada pela ElevenLabs, e os áudios gerados pela voz clonada ficam em cache local (IndexedDB) no aparelho; remover a voz clonada limpa esse cache.

## 🎛️ Como usar

1. **Onboarding**: diga seu nome e escolha o primeiro idioma.
2. **Início**: veja "Continue", suas línguas, os níveis e a palavra do dia.
3. **Trilha**: siga o caminho de nós. Cada nó é um desafio; ao concluir os 4, a **Prova de Nível** é liberada. Passe nela para abrir o próximo nível.
4. **Desafios**: nas questões de escolher/completar, toque no botão de alto-falante ao lado de cada opção para ouvir a palavra. Toque no Rasta para ouvir um incentivo.
5. **Conversar**: pergunte em português — “como se diz obrigado em inglês?”, “como se pronuncia water?”, “quero praticar fala”, “como se diz bom dia em espanhol?” — ou toque nos chips de sugestão. Toque em **Praticar pronúncia** para treinar a fala.
6. **Prática de fala**: toque no microfone e repita; se o navegador não tiver reconhecimento de voz, use **⌨️ Digitar**.
7. **Conquistas / Perfil**: acompanhe estatísticas e ajuste meta diária, som, voz, nome e IA avançada.

## 🎙️ Sobre a escuta e a avaliação

- **Escuta**: usa `SpeechRecognition` / `webkitSpeechRecognition` (Chrome, Edge, Chrome no Android e Safari mais recentes). No Firefox costuma não existir — o app oferece digitação como alternativa.
- **Nota de pronúncia**: compara o que foi reconhecido com a palavra/frase esperada usando LCS + similaridade de edição (Levenshtein), tolerando pequenas variações e penalizando trocas.
- No iPhone/iPad, a primeira fala pode exigir um toque na tela (política do navegador). Se o navegador bloquear o áudio automático, a voz cai para a do aparelho.

## ⚠️ Limitações conhecidas

- É um protótipo de aprendizado: o conteúdo é curado (4 lições × 6 cursos) e o tutor offline entende um conjunto de padrões em português; a IA avançada amplia isso.
- As vozes online (**Natural online**, **Voz da IA** e **Minha voz**) precisam de internet na primeira vez que cada frase é gerada e podem falhar se o serviço mudar, bloquear o acesso ou faltar créditos; nesse caso o app cai para a voz natural online e depois para a voz do aparelho. A voz do Google Tradutor é um endpoint público sem garantia de disponibilidade.
- A **Minha voz** depende de uma conta ElevenLabs com clonagem de voz (plano pago) e da chave da API; a amostra precisa ter de 30 s a 1 min de voz limpa. A clonagem instantânea não é verificada biometricamente — use só a sua voz ou com autorização.
- A **Voz da IA** depende de o provedor configurado oferecer `/audio/speech` compatível com OpenAI (a OpenAI oferece; alguns provedores compatíveis só oferecem chat).
- A qualidade da voz do aparelho e do reconhecimento varia conforme as vozes e o idioma do dispositivo.
- O app foi desenhado para celular (max-width ~480px), mas funciona em telas maiores.

## 🧱 Detalhes técnicos

- **PWA**: `manifest.webmanifest` + `sw.js` com precache dos arquivos do app, navegação network-first com fallback para `index.html`, fontes do Google em stale-while-revalidate e assets same-origin em cache-first com atualização em segundo plano.
- **Fontes**: Baloo 2 e Nunito (Google Fonts). Offline, o CSS local tem fallbacks de sistema.
- **Ícones**: gerados a partir do SVG do Rasta (`icons/icon-192.png`, `icon-512.png`, `maskable-512.png`, `apple-touch-icon.png`).
- **Mascote**: o Rasta é uma recriação original em SVG inspirada no visual do Asta, de *Black Clover* (apelido “Rasta” usado por Magna): cabelo prateado espetado, faixa preta com emblema dourado, olhos verdes, capa preta, túnica branca e espadão. Não usa arte oficial.
- **Sem telemetria, sem cookies, sem contas.**

Feito para aprender brincando. Bora treinar! ⚔️
