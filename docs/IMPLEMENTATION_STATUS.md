# Status da implementação

Atualizado em 16/12/2026. Reflete o fluxo vertical implementado nesta entrega; os documentos de roadmap continuam sendo metas futuras.

| Área | Implementado | Testado nesta execução | Pendente / bloqueado |
|---|---|---|---|
| Monorepo e toolchain | Vite, pnpm, TS strict, PySide6 host, ESLint, Ruff | Binários locais ESLint, tsc, Vitest e Vite; Ruff e pytest | Wrapper `pnpm` bloqueia instalação por política de idade de `electron-to-chromium@1.5.509`; Python 3.15.2 configurado; Windows não validado |
| QWebChannel | request/response JSON versão 1, payload máximo 64 MB, cliente oficial JS Qt servido no bundle local, import/export por diálogo nativo; host inicia Vite automaticamente se ausente | Startup testado: comando sem Vite iniciou host e servidor (HTTP 200); handshake QWebChannel real confirmou protocolo 1; tipos/build e Ruff | Handshake visual/dialogs requerem smoke em desktop interativo |
| Importação de partes | Seleção múltipla de PNG; alpha mantido; até 4096² cada e 46 MB agregados por importação | Código e typecheck | Asset store/deduplicação por hash; formato ZIP completo |
| Attachments rígidos | Cada parte vinculada a bone, transform local, desenho segue FK e pose | 1 teste verifica composição de transform do vínculo; validação rejeita referências ausentes | Recorte/pivot interativo, draw order editável, compensação de setup transform |
| Animação | Clips; keys X/Y/rotação em segundos; step e linear; play em loop; scrub; properties escrevem key no playhead | 2 testes de sampling cobrem linear/clamp e step; 6 testes de engine pré-existentes | Undo/redo, key drag/delete, easing Bézier, eventos e múltiplos clips em blend |
| Save/reopen | JSON `.boneflow.json` mantém assets inline, attachments e clips; valida campos, referências e versão; replace atômico | pytest de roundtrip/rejeição anteriores; validação TS exercitada por Vitest | ZIP/manifest/hash, migração, recuperação/backup e validação Python profunda de schema |
| Export PNG | Exporta frames em container Pixi isolado do transform de câmera, com PNG RGBA em bounds fixos; sampling `n/24`; erro explícito em frame sem pixels visíveis | Smoke QWebEngine com projeto real: 1024×1024, 707742 pixels com alpha não-zero; resultado PNG de 1.59 MB | Comparação visual golden e validação em GPU de outras plataformas |
| Fixture para teste manual | Quatro PNGs RGBA originais de robô modular; roteiro cobre import→rig→keys→save/load→export | Dimensões e canal alpha conferidos com Pillow; fluxo ponta a ponta deve ser executado pelo usuário em sessão desktop | Sem teste visual de composição/export nesta sessão |
| IA/mesh deformation | Não implementados | — | Não iniciar antes de estabilizar este fluxo |

## Atualização de interface — 16/12/2026

- **Implementado:** a timeline ocupa uma faixa dedicada na base do editor, com régua de tempo, trilhas por bone/propriedade, marcadores clicáveis, playhead e scrub mais legíveis.
- **Implementado:** a janela desktop inicia em tela cheia. `F11` alterna entre tela cheia e janela maximizada; `Esc` retorna à janela maximizada.
- **Verificações nesta revisão:** ESLint, TypeScript (`tsc -b`), Vitest (7 testes), build Vite, Ruff e pytest (2 testes) passaram.
- **Pendente:** inspeção visual do layout e smoke de atalhos em uma sessão desktop interativa.

## Navegação do viewport

- **Implementado:** setas fazem pan contínuo, duas setas podem ser pressionadas juntas para movimento diagonal. Scroll wheel continua aplicando zoom no cursor; botão do meio e Shift+arraste continuam disponíveis.
- **Acessibilidade de edição:** pan pelas setas é suspenso quando o foco está em input/select/textarea ou conteúdo editável.
- **Verificação:** TypeScript, lint, testes, build e Python foram executados após a alteração; consulte o resultado desta revisão no histórico de execução.

