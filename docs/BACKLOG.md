# Backlog detalhado

Pontos relativos de complexidade, não dias. Status inicial de todas as histórias: a fazer. Dependências referem-se a IDs BF-xxx. S0–S3=P0, S4=P1, S5–S6=P2. Cada história exige implementação, revisão, teste correspondente e documentação do comportamento.

## BF-001 — Viabilidade Qt/Pixi

- Fase: S0; estimativa: 3 pontos; dependências: —.
- Entrega: Viabilidade Qt/Pixi integrada ao fluxo do editor e aos contratos aplicáveis.
- Aceitação: Janela empacotada renderiza quad e resize em macOS/Windows.
- Validação: teste automatizado do domínio quando aplicável, fixture de erro e demonstração no fluxo desktop.

## BF-002 — Spike IA

- Fase: S0; estimativa: 5 pontos; dependências: —.
- Entrega: Spike IA integrada ao fluxo do editor e aos contratos aplicáveis.
- Aceitação: Avaliar 30 artes com métricas e selecionar provider.
- Validação: teste automatizado do domínio quando aplicável, fixture de erro e demonstração no fluxo desktop.

## BF-003 — Schema e tipos

- Fase: S1; estimativa: 5 pontos; dependências: 001.
- Entrega: Schema e tipos integrada ao fluxo do editor e aos contratos aplicáveis.
- Aceitação: Validar roundtrip e rejeitar referências/ciclos inválidos.
- Validação: teste automatizado do domínio quando aplicável, fixture de erro e demonstração no fluxo desktop.

## BF-004 — Bridge

- Fase: S1; estimativa: 5 pontos; dependências: 003.
- Entrega: Bridge integrada ao fluxo do editor e aos contratos aplicáveis.
- Aceitação: Request, erro, timeout e job cancel exercitados.
- Validação: teste automatizado do domínio quando aplicável, fixture de erro e demonstração no fluxo desktop.

## BF-005 — Viewport

- Fase: S1; estimativa: 5 pontos; dependências: 001.
- Entrega: Viewport integrada ao fluxo do editor e aos contratos aplicáveis.
- Aceitação: Zoom no cursor, pan, seleção e HiDPI.
- Validação: teste automatizado do domínio quando aplicável, fixture de erro e demonstração no fluxo desktop.

## BF-006 — Importação

- Fase: S1; estimativa: 3 pontos; dependências: 004.
- Entrega: Importação integrada ao fluxo do editor e aos contratos aplicáveis.
- Aceitação: PNG/JPEG/WebP mantém alpha e orientação.
- Validação: teste automatizado do domínio quando aplicável, fixture de erro e demonstração no fluxo desktop.

## BF-007 — Rig manual

- Fase: S1; estimativa: 8 pontos; dependências: 003,005.
- Entrega: Rig manual integrada ao fluxo do editor e aos contratos aplicáveis.
- Aceitação: Criar/reparent/delete com validação e undo.
- Validação: teste automatizado do domínio quando aplicável, fixture de erro e demonstração no fluxo desktop.

## BF-008 — Attachments

- Fase: S1; estimativa: 8 pontos; dependências: 006,007.
- Entrega: Attachments integrada ao fluxo do editor e aos contratos aplicáveis.
- Aceitação: Recorte e pivot movem arte com bone.
- Validação: teste automatizado do domínio quando aplicável, fixture de erro e demonstração no fluxo desktop.

## BF-009 — Persistência

- Fase: S1; estimativa: 5 pontos; dependências: 003,004.
- Entrega: Persistência integrada ao fluxo do editor e aos contratos aplicáveis.
- Aceitação: Save atômico e reload preservam documento.
- Validação: teste automatizado do domínio quando aplicável, fixture de erro e demonstração no fluxo desktop.

## BF-010 — Undo/redo

- Fase: S1; estimativa: 5 pontos; dependências: 003.
- Entrega: Undo/redo integrada ao fluxo do editor e aos contratos aplicáveis.
- Aceitação: Drag é um comando e redo invalida após divergência.
- Validação: teste automatizado do domínio quando aplicável, fixture de erro e demonstração no fluxo desktop.

## BF-011 — Sampler

- Fase: S2; estimativa: 8 pontos; dependências: 007.
- Entrega: Sampler integrada ao fluxo do editor e aos contratos aplicáveis.
- Aceitação: Step/linear/rotação passam fixtures.
- Validação: teste automatizado do domínio quando aplicável, fixture de erro e demonstração no fluxo desktop.

## BF-012 — Timeline

- Fase: S2; estimativa: 8 pontos; dependências: 010,011.
- Entrega: Timeline integrada ao fluxo do editor e aos contratos aplicáveis.
- Aceitação: CRUD de keys e clips, snap e multisseleção.
- Validação: teste automatizado do domínio quando aplicável, fixture de erro e demonstração no fluxo desktop.

## BF-013 — Playback

- Fase: S2; estimativa: 3 pontos; dependências: 011,012.
- Entrega: Playback integrada ao fluxo do editor e aos contratos aplicáveis.
- Aceitação: Loop e seek sem drift e sem evento duplicado.
- Validação: teste automatizado do domínio quando aplicável, fixture de erro e demonstração no fluxo desktop.

