# Currículo universal

> **Status e autoridade (09/12/2026):** Padrão de currículo vigente, subordinado à Constituição e ADRs. Os lotes 5–7 e proporção 70/20/10 são hipóteses históricas, não contrato atual: pack completo validado antes do mundo, opção padrão sem IA, personalização desde primeira fase (ampliada na terceira). Consultar [contrato](LESSON_AUTHORING_CONTRACT.md), [plano mestre](MASTER_CURRICULUM.md) e [arquitetura de conteúdo](../standards/CONTENT_ARCHITECTURE.md).

A0 Prólogo (primeiros sons e expressões); A1 Sobrevivente (interações simples); A2 Explorador (rotina e necessidades); B1 Viajante independente (narrativas e situações inesperadas); B2 Comunicador (opiniões e trabalho); C1 Mestre da comunicação (flexibilidade e precisão); C2 Domínio avançado (nuances complexas). Níveis indicativos, não certificação.
Cada competência possui ID, descritor can-do, pré-requisitos, conhecimentos, modalidades, condições de teste, evidências de transferência e revisão. Cada mundo tem objetivo universal, grafo de fases e skin; cada idioma define sequência própria. Primeiras estruturas: cumprimento, agradecimento, licença, nome, identidade/estado, ter, querer, precisar, poder, gostar, identificar, localização, preço, como, ter?, incompreensão, repetir, ajuda, como se diz. Adaptar pragmaticamente; não traduzir literalmente.
Conteúdo oficial versionado: aulas, exemplos, alternativas aceitas, diálogos, áudio, leituras graduadas, ditados, escrita, gramática de referência, cultura, fonética, tarefas abertas e avaliações cumulativas. Personalização só nos slots permitidos, desde fase 1 e ampliada na fase 3; pack completo validado antes de novo mundo, sem dependência obrigatória de IA externa. Níveis avançados demandam volume crescente de textos, áudio e produção, não só repetir frases curtas.

Catálogo: curriculum/v1/universal.json e island.blueprint.json. A0 é nome interno de Pre-A1; incluir interação e mediação, variar fases por língua e evidência. Preço, gostos, números e como fazer/dizer seguem nos mundos A1; não comprimir tudo na Ilha. [Plano mestre](MASTER_CURRICULUM.md).

ADR-0008: fase é objetivo, pode conter várias missões; dimensionar volume por descritores, modalidade, variedade, transferência e retenção, não fixar 12 por mundo. Nivelamento diagnóstico e adaptativo por habilidade; autodeclaração opcional. Preparar pack completo antes da primeira entrada de cada mundo; personalização desde fase 1, ampliar na 3. Ver LEARNING_LAB.md e ../technical/WORLD_PACK_SPEC.md; estágio final 16.

ADR-0011: A0–B2 primeira jornada funcional, C1/C2 posterior. Núcleo obrigatório lexical/gramatical por idioma, 50 verbos/100 palavras iniciais, expansão conforme corpus e utilidade, avaliar aplicação e retenção em situações inéditas. Ver CORE_FLUENCY.md.

ADR-0012: rota por locale/versão é autoridade de quantidade, ordem e grupos de pré-requisitos. Mundo comum não impõe tradução ou equivalência de fases. 10.3 e seguintes: auditar conceitos, pré-requisitos, escrita/fonética/cultura e utilidade de cada língua antes de autorar, podendo subdividir/reordenar fases. Primeiras quatro funções EN/ES comuns com dicas específicas; aplicação escrita provisória não equivale a domínio/nível.

ADR-0013: núcleo por língua, overlays mínimos de variante; rotas locale derivadas, preservar evidências. Antes de autorar cada aula, declarar IDs de vocabulário/comandos/gramática, itens novos e condições de compreensão. Gradual alvo prioritário, apoio disponível; cultura plural como aplicação real, fatos revisados e fontes. Ver ADR-0013.

## Referências complementares
- [ISLAND_COMPLETION](ISLAND_COMPLETION.md)
