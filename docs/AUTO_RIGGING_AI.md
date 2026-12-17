# Auto Rigging assistido por IA

## Escopo

Detectar pose humana é distinto de separar arte ou reconstruir áreas escondidas. A alpha oferece proposta de skeleton e preparação manual de attachments. Uma imagem achatada não contém pixels atrás de membros: inpainting produz conteúdo estimado e exige aprovação.

## Pipeline

1. Decodificar, corrigir orientação e preservar original; resize com letterbox e registrar transformação inversa.
2. Detector humanoide via adaptador MediaPipe candidato; RTMPose como alternativa avaliada.
3. Converter landmarks normalizados para pixels originais e depois coordenadas do projeto.
4. Mapear quadris para pelvis, ombros para chest, construir spine e membros. L/R é anatômico, não lado da tela.
5. Projetar template usando joints observados; marcar inferidos/ocultos como incertos.
6. Apresentar overlay para correção; aprovar cria bones em uma transação.
7. Na beta, gerar máscaras guiadas por prompts e revisar cada parte; SAM 2 é candidato, não classificador anatômico completo.
8. Triangular contornos com buracos preservados; gerar pesos iniciais por distância a segmentos e suavização restrita à conectividade da malha.
9. Rodar poses de teste e destacar rachaduras, vazamentos e cobertura insuficiente.

## Contrato de provider

Input: assetId, hash, width/height, templateId, options e revision. Output: proposalId, joints com position/visibility/confidence/source, bones propostos, warnings, modelId/version, preprocessing transform e timings. Scores diferentes de modelos não são diretamente comparáveis. Thresholds são calibrados em dataset próprio; inicialmente abaixo de 0,5 exige revisão, acima de 0,8 é sugestão de confiança elevada, nunca garantia.

## Execução e falhas

Modelos instalados mediante opt-in com tamanho, hash, origem e licença. Selecionar backend disponível após smoke de operação: CPU sempre candidato; MPS/CUDA dependem de modelo e dependências. Worker separado, limite de memória, timeout configurável e cancelamento. OOM libera worker e oferece resolução menor/CPU; não repetir indefinidamente. Arte sem detecção abre template manual.

## Avaliação

Dataset inicial: 100 imagens licenciadas, estratificadas entre humanoides realistas, cartoon, chibi, poses laterais e oclusões. Separar conjunto de calibração e teste por personagem. Dois anotadores em amostra para medir divergência. Medir PCK normalizado pela altura do personagem, taxa de detecção, correções por joint, tempo até rig aceito e falhas por estilo. Relatar resultados por estrato; criaturas não entram na métrica humanoide. Não usar imagens do usuário para treino sem autorização específica.
