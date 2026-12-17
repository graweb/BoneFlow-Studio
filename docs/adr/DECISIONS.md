# Registros de decisão arquitetural

| ADR | Decisão proposta | Motivo e consequência |
|---|---|---|
| 001 | Python host + editor TypeScript | Combina ecossistema IA e UI gráfica; exige bridge versionada |
| 002 | Engine independente de Pixi/React | Testabilidade e runtime; maior disciplina de fronteiras |
| 003 | QWebChannel local | Sem servidor HTTP obrigatório; API mínima e validada |
| 004 | WebGL2 inicial | Reduz variabilidade; WebGPU só após testes |
| 005 | IA como proposal | Revisão humana e undo; não garante rig perfeito |
| 006 | CPU skinning como referência | Facilita paridade; GPU posterior se profiling justificar |
| 007 | ZIP + JSON + assets | Portabilidade e inspeção; exige limites e migração |
| 008 | PNG antes de runtime Unity | Entrega pipeline utilizável cedo; runtime é fase própria |
| 009 | Local-first | Sem backend obrigatório; instalação de modelos é explícita |
| 010 | UI e formato próprios | Independência técnica; compatibilidade Spine fora de escopo |

Status de todos: propostos, sujeitos aos gates S0. Para aceitar ADR registrar data, dono, alternativas, resultado medido e impacto de migração. Alternativas consideradas: Qt puro (menos reaproveitamento web), Electron (Python ainda precisa de processo auxiliar), engine inteiramente Python (maior acoplamento com render loop), runtime SpriteSkin nativo (requer adaptador e validação adicional).
