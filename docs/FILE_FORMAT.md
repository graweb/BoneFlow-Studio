# Formato de arquivos

## Contêiner .boneflow

ZIP UTF-8 com manifest.json, project.json, assets/<sha256>.png e thumbnails/preview.png opcional. Paths relativos POSIX, sem symlinks, caminhos absolutos ou .. . Limites iniciais: 1 GB descompactado, 10 mil entradas, razão de compressão máxima 100:1 e imagem máxima 4096²; limites configuráveis por perfil futuro. Validar antes de extrair em diretório temporário privado.

Manifest: format="boneflow", version="0.1.0", projectId, generator e lista de arquivos com bytes/hash SHA-256. Hash não autentica autor; detecta corrupção. project.json é fonte de verdade; caches podem ser descartados.

## Schema lógico

Project completo: id, name, canvas{width,height,originX,originY}, pixelsPerUnit, fps, assets[], bones[], slots[], attachments[], meshes[], clips[]. A fatia implementada neste repositório aceita apenas seus campos explicitamente suportados: assets PNG inline, bones, attachments rígidos e clips com tracks X/Y/rotação step/linear. Campos desconhecidos ou recursos completos não suportados são rejeitados. Todos IDs e referências suportados são validados. Sem scripts executáveis.

Bone: id,parentId nullable,name,length,setup{x,y,rotationRad,scaleX,scaleY}. Attachment: id,slotId,type,assetId,localTransform e region{x,y,width,height,pivotX,pivotY}; região em pixels Y-down da imagem, pivot relativo à região. Mesh: vertices de bind no skeleton, UV normalizado, triangles, influences por vértice. Clip: id,name,duration,tracks,events. Track: targetId,property,keys com time,value,interpolation e controls opcionais.

```json
{"id":"clip-idle","name":"Idle","duration":1,"tracks":[{"targetId":"root","property":"rotationRad","keys":[{"time":0,"value":0,"interpolation":"linear"},{"time":0.5,"value":0.05,"interpolation":"linear"},{"time":1,"value":0,"interpolation":"linear"}]}],"events":[]}
```

Exemplo é fragmento de clip, não projeto completo. JSON Schema completo deve ser implementado e testado em BF-003 antes do código de persistência.

## Versões e migrações

Major desconhecida abre somente mensagem de incompatibilidade; nunca sobrescrever. Minor futura só abre se capabilities requeridas forem suportadas. Migrações puras encadeadas criam cópia, validam e registram origem; manter arquivo anterior. Atualização do app não migra automaticamente todos os projetos.

## Runtime .bfruntime

ZIP independente com manifest, skeleton.json, clips.json, meshes.json e atlas PNG. Export elimina UI, histórico e propostas IA. Inclui formatVersion, requiredFeatures, coordinateSystem e pixelsPerUnit. Importer deve rejeitar feature não suportada. Atlas metadata registra rect, originalSize, trimOffset, pivot e rotation (false no primeiro packer). Spritesheet simples mantém frame bounds constantes e inclui frames, clips, fps e PPU em JSON lateral.
