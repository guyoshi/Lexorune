# Auditoria do legado — registro de mudanças e candidatos a reuso (05/12/2026)
Status: histórico — auditoria de 05/12/2026; consultar só para investigação de reuso ou privacidade do histórico.
Consultar somente quando for investigar reuso específico ou privacidade do histórico; não usar stack legada como instrução atual.
Origem: 29d2ceb706bb1904780ded769393fba7c323bef0; árvore Git 79ef0472a8fc6f094c1d2169aad43afb5e0b5149 (listagem completa, não truncada). Backup confirmado: archive/focuslyra-before-lexorune-2026-12-05.
Lido README, requirements*.txt, .gitignore, docs/PROJECT_STATE.md, LEARNING_PHILOSOPHY.md, JAPANESE_INPUT.md; inspecionadas declarações dos módulos activity_engine.py, providers.py, review_service.py, japanese_service.py e static/japanese-input.js. Sem execução de código, auditoria linha a linha, inspeção dos áudios ou varredura de histórico.
| Recurso legado | Decisão |
|---|---|
| static/japanese-input.js | Melhor candidato: romaji→kana local; extrair função pura e testes ao desenvolver japonês; remover dependência DOM/backend antigo; verificar licença |
| docs/JAPANESE_INPUT.md e app/japanese_service.py | Referência de escrita e kanji assistido, não copiar dependência Ollama/pykakasi obrigatória |
| app/review_service.py | Conceitos de fila e ratings úteis, reimplementar com FSRS e DB novo |
| app/activity_engine.py e session_planner.py | Referência de adaptação; não reutilizar geração livre dependente de LLM; planner não revisado integralmente |
| app/concept_service.py, progress_service.py | Candidatos conceituais de evidência e conceitos; auditar antes de extrair |
| app/calendar_service.py | Referência potencial de OAuth/recorrência, não revisado integralmente |
| FastAPI, SQLite, scripts .bat/.sh, Ollama/Qwen, Whisper, Kokoro, Praat | Retirar da nova árvore ativa; incompatíveis com frontend estático leve como dependência obrigatória |
| static UI antiga e workflow smoke.yml | Arquivar; substituir com design e CI novos |
| data/ e media/users/ | Remover da nova árvore; perfis e gravações potencialmente pessoais, ver SECURITY.md |
| Documentação antiga | Preservada no backup, substituída pela constituição nova |
Nenhuma funcionalidade é declarada reaproveitada em produção. O histórico é preservado; verificar privacidade do backup público com proprietário. 

