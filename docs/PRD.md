# PRD — BoneFlow Studio

Versão 0.1 • Proposta • Dono: Produto • 16/12/2026

## 1. Problema, proposta e posicionamento

Animar um personagem 2D convencionalmente exige recortar arte, preparar pivôs, desenhar uma hierarquia, vincular partes, configurar pesos e produzir dezenas de keyframes. Uma imagem única, especialmente gerada por IA, não traz essa estrutura. O BoneFlow transforma essa preparação em um workflow assistido e reversível, com ferramenta manual completa para corrigir as limitações automáticas. A promessa é **da imagem ao primeiro movimento com controle artístico**, não geração infalível de animação.

Público primário: desenvolvedores indie, artistas 2D, ilustradores e animadores de jogos. Público secundário: criadores de conteúdo e pequenos estúdios. Produto desktop primeiro; sem dependência de assinatura/cloud para abrir ou exportar projetos locais.

### Personas e jobs-to-be-done

| Persona | Necessidade | Critério perceptível |
|---|---|---|
| Gustavo, desenvolvedor indie Unity | Produzir idle, walk, attack e death a partir de personagens de jogo | Consegue importar resultados em Unity preservando escala, transparência e timing |
| Ilustradora iniciante | Animar sem dominar rigging | Joints editáveis e dúvidas da IA claramente sinalizadas |
| Animador técnico | Controle de pivôs, pesos e timing | Rig editável, undo, curvas, constraints e formato estável |
| Estúdio pequeno | Reutilizar rigs e padronizar exportação | Templates, presets, pipeline repetível e arquivos versionáveis |

## 2. Objetivos e não objetivos

- O1: fluxo importação → proposta de rig → correção → bind → primeiro clip → export sem sair do editor.
- O2: animação editável em tempo real, sem Python no loop de frames.
- O3: preservar o original, garantir portabilidade/autonomia do projeto.
- O4: entregar arte para Unity com integração progressiva: sprite sequence primeiro, runtime esquelético próprio depois.
- O5: IA disponível localmente após instalação dos modelos, com degradação explícita para modo manual.

Fora de escopo alpha: editor raster completo, geração de imagens por prompt, vídeo generativo, tracking de múltiplas pessoas, colaboração cloud, 3D, compatibilidade Spine, Keyframe export FBX, física e distribuição de modelos sem licença revisada. Não prometer animação natural quando o personagem possui membros sobrepostos ou fora do enquadramento.

## 3. Fluxo principal

1. Criar projeto (nome, canvas, origem, FPS inicial 24, PPU 100 sugerido).
2. Importar PNG/JPEG/WebP; QDialog nativo. Decodificar, corrigir orientação, gerar preview, armazenar cópia PNG canônica.
3. Selecionar **Auto Rig**: template humanoide + prévia de joints. Se modelo já instalado, iniciar sugestão automaticamente após importação quando habilitado por preferência. Sem modelo, usar template ajustável e oferecer instalação explícita.
4. Exibir confiança individual, avisos sobre oclusão e opção de reposicionar/descartar joints; sem alteração definitiva antes de confirmar.
5. Preparar arte: pintar/editar seleção, recortar partes ou adicionar arquivos separados; gerar attachments com pivôs sem deformar imagem original. Alpha permite apenas movimento rígido, não skinning suave; sobreposição/oclusão é explicada.
6. Bind no modo Rig. Mover joints de setup; validar hierarquia. Trocar para Animate.
7. Criar clip, selecionar bone, inserir key, editar timeline/pose; play, pause, loop e scrub.
8. Exportar PNG sequence/spritesheet com tamanho/crop/pivot constantes; validar destino.
9. Salvar projeto portable. Reabrir e repetir.

Fluxos alternativos: abrir projeto existente; rig totalmente manual; importar partes prontas; cancelar IA preservando estado; corrigir rig após animações mediante operação de rebind explícita; recuperar autosave; duplicar clip; exportar apenas intervalo.

## 4. Requisitos funcionais

Prioridades P0=alpha, P1=beta, P2=1.0, P3=pós. Cada requisito é testável; critérios específicos por story no backlog.

| ID | Prior. | Requisito | Aceitação |
|---|---|---|---|
| FR-01 | P0 | Gerenciar projetos | Novo, abrir, salvar/salvar como; reload reproduz dados; aviso antes de perder edição |
| FR-02 | P0 | Importar imagem e partes | PNG/JPEG/WebP de até 4096×4096 no perfil inicial; manter transparência, dimensões, preview e cópia imutável |
| FR-03 | P0 | Editor de viewport | Zoom no cursor, pan, fit, grid, fundo checker, seleção/hit test; retina/HiDPI |
| FR-04 | P0 | Rig manual | Criar, nomear, reparentear, mover, rotacionar, excluir bones; impedir ciclo e preservar world transform ao reparentear quando representável |
| FR-05 | P0 | Auto Rig assistido | Sugerir humanoide e joints; backend identificado, confiança/indeterminado, aprovação/correção; fallback template |
| FR-06 | P0 | Attachments rígidos | Recorte poligonal simples ou partes importadas; pivot ajustável, bone vinculado, draw order editável; recorte não destrutivo |
| FR-07 | P0 | Editor de pose | Transformações locais/visuais, hierarquia propagada, reset pose; modo Setup separado de Animate |
| FR-08 | P0 | Clips e timeline | Criar, duplicar, renomear, excluir clip; adicionar/mover/excluir/copiar keyframes de transform, snap e scrub |
| FR-09 | P0 | Reprodução | Play/pause, loop, frame anterior/próximo, FPS; stepped e linear; sem drift acumulado |
| FR-10 | P0 | Undo/redo | Operação de drag é 1 comando; inclui aprovação do rig, recorte e keyframes; desfazer não apaga asset original |
| FR-11 | P0 | Exportar sprites | PNG sequence e atlas simples uniforme, metadata pivot, PPU, FPS, rect, clip; preview de bounds; sem UI/bones no render |
| FR-12 | P0 | Recuperação | Autosave a cada 30 s após mudança, cópia anterior íntegra, opção de restaurar/descartar |
| FR-13 | P1 | Segmentação guiada | Máscaras propostas por parte, correção adicionar/remover pixels, revisão de sobreposição e preenchimento opcional |
| FR-14 | P1 | Mesh deformável | Triangulação dentro de contorno e pesos editáveis normalizados; deformação sem mexer nos UVs |
| FR-15 | P1 | IK e constraints | Solver 2 bones, alvo/pole e limites; resultado reproduzível |
| FR-16 | P1 | Curvas e onion skin | Bézier monotônica no tempo, step/linear, ghost frames e easing editável |
| FR-17 | P1 | PSD básico e atlas | Ler layers raster visíveis, offsets e alpha; avisar efeitos/máscaras não suportados; packer padding/extrude |
| FR-18 | P2 | Runtime Unity | Importar .bfruntime, prefab, clips, player, eventos, sorting; paridade validada |
| FR-19 | P2 | Gerenciar modelos | Manifest, instalação opt-in, hash, espaço necessário, status/erro, remoção; modelos opcionais |
| FR-20 | P2 | Biblioteca de movimentos | Presets originais de idle/walk/run/attack; mapeamento humanoide, preview, import como keys, editar livremente |
| FR-21 | P2 | Skins/slots/eventos | Substituir attachments em slots compatíveis e definir eventos temporais |
| FR-22 | P3 | Criaturas e mocap | Templates quadrúpede/cauda/asas com revisão; dados de vídeo local convertidos em proposal de keys |
| FR-23 | P3 | Física e retarget | Bake determinístico; retarget exige mapeamento anatômico; bake/export independente da simulação |
| FR-24 | P3 | MP4/GIF | Export com configuração e FFmpeg opcional ou encoder substituto; avisos de alpha/licença |

## 5. Requisitos não funcionais (alvos, não resultados)

