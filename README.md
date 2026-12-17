# BoneFlow Studio

Editor desktop local-first para rigging manual de sprites 2D. A primeira fatia executável fornece host PySide6, editor React/TypeScript, viewport PixiJS 8, bridge QWebChannel e um projeto mínimo versionado.

## Implementado nesta fatia

- Layout próprio com hierarchy, viewport quadriculado, propriedades e área inferior reservada para timeline.
- Importação nativa múltipla de PNG com canal alpha preservado, limite de 4096 × 4096 por parte e 46 MB por lote.
- Vínculo de attachments rígidos a bones, com transformação local persistida.
- Seleção e alinhamento de attachments no viewport: clique e arraste para mover; Properties permite editar posição, rotação em graus e escala X/Y. Transformações são relativas ao bone e persistem em save/load.
- Clips com keys de X/Y/rotação, sampling step/linear, playback em loop e scrub.
- Exportação de sequência PNG em 24 FPS com bounds do canvas fixos.
- Modal central durante exportação PNG com progresso, porcentagem e contador do frame atual/total.
- Ao abrir projeto com attachments, enquadramento automático de todas as imagens no viewport; timeline tem rolagem horizontal e estende automaticamente o clip quando o usuário chega ao fim, além de permitir editar duração em segundos (até 600 s), preservando keyframes existentes.
- Ao abrir, o fit aguarda a decodificação das imagens e centraliza todo o conjunto com margem; imagens grandes podem ser reduzidas sem limite mínimo de zoom automático. Selecionar uma imagem ou bone vinculado realça a attachment com contorno âmbar e habilita a edição no painel Properties.
- Criação/seleção manual de bones, edição de nome, pai, posição, rotação e comprimento; FK desenha joints e conexões.
- Zoom pela roda do mouse e pan pelas setas (inclusive diagonais), botão do meio ou Shift+arraste.
- Handshake QWebChannel protocolo 1; Python faz os diálogos e a leitura/gravação.
- Save atômico e load de JSON `.boneflow.json`, versão 0.1.0. Campos não implementados são rejeitados.
- **Attachments são rígidos. Não há skinning nem deformação da malha.** IA, PSD, Unity runtime e export de sprite sheet seguem fora desta entrega.

As especificações em `docs/` continuam sendo o roadmap geral; leia [IMPLEMENTATION_STATUS](docs/IMPLEMENTATION_STATUS.md) para separar proposta e comportamento atual. Para testar a plataforma com assets prontos, use o [roteiro do robô modular](docs/SMOKE_TEST_ROBOT_PARTS.md).

## Requisitos e versões

- Python 3.15.2; PySide6 6.12.1, Pillow 12.0.0.
- Node 22+ e pnpm 10.26.1; React 19.2, TypeScript 5.9.3, Vite 7.2.2 e PixiJS 8.14.3.
- No macOS, PySide6 6.12 exige macOS 14 ou posterior. Windows precisa de validação nativa; não foi testado nesta entrega.

PixiJS 8 inicializa `Application` por `await app.init(...)`. O cliente QWebChannel oficial do Qt 6.12 é servido localmente em `apps/editor/public/vendor/qwebchannel.js`; o WebEngine bloqueia seu esquema `qrc:` quando a página usa o servidor HTTP de desenvolvimento. A linha PySide6 6.10.1 foi descartada porque seus metadados não aceitam Python 3.15, e 6.12.1 foi confirmada instalável no macOS arm64 do ambiente. PySide6 6.12 adiciona suporte inicial ao Python 3.15; confirmamos resolução e instalação das wheels 6.12.1 e Pillow 12.0.0 no Python 3.15.2 macOS arm64 deste ambiente.

## Instalar e iniciar

Na raiz do repositório:

```bash
corepack enable
pnpm install --frozen-lockfile
python3.15 -m venv .venv
source .venv/bin/activate
pip install -e . ruff pytest
```

Inicie o app com este comando. Se o Vite ainda não estiver rodando, o host inicia o servidor local e encerra esse subprocesso ao fechar a janela.

O app abre maximizado, ocupando a área disponível da tela sem ocultar a barra do sistema. Use `F11` para alternar entre janela maximizada e tela cheia; `Esc` sai da tela cheia e volta à janela maximizada.

```bash
source .venv/bin/activate
PYTHONPATH=apps/desktop BONEFLOW_DEV_URL=http://127.0.0.1:5173 python -m boneflow.main
```

Também é possível iniciar `pnpm dev` em um terminal separado; o host detecta o servidor existente e reutiliza-o.

O app abre em tela cheia. Use `F11` para alternar entre tela cheia e janela maximizada; `Esc` sai da tela cheia.

Para abrir a versão compilada, rode `pnpm build` e depois `PYTHONPATH=apps/desktop python -m boneflow.main`, sem `BONEFLOW_DEV_URL`.

## Como verificar o fluxo

1. Clique **Importar partes PNG** e selecione um ou mais PNGs transparentes.
2. Crie um bone e selecione-o; use **Vincular ao bone** ao lado de cada parte.
3. Crie um clip, selecione o bone, posicione o playhead e grave keys X/Y/Rot. Edite valores no painel Properties para gravar no tempo atual.
4. Use play ou arraste o slider para reproduzir e fazer scrub.
5. Salve e reabra o `.boneflow.json`; assets, attachments e clips são preservados.
6. Clique **Exportar PNG** e escolha uma pasta para a sequência a 24 FPS.

## Desenvolvimento e checks

```bash
./node_modules/.bin/eslint .
./node_modules/.bin/tsc -b --pretty
./node_modules/.bin/vitest run
./node_modules/.bin/vite build
.venv/bin/ruff check apps/desktop
.venv/bin/pytest -q
```

Resultados atuais: lint, typecheck e build TS passaram; 3 testes Vitest passaram; Ruff passou; 2 testes pytest de roundtrip/rejeição de campos passaram. Smoke de janela gráfica e diálogo nativo ainda depende de sessão desktop interativa. O projeto está configurado para Python 3.15.2. A validação do host Qt deve ser feita com sessão gráfica interativa. Consulte [Implementation Status](docs/IMPLEMENTATION_STATUS.md).
