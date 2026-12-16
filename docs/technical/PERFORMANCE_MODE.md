# Modo de desempenho
Status: vigente — opção em Configurações (Auto, Ligado, Desligado).

Opção em Configurações (Modo de desempenho: Auto, Ligado, Desligado), guardada em `localStorage` (`lexorune:perf`). Padrão: Auto.

- **Auto:** liga sozinho com economia de dados, até 3 GB de RAM ou até 3 núcleos.
- **Ligado / Desligado:** força o modo leve ou o completo.
- `reduzir movimento` do sistema continua valendo em qualquer modo.

## O que o modo leve desliga
- Todas as animações e transições CSS (atributo `data-perf="lite"` no `<html>`, regra em `src/styles.css`), desfoque de fundo e mistura de camadas.
- Chuva da Lexovila, confete (Caça ao Som, Mercado Encantado e resultados).
- Todo código que antes consultava `prefers-reduced-motion` passa a usar `reducedMotion()` (`src/lib/performance.ts`), que também considera o modo leve: viagens do mapa, transições de sala, digitação, fades, rolagens suaves.
- Lexovila: moradores andam a ~11 quadros/s em vez de 25.
- Mercado Encantado (iframe) recebe `lite=1` e aplica as mesmas regras.

## Regras para código novo
1. Para decidir se anima, use `reducedMotion()`; para efeitos extras (partículas), use `perfLite()`.
2. Partículas e decoração ficam sempre atrás de `perfLite()`/`reducedMotion()` ou do seletor `html[data-perf="lite"]`.
3. Registrar o efeito novo nesta lista.
