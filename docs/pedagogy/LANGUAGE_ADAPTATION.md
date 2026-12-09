# Adaptação linguística

> **Status e autoridade (09/12/2026):** Padrão vigente para adaptação por língua/variante; interface e explicações compartilham locale global (ADR-0006), independente do alvo. Exemplos de idiomas futuros não significam cursos autorizados ou disponíveis. [Versão anterior integral](https://github.com/guyoshi/Lexorune/blob/591c463ac464b5f9806f0a8dcd80caad12e2cc8d/docs/pedagogy/LANGUAGE_ADAPTATION.md).

Separar locale global de interface/explicações, alvo/variante, língua materna, idiomas conhecidos, contexto cultural, residência e interesses. Não inferir língua materna pela nacionalidade. Comparações com qualquer idioma conhecido quando úteis (falsos cognatos, sons, interferência); explicações no locale global, com imersão progressiva conforme compreensão. Ex.: brasileiro aprende espanhol em inglês, referências portuguesas pontuais.
Inglês: TH, bad/bed, beach/bitch, ritmo, auxiliares; espanhol: D aproximante, R, conjugação, tratamento; francês: nasalização e liaison; alemão: casos e ordem; português: nasalização e variantes; italiano: geminadas; sueco: ritmo e tons; russo: cirílico/aspecto; japonês: hiragana cedo, rōmaji temporário, katakana/kanji graduais, partículas e formalidade; mandarim: pinyin/tons, caracteres; coreano: Hangul cedo; árabe: escrita RTL, sons, padrão/dialeto. A fala não espera escrita. Variantes e contrastes precisam de revisão linguística, sem estereótipos.

Perfis iniciais no blueprint: en-GB/en-US/es-ES/es-MX; foco em variantes naturais e inteligibilidade. Interface e explicações PT/EN unificadas, contraste com idiomas conhecidos apenas oportuno. Exemplos de referência não são traduções pedagógicas completas de cada combinação; revisar variantes e criar glossário/instruções completos na etapa 6/10. Japonês e demais línguas não disponíveis nesta versão.

Escopo inicial da interface/explicações pt-BR/en-GB, independente do alvo EN/ES. Próximas interfaces FR/IT/DE; próximos alvos FR/IT/DE/JA/ZH/AR. TTS exige voz do idioma, prioriza variante exata e informa alternativa; sem voz apropriada usa leitura e registra modalidade real.

ADR-0006: interface = explicações, PT/EN inicial; esta regra substitui a dimensão de instrução independente. Inglês estudado com interface inglesa usa pistas semânticas simples; não usar traduções idênticas.