## Alinhamento manual de imagens

- **Implementado:** attachments podem ser selecionadas clicando na imagem e movidas por arraste no viewport. O arraste é convertido do espaço da tela para o espaço local do bone, preservando a hierarquia mesmo com bones rotacionados/escalados.
- **Implementado:** Properties edita X/Y, rotação em graus e escala X/Y da attachment selecionada. O dado usa a transformação `attachment.local` já persistida no projeto.
- **Verificações executadas:** ESLint, TypeScript, 7 testes Vitest, build Vite, Ruff e 2 testes pytest passaram.
- **Pendente:** validação manual com os PNGs do usuário para confirmar a composição visual e a precisão da seleção por alpha; a seleção atual usa bounds local retangular do sprite.

## Decisões do fluxo

- As partes são selecionadas por diálogo nativo múltiplo e carregadas como PNG canônico RGBA.
- A imagem avulsa anterior permanece legível para projetos antigos; novas partes usam `assets[]` e `attachments[]`.
- Keys armazenam segundos e valores locais. Export gera frames em `t = n / 24`, sem duplicar o frame final.
- Attachments usam `worldBone × attachmentLocal`; não deformam pixels nem inferem recortes/pivôs.
- Limite da bridge cresceu de 1 MB para 64 MB para comportar dados locais. Export envia um frame por request para manter margem de payload.
- A extensão fica em `version 0.1.0` durante o protótipo porque o formato anterior era JSON mínimo, sem container publicado; versões desconhecidas continuam rejeitadas.

## Verificações executadas

- `npm run lint`: passou.
- `npm run typecheck`: passou.
- `npm test`: 7 testes Vitest passaram, incluindo sampling step/linear e vínculo rígido.
- `npm run build`: passou.
- `.venv/bin/ruff check apps/desktop`: passou após formatação.
- `.venv/bin/python -m pytest`: 2 testes passaram nesta revisão.
- `pnpm lint` não chegou a executar o script: wrapper verificou a política supply-chain e bloqueou `electron-to-chromium@1.5.509` por idade mínima do registry. Scripts npm executados diretamente com dependências instaladas passaram.
- Handshake QWebChannel real foi validado anteriormente; smoke QWebEngine real de export confirmou alpha não-vazio. Diálogos nativos e reprodução interativa ainda dependem de teste manual.

## Correção do comando desktop (Python 3.15.2)

- A tentativa de reprodução mostrou que iniciar o host antes do Vite carregava uma URL inacessível e não havia reload automático. O host agora verifica a URL e inicia `node_modules/.bin/vite` se necessário; o processo iniciado pelo host é encerrado ao fechar a janela.
- Em modo dev, `qrc:///qtwebchannel/qwebchannel.js` era bloqueado pelo Chromium para documento HTTP. O cliente oficial Qt 6.12 foi incluído localmente em `apps/editor/public/vendor/qwebchannel.js`, preservando o cabeçalho SPDX e registrando aviso de licença em `docs/licenses/`.
- Corrigido o caminho do build: o host agora resolve `dist/index.html` relativo à raiz correta do repositório e mostra instrução explícita se o bundle não existir.
- Reproduzido: com Vite inicialmente parado, o comando indicado iniciou host e servidor; `/vendor/qwebchannel.js` respondeu JavaScript 200. Um smoke QWebEngine executou o handshake QWebChannel real e leu `Host conectado · protocolo 1`. O teste de diálogo nativo e interação visual de timeline/export ainda requer uso manual.

- Um `vite.config.js` gerado antigo sobrepunha `vite.config.ts`; removido. `tsconfig.node.json` já está em `noEmit`, e `.gitignore` abaixo evita artefatos de build/cache voltarem ao repositório.

## Fixture para teste manual

