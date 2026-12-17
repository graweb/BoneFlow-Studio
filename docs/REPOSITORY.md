# Estrutura do repositório

```text
boneflow-studio/
  README.md
  docs/
  apps/desktop/boneflow/       # Python: main, window, bridge, services
  apps/editor/src/            # React: panels, commands, stores, shortcuts
  packages/engine/src/        # math, skeleton, animation, constraints, skinning
  packages/renderer-pixi/src/ # viewport, meshes, gizmos, export
  packages/contracts/        # JSON Schema, generated TS/Python types
  services/ai/               # providers, workers, model registry, evaluation
  runtimes/unity/             # Runtime, Editor, Tests, Samples~
  tests/fixtures/             # own/licensed art and golden transforms
  tests/integration/
  tools/                     # build, release, schema generation
  models/manifests/           # metadata only, no large weights in Git
  .github/workflows/
  pyproject.toml
  package.json
  pnpm-workspace.yaml
```

Estrutura é proposta; o pacote entregue contém documentação. pnpm workspace gerencia JS; uv ou pip-tools pode travar Python (selecionar uv no spike se compatível). Modelos ficam em diretório de dados do usuário. Projetos e exportações ficam fora do repositório por padrão. Git LFS somente para fixtures binárias necessárias e licenciadas.

## Convenções

TypeScript camelCase, tipos PascalCase, Python snake_case. IDs de stories BF-xxx em commits/PRs; requisitos FR/NFR em testes de aceitação. Separar código gerado e marcar cabeçalhos. Nenhum segredo, peso de modelo ou arte de usuário em Git. PR inclui comportamento, teste e migração quando altera contrato.

## Onboarding esperado

Instalar versões fixadas de Python/Node, sincronizar lockfiles, gerar contratos, iniciar Vite e app Qt em modo dev. Comandos finais serão adicionados quando scripts existirem; não há comandos de build funcionais neste pacote. CI deve executar lint → typecheck → unit → package → smoke desktop, com builds por SO.
