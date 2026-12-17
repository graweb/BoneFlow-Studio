# Estratégia de qualidade

## Fixtures e níveis

Unit: composição/inversão de matrizes, FK, sampling, curvas, eventos, pesos, validação de IDs e schema. Property tests: roundtrip save/load, soma de pesos, ausência de NaN, invariância de bind pose e undo/redo. Integration: bridge, cancelamento, snapshot obsoleto e export. E2E: importar → rig → attachment → clip → save/reopen → export. Desktop smoke cobre QWebChannel real, HiDPI e diálogos.

Fixtures originais: dois bones em L, bone espelhado, quad com dois pesos, cadeia IK, atlas assimétrico com trim, personagem cutout e personagem mesh. Golden transforms numéricos são referência principal; screenshots toleram diferenças GPU controladas. Não atualizar goldens automaticamente para fazer CI passar.

## Performance

Perfil A: 20 bones/10 attachments/1k vertices/1024 atlas. B: 60/30/10k/2048. C: 150/100/50k/4096 como stress, sem promessa 60 FPS. Registrar hardware, OS, driver, versões e cold/warm. Medir 60 segundos após aquecimento: frame p50/p95/p99, memória total dos processos, GC, input latency, save/open. Inferência mede load e execution separados por backend.

## Recuperação

Interromper gravação antes/depois de flush/rename; original precisa continuar legível. Testar ZIP truncado, path traversal, referências quebradas, arquivo futuro, disco cheio, asset ausente e worker morto. Cancelamento não pode produzir partial save nem aplicar proposal.

## Gates

P0: todos FR P0 com evidência, sem falha crítica aberta, offline E2E e recovery. Beta: mesh invariance e IK fixtures, dataset IA com resultados estratificados. 1.0: Unity parity, instalação limpa nos dois SOs, licenças/assinaturas e desempenho alvo medido. Cobertura serve para encontrar lacunas; priorizar domínio e casos de falha, não percentual arbitrário.
