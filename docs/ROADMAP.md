# Roadmap

Estimativas de esforço para um desenvolvedor experiente em tempo integral; não são compromisso de calendário. IA, distribuição e gráficos podem ampliar substancialmente os intervalos. Revisar estimativas ao fim de cada fase.

| Fase | Esforço | Entrega e gate |
|---|---|---|
| S0 — viabilidade | 2–3 semanas | Qt/Pixi em dois SOs, bridge, detector em arte estilizada, packaging spike |
| S1 — domínio/editor | 4–6 semanas | projeto, viewport, rig manual, attachments, save e undo |
| S2 — animação alpha | 4–6 semanas | timeline, sampling, playback, PNG export e recovery |
| S3 — Auto Rig alpha | 3–5 semanas | proposal humanoide, revisão, fallback e benchmark |
| S4 — beta | 6–10 semanas | segmentação guiada, mesh/pesos, IK, curvas, PSD básico |
| S5 — Unity/1.0 | 6–10 semanas | runtime/importer, paridade e presets |
| S6 — lançamento | 3–5 semanas | performance, UX, instalação, licenças e documentação |

Total sequencial indicativo 28–45 semanas, com reserva adicional de 20–30% após descoberta. Alpha ao concluir S3, aproximadamente 13–20 semanas. Não inclui suporte comercial contínuo, pesquisa de geração de movimento ou maturidade equivalente a ferramentas estabelecidas.

## Caminho crítico

Schema → comandos → rig/bind → sampling → export → fixtures cruzadas → runtime Unity. Spike de Auto Rig corre cedo para validar o diferencial; aplicação de propostas depende do domínio pronto. Distribuição é testada em S0 para evitar surpresa final.

## Riscos e respostas

IA falha em cartoon: medir cedo, manter template manual. Arte ocluída: revisão de máscara e preenchimento opcional, não prometer recuperação. WebEngine/GPU: smoke em hardware real, fallback renderer compatível se validado. Scope creep: gates por prioridade. Drift Unity: mesmas fixtures. Licença de modelo incompatível: trocar provider antes de redistribuir. Falta de capacidade: mover P3 e PSD avançado, preservar save/export/recovery.

## Decisões pendentes

Versões exatas, detector campeão, triangulador com licença adequada, empacotador, distribuição comercial, preço e hardware mínimo. Cada escolha deve gerar ADR com evidência do spike; não bloqueia o desenho dos contratos.