| ID | Alvo de engenharia | Método de verificação |
|---|---|---|
| NFR-01 | 60 FPS mediana, p95 frame ≤20 ms no perfil B (60 bones, 30 attachments, 10k vertices, 2048 atlas) em Mac Apple Silicon 32 GB e Windows alvo | 60 s benchmark aquecido; perfil e GPU registrados |
| NFR-02 | Feedback visual de edição em ≤100 ms p95; UI continua responsiva em jobs | Teste de interação durante inferência/export |
| NFR-03 | Primeira proposta IA em ≤15 s p50 local com modelo carregado em 1024 px; CPU fallback ≤60 s p50 aspiracional | Benchmark dataset e backend; timeout/cancel sempre disponível |
| NFR-04 | Projetos offline; sem upload de imagem por padrão, nem download silencioso | Rede bloqueada, testes de CSP e auditoria |
| NFR-05 | Arquivo corrompido tratado sem crash e sem sobrescrever fonte | Testes ZIP/schema/migração e interrupção |
| NFR-06 | Mímino de suporte desktop macOS Apple Silicon e Windows x64, baseline a validar; Linux x64 best effort até 1.0 | Smoke em máquina real, artefato assinado quando aplicável |
| NFR-07 | Desvios FK/skin editor/runtime ≤0,02 px (fixtures float32); IDs/eventos exatos | Fixtures cruzadas e golden frames |
| NFR-08 | Atalhos e navegação por teclado; contraste AA nas superfícies de texto; reduzir movimento | Auditoria UI, zoom/HiDPI, screen reader em painéis HTML |
| NFR-09 | Save atômico e recovery; zero perda de arquivo anterior nos testes simulados | Fault injection e golden archive |
| NFR-10 | Tempo de abertura p95 ≤5 s para projeto de 20 MB/20 attachments em SSD (modelo não contado) | 20 execuções frias e quentes separadas |
| NFR-11 | Memória editor ≤1,5 GB em perfil B sem modelo IA, inferência em worker isolado | Medir RSS do app + WebEngine e worker separado |
| NFR-12 | Builds reproduzíveis quanto a dependências e manifests; SBOM, avisos e hashes | CI, lockfile, revisão de licenças |

Perfis A/B/C e métricas exatas em [TESTING](TESTING.md).

## 6. Métricas de produto e avaliação

Em sessão voluntária e moderada, com assets próprios/licenciados e 10 a 15 usuários no piloto: taxa de conclusão do fluxo sem apoio ≥80%, mediana até primeira animação de 4 keys ≤10 min para personagem de pose aberta (relatar separadamente sem Auto Rig), ≥70% dos joints principais aproveitados sem reposicionamento notável em arte elegível, zero perda irrecuperável de projeto nos testes de release. Medir taxa de falha do detector, tempo de correção, satisfação e retenção de usos repetidos, sem telemetria obrigatória. Não aplicar metas humanoides a criaturas.

## 7. Regras de experiência e monetização

O usuário sempre possui o arquivo e pode exportar dados gerados no plano vigente. Sem watermark em PNG do editor básico. Hipótese comercial a validar: plano Free com rig manual, timeline, export sprite e sugestão básica; Pro com segmentação/mesh aprimorados, templates, batch, mocap e integração de produção. Preço e licenciamento do runtime ainda abertos; nenhum paywall no alpha. Nunca bloquear abertura de projeto por falta de assinatura ou modelo.

## 8. Definition of release

Alpha: todos P0 aceitos, teste ponta-a-ponta offline, fallback manual, recovery, PNG em Unity e gate de segurança básico. Beta: workflow completo com segmentação assistida, mesh e IK em assets suportados. 1.0: runtime e fixtures de paridade, distribuição instalada em hardware real, licenças aprovadas, acessibilidade e documentação. Métricas e riscos são avaliados no fim de cada fase; não reduzir critérios silenciosamente. Roadmap e backlog definem sequenciamento e dependências.
