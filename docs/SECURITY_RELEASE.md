# Segurança, privacidade e distribuição

## Fronteiras

Somente bundle local autorizado acessa QWebChannel. Bloquear navegação remota, popups e permissões de câmera/microfone por padrão. Links externos abrem no navegador do sistema após ação do usuário. CSP restringe scripts ao bundle; não usar eval nem desabilitar sandbox WebEngine. Asset handler resolve IDs em diretório autorizado, valida canonical path e MIME, sem servir arquivos arbitrários.

## Arquivos e modelos

Validar tamanho, assinatura real e dimensões antes de decodificar; ZIP tem limites e rejeita traversal/symlinks. Hash de modelo confere integridade; manifest aprovado determina origem. Preferir formatos de pesos que não executem código; não carregar pickle de usuário. Imports e workers possuem limites. Atualizações usam artefatos assinados e verificação de origem.

## Dados

Imagens e projetos locais por padrão. Telemetria somente opt-in, minimizada e documentada. Logs rotacionados, sem pixels, prompts privados ou paths completos. Export de diagnóstico oferece preview e remoção de informações sensíveis. Remover modelo não remove projetos. Cache tem comando de limpeza e limite configurável.

## Licenças

Revisar separadamente código, pesos, datasets e direito de redistribuição. Qt/PySide e Chromium possuem obrigações próprias; decisão comercial/LGPL requer revisão antes de distribuição. Registrar notices e SBOM de dependências. Runtime próprio não implica autorização para formatos/assets de terceiros. FFmpeg opcional requer revisão do build escolhido. Nome BoneFlow Studio ainda precisa de verificação de marca.

## Release

Comparar pyside6-deploy e PyInstaller no spike; escolher um e travar receita. Empacotar WebEngine resources, subprocess helper e plugins necessários. Builds nativos por plataforma; macOS com assinatura/notarização, Windows com assinatura quando distribuído. Modelos separados do instalador. Testar instalação limpa offline, abertura por duplo clique, atualização e desinstalação sem apagar projetos. Rollback mantém formato compatível ou cópia pré-migração.
