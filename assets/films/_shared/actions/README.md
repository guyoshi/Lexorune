# Ações reutilizáveis

`presets.json` define durações, vista, curvas de junta e momentos de pegar/soltar. `evaluate.mjs` amostra a pose em qualquer tempo de áudio. `point` aponta, `pick` alcança e prende uma caneca à pata, `give` estende o livro e o solta, `walk` alterna pernas/braços e desloca o ator, `sit` abaixa o corpo sobre uma cadeira. São movimentos base que servem a qualquer rig com as mesmas juntas; cada cena define posição, fala e objeto.

O objeto preso acompanha a âncora da mão depois de transformar o braço pelo pivô do rig. A cena escolhe a fala e usa os tempos reais do áudio para a boca; a ação corporal não altera conteúdo didático. Redução de movimento mostra uma pose estável do momento importante e desliga o loop da caminhada. Fazer revisão visual e ajustar contato com props em cada curta, sobretudo ao sentar; não interpretar os presets como animação final aprovada.
