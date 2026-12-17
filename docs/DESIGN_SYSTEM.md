# Design System

## Direção visual

Workspace técnico com identidade própria: superfícies grafite, acento turquesa, seleção âmbar e tipografia de sistema. Evitar copiar layout, ícones ou artwork proprietários de outros editores. Priorizar viewport e timeline, sem gamificação ou texto decorativo.

| Token | Valor inicial |
|---|---|
| surface/base | #151A20 |
| surface/panel | #202832 |
| surface/raised | #2A3542 |
| text/primary | #F1F5F9 |
| text/secondary | #B8C4D2 |
| accent | #50D5C5 |
| selected | #F6C66B |
| danger | #FF8594 |
| spacing | 4,8,12,16,24,32 px |
| radius | 4 px controles; 8 px painéis |
| type | 13 px corpo; 12 px labels; 18 px títulos |

Valores são propostas; medir contraste das combinações reais antes do release. Bone não selecionado usa acento; selecionado usa âmbar com contorno e nome, sem depender só de cor. Baixa confiança usa ícone e linha tracejada.

## Workspace

Topo: arquivo, modos Setup/Animate, undo e export. Esquerda: hierarchy e assets em abas. Centro: viewport com gizmos. Direita: propriedades contextuais. Inferior: clips, transport e timeline redimensionável. Painéis podem recolher; restaurar layout nas preferências. Resolução alvo inicial 1280×800, HiDPI 100–200%.

## Interação

Clique seleciona; Shift multisseleciona; espaço+drag pan; wheel zoom no cursor. Delete confirma exclusão com dependências; Ctrl/Cmd+Z desfaz, Shift+Ctrl/Cmd+Z refaz; Ctrl/Cmd+S salva. Espaço reproduz apenas quando foco não está em campo textual. K insere key das propriedades selecionadas. Auto-key possui estado visível, desligado por padrão. Campos numéricos têm unidade e edição por teclado.

## Estados

Empty indica ação Importar; loading permite cancelamento; erro preserva trabalho e oferece detalhe copiável. Modelo ausente oferece download com tamanho ou template manual. Proposta IA exibe revisar/aceitar/descartar. Dirty document tem marcador e diálogo ao fechar. Timeline diferencia key selecionada, interpolação e playhead por forma além da cor.

## Acessibilidade

Focus ring visível, tab order lógico, ARIA nos painéis HTML, atalhos configuráveis e alternativa numérica aos gizmos canvas. Reduzir motion remove transições, não altera playback intencional. Tooltips não são a única fonte de labels. Alvos clicáveis mínimos 24×24 px e área ampliada para joints pequenos.