- Imagens em `tests/fixtures/generated/robot-parts/`: `head.png`, `torso.png`, `arm.png`, `leg.png`. Todas são PNG RGBA 1254×1254, alpha 0–255, cerca de 2.6 MB no total; cada arquivo está abaixo do limite de dimensão 4096 e o lote abaixo de 46 MB.
- Passos e resultados esperados em `docs/SMOKE_TEST_ROBOT_PARTS.md`. As imagens geradas foram verificadas localmente quanto a formato/dimensões/alpha; não equivalem a um smoke visual do produto.

## Correção dos PNGs vazios

- Diagnóstico: `Texture.from(dataUrl)` não carrega/decode novos data URLs no PixiJS 8; a cena tinha sprites sem textura. Além disso, extração do container filho da câmera aplicava bounds no espaço errado.
- Correção: `Assets.load` decodifica/cacheia os PNGs de forma assíncrona; o export espera texturas, clona os attachments para um container independente da câmera e valida que há pixels com alpha antes de gravar.
- Smoke executado contra `robot_animation.boneflow.json` em QWebEngine: `PASS 1024x1024; visible alpha pixels=707742; blob=1588852`. Os antigos `exported/frame-*.png` continuam sendo os frames em branco gerados antes da correção; reexportar para uma pasta vazia.

## Progresso de exportação

- **Implementado:** modal central bloqueia a interação durante a sequência e mostra spinner, barra, percentual e contador no formato `Exportando N de total`.
- **Comportamento:** o progresso é atualizado a cada frame e removido ao concluir ou falhar; playback é pausado quando começa a exportação.
- **Verificações:** ESLint, TypeScript, Vitest (7 testes) e build Vite passaram após a mudança.

## Enquadramento e duração de clips

- **Implementado:** ao abrir um projeto com attachments, viewport calcula o bounds de todos os sprites e aplica zoom/centralização para mostrar o conjunto dentro da área útil. Também aplica no startup para projetos já carregados.
- **Implementado:** timeline oferece duração editável até 600 segundos, rolagem horizontal e extensão automática do clip quando o usuário alcança o fim; mostra o frame atual/total durante scrub.
- **Integridade:** diminuir duração abaixo da última key é rejeitado com mensagem; keys nunca são apagadas automaticamente. Duração/clips já fazem parte do formato persistido.
- **Verificações executadas:** ESLint, TypeScript, 7 testes Vitest, build Vite, Ruff e 2 testes pytest passaram.
- **Pendente:** conferir enquadramento e controles de duração em janela gráfica usando o projeto real do usuário.

## Centralização e seleção no viewport

- **Implementado:** enquadramento agora espera o decode das texturas e um frame de atualização do Pixi, depois calcula bounds de todos os sprites para centralizar o conjunto.
- **Implementado:** a attachment selecionada tem contorno âmbar; seleção no viewport e na hierarquia sincroniza bone/attachment com Properties.
- **Verificações executadas:** ESLint, TypeScript, 7 testes Vitest, build Vite, Ruff e 2 testes pytest passaram.
- **Pendente:** validação visual no desktop do usuário.
- **Ajuste de enquadramento:** removido o limite mínimo de zoom para o fit (mantido apenas no zoom manual), ampliada a margem e aguardados dois frames após decodificar imagens para medir o viewport final.

## Atualização de interface — 16/12/2026

- **Implementado:** timeline ocupa uma faixa dedicada na parte inferior, com régua de tempo, trilhas por bone/propriedade, marcadores de keys, indicador de playhead, scrub e controles de transporte mais visíveis.
- **Implementado:** a janela desktop inicia maximizada, ocupando a área disponível sem ocultar a barra do sistema. `F11` alterna entre maximizada e tela cheia; `Esc` sai da tela cheia e volta à janela maximizada.
- **Verificado:** ESLint, TypeScript (`tsc -b`), Vitest (7 testes), build Vite, Ruff e pytest (2 testes) passaram nesta revisão.
- **Limitação conhecida:** o teste gráfico de abertura em tela cheia requer uma sessão desktop interativa; os atalhos e estado inicial foram implementados no host Qt, mas não houve validação visual nesta sessão.