## BF-014 — PNG export

- Fase: S2; estimativa: 5 pontos; dependências: 008,011.
- Entrega: PNG export integrada ao fluxo do editor e aos contratos aplicáveis.
- Aceitação: Frames transparentes com bounds/pivot fixos.
- Validação: teste automatizado do domínio quando aplicável, fixture de erro e demonstração no fluxo desktop.

## BF-015 — Spritesheet

- Fase: S2; estimativa: 5 pontos; dependências: 014.
- Entrega: Spritesheet integrada ao fluxo do editor e aos contratos aplicáveis.
- Aceitação: Metadata permite reconstruir frames sem deslocamento.
- Validação: teste automatizado do domínio quando aplicável, fixture de erro e demonstração no fluxo desktop.

## BF-016 — Recovery

- Fase: S2; estimativa: 5 pontos; dependências: 009.
- Entrega: Recovery integrada ao fluxo do editor e aos contratos aplicáveis.
- Aceitação: Crash durante save conserva original e oferece autosave.
- Validação: teste automatizado do domínio quando aplicável, fixture de erro e demonstração no fluxo desktop.

## BF-017 — Proposal IA

- Fase: S3; estimativa: 8 pontos; dependências: 002,004,007.
- Entrega: Proposal IA integrada ao fluxo do editor e aos contratos aplicáveis.
- Aceitação: Aceitar/corrigir/descartar com revision guard.
- Validação: teste automatizado do domínio quando aplicável, fixture de erro e demonstração no fluxo desktop.

## BF-018 — Model registry

- Fase: S3; estimativa: 5 pontos; dependências: 004.
- Entrega: Model registry integrada ao fluxo do editor e aos contratos aplicáveis.
- Aceitação: Instalação opt-in, hash, cancel e remoção.
- Validação: teste automatizado do domínio quando aplicável, fixture de erro e demonstração no fluxo desktop.

## BF-019 — Avaliação IA

- Fase: S3; estimativa: 5 pontos; dependências: 017.
- Entrega: Avaliação IA integrada ao fluxo do editor e aos contratos aplicáveis.
- Aceitação: Dataset estratificado e relatório de correções.
- Validação: teste automatizado do domínio quando aplicável, fixture de erro e demonstração no fluxo desktop.

## BF-020 — Segmentação

- Fase: S4; estimativa: 8 pontos; dependências: 017.
- Entrega: Segmentação integrada ao fluxo do editor e aos contratos aplicáveis.
- Aceitação: Máscaras guiadas revisáveis sem destruir original.
- Validação: teste automatizado do domínio quando aplicável, fixture de erro e demonstração no fluxo desktop.

## BF-021 — Triangulação

- Fase: S4; estimativa: 8 pontos; dependências: 020.
- Entrega: Triangulação integrada ao fluxo do editor e aos contratos aplicáveis.
- Aceitação: Preserva buracos e não cria triângulos fora da máscara.
- Validação: teste automatizado do domínio quando aplicável, fixture de erro e demonstração no fluxo desktop.

## BF-022 — Weights e skinning

- Fase: S4; estimativa: 8 pontos; dependências: 021.
- Entrega: Weights e skinning integrada ao fluxo do editor e aos contratos aplicáveis.
- Aceitação: Quatro influências normalizadas e bind invariant.
- Validação: teste automatizado do domínio quando aplicável, fixture de erro e demonstração no fluxo desktop.

## BF-023 — Weight editor

- Fase: S4; estimativa: 8 pontos; dependências: 022.
- Entrega: Weight editor integrada ao fluxo do editor e aos contratos aplicáveis.
- Aceitação: Pintura, normalize, lock e undo.
- Validação: teste automatizado do domínio quando aplicável, fixture de erro e demonstração no fluxo desktop.

## BF-024 — IK

- Fase: S4; estimativa: 8 pontos; dependências: 011.
- Entrega: IK integrada ao fluxo do editor e aos contratos aplicáveis.
- Aceitação: Alvos alcançáveis/inacessíveis e pole com fixtures.
- Validação: teste automatizado do domínio quando aplicável, fixture de erro e demonstração no fluxo desktop.

## BF-025 — Curvas/onion

- Fase: S4; estimativa: 5 pontos; dependências: 012.
- Entrega: Curvas/onion integrada ao fluxo do editor e aos contratos aplicáveis.
- Aceitação: Bézier monotônica e ghosts sem export acidental.
- Validação: teste automatizado do domínio quando aplicável, fixture de erro e demonstração no fluxo desktop.

## BF-026 — PSD

- Fase: S4; estimativa: 5 pontos; dependências: 006.
- Entrega: PSD integrada ao fluxo do editor e aos contratos aplicáveis.
- Aceitação: Layers raster e offsets, avisos para efeitos incompatíveis.
- Validação: teste automatizado do domínio quando aplicável, fixture de erro e demonstração no fluxo desktop.

## BF-027 — Atlas packer

