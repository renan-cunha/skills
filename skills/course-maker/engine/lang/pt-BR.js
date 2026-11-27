/* Português do Brasil: every text the page itself shows, apart from what the course files say.
   A course picks this table with `lang: "pt-BR"` in its graph.js. To add a language, copy this
   file, keep every key, and translate the values. A value is a text or a function that builds
   one, because plurals and word order change from one language to another.
     number   how numbers are written, used by the charts and by the checker that redoes sums
     months, weekdays   for the study calendar
     ui       the screens (app.js)
     fig      the helpers of lib.js: the word before a step number, and what a screen reader
              says about each drawing */
(function (MA) {
  var MONTHS = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
  var WEEKDAYS = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];

  MA.lang = {
    code: "pt-BR",
    // decimal comma, a space between thousands ("1 250,75"), money as "R$ 20", "10% de 200"
    number: { decimal: ",", group: " ", money: "R$", of: "de", remainder: "resto" },
    months: MONTHS,
    weekdays: WEEKDAYS,

    ui: {
      // ---- small pieces used in many places ----
      when: function (n) { return n <= 0 ? "hoje" : n === 1 ? "amanhã" : "em " + n + " dias"; },   // n days from today
      nOf: function (n, of) { return n + " de " + of; },
      inUnit: function (name, n) { return name + " (unidade " + n + ")"; },

      // ---- the top strip ----
      nav: "Partes do curso", course: "Curso", tabHome: "Início", tabUnits: "Unidades", tabGraph: "Grafo", tabLog: "Registro",
      tasks: "Tarefas",   // the way back from a task
      done: "Concluída", time: "Tempo",

      // ---- questions ----
      worked: "Exemplo resolvido", solution: "Resolução", options: "Alternativas",
      correctTag: "Correta", yourAnswer: "Sua resposta",
      optionLetter: function (letter) { return "Alternativa " + letter + "."; },
      commonMistake: "Erro comum", right: "Correto", wrong: "Incorreto",
      questionN: function (n) { return "Questão " + n; },
      questionNOf: function (a, n) { return "Questão " + a + " de " + n; },
      confirm: "Confirmar", nextQuestion: "Próxima questão", goOn: "Continuar", backToTasks: "Voltar às tarefas",
      seeSolution: "Veja a resolução antes de continuar.",

      // ---- the list of tasks ----
      lesson: "Aula", lessonGoing: "Aula em andamento", review: "Revisão", quiz: "Quiz", mixed: "Problemas mistos",
      placement: "Nivelamento", placementTest: "Teste de nivelamento",
      lessonWhy: function (unit, minutes) { return unit + ". Cerca de " + minutes + " minutos"; },
      reviewRemedial: "Para voltar à aula que ficou parada",
      reviewLate: function (n) { return "Atrasada há " + n + (n === 1 ? " dia" : " dias"); },
      reviewToday: "Para hoje",
      placementKind: "Nivelamento · opcional", placementTitle: "Já sabe parte do curso?",
      placementWhy: "Um teste sem tempo que descobre o que você já sabe, para você não fazer aulas de que não precisa",
      // the card of a new student, who is offered the test alone
      placementFirstKind: "Nivelamento · comece por aqui", placementFirstTitle: "Teste de nivelamento",
      placementFirstWhy: "Um teste sem tempo que descobre o que você já sabe. Depois dele, o curso mostra as aulas de que você precisa. Se estiver começando do zero, escolha \"Não sei\" ou pare o teste quando quiser",
      mixedWhy: function (take, again) { return take + " questões que juntam vários tópicos, com tempo" + (again ? ". Nova tentativa" : ""); },
      quizTitle: "Tópicos que você já aprendeu", quizWhy: "Com tempo e sem consulta",
      alsoReviews: function (names) { return "Também vale como revisão de: " + names; },
      recommended: "recomendada",
      goingOn: "Em andamento", clockRunning: "O tempo continua correndo.", resumeHere: "Continue de onde parou.",
      moreTasks: function (n) { return (n === 1 ? "Há mais 1 tarefa para hoje. Ela aparece" : "Há mais " + n + " tarefas para hoje. Elas aparecem") + " quando você concluir estas."; },
      allLearned: "Você aprendeu todos os tópicos do curso.", nothingToday: "Nada para fazer hoje.",
      nextTask: function (when) { return "A próxima tarefa aparece " + when + "."; },

      // ---- the first tab ----
      statLearned: function (n, of) { return "<b>" + n + "</b> de " + of + " tópicos aprendidos"; },
      statXp: function (xp) { return "<b>" + xp + "</b> XP no total"; },
      topicsLearned: "tópicos aprendidos",
      noSave: "Este navegador não está guardando o seu progresso. Se você fechar a página, ele se perde.",
      yourTasks: "Suas tarefas",

      // ---- the study streak ----
      streakTitle: "Sequência de estudo",
      streakNow: function (days) { return "Sequência atual: " + days; },
      streakBest: function (days) { return "Recorde: " + days; },
      days: function (n) { return "<b>" + n + "</b> " + (n === 1 ? "dia" : "dias"); },
      goalMet: function (xp) { return "Meta de hoje cumprida: <b>" + xp + "</b> XP."; },
      goalToday: function (xp, goal, left, streak) {
        return "Hoje: <b>" + xp + "</b> de " + goal + " XP. " + (left === 1 ? "Falta 1 XP" : "Faltam " + left + " XP") +
          (streak ? " para manter a sequência." : " para começar uma sequência.");
      },
      goalMeter: "XP da meta de hoje",
      xpRange: function (lo, hi) { return lo + " a " + hi + " XP"; },
      xpOrMore: function (lo) { return lo + " XP ou mais"; },
      calHint: function (goal) { return "A meta é de " + goal + " XP por dia, cerca de " + goal + " minutos de estudo. Toque em um dia para ver o XP dele."; },
      calLabel: function (weeks, met, goal) { return "Calendário de estudo das últimas " + weeks + " semanas: " + (met === 1 ? "1 dia" : met + " dias") + " com " + goal + " XP ou mais."; },
      // rel: 0 today, 1 yesterday, 2 any other day. x: { wd, d, m }. year: given only when it is not this year
      dayText: function (rel, x, year, xp, goal) {
        var name = (rel === 0 ? "hoje, " : rel === 1 ? "ontem, " : "") + WEEKDAYS[x.wd] + ", " + x.d + " de " + MONTHS[x.m] + (year ? " de " + year : "");
        return name.charAt(0).toUpperCase() + name.slice(1) + ": " +
          (xp ? xp + " XP" + (xp >= goal ? ", meta cumprida." : ", abaixo da meta de " + goal + " XP.") : "nenhum XP.");
      },

      // ---- the units and their maps ----
      unitsTitle: "Unidades",
      unitsHint: "Toque em uma unidade para ver o mapa dos tópicos dela, módulo por módulo.",
      nOfTopics: function (n, of) { return n + " de " + of + " tópicos"; },
      reviewsToday: function (n) { return n + (n === 1 ? " revisão" : " revisões") + " para hoje"; },
      unitN: function (n) { return "Unidade " + n; },
      unitNamed: function (title) { return "Unidade " + title; },
      moduleN: function (n) { return "Módulo " + n; },
      unitMap: "Mapa da unidade",
      unitMapHint: "Toque em um tópico para ver os detalhes. As setas mostram o que é preciso aprender antes dentro de cada módulo. As aulas aparecem nas suas tarefas, na página inicial.",
      backToUnits: "Voltar às unidades",
      learned: "Aprendido", available: "Disponível", locked: "Bloqueado",
      reviewDueToday: "Revisão hoje",
      reviewWhen: function (when) { return "Revisão " + when; },
      lessonOpen: "Aula disponível", lessonLater: "A aula volta depois",
      // where a set of mixed problems stands, under the map of its module or unit
      mixedOfUnit: "Problemas mistos da unidade",
      setDone: function (best, take) { return "concluídos, " + best + " de " + take + " certas"; },
      setOpen: "disponíveis nas tarefas",
      setKnown: "não é preciso fazer: o teste de nivelamento marcou todos os tópicos",
      setBack: function (when) { return "voltam " + when; },
      missing: function (list) { return "falta aprender " + list; },
      setAfterModuleSets: "abrem depois dos problemas mistos de cada módulo",
      setWhenUnit: "abrem quando a unidade estiver aprendida",
      setWhenModule: "abrem quando o módulo estiver aprendido",
      // the details of a topic
      status: "Situação", ready: "Pronto para aprender", lessonStopped: "A aula foi interrompida e volta depois",
      lockedMissing: function (list) { return "Bloqueado: falta aprender " + list; },
      nextReview: "Próxima revisão", noReviewPlaced: "Nenhuma: marcado pelo teste de nivelamento",
      reviewLevel: function (when, level) { return when + ", nível " + level; },
      needs: "Precisa de", needsNothing: "Nada. É um dos pontos de partida do curso",
      alsoExercises: "Ao praticar, também revisa",
      shareOfReview: function (name, weight) { return name + " (" + weight + " de uma revisão)"; },
      lessonParts: "Partes da aula",

      // ---- the graph of the course ----
      graphTitle: "Grafo do curso", learning: "Aprendendo", stillLocked: "Ainda bloqueado",
      graphLearned: function (n, of) { return "<b>" + n + "</b> de " + of + " aprendidos"; },
      graphLearning: function (n) { return "<b>" + n + "</b> aprendendo"; },
      graphOpen: function (n) { return "<b>" + n + "</b> " + (n === 1 ? "disponível" : "disponíveis"); },
      zoom: "Zoom", zoomOut: "Afastar", zoomIn: "Aproximar", seeAll: "Ver tudo",
      graphHint: "Toque em um tópico para ver o nome dele, o que vem antes dele e o que ele abre. Aproxime com o botão + para ler os nomes de todos.",

      // ---- a lesson ----
      aboutMinutes: function (minutes) { return "Cerca de " + minutes + " minutos"; },
      startLesson: "Começar a aula", practice: "Praticar", seeExample: "Rever o exemplo resolvido",
      partOf: function (a, n) { return "Parte " + a + " de " + n; },
      partQuestion: function (part, n) { return "Parte " + part + ", questão " + n; },
      inARow: function (need) { return need + " seguidas para avançar"; },
      stepPassed: "Duas seguidas. Esta parte está concluída.", lessonPassed: "Duas seguidas. A aula está concluída.",
      goToPart: function (n) { return "Ir para a parte " + n; },
      oneMore: "Falta mais um acerto seguido para concluir esta parte.",
      seeSolutionNext: "Veja a resolução. A próxima questão é do mesmo tipo.",
      lessonDone: "Aula concluída",
      stepFailedTitle: "Esta parte ainda não ficou firme",
      stepFailedText: function (title) { return "Você não chegou a dois acertos seguidos em “" + title + "”. Isso é normal. A aula volta amanhã, a partir desta parte."; },
      willReview: function (names) { return "Antes disso, você vai revisar: " + names + "."; },

      // ---- a review ----
      reviewDone: "Revisão concluída",
      nextReviewIs: function (when) { return "Próxima revisão: " + when + "."; },
      noMoreReviews: "Este tópico veio do teste de nivelamento e não tem outras revisões marcadas.",
      reviewQuestion: function (n) { return "Revisão, questão " + n; },
      rightOnes: "acertos",
      reviewPassed: "Três acertos. A revisão está concluída.",
      rightLeft: function (n) { return n === 1 ? "Falta 1 acerto." : "Faltam " + n + " acertos."; },
      reviewFailedTitle: "Esta revisão não passou",
      reviewBackToLesson: function (title) { return "“" + title + "” tinha sido marcado como aprendido pelo teste de nivelamento. Como a revisão não passou, ele volta a ser uma aula, que você encontra nas suas tarefas."; },
      reviewTomorrow: function (title) { return "“" + title + "” volta amanhã para você tentar de novo."; },

      // ---- the placement test ----
      // how long the test gets for someone who knows nearly everything; a course may give its own number in `words`
      placementMany: "responde bem mais",
      placementIntro: function (topics, many, xp) {
        return [
          "O teste não pergunta sobre todos os " + topics + " tópicos: cada resposta decide vários de uma vez. Quanto mais você já sabe, mais questões ele tem. Quem está começando responde poucas, e quem já sabe quase tudo " + many + ". Você pode parar quando quiser, e o que ficar sem decidir vira aula.",
          "Sem tempo, sem exemplos e sem resolução. Cada resposta certa vale " + xp + " XP.",
          "Você pode sair e continuar depois, até em outro dia: o teste fica guardado na questão em que você parou.",
          "Um tópico conta como aprendido quando você acerta as duas questões dele. Os tópicos que vêm antes dele no mapa também contam, sem pergunta.",
          "Se você errar, ou escolher \"Não sei\", o teste deixa de lado esse tópico e os que dependem dele. Eles ficam como aulas.",
          "Se não souber, escolha \"Não sei\". Chutar faz você pular aulas de que precisa.",
          "O que o teste marcar como aprendido não volta em revisões, e os problemas mistos de um módulo marcado por inteiro não são oferecidos: o curso considera que você já sabe. Se mais tarde um erro seu apontar para um desses tópicos, ele volta em uma revisão. Se essa revisão não passar, o tópico vira uma aula."
        ];
      },
      startTest: "Começar o teste", dontKnow: "Não sei",
      topicsDecided: function (n, of) { return n + " de " + of + " tópicos decididos"; },
      placementQuestion: function (n) { return "Nivelamento, questão " + n; },
      stopTest: "Parar o teste aqui",
      stopTestText: "Os tópicos que o teste ainda não decidiu ficam como aulas. O que você já acertou continua valendo.",
      stopAndSee: "Parar e ver o resultado",
      placementDone: "Nivelamento concluído",
      youKnow: function (n, of) { return "Você já sabe " + n + " de " + of + " tópicos"; },
      fromStart: "Você começa do início do curso",
      learnedPerUnit: "Tópicos aprendidos em cada unidade:",
      noReviewsForThem: "Eles não entram nas revisões, e os problemas mistos de um módulo marcado por inteiro não são oferecidos: o curso considera que você já sabe.",
      firstLesson: function (title) { return "Sua primeira aula: " + title + "."; },

      // ---- the study timer ----
      timerStart: "Iniciar o cronômetro de estudo:", timerPause: "Pausar o cronômetro de estudo:", timerAgain: "Cronômetro de estudo concluído. Recomeçar:",
      timerDone: function (min) { return min + " min"; },
      timerReset: "Zerar",

      // ---- the log ----
      logTitle: "Registro", logTitleOf: function (name) { return "Registro de " + name; },
      logWhose: "De quem é o registro", logYou: "Você", studentN: function (n) { return "Aluno " + n; }, logFromCode: "Aberto por código",
      shortDate: function (d, month, year) { return d + " " + month.slice(0, 3) + (year ? " " + year : ""); },
      logStudyDays: function (n) { return "<b>" + n + "</b> " + (n === 1 ? "dia de estudo" : "dias de estudo"); },
      logTimed: function (h, min) { return "<b>" + (h ? h + " h " : "") + min + " min</b> no cronômetro"; },
      logLast: function (when) { return "Última atividade: " + when + "."; },
      logPlaceNone: "Teste de nivelamento: não feito.",
      logPlaceRunning: function (q, n, of) { return "Teste de nivelamento: em andamento, com " + (q === 1 ? "1 questão respondida" : q + " questões respondidas") + " e " + n + " de " + of + " tópicos decididos."; },
      logPlaceDone: function (when, n) { return "Teste de nivelamento: feito" + (when ? " em " + when : "") + ", com " + (n === 1 ? "1 tópico marcado" : n + " tópicos marcados") + " como aprendido" + (n === 1 ? "" : "s") + "."; },
      logShared: "Quem compartilhou este curso com você pode ver este registro.",
      logUnits: "Por unidade", logUnit: "Unidade", logLearnedCol: "Aprendidos", logByTest: "Pelo teste",
      logByDay: "Por dia", logDay: "Dia", logRight: "Acertos", logDid: "O que fez", logNoDays: "Nada registrado ainda.",
      // h: what was done on one day, as kept by the engine (see S.hist in engine.js)
      logParts: function (h) {
        var out = [];
        function add(n, one, many) { if (n) out.push(n + " " + (n === 1 ? one : many)); }
        if (h[7]) out.push(Math.max(1, Math.round(h[7] / 60)) + " min no cronômetro");
        add(h[6], "questão do teste", "questões do teste");
        add(h[2], "aula", "aulas"); add(h[3], "revisão", "revisões"); add(h[4], "quiz", "quizzes");
        add(h[5], "conjunto de problemas mistos", "conjuntos de problemas mistos");
        return out.join(", ");
      },
      logWrong: "Respostas erradas", logWrongNone: "Nenhuma resposta errada registrada.",
      logWrongShown: function (n, of) { return n === of ? (of === 1 ? "1 resposta, com a questão, o que foi marcado e a resolução." : "As " + of + " mais recentes, cada uma com a questão, o que foi marcado e a resolução.") : "As " + n + " mais recentes de " + of + ", cada uma com a questão, o que foi marcado e a resolução."; },
      logShowAll: function (n) { return "Mostrar as " + n; },
      logChose: function (letter) { return "marcou " + letter; }, logDontKnow: "respondeu “Não sei”",
      logOwnerHint: "O registro de quem estuda pelo seu link aparece aqui quando a pessoa abre a página com permissão para gravar dados nela. Quem não tem essa permissão pode enviar o registro por código.",
      logRefresh: "Atualizar a lista de alunos",
      logCodeTitle: "Enviar ou abrir um registro por código",
      logCodeSend: "Para mostrar este registro a outra pessoa, gere o código, copie e envie a ela. Ela cola o código nesta mesma aba, na página dela.",
      logCodeMake: "Gerar código", logCodeCopy: "Copiar", logCodeCopied: "Copiado.", logCodeLabel: "Código deste registro",
      logCodeOpenText: "Para ver o registro de outra pessoa, cole aqui o código que ela enviou.",
      logCodeInLabel: "Código recebido", logCodeOpen: "Abrir registro", logCodeBad: "Este código não é um registro deste curso.",

      // ---- quizzes and mixed problems ----
      quizIntro: function (n, minutes) {
        return [
          n + " questões, uma de cada vez. Não dá para voltar.",
          "Tempo: " + minutes + " minutos.",
          "Sem exemplos e sem resolução durante o quiz. As resoluções aparecem no fim.",
          "Uma questão errada marca uma revisão daquele tópico para hoje."
        ];
      },
      startQuiz: "Começar o quiz",
      // why a mixed problem is different from a lesson question; a course may say more in its `words`
      mixedFind: "Cada questão usa dois ou mais tópicos que você já aprendeu, e não diz quais. Descobrir o caminho faz parte da questão.",
      setIntro: function (n, minutes, pass, ofModule, find) {
        return [
          n + " questões, uma de cada vez. Não dá para voltar.",
          "Tempo: " + minutes + " minutos.",
          find,
          "Sem exemplos e sem resolução durante as questões. As resoluções aparecem no fim.",
          "Com " + pass + " ou mais certas, os problemas mistos " + (ofModule ? "do módulo" : "da unidade") + " ficam concluídos. Com menos, eles voltam amanhã com outras questões.",
          "Uma questão errada marca para hoje uma revisão dos tópicos que ela usa."
        ];
      },
      start: "Começar",
      namedQuestion: function (name, n) { return name + ", questão " + n; },
      confirmNext: "Confirmar e seguir", confirmEnd: "Confirmar e terminar",
      noAnswer: "sem resposta", quizDone: "Quiz concluído", mixedDone: "Problemas mistos concluídos",
      rightOf: function (right, n) { return right + " de " + n + " questões certas"; },
      setNeed: function (need) { return "Para concluir são " + need + " certas. Os problemas mistos voltam amanhã, com outras questões."; },
      reviewMarked: function (names) { return "Revisão marcada para hoje: " + names + "."; }
    },

    fig: {
      step: function (n) { return "Passo " + n + "."; },
      // number line: the texts arrive as written numbers; null means "goes on past the arrow"
      // ticks: { gap, between } when only some ticks carry a number: what the eye sees, not the value of a tick
      numberLine: function (from, to, said, ticks) {
        return "Reta numérica de " + from + " a " + to +
          (ticks ? ", números escritos de " + ticks.gap + " em " + ticks.gap + ", com " + ticks.between + (ticks.between === 1 ? " traço sem número" : " traços sem número") + " entre um número e o seguinte" : "") +
          (said.length ? ", com " + said.join(", ") : "");
      },
      range: function (from, to, open) {
        return "trecho pintado " + (from == null ? "até " + to : to == null ? "a partir de " + from : "de " + from + " a " + to) +
          (open ? ", sem incluir a ponta" : ", incluindo a ponta");
      },
      mark: function (label, at) { return (label ? label + " em " : "ponto em ") + at; },
      dots: function (list) { return "um ponto para cada valor: " + list; },
      pin: function (label, at) { return (label || "apoio") + " em " + at; },
      // charts
      barChart: "Gráfico de barras", columnChart: "Gráfico de colunas", lineChart: "Gráfico de linhas", pieChart: "Gráfico de setores",
      axis: function (name) { return "Eixo: " + name; },
      // b: { label, wholes, parts, used, groups: [{ n, name, off }] or null, each, total }
      strip: function (b) {
        return (b.label != null ? b.label + ": " : "") + (b.wholes > 1 ? b.wholes + " tiras de " + b.parts + " partes iguais" : "tira de " + b.parts + " partes iguais") +
          (b.groups ? ", " + b.groups.map(function (g) { return g.n + (g.n === 1 ? " parte" : " partes") + (g.name != null ? " " + g.name : g.off ? " sem pintar" : " pintadas"); }).join(", ") :
            ", " + b.used + (b.used === 1 ? " pintada" : " pintadas")) +
          (b.each != null ? ", cada parte " + b.each : "") + (b.total != null ? ", a tira inteira " + b.total : "");
      },
      // g: { dots, total, cols, groups: [{ n, name }], labels: [..] or null }
      grid: function (g) {
        return (g.dots ? "Grupo de " + g.total + " objetos" : "Malha de " + g.total + " quadradinhos iguais, " + g.cols + " por linha") + ": " +
          g.groups.map(function (x) { return x.n + (x.name != null ? " " + x.name : x.n === 1 ? " pintado" : " pintados"); }).join(", ") +
          (g.labels ? ". Escritos neles, na ordem: " + g.labels.join(", ") : "");
      },
      // r: { wl, hl, grid: [columns, rows] or null, inside }
      rect: function (r) {
        if (r.split) return "Retângulo" + (r.hl != null ? " de altura " + r.hl : "") + ", com a base dividida em " + r.split.length + " partes: " +
          r.split.map(function (n, j) { var w = Array.isArray(r.wl) ? r.wl[j] : null, i = Array.isArray(r.inside) ? r.inside[j] : null; return (w || n) + (i ? " (dentro: " + i + ")" : ""); }).join("; ") +
          (r.wl != null && !Array.isArray(r.wl) ? ". Base inteira: " + r.wl : "") + (r.inside != null && !Array.isArray(r.inside) ? ". Dentro: " + r.inside : "");
        return "Retângulo" + (r.wl != null ? " de base " + r.wl : "") + (r.hl != null ? (r.wl != null ? " e" : " de") + " altura " + r.hl : "") +
          (r.grid ? ", dividido em " + r.grid[0] + " colunas e " + r.grid[1] + " linhas de quadradinhos" : "") + (r.inside != null ? ". Dentro: " + r.inside : "");
      },
      // b: { al, bl, cl, cubes, a, b, c }
      block: function (b) {
        return "Bloco retangular" + (b.al != null ? " de largura " + b.al : "") + (b.bl != null ? ", profundidade " + b.bl : "") + (b.cl != null ? ", altura " + b.cl : "") +
          (b.cubes ? ", dividido em cubinhos: " + b.a + " na largura, " + b.b + " na profundidade e " + b.c + " na altura" : "");
      },
      // levels: [{ head, names: [..] }]
      tree: function (levels, leaves) {
        return "Árvore de possibilidades. " + levels.map(function (l) { return (l.head != null ? l.head + ": " : "") + l.names.join(", "); }).join(". ") + ". Ao todo, " + leaves + " caminhos.";
      },
      // a sum set out in columns. c: { op, nums: [written numbers], result: written or null, part: digits found so far or null }
      column: function (c) {
        var word = { "+": " mais ", "−": " menos ", "×": " vezes " }[c.op];
        return "Conta armada: " + c.nums.join(word) + (c.result != null ? ", resultado " + c.result : c.part != null ? ", feita em parte: últimos algarismos " + c.part : ", ainda sem o resultado");
      },
      // a polygon. p: { sides: [{ way, label, from, to }], corners: [{ name, angle, right }], extra: [{ label, right, way, from, to }] (from, to: a corner name, a corner number, or null), inside }
      // way: "right", "left", "up", "down" or "slanted", the direction the side is drawn in
      polygon: function (p) {
        var n = p.sides.length, kind = n === 3 ? "Triângulo" : n === 4 ? "Quadrilátero" : "Polígono de " + n + " lados";
        var way = { right: "para a direita", left: "para a esquerda", up: "para cima", down: "para baixo", slanted: "inclinado" };
        var sides = p.sides.map(function (s, i) { return (s.from != null && s.to != null ? s.from + s.to : (i + 1) + "º") + " " + way[s.way] + (s.label != null ? ", " + s.label : ", sem medida escrita"); }).join("; ");
        var corners = p.corners.map(function (c, i) { return c.right || c.angle != null ? (c.name != null ? "em " + c.name : "no " + (i + 1) + "º canto") + ", " + (c.right ? "ângulo reto" + (c.angle != null ? " (" + c.angle + ")" : "") : c.angle) : null; }).filter(Boolean).join("; ");
        function at(c) { return typeof c === "number" ? c + "º canto" : c; }
        var extra = p.extra.map(function (e) { return "linha tracejada " + way[e.way] + (e.from != null ? ", do " + (typeof e.from === "number" ? "" : "ponto ") + at(e.from) : "") + (e.to != null ? ", até o " + (typeof e.to === "number" ? "" : "ponto ") + at(e.to) : "") + (e.label != null ? ", " + e.label : "") + (e.right ? ", que termina em ângulo reto com um lado" : ""); }).join("; ");
        return kind + ". Lados, em ordem a partir do primeiro canto: " + sides + "." + (corners ? " Ângulos marcados: " + corners + "." : "") + (extra ? " Também desenhado: " + extra + "." : "") + (p.inside != null ? " No meio: " + p.inside + "." : "");
      },
      // rays from one point. a: { rays: [degrees], names, vertex, angles: [{ from, to, label, right }], lines: [[i, j]] } (rays counted from 1)
      angles: function (a) {
        function ray(i) { return a.names && a.names[i - 1] != null ? "semirreta " + a.names[i - 1] : i + "ª semirreta"; }
        return a.rays.length + " semirretas saem de um mesmo ponto" + (a.vertex != null ? " " + a.vertex : "") + ", numeradas no sentido anti-horário." +
          a.lines.map(function (l) { return " A " + ray(l[0]) + " e a " + ray(l[1]) + " formam uma reta."; }).join("") +
          a.angles.map(function (x) { return " Ângulo da " + ray(x.from) + " até a " + ray(x.to) + ": " + (x.right ? "reto" + (x.label ? " (" + x.label + ")" : "") : x.label) + "."; }).join("");
      },
      // two parallel lines and a line that cuts them. p: { names: [upper, lower, cutting], angles: [{ n: 1 to 8, label }] }
      parallels: function (p) {
        var where = ["acima da paralela, à esquerda da transversal", "acima da paralela, à direita da transversal", "abaixo da paralela, à esquerda da transversal", "abaixo da paralela, à direita da transversal"];
        return "Duas retas paralelas" + (p.names[0] != null && p.names[1] != null ? ", " + p.names[0] + " em cima e " + p.names[1] + " embaixo" : "") + ", cortadas por uma transversal" + (p.names[2] != null ? " " + p.names[2] : "") + "." +
          p.angles.map(function (x) { return " No cruzamento " + (x.n <= 4 ? "de cima" : "de baixo") + ", " + where[(x.n - 1) % 4] + ": " + x.label + "."; }).join("");
      },
      // c: { part: 1, 0.5 or 0.25, r, d, center }
      circle: function (c) {
        return (c.part === 0.5 ? "Meio círculo" : c.part === 0.25 ? "Um quarto de círculo" : "Círculo") + (c.center != null ? " de centro " + c.center : "") + (c.r != null ? ", raio: " + c.r : "") + (c.d != null ? ", diâmetro: " + c.d : "");
      },
      // c: { r, d, h }
      cylinder: function (c) {
        return "Cilindro em pé" + (c.r != null ? ", raio da base: " + c.r : "") + (c.d != null ? ", diâmetro da base: " + c.d : "") + (c.h != null ? ", altura: " + c.h : "");
      },
      // circles that overlap. v: { names: [2 or 3], regions: { a, b, c, ab, ac, bc, abc, out }, box }
      venn: function (v) {
        var N = v.names, R = v.regions, out = [], three = N.length === 3;
        function add(key, text) { if (R[key] != null) out.push(text + ": " + R[key]); }
        add("a", "só " + N[0]); add("b", "só " + N[1]); if (three) add("c", "só " + N[2]);
        add("ab", N[0] + " e " + N[1] + (three ? ", sem " + N[2] : ""));
        if (three) { add("ac", N[0] + " e " + N[2] + ", sem " + N[1]); add("bc", N[1] + " e " + N[2] + ", sem " + N[0]); add("abc", "os três ao mesmo tempo"); }
        add("out", three ? "fora dos três" : "fora dos dois");
        return "Diagrama de " + (three ? "três" : "dois") + " círculos que se cruzam: " + N.join(", ") + (v.box ? ", dentro de um retângulo" : "") + "." + (out.length ? " Em cada região: " + out.join("; ") + "." : "");
      },
      // how groups stand to each other. e: { rel, names, dot: { at, name } or null }
      euler: function (e) {
        var N = e.names, t = {
          "in": "o grupo " + N[0] + " está todo dentro do grupo " + N[1],
          cross: "os grupos " + N[0] + " e " + N[1] + " se cruzam: têm uma parte comum e cada um tem uma parte fora do outro",
          apart: "os grupos " + N[0] + " e " + N[1] + " estão separados, sem parte comum",
          chain: "o grupo " + N[0] + " está todo dentro do grupo " + N[1] + ", e o grupo " + N[1] + " está todo dentro do grupo " + N[2],
          "in-apart": "o grupo " + N[0] + " está todo dentro do grupo " + N[1] + ", e o grupo " + N[2] + " está separado dos dois",
          "two-in": "os grupos " + N[0] + " e " + N[1] + " estão separados um do outro, e os dois estão dentro do grupo " + N[2] }[e.rel];
        var where = { a: "dentro de " + N[0], b: e.rel === "apart" ? "dentro de " + N[1] : "dentro de " + N[1] + " e fora de " + N[0], ab: "na parte comum dos dois", out: "fora dos dois" };
        return "Diagrama de grupos: " + t + "." + (e.dot ? " Um ponto" + (e.dot.name != null ? ", " + e.dot.name + "," : "") + " está " + where[e.dot.at] + "." : "");
      },
      // a row of figures. list: [{ kind: a figure name, "text", "unknown" or "gap", on, text, label }]
      shapes: function (list) {
        var names = { tri: "triângulo", sq: "quadrado", circ: "círculo", pent: "pentágono", hex: "hexágono", star: "estrela", diam: "losango", cross: "cruz", up: "seta para cima", right: "seta para a direita", down: "seta para baixo", left: "seta para a esquerda",
          ne: "seta para cima e para a direita", se: "seta para baixo e para a direita", sw: "seta para baixo e para a esquerda", nw: "seta para cima e para a esquerda" };
        function paint(x) { var fem = !/^(tri|sq|circ|pent|hex|diam)$/.test(x.kind); return x.on ? (fem ? " pintada" : " pintado") : (fem ? " branca" : " branco"); }
        return "Sequência de figuras, em ordem: " + list.map(function (x) {
          var t = x.kind === "gap" ? "figuras não mostradas" : x.kind === "unknown" ? "figura a descobrir" : x.kind === "text" ? x.text : names[x.kind] + paint(x);
          return (x.label != null ? x.label + ": " : "") + t;
        }).join("; ") + ".";
      },
      // figures made of small squares. figs: [{ label, rows: ["x.", "xx"] }]: "x" painted square, "o" white square, "@" ball, "." nothing
      tiles: function (figs) {
        var w = { x: "pintado", o: "branco", "@": "bola", ".": "vazio" };
        return "Figuras feitas de quadradinhos, lado a lado. " + figs.map(function (f, k) {
          return (f.label != null ? f.label : "Figura " + (k + 1)) + ": " + f.rows.map(function (r, j) { return "linha " + (j + 1) + ": " + r.split("").map(function (ch) { return w[ch] || "vazio"; }).join(", "); }).join("; ");
        }).join(". ") + ".";
      },
      // a long division. d: { a, b, quotient: written, its first digits or null, rest: written or null, whole }
      division: function (d) {
        return "Divisão na chave: " + d.a + " dividido por " + d.b + (d.whole ? ", quociente " + d.quotient + ", resto " + d.rest : d.quotient != null ? ", feita em parte: primeiros algarismos do quociente " + d.quotient : ", ainda sem o quociente");
      }
    }
  };
})(typeof MA !== "undefined" ? MA : global.MA);
