# Technical Design Document

## Baseline e decisões

Python 3.15.2, PySide6 6.12.1, React, TypeScript strict, Vite, PixiJS 8 e Zustand são candidatos de baseline. Fixar versões exatas depois de validar instalação e renderização em macOS arm64 e Windows x64. WebGL2 é o alvo inicial; WebGPU fica atrás de feature flag. O host macOS arm64 confirmou resolução/instalação de PySide6 6.12.1 e Pillow 12.0.0 com Python 3.15.2; Windows e smoke visual ainda requerem validação.

## Modelo de domínio

Project contém assets, skeletons, slots, attachments, meshes e clips. IDs UUID são estáveis; nomes não são referências. Transform contém x, y, rotationRad, scaleX, scaleY. Bone contém parentId e setupTransform. Slot possui boneId e ordem; attachment pode ser region ou mesh. Key pertence a uma track de propriedade escalar identificada por targetId/property.

## Edição transacional

Cada Command implementa apply/revert e produz conjunto de IDs sujos. Drag usa preview transitório e um comando ao soltar. Undo possui orçamento em bytes, checkpoints e descarte de redo após edição divergente. Recursos grandes são content-addressed e referenciados, sem duplicação por keyframe. Alterar setup depois de animar requer confirmação de rebind e snapshot restaurável.

## Persistência e serviços

Pydantic valida entradas no host; schema compartilhado valida no frontend. Arquivos externos são copiados para assets. Salvamento executa validate → serialize → temporary write → flush → atomic replace. Manter backup anterior e journal de autosave separado. Erros retornam código estável e mensagem traduzível.

## Desenvolvimento

Usar pytest para serviços, Vitest para domínio e Playwright para editor web. Testar bridge real com aplicação Qt no smoke desktop. Ruff, mypy, ESLint e tsc são gates. Gerar tipos de contrato a partir do schema; não manter contratos duplicados manualmente. Bundles de produção usam assets locais e política de conteúdo restrita. Dev server existe apenas em desenvolvimento.