- Fase: S4; estimativa: 5 pontos; dependências: 015.
- Entrega: Atlas packer integrada ao fluxo do editor e aos contratos aplicáveis.
- Aceitação: Padding/extrude, trim e metadata validados.
- Validação: teste automatizado do domínio quando aplicável, fixture de erro e demonstração no fluxo desktop.

## BF-028 — Runtime format

- Fase: S5; estimativa: 5 pontos; dependências: 022,024,027.
- Entrega: Runtime format integrada ao fluxo do editor e aos contratos aplicáveis.
- Aceitação: Export declara capabilities e versão.
- Validação: teste automatizado do domínio quando aplicável, fixture de erro e demonstração no fluxo desktop.

## BF-029 — Unity importer

- Fase: S5; estimativa: 8 pontos; dependências: 028.
- Entrega: Unity importer integrada ao fluxo do editor e aos contratos aplicáveis.
- Aceitação: Reimport preserva referências e gera prefab.
- Validação: teste automatizado do domínio quando aplicável, fixture de erro e demonstração no fluxo desktop.

## BF-030 — C# player

- Fase: S5; estimativa: 13 pontos; dependências: 029.
- Entrega: C# player integrada ao fluxo do editor e aos contratos aplicáveis.
- Aceitação: FK/skinning/sampling e eventos iguais às fixtures.
- Validação: teste automatizado do domínio quando aplicável, fixture de erro e demonstração no fluxo desktop.

## BF-031 — Parity suite

- Fase: S5; estimativa: 8 pontos; dependências: 030.
- Entrega: Parity suite integrada ao fluxo do editor e aos contratos aplicáveis.
- Aceitação: Vértices dentro da tolerância e atlas sem flip.
- Validação: teste automatizado do domínio quando aplicável, fixture de erro e demonstração no fluxo desktop.

## BF-032 — Skins e eventos

- Fase: S5; estimativa: 5 pontos; dependências: 012,028.
- Entrega: Skins e eventos integrada ao fluxo do editor e aos contratos aplicáveis.
- Aceitação: Troca attachment compatível e eventos tipados.
- Validação: teste automatizado do domínio quando aplicável, fixture de erro e demonstração no fluxo desktop.

## BF-033 — Presets originais

- Fase: S5; estimativa: 5 pontos; dependências: 017,025.
- Entrega: Presets originais integrada ao fluxo do editor e aos contratos aplicáveis.
- Aceitação: Idle/walk/attack editáveis e sem assets de terceiros.
- Validação: teste automatizado do domínio quando aplicável, fixture de erro e demonstração no fluxo desktop.

## BF-034 — Performance

- Fase: S6; estimativa: 8 pontos; dependências: 031.
- Entrega: Performance integrada ao fluxo do editor e aos contratos aplicáveis.
- Aceitação: Medir perfis A/B/C e corrigir gargalos prioritários.
- Validação: teste automatizado do domínio quando aplicável, fixture de erro e demonstração no fluxo desktop.

## BF-035 — Distribuição

- Fase: S6; estimativa: 8 pontos; dependências: 001,018.
- Entrega: Distribuição integrada ao fluxo do editor e aos contratos aplicáveis.
- Aceitação: Instalação limpa, assinatura e offline smoke.
- Validação: teste automatizado do domínio quando aplicável, fixture de erro e demonstração no fluxo desktop.

## BF-036 — Acessibilidade

- Fase: S6; estimativa: 5 pontos; dependências: 012,023.
- Entrega: Acessibilidade integrada ao fluxo do editor e aos contratos aplicáveis.
- Aceitação: Navegação, foco, contraste e edição numérica.
- Validação: teste automatizado do domínio quando aplicável, fixture de erro e demonstração no fluxo desktop.

## BF-037 — Release audit

- Fase: S6; estimativa: 5 pontos; dependências: 034,035,036.
- Entrega: Release audit integrada ao fluxo do editor e aos contratos aplicáveis.
- Aceitação: P0/P1/P2 aceitos, notices e recuperação aprovados.
- Validação: teste automatizado do domínio quando aplicável, fixture de erro e demonstração no fluxo desktop.

## Backlog posterior P3

BF-038: GPU skinning após profiling, paridade com CPU. BF-039: mocap de vídeo local com preview/correção de keys. BF-040: retarget via mapa anatômico e limites. BF-041: física com bake determinístico. BF-042: templates de criaturas com dataset separado. BF-043: MP4/GIF com encoder validado. BF-044: geração de movimentos por linguagem mediante pesquisa específica. Estimativas dependem dos resultados da 1.0.

## Rastreabilidade

FR-01/12 → 009/016; FR-02/03 → 005/006; FR-04/06/07 → 007/008; FR-05 → 017/019; FR-08/09/10 → 010–013; FR-11 → 014/015; FR-13/14 → 020–023; FR-15/16 → 024/025; FR-17 → 026/027; FR-18 → 028–031; FR-19 → 018; FR-20/21 → 032/033; FR-22–24 → 038–044. NFRs são gates de TESTING.md e BF-034–037.
