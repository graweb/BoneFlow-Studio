# Roteiro de teste: robô modular

Use as quatro imagens originais em [`tests/fixtures/generated/robot-parts`](../tests/fixtures/generated/robot-parts). Cada arquivo é um PNG RGBA separado, próprio para testar attachments rígidos. A escala/pivô local de attachment ainda não é editável; o sprite é centralizado no bone, então este roteiro testa principalmente importação, vínculo, FK e animação.

## 1. Iniciar

Na raiz do repositório:

```bash
source .venv/bin/activate
PYTHONPATH=apps/desktop BONEFLOW_DEV_URL=http://127.0.0.1:5173 python -m boneflow.main
```

  O host inicia o Vite se necessário. Aguarde o indicador `Host conectado · protocolo 1`.

## 2. Importar as partes

1. Clique **Importar partes PNG**.
2. Abra `tests/fixtures/generated/robot-parts` e selecione `head.png`, `torso.png`, `arm.png` e `leg.png` na mesma caixa de diálogo.
3. Confirme que as quatro partes aparecem na lista **PARTS** e que o checkerboard permanece visível através das áreas transparentes.

Resultado esperado: quatro nomes de arquivo na lista, sem erro de tamanho/formato.

## 3. Montar um rig simples

As coordenadas do projeto usam X para a direita e Y para cima. Como cada attachment fica centrado no bone:

1. Clique **Criar bone** para criar `Bone 1`; renomeie para `Torso`, deixe Pai `Root`, X=0, Y=0 e vincule `torso.png`.
2. Clique **Criar bone** novamente; renomeie para `Head`, mantenha o pai `Torso`, defina X=0, Y=300 e vincule `head.png`.
3. Crie outro bone; renomeie para `Arm`, escolha pai `Torso`, defina X=-360, Y=80 e vincule `arm.png`.
4. Crie outro bone; renomeie para `Leg`, escolha pai `Torso`, defina X=0, Y=-300 e vincule `leg.png`.
5. Ajuste X/Y se a composição sair do viewport. Use a roda para zoom; as setas movem o viewport (diagonais ao pressionar duas), e Shift+arraste ou botão do meio também fazem pan.

Resultado esperado: a hierarchy mostra pai/filhos e cada peça acompanha o transform de seu bone. O sprite não se deforma; partes podem sobrepor-se porque não há pivô/ordem de desenho ajustáveis nesta versão.

## 4. Criar animação e fazer scrub

1. Clique **＋ Clip**; é criado um clip de 2 segundos.
2. Selecione `Arm` na hierarchy. Deixe o playhead em 0 s e use **Key Rot** para gravar o valor de setup.
3. Arraste o scrub para 1 s. No painel Properties, mude `Rotação (rad)` para `-0.8`. A edição com clip selecionado grava/substitui uma key no tempo atual.
4. Selecione `Head`, deixe o playhead em 0 s, grave **Key Y**; mova para 1 s e edite Y para `360`.
5. Arraste o playhead entre 0 e 1 s; observe a interpolação. Clique **▶** para reproduzir o loop e **❚❚** para pausar.

Resultado esperado: os losangos/keys aparecem nas tracks; o braço gira rigidamente e a cabeça desloca com interpolação linear. A engine não roda no Python.

## 5. Salvar e reabrir

1. Clique **Salvar** e grave como `robot-test.boneflow.json`.
2. Clique **Abrir** e selecione o arquivo salvo.
3. Confirme assets, quatro attachments, hierarchy, clip e keys; reproduza ou faça scrub novamente.

Resultado esperado: a cena e a animação sobrevivem ao roundtrip sem reimportar imagens.

## 6. Exportar PNG

1. Selecione o clip `Clip 1` e clique **Exportar PNG**.
2. Escolha uma pasta vazia.
3. Confirme 48 arquivos (`frame-0000.png` até `frame-0047.png`) para 2 s a 24 FPS.
4. Abra alguns frames em um visualizador e confira o conteúdo e a transparência fora das partes.

Resultado esperado: sequência com bounds iguais ao canvas, sem duplicar o instante final, pixels visíveis e alpha preservado. O export renderiza apenas attachments; bones/gizmos e checkerboard não fazem parte do PNG. Se uma textura ainda não carregou ou todas as partes estão fora dos bounds, a exportação agora mostra erro em vez de gravar um frame transparente vazio.

Os 48 PNGs exportados antes da correção ficam transparentes e não servem como resultado válido. Exporte novamente para uma pasta vazia para evitar confundir os frames antigos com os corrigidos.

## Se algo falhar

Anote etapa, texto exibido na barra de status, sistema operacional, versão do Python e se o Vite já estava aberto. Salvar o projeto antes de repetir mantém um fixture útil para depuração. Ainda não há undo, key delete, ajuste de attachment local ou timeline de tracks arrastável.
