# Pedagogia e game design — mapa de autoridade
Status: vigente como roteador de consulta; não substitui os contratos. Base 591c463ac464b5f9806f0a8dcd80caad12e2cc8d. Nesta unidade: revisão dos documentos centrais abaixo, remoção de registros datados duplicados, correções de precedência; não é auditoria linguística de conteúdo nem prova de runtime.
| Tarefa | Fonte principal | Consultar conforme necessidade |
|---|---|---|
| Autorar fase/mundo | [protocolo](WORLD_CREATION_STANDARD.md), [contrato](../pedagogy/LESSON_AUTHORING_CONTRACT.md) | [qualidade](../pedagogy/LESSON_QUALITY.md), [metodologia](../pedagogy/METHODOLOGY.md), [frequência](../pedagogy/FREQUENCY_AND_REGISTER.md), [currículo](../pedagogy/MASTER_CURRICULUM.md) |
| Currículo e conteúdo | [plano mestre](../pedagogy/MASTER_CURRICULUM.md), [inventário](../pedagogy/PHASE_CONTENT_LEDGER.md) | [EN](../pedagogy/PHASE_CONTENT_EN.md), [ES](../pedagogy/PHASE_CONTENT_ES.md), [cobertura](../pedagogy/CURRICULUM_COVERAGE.md), [adaptação](../pedagogy/LANGUAGE_ADAPTATION.md) |
| Avaliar / revisão | [avaliação](../pedagogy/ASSESSMENT.md), [prontidão](../pedagogy/LEVEL_READINESS.md), [revisão](../pedagogy/REVIEW_ENGINE.md) | [laboratório](../pedagogy/LEARNING_LAB.md), [piloto adaptativo](../pedagogy/ADAPTIVE_SYNC_PILOT.md) |
| Jornada/UX | [jornada](../game/GUIDED_DAILY_JOURNEY.md), [fluxo](../game/GUIDED_PHASE_FLOW.md), [design](../game/DESIGN_SYSTEM.md) | [aventura](../game/GAME_DESIGN.md), [atlas](../game/LEXOLAND_ATLAS.md) |
| Segredos e mídia | [espaços opcionais](../game/WORLD_OPTIONAL_SPACES.md) | [mídia](../game/LEARNING_DISCOVERIES_AND_MEDIA.md), [expressões](../pedagogy/EXPRESSION_EXTRAS.md), [biblioteca](../game/LIBRARY_EDITORIAL_DESIGN.md), [minigames](../game/MINIGAMES_CATALOG.md) |
| Lexo e memória | [progressão](../pedagogy/LEXO_LANGUAGE_PROGRESSION.md), [chegada/consentimento](../game/WORLD_ARRIVAL_AND_MEMORY_CONSENT.md) | [catálogo](../pedagogy/WORLD_KNOWLEDGE_AND_LEXO.md), [chat](../technical/LEXO_CHAT_AND_MEMORY.md) |
| Nivelamento | [proposta](../pedagogy/PLACEMENT_WITHOUT_GAPS.md) | não autoriza implementação; aprovação de proposta concreta antes de programar |
## Conflitos e precedência identificados
- Interface/instrução separadas (textos antigos): ADR-0006 prevalece; locale global único, alvo independente.
- Lotes 5–7 e personalização só a partir da terceira fase: ADR-0008 e contrato de pack completo prevalecem; opção padrão sem IA conforme ADR-0014.
- Ordem antiga de desafios ou extras essenciais opcionais: contrato de 09/12 prevalece. Não corrigir runtime aqui; G03-2 exige auditoria das 203 unidades base e integração do núcleo.
- Biblioteca na Ilha: WORLD_OPTIONAL_SPACES e política editorial prevalecem; começa na Vila, catálogo vazio até novo pedido. Postais piloto da Ilha não equivalem a todos os espaços futuros.
- Contagens antigas 100 gerais/20 por interesse do Lexo: curadoria posterior e catálogo real prevalecem; não tratar metas históricas como obrigação atual.
- Propostas de nivelamento, minigames, cinema, voz dinâmica e expansões não são autorização de ativação.
- Pesquisa e registros de versões antigas não prevalecem sobre política atual; conferir package.json e marcos.
## Documentos de evidência ou planejamento
Auditorias Ilha (ISLAND_ALPHA_AUDIT, ISLAND_COMPLETION, ISLAND_VALIDATION_2026-12-08), FIRST_USE_AUDIT e DUOLINGO_TEARDOWN_REVIEW são evidências datadas, não normas. CURRICULUM_EN/ES e PHASE_CONTENT_EN/ES são especificações de planejamento, não prova de aulas publicadas. VILLAGE_WORLD_PREVIEW, VILLAGE_CURRICULUM_PROGRESS, FOREST_CITY_MAP_PREVIEW e DESERT_MAP_ART registram prévias; não alteram gates. COMPANION_PROPOSAL e catálogos de NPC/evento/recompensas são referências/propostas subordinadas à Constituição e aprovação específica.
## Restante
Auditar integralmente os documentos ainda não consolidados (especialmente DESIGN_SYSTEM, planos e inventários EN/ES, avaliação/revisão, Lexo/consentimento, catálogos e relatórios), conferir decisões únicas e dependências. Depois technical/business/research/releases. Não declarar auditoria integral por leitura de cabeçalhos.