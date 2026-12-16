# Lexorune

<img src="public/icon.svg" width="96" alt="Ícone oficial Lexorune: livro-raposa azul">
**Aprenda de verdade. Explore sem limites.**

**Versão oficial: 0.3.0 — desenvolvimento / piloto interno, não lançamento comercial.**

Aprendizagem de idiomas em forma de aventura: explore Lexoland, pratique com Lexo e revise por evidência. Descoberta orgânica, ajuda contextual e caminhos opcionais.

[Abrir aplicação web / PWA](https://lexorune.pages.dev)

## Estado atual
- Interface PT-BR/EN-GB; alvos EN-GB, EN-US, ES-ES, ES-MX.
- Primeiro mundo Pre-A1: 12 fases centrais e duas descobertas opcionais (6 expressões por variante) integradas à meta diária, mochila e revisão após 24h, em validação. Planejamento até B2: 15 mundos, 134 fases EN/136 ES, 36 extras. Demais mundos ainda não jogáveis.
- Preparação padrão sem IA; personalização JSON opcional; GitHub requer ativação e teste, Drive/MCP pendentes.
- Layouts desktop/mobile, PWA, revisão espaçada, falas culturais, áudio com fallback do dispositivo, feedback tátil quando suportado. Sem APK/AAB/IPA publicado comprovadamente.
- Testes automatizados não comprovam proficiência, publicação ou experiência real em dispositivos.

## Desenvolvimento
Node 22.12+. `npm install`, `npm test`, `npm run build`, `npm run dev`. Copiar .env.example para .env.local e preencher somente URL e chave publicável do projeto Lexorune. Nunca usar chaves administrativas. Trabalhar diretamente em main.

## Documentação
- [Regras](AGENTS.md), [comece aqui](docs/00_START_HERE.md), [estado real](docs/04_CURRENT_STATE.md), [roadmap](docs/05_ROADMAP.md)
- [Currículo](docs/pedagogy/MASTER_CURRICULUM.md), [descobertas](docs/pedagogy/EXPRESSION_EXTRAS.md)
- [Marcos 0.3–1.0](docs/management/MILESTONES.md), [ideias](docs/management/IDEAS.md), [padrão de mundos](docs/standards/WORLD_CREATION_STANDARD.md)
- [Política de versões](docs/releases/VERSION_POLICY.md), [0.3.0](docs/releases/0.3.0.md), [0.2.0](docs/releases/0.2.0.md), [0.1.1](docs/releases/0.1.1.md), [changelog](CHANGELOG.md), [prontidão comercial](docs/releases/COMMERCIAL_READINESS.md)

Marca/domínio pendentes de validação jurídica. Backup histórico preservado; dados pessoais antigos ainda exigem tratamento. Veja docs/technical/HISTORY_CLEANUP.md.
