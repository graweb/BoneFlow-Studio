# Referências técnicas

Consultadas em 16/12/2026. Documentação externa muda; fixar versões e registrar links versionados durante S0. A especificação BoneFlow é uma proposta original e não comprova funcionamento de dependências em conjunto.

- PixiJS Mesh: https://pixijs.com/8.x/guides/components/scene-objects/mesh — geometria, UVs, índices e shaders.
- Qt QWebChannel: https://doc.qt.io/qtforpython-6/PySide6/QtWebChannel/QWebChannel.html — comunicação QObject/JavaScript.
- Qt QWebEngineView: https://doc.qt.io/qtforpython-6.11/PySide6/QtWebEngineWidgets/QWebEngineView.html — host web desktop.
- Qt deployment: https://doc.qt.io/qtforpython-6/deployment/deployment-pyside6-deploy.html — empacotamento candidato.
- Qt licensing: https://doc.qt.io/qtforpython-6/overviews/qtwebengine-licensing.html — revisar Qt e terceiros distribuídos.
- MediaPipe Pose: https://developers.google.cn/edge/mediapipe/solutions/vision/pose_landmarker — landmarks humanos; não prova desempenho em personagens estilizados.
- SAM 2: https://github.com/facebookresearch/sam2 — segmentação orientada por prompts; candidato à beta.
- MMPose: https://github.com/open-mmlab/mmpose/blob/main/LICENSE — licença do código; conferir pesos individualmente.
- PyTorch MPS: https://docs.pytorch.org/docs/stable/notes/mps.html — backend Apple; suporte deve ser medido por operação/modelo.
- Unity importers: https://docs.unity.cn/Manual/ScriptedImporters.html — importer customizado; conferir API na versão Unity escolhida.
- Unity Mesh: https://docs.unity.com/en-us/engine/6000.0/script-reference/unityengine/mesh/setvertices — atualização de vértices.

## Evidências a produzir

Relatório S0 com combinação de versões instalada, render test e packaging nos dois SOs; avaliação de precisão/latência de pose em arte; revisão de licenças de modelos; profiling de skinning; fixtures editor/C#; teste de import de sprites no Unity escolhido. Nenhuma dessas medições foi executada durante a criação da documentação.
