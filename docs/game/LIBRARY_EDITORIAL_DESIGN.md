# Biblioteca de Lexoland — estrutura e política editorial (09/12/2026)

> **Status e autoridade (09/12/2026):** Política editorial e seis gêneros aprovados em 09/12. Biblioteca global por aventura, desde Vila após village.profile e pack válido. Prévia sem acervo real; livros somente quando o criador pedir. A aprovação editorial não autoriza liberação do Mundo 2 nem autoramento por conta própria. [Versão anterior integral](https://github.com/guyoshi/Lexorune/blob/f2bd178555ff1830591d7f344fa527b24b4c4b7c/docs/game/LIBRARY_EDITORIAL_DESIGN.md).


A biblioteca é uma coleção opcional por aventura, encontrada na Vila depois da aprovação de village.profile e pack válido. A versão atual é uma prévia no Studio > Aulas, não está ativada para alunos reais. O mapa da Vila conserva a construção física e o caminho de descoberta. A sala de leitura é arte vetorial original, responsiva, com estantes vazias, janela, mesa, plantas, poltrona e Lexo. Não criar livros sem novo pedido do criador.

## Organização
- Uma sugestão de leitura adequada ao repertório, até duas alternativas imediatas quando houver conteúdo; demais opções atrás de Explorar gêneros, sem aba nova na home.
- Gêneros iniciais: aventura/fantasia; mundo/culturas (países, cidades, costumes); história/pessoas (biografias e acontecimentos); humor/cotidiano; mistério/suspense; clássicos/lendas.
- Escolha do aluno tem prioridade; preferências são opcionais, podem mudar, não substituem adequação lexical/gramatical. Nunca travar leitura ou progresso por moeda.
- Ler por prazer ou ouvir; tradução e pronúncia sob demanda; manter foco narrativo, sem quiz obrigatório ou interrupção; oferecer aplicação opcional depois. Só evidência de prática deliberada alimenta revisão, não a visita ou leitura passiva.
- O nível do texto depende do repertório comprovado por modalidade e da variante, não apenas do mundo/CEFR; poucas novidades explicáveis pelo contexto. A1: microcontos de 30–90s como proposta inicial, ampliar progressivamente. Sem prometer proficiência.

## Política editorial aprovada
Priorizar histórias originais, fatos históricos/culturais com fontes primárias verificadas e linguagem própria; folclore tradicional com pesquisa da fonte, evitar copiar adaptações modernas. Clássicos: verificar domínio público por território, autoria, edição, tradução, ilustração, narração e licença; normalmente vida +70 anos na UE, mas há exceções. Adaptar com redação original e atribuir a obra de origem. Obras modernas protegidas: não recontar trama em formato substitutivo sem autorização; eventuais resenhas críticas breves avaliadas caso a caso, sem copiar expressão protegida. Personagens de franquias e marcas exigem avaliação de direitos. Obras do criador podem entrar se ele detiver os direitos de adaptação/distribuição. Não usar capas, imagens ou áudios sem autorização. Revisão jurídica antes de distribuição comercial. Registrar por livro: ID/versão/variante, gênero, fonte e atribuição, titular/território/licença, nível e pré-requisitos lexicais/gramaticais, texto, áudio/tempo e atividade opcional. Direitos de autor portugueses: https://diariodarepublica.pt/dr/legislacao-consolidada/decreto-lei/1985-34475475 (arts. 31, 68, 75–76). Leitura extensiva: https://link.springer.com/article/10.1007/s10648-025-10068-6 ; https://www.teachingenglish.org.uk/professional-development/teachers/knowing-subject/extensive-reading .

## Implementação presente
LibraryRoom.tsx + library-room.css, catálogo vazio tipado, navegação por seis gêneros, estados vazios honestos e interface PT/EN. Integrado exclusivamente à prévia VillagePreview no Studio. Não existem livros, recomendações adaptativas reais, leitor, áudio, persistência de acervo, FSRS da biblioteca ou gate de produção. Nenhuma migração, nova dependência ou custo. Próximos passos: concluir integração real da Vila; mediante novo pedido do criador, autorar primeiro texto com auditoria de cobertura e direitos; implementar leitor, acesso real e revisão, testar com alunos.


09/12/2026 — Princípios editoriais e seis gêneros aprovados por Gui. Manter catálogo vazio até novo pedido de autoramento. A aprovação não libera Mundo 2, ainda em prévia.
