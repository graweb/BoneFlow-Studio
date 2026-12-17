# Arquitetura

## Componentes e responsabilidades

React apresenta painéis; Zustand mantém seleção e estado transitório. O documento persistente pertence ao domínio TypeScript, alterado por comandos reversíveis. PixiJS apresenta o resultado da engine. Python gerencia arquivos, processos de IA e integração nativa. PySide6 hospeda QWebEngineView; QWebChannel transporta comandos e eventos, nunca poses por frame.

```mermaid
flowchart LR
 UI[React editor] --> CMD[Commands / document]
 CMD --> ENG[TypeScript animation engine]
 ENG --> PIX[PixiJS viewport]
 CMD <--> BR[QWebChannel bridge]
 BR <--> PY[Python application services]
 PY --> FS[Project storage]
 PY --> AI[Isolated inference worker]
```

## Fluxo de dados

Importação cria asset imutável e identificador. IA recebe uma cópia normalizada e devolve proposta associada à revisão do documento. Aceitar a proposta gera um comando único. Salvar captura snapshot consistente, valida e escreve arquivo temporário antes de substituição atômica. Export captura snapshot e avalia tempos exatos independentemente da reprodução interativa.

## Isolamento

Processo Qt principal executa apenas UI e coordenação; subprocesso Python executa inferência pesada. O renderer mantém seus próprios buffers. Workers não modificam projetos diretamente. Resultado de revisão antiga exige reaplicação explícita. Cancelar job invalida token e descarta resultados tardios.

## Dependências

Engine não importa React, Qt ou APIs de arquivo. Adaptador Pixi depende da engine. Editor depende de ambos. Runtime C# implementa a especificação compartilhada, sem depender do editor. SQLite guarda preferências e índice local, nunca é requisito para abrir um projeto portátil.
