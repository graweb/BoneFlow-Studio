# Engine de animação esquelética 2D

## Convenções normativas

Espaço do projeto: pixels, origem configurada no canvas, X à direita, Y para cima, ângulos em radianos anti-horários. Coordenadas de imagem Y-down são convertidas na importação. Vetores coluna; matrizes homogêneas 3×3. Local L=T(x,y) R(theta) S(sx,sy); world W=parentWorld × L. Root usa identidade como pai. Render adapter aplica inversão Y; não alterar dados persistidos.

## FK e setup

Ordenar bones topologicamente; rejeitar ciclos, referências ausentes e escala zero. Atualizar apenas subárvores sujas. BindWorld B é calculado da setup pose. Para attachment rígido usar Wbone × attachmentLocal. Reparent com preservação world calcula inverse(WnewParent) × Wold; se introduzir shear não representável pelo modelo TRS, rejeitar com explicação. Escala negativa é permitida para espelhamento, com winding/culling tratados no renderer.

## Avaliação temporal

Tempo em segundos float64; FPS determina snap e export, não precisão interna. Track substitui propriedade da setup pose; propriedade sem track usa setup. A implementação inicial amostra step/linear em X/Y/rotação e clampa clips não-loop; export amostra t=n/FPS. Keys ordenadas, tempos únicos; inserir no mesmo tempo substitui. Antes/depois das keys mantém valor extremo. Step mantém anterior; linear usa a+(b-a)u. Rotação usa valores contínuos não normalizados para permitir voltas completas; ferramenta oferece shortest-path ao criar keys.

Bézier usa controles normalizados com X monotônico; resolver x(s)=u com Newton limitado e bisseção fallback, depois avaliar y(s). Nunca interpolar diretamente parâmetro s como tempo. Loop usa t modulo duração; frame final duplicado não é exportado. Clip não-loop clampa em [0,duração]. Eventos disparam em (anterior,atual], dividindo intervalos no wrap; seek não emite eventos por padrão.

## Pipeline por frame

1. Resolver tempo absoluto a partir de relógio monotônico.
2. Restaurar setup, avaliar tracks e blend.
3. Calcular FK, aplicar constraints em ordem válida e recalcular descendentes.
4. Calcular skinning, ordem de slots e bounds.
5. Atualizar buffers sujos e renderizar.

Crossfade interpola poses locais; eventos pertencem ao clip dominante por regra explícita. Additive e múltiplas camadas ficam fora da alpha.

## Skinning

Vértices de bind são armazenados no espaço do skeleton. Para vértice v: v_final = soma_i peso_i × W_i × inverse(B_i) × v_bind. Pesos não negativos, soma 1 com tolerância 1e-5, máximo 4 influências. Sem influência, vincular ao bone escolhido pelo usuário. UVs permanecem fixos. Mesh exige índices válidos, triângulos não degenerados e cobertura apenas da máscara. CPU skinning é referência; GPU futura deve passar mesmas fixtures.

## IK de dois bones

Comprimentos a,b positivos. Distância ao alvo d é clampada entre abs(a-b)+epsilon e a+b-epsilon. cos(elbow)=(d²-a²-b²)/(2ab); sinal vem do pole. shoulder=atan2(dy,dx)-atan2(b sin(elbow),a+b cos(elbow)). Converter orientação world para local, aplicar mix e limites. Alpha não inclui IK; beta inicialmente restringe cadeia a escala uniforme positiva. Dependências entre constraints formam DAG; ciclos são erro.

## Renderização e export

Pixi Mesh recebe posições, UVs e índices; region usa quad. Respeitar alpha premultiplicado na renderização e PNG straight alpha na entrega, testando bordas. Slots transparentes conservam ordem; batching não pode reordená-los. Export usa render target próprio, bounds fixos para todo clip e amostragem t=n/FPS com n de 0 a ceil(duration×FPS)-1.
