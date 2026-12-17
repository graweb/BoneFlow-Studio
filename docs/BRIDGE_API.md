# Contrato Python ↔ TypeScript

QWebChannel publica um QObject mínimo com request(json) e signal response(json)/event(json). Payload é JSON validado, limite inicial 1 MB; imagens usam assetId e URLs locais autorizadas. Paths absolutos não são aceitos do frontend para leitura arbitrária.

Request: {protocolVersion:1,id,method,params,projectId,revision}. Response: {id,ok,result} ou {id,ok:false,error:{code,message,details,retryable}}. Eventos: {jobId,sequence,type,payload}. IDs de request únicos; timeout de 10 s para operações curtas. Jobs retornam imediatamente accepted/jobId; progresso pode ser indeterminado.

| Método | Entrada | Resultado |
|---|---|---|
| project.open | diálogo nativo | snapshot e sessionId |
| project.save | snapshot,expectedRevision | revision e savedAt |
| asset.import | diálogo/filtro | asset metadata |
| rig.propose | assetId,templateId,options | jobId |
| job.cancel | jobId | cancelRequested |
| model.install | modelId,consentToken | jobId |
| export.start | snapshot,settings,destinationToken | jobId |

job.progress contém stage e fraction opcional; job.completed contém resultado; job.failed contém erro estruturado. Sequência crescente evita UI voltar no progresso. Exactly-once de gravação usa request ID e cache de resultado durante sessão; após reinício, verificar arquivo/revisão antes de repetir. Save de revisão divergente retorna REVISION_CONFLICT.

Erros mínimos: INVALID_INPUT, UNSUPPORTED_VERSION, ASSET_MISSING, IO_DENIED, DISK_FULL, MODEL_MISSING, MODEL_FAILED, OUT_OF_MEMORY, CANCELLED, STALE_RESULT, REVISION_CONFLICT. Logs usam IDs e timings, sem conteúdo da imagem nem paths pessoais por padrão.
