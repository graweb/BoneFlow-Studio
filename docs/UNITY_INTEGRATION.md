# Integração Unity

## Etapa 1 — sprites

Exportar PNG sequence ou spritesheet + JSON. Importar textura como Sprite, alpha habilitado, PPU idêntico ao projeto, filtro conforme pixel art ou smooth. Criar SpriteRect por frame usando metadata; pivot corrigido para convenção Unity. AnimationClip usa sample rate do export e keys de SpriteRenderer.sprite. AnimatorController pode ser gerado como opção. Testar primeiro/último frame, loop, bordas e ausência de deslocamento do pivot.

## Etapa 2 — runtime próprio

Pacote UPM com Runtime, Editor, Tests e Samples~. ScriptedImporter registra .bfruntime e cria BoneFlowAsset ScriptableObject, materiais, meshes e prefab com BoneFlowPlayer. Assets associados têm identificadores determinísticos para preservar referências durante reimport. Texturas e manifest são dependências do importer.

Player API proposta: Play(clipId,loop), CrossFade(clipId,duration), Pause(), Seek(seconds,emitEvents=false), SetSkin(skinId), SetAttachment(slotId,attachmentId). Avaliar em Update ou manualmente; usar tempo absoluto e buffers reutilizados. MeshRenderer/MeshFilter e shader unlit transparente próprio são o caminho de referência; não há compatibilidade automática com SpriteSkin ou Animator.

## Coordenadas e paridade

Skeleton Y-up e radianos convertem para Unity XY com escala 1/PPU; conversão de radianos para graus apenas na API que exigir. Z e sorting order respeitam slots. UV e atlas precisam de fixture assimétrica para detectar flip vertical. CPU skinning C# reproduz a fórmula normativa; shader skinning posterior exige paridade. Bounds são atualizados para evitar culling incorreto.

## Suporte e limites

Alvo inicial Unity 6 LTS com versão exata fixada no spike. Built-in/URP precisam de materiais separados e teste real. Hitboxes, root motion e eventos de combate são dados opcionais, nunca inferidos da imagem. Eventos são callbacks tipados, sem execução de strings. Integração Animator avançada via adapter/Playable fica após player estável.

## Gate

Comparar 20 timestamps por clip em fixtures de FK, escala, espelhamento, mesh, IK baked, atlas trim e draw order. Desvio de vértice ≤0,02 px no espaço do projeto; pixels têm tolerância documentada por backend. Build de exemplo deve funcionar sem editor BoneFlow instalado.
