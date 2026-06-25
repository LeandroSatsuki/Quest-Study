"use client";

import { useEffect, useMemo, useState } from "react";

type ModuleId = "fundamentos" | "logica" | "funcoes" | "dom";
type ExerciseKind = "choice" | "text" | "code";
type Tone = "success" | "warning" | "reward";

type ModuleDef = {
  id: ModuleId;
  title: string;
  summary: string;
  lessons: string[];
  unlockHint: string;
};

type Exercise = {
  id: string;
  moduleId: ModuleId;
  kind: ExerciseKind;
  title: string;
  prompt: string;
  rewardXp: number;
  rewardCoins: number;
  explanation: string;
  options?: string[];
  answerIndex?: number;
  acceptedAnswers?: string[];
  starterCode?: string;
  placeholder?: string;
};

type Activity = {
  id: string;
  title: string;
  detail: string;
  xp: number;
  coins: number;
  tone: Tone;
  moduleId: ModuleId;
};

type LastResult = {
  title: string;
  detail: string;
  tone: Tone;
};

type PersistedState = {
  xp: number;
  coins: number;
  energy: number;
  streak: number;
  moduleProgress: Record<ModuleId, number>;
  completedExercises: string[];
  drafts: Record<string, string>;
  activityFeed: Activity[];
  lastResult: LastResult | null;
  dailyClaimed: boolean;
  selectedModuleId: ModuleId;
  selectedExerciseId: string;
  lastActiveDay: string;
};

const STORAGE_KEY = "quest-study-v1-core";
const MAX_ENERGY = 6;
const MODULES: ModuleDef[] = [
  {
    id: "fundamentos",
    title: "Fundamentos",
    summary: "Variáveis, valores e leitura básica do código.",
    lessons: ["variáveis", "tipos", "const e let"],
    unlockHint: "Conclua o primeiro módulo para liberar lógica.",
  },
  {
    id: "logica",
    title: "Lógica",
    summary: "Condições, comparações e decisões simples.",
    lessons: ["if", "comparadores", "fluxo"],
    unlockHint: "Conclua lógica para abrir funções.",
  },
  {
    id: "funcoes",
    title: "Funções",
    summary: "Entrada, saída e composição de pequenas rotinas.",
    lessons: ["return", "parâmetros", "função flecha"],
    unlockHint: "Conclua funções para abrir DOM.",
  },
  {
    id: "dom",
    title: "DOM",
    summary: "Selecionar elementos, ouvir eventos e atualizar a tela.",
    lessons: ["querySelector", "addEventListener", "render"],
    unlockHint: "Domínio final para a v1.",
  },
] as const;

const EXERCISES: Exercise[] = [
  {
    id: "fund-1",
    moduleId: "fundamentos",
    kind: "choice",
    title: "Tarefa 1 · Fundamentos",
    prompt: "Qual palavra-chave cria uma variável cujo valor não deve ser reatribuído?",
    options: ["const", "switch", "static", "var"],
    answerIndex: 0,
    rewardXp: 18,
    rewardCoins: 6,
    explanation: "`const` fixa a referência da variável. É a base para começar com segurança.",
  },
  {
    id: "fund-2",
    moduleId: "fundamentos",
    kind: "text",
    title: "Tarefa 2 · Fundamentos",
    prompt: "Digite a palavra usada para devolver um resultado em uma função.",
    placeholder: "ex.: return",
    acceptedAnswers: ["return"],
    rewardXp: 22,
    rewardCoins: 8,
    explanation: "`return` encerra a função e entrega o resultado para quem chamou.",
  },
  {
    id: "log-1",
    moduleId: "logica",
    kind: "choice",
    title: "Tarefa 3 · Lógica",
    prompt: "Qual operador compara igualdade estrita em JavaScript?",
    options: ["=", "==", "===", "=>"],
    answerIndex: 2,
    rewardXp: 20,
    rewardCoins: 7,
    explanation: "`===` compara valor e tipo. É o padrão mais seguro para lógica.",
  },
  {
    id: "log-2",
    moduleId: "logica",
    kind: "code",
    title: "Tarefa 4 · Lógica",
    prompt: "Complete a função para devolver `true` quando `n` for maior que 10.",
    starterCode: `function maiorQueDez(n) {
  // complete
}`,
    acceptedAnswers: [
      "function maiorQueDez(n) { return n > 10; }",
      "function maiorQueDez(n){return n > 10;}",
      "const maiorQueDez = (n) => n > 10",
      "const maiorQueDez=(n)=>n>10",
    ],
    rewardXp: 28,
    rewardCoins: 10,
    explanation: "A função deve retornar uma comparação booleana direta.",
  },
  {
    id: "func-1",
    moduleId: "funcoes",
    kind: "choice",
    title: "Tarefa 5 · Funções",
    prompt: "O que `map` faz em um array?",
    options: [
      "Apaga o array original",
      "Cria um novo array transformado",
      "Ordena o array automaticamente",
      "Converte array em objeto",
    ],
    answerIndex: 1,
    rewardXp: 22,
    rewardCoins: 8,
    explanation: "`map` devolve um novo array, mantendo o original intacto.",
  },
  {
    id: "func-2",
    moduleId: "funcoes",
    kind: "text",
    title: "Tarefa 6 · Funções",
    prompt: "Digite a palavra-chave usada quando você quer devolver um valor de uma função.",
    placeholder: "ex.: return",
    acceptedAnswers: ["return"],
    rewardXp: 24,
    rewardCoins: 9,
    explanation: "Sem `return`, a função não entrega o resultado para o restante do programa.",
  },
  {
    id: "dom-1",
    moduleId: "dom",
    kind: "choice",
    title: "Tarefa 7 · DOM",
    prompt: "Qual método seleciona apenas um elemento na página?",
    options: ["querySelector", "getElements", "selectOne", "findNode"],
    answerIndex: 0,
    rewardXp: 24,
    rewardCoins: 9,
    explanation: "`querySelector` devolve o primeiro elemento compatível com o seletor.",
  },
  {
    id: "dom-2",
    moduleId: "dom",
    kind: "code",
    title: "Tarefa 8 · DOM",
    prompt: "Escreva a chamada que registra um clique no botão `play`.",
    starterCode: `play.addEventListener('click', () => {
  // ação
});`,
    acceptedAnswers: [
      "play.addEventListener('click', () => {});",
      'play.addEventListener("click", () => {});',
      "play.addEventListener('click', function () {});",
      'play.addEventListener("click", function () {});',
    ],
    rewardXp: 30,
    rewardCoins: 12,
    explanation: "O evento `click` é ligado ao elemento com `addEventListener`.",
  },
];

const MODULE_STEPS = MODULES.reduce<Record<ModuleId, number>>((acc, module) => {
  const count = EXERCISES.filter((exercise) => exercise.moduleId === module.id).length;
  acc[module.id] = Math.round(100 / Math.max(count, 1));
  return acc;
}, { fundamentos: 0, logica: 0, funcoes: 0, dom: 0 });

function createInitialState(): PersistedState {
  return {
    xp: 0,
    coins: 0,
    energy: MAX_ENERGY,
    streak: 0,
    moduleProgress: { fundamentos: 0, logica: 0, funcoes: 0, dom: 0 },
    completedExercises: [],
    drafts: {},
    activityFeed: [],
    lastResult: null,
    dailyClaimed: false,
    selectedModuleId: "fundamentos",
    selectedExerciseId: EXERCISES[0]?.id ?? "",
    lastActiveDay: "",
  };
}

function loadInitialState(): PersistedState {
  if (typeof window === "undefined") {
    return createInitialState();
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();

    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    const modules = parsed.moduleProgress ?? createInitialState().moduleProgress;
    const drafts = (parsed.drafts ?? {}) as Record<string, string>;
    const feed = Array.isArray(parsed.activityFeed) ? parsed.activityFeed.filter(Boolean) : [];

    const initial = createInitialState();
    return {
      xp: Number(parsed.xp ?? initial.xp),
      coins: Number(parsed.coins ?? initial.coins),
      energy: Number(parsed.energy ?? initial.energy),
      streak: Number(parsed.streak ?? initial.streak),
      moduleProgress: {
        fundamentos: Number(modules.fundamentos ?? 0),
        logica: Number(modules.logica ?? 0),
        funcoes: Number(modules.funcoes ?? 0),
        dom: Number(modules.dom ?? 0),
      },
      completedExercises: Array.isArray(parsed.completedExercises)
        ? parsed.completedExercises.filter((item): item is string => typeof item === "string")
        : initial.completedExercises,
      drafts,
      activityFeed: feed as Activity[],
      lastResult: parsed.lastResult ?? null,
      dailyClaimed: Boolean(parsed.dailyClaimed ?? initial.dailyClaimed),
      selectedModuleId: (parsed.selectedModuleId && MODULES.some((module) => module.id === parsed.selectedModuleId)
        ? parsed.selectedModuleId
        : initial.selectedModuleId) as ModuleId,
      selectedExerciseId: typeof parsed.selectedExerciseId === "string" ? parsed.selectedExerciseId : initial.selectedExerciseId,
      lastActiveDay: typeof parsed.lastActiveDay === "string" ? parsed.lastActiveDay : initial.lastActiveDay,
    };
  } catch {
    return createInitialState();
  }
}

function dayKey(date = new Date()) {
  return date.toISOString().slice(0, 10);
}

function dayToNumber(value: string) {
  return Number(new Date(`${value}T00:00:00Z`));
}

function normalize(value: string) {
  return value.toLowerCase().replace(/\s+/g, " ").trim();
}

function resolveAnswer(exercise: Exercise, draft: string) {
  if (exercise.kind === "choice") {
    return exercise.options?.[exercise.answerIndex ?? -1] === draft;
  }

  const compact = normalize(draft);
  const accepted = exercise.acceptedAnswers ?? [];
  return accepted.some((answer) => normalize(answer) === compact);
}

function nextExerciseAfter(currentId: string) {
  const currentIndex = EXERCISES.findIndex((exercise) => exercise.id === currentId);
  if (currentIndex === -1) return EXERCISES[0];
  return EXERCISES[currentIndex + 1] ?? EXERCISES[currentIndex];
}

function firstIncompleteExercise(state: PersistedState, moduleId?: ModuleId) {
  const pool = moduleId ? EXERCISES.filter((exercise) => exercise.moduleId === moduleId) : EXERCISES;
  return pool.find((exercise) => !state.completedExercises.includes(exercise.id)) ?? pool[0] ?? EXERCISES[0];
}

function completionCountByModule(moduleId: ModuleId, completed: string[]) {
  return EXERCISES.filter((exercise) => exercise.moduleId === moduleId && completed.includes(exercise.id)).length;
}

export function QuestStudyV1() {
  const [state, setState] = useState<PersistedState>(() => loadInitialState());

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const activeExercise = useMemo(
    () => EXERCISES.find((exercise) => exercise.id === state.selectedExerciseId) ?? EXERCISES[0],
    [state.selectedExerciseId],
  );

  const activeModule = useMemo(
    () => MODULES.find((module) => module.id === activeExercise.moduleId) ?? MODULES[0],
    [activeExercise.moduleId],
  );

  const currentDraft = state.drafts[activeExercise.id] ?? (activeExercise.kind === "code" ? activeExercise.starterCode ?? "" : "");

  const unlockedModules = useMemo(() => {
    return MODULES.map((module, index) => {
      if (index === 0) return true;
      const previous = MODULES[index - 1];
      return state.moduleProgress[previous.id] >= 100;
    });
  }, [state.moduleProgress]);

  const totalModulesDone = MODULES.filter((module) => state.moduleProgress[module.id] >= 100).length;
  const dailyProgress = Math.min(state.completedExercises.length, 3);
  const xpGoal = 200;
  const xpProgress = Math.min((state.xp / xpGoal) * 100, 100);

  const statusLabel = useMemo(() => {
    if (state.lastResult) return state.lastResult.detail;
    return "Escolha uma tarefa e veja o progresso reagir ao seu envio.";
  }, [state.lastResult]);

  function saveDraft(exerciseId: string, value: string) {
    setState((current) => ({
      ...current,
      drafts: { ...current.drafts, [exerciseId]: value },
    }));
  }

  function selectModule(moduleId: ModuleId) {
    const target = firstIncompleteExercise(state, moduleId);
    setState((current) => ({
      ...current,
      selectedModuleId: moduleId,
      selectedExerciseId: target.id,
      lastResult: { title: "Trilha trocada", detail: `Agora você está em ${MODULES.find((module) => module.id === moduleId)?.title}.`, tone: "reward" },
    }));
  }

  function handleSubmit() {
    const draft = state.drafts[activeExercise.id] ?? "";
    const isCorrect = resolveAnswer(activeExercise, draft);

    if (!isCorrect) {
      const nextEnergy = Math.max(0, state.energy - 1);
      const detail = activeExercise.kind === "choice"
        ? "A escolha não bateu. Tente de novo e observe o enunciado com calma."
        : "A resposta ainda não fechou. Revise o trecho e teste outra forma.";

      setState((current) => ({
        ...current,
        energy: nextEnergy,
        lastResult: { title: "Tentativa registrada", detail, tone: "warning" },
        activityFeed: [
          {
            id: crypto.randomUUID(),
            title: activeExercise.title,
            detail: "Tentativa sem conclusão. Energia -1.",
            xp: 0,
            coins: 0,
            tone: "warning" as Tone,
            moduleId: activeExercise.moduleId,
          },
          ...current.activityFeed,
        ].slice(0, 8),
      }));

      return;
    }

    const moduleStep = MODULE_STEPS[activeExercise.moduleId];
    const beforeComplete = state.completedExercises.includes(activeExercise.id);
    const today = dayKey();
    const streak = state.lastActiveDay === today
      ? state.streak
      : state.lastActiveDay && dayToNumber(today) - dayToNumber(state.lastActiveDay) === 1
        ? state.streak + 1
        : 1;

    const nextModuleProgress = Math.min(100, state.moduleProgress[activeExercise.moduleId] + moduleStep);
    const moduleCompleted = !beforeComplete && nextModuleProgress >= 100;
    const nextSelected = nextExerciseAfter(activeExercise.id);
    const nextEnergy = Math.max(0, state.energy - 1);
    const xpGain = activeExercise.rewardXp + (moduleCompleted ? 15 : 0);
    const coinGain = activeExercise.rewardCoins + (moduleCompleted ? 5 : 0);

    setState((current) => ({
      ...current,
      xp: current.xp + xpGain,
      coins: current.coins + coinGain,
      energy: nextEnergy,
      streak,
      moduleProgress: {
        ...current.moduleProgress,
        [activeExercise.moduleId]: nextModuleProgress,
      },
      completedExercises: beforeComplete
        ? current.completedExercises
        : [...current.completedExercises, activeExercise.id],
      drafts: {
        ...current.drafts,
        [activeExercise.id]: draft,
      },
      activityFeed: [
        {
          id: crypto.randomUUID(),
          title: activeExercise.title,
          detail: `+${xpGain} XP, +${coinGain} moedas e módulo em ${nextModuleProgress}%`,
          xp: xpGain,
          coins: coinGain,
          tone: "success" as Tone,
          moduleId: activeExercise.moduleId,
        },
        ...(moduleCompleted
          ? [
              {
                id: crypto.randomUUID(),
                title: `${activeExercise.moduleId.toUpperCase()} concluído`,
                detail: `Novo módulo desbloqueado: ${nextSelected.moduleId.toUpperCase()}.`,
                xp: 15,
                coins: 5,
                tone: "reward" as Tone,
                moduleId: activeExercise.moduleId,
              },
            ]
          : []),
        ...current.activityFeed,
      ].slice(0, 8),
      lastResult: {
        title: "Tarefa concluída",
        detail: `${activeExercise.explanation} Você ganhou ${xpGain} XP e avançou o módulo para ${nextModuleProgress}%.`,
        tone: "success" as Tone,
      },
      dailyClaimed: current.dailyClaimed,
      selectedModuleId: nextSelected.moduleId,
      selectedExerciseId: nextSelected.id,
      lastActiveDay: today,
    }));
  }

  function handleRest() {
    setState((current) => ({
      ...current,
      energy: Math.min(MAX_ENERGY, current.energy + 3),
      lastResult: { title: "Pausa aplicada", detail: "Energia recuperada para continuar a trilha.", tone: "reward" },
      activityFeed: [
        {
          id: crypto.randomUUID(),
          title: "Descanso estratégico",
          detail: "+3 de energia",
          xp: 0,
          coins: 0,
          tone: "reward" as Tone,
          moduleId: current.selectedModuleId,
        },
        ...current.activityFeed,
      ].slice(0, 8),
    }));
  }

  function claimDailyQuest() {
    if (state.completedExercises.length < 3 || state.dailyClaimed) return;

    setState((current) => ({
      ...current,
      xp: current.xp + 30,
      coins: current.coins + 12,
      dailyClaimed: true,
      lastResult: {
        title: "Missão diária concluída",
        detail: "Bônus entregue: +30 XP e +12 moedas.",
        tone: "reward" as Tone,
      },
      activityFeed: [
        {
          id: crypto.randomUUID(),
          title: "Missão diária",
          detail: "+30 XP e +12 moedas resgatados",
          xp: 30,
          coins: 12,
          tone: "reward" as Tone,
          moduleId: current.selectedModuleId,
        },
        ...current.activityFeed,
      ].slice(0, 8),
    }));
  }

  return (
    <main className="mx-auto min-h-screen w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <section className="panel pixel-border rounded-[1.4rem] p-5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl space-y-3">
            <span className="badge">Quest Study v1 · base limpa</span>
            <div>
              <h1 className="text-3xl leading-none sm:text-4xl lg:text-5xl">Quest Study com resultado por tarefa.</h1>
              <p className="mt-3 max-w-2xl text-sm leading-7 text-[color:var(--muted-foreground)] sm:text-base">
                Esta primeira versão foi desenhada para mostrar avanço real: cada exercício altera XP,
                domínio do módulo, energia e histórico. Não é uma checklist; é uma trilha jogável.
              </p>
            </div>
          </div>

          <div className="grid min-w-[18rem] grid-cols-2 gap-3 sm:min-w-[24rem]">
            {[
              ["XP", `${state.xp}`],
              ["Moedas", `${state.coins}`],
              ["Energia", `${state.energy}/${MAX_ENERGY}`],
              ["Streak", `${state.streak}`],
            ].map(([label, value]) => (
              <div key={label} className="rounded-[1rem] border border-white/10 bg-black/20 p-4">
                <div className="text-[0.7rem] uppercase tracking-[0.2em] text-[color:var(--muted-foreground)]">{label}</div>
                <div className="mt-1 text-2xl font-semibold text-white">{value}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mt-5 grid gap-4 lg:grid-cols-[0.9fr_1.2fr_0.9fr]">
        <aside className="space-y-4">
          <article className="panel rounded-[1.2rem] p-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-xl">Trilhas</h2>
              <span className="rounded-full bg-white/5 px-3 py-1 text-xs uppercase tracking-[0.2em] text-[color:var(--accent)]">
                {totalModulesDone}/{MODULES.length} concluídos
              </span>
            </div>
            <div className="mt-4 space-y-3">
              {MODULES.map((module) => {
                const percent = state.moduleProgress[module.id];
                const unlocked = unlockedModules[MODULES.findIndex((item) => item.id === module.id)];
                const moduleIndex = MODULES.findIndex((item) => item.id === module.id);
                const isActive = activeModule.id === module.id;
                return (
                  <button
                    key={module.id}
                    type="button"
                    onClick={() => unlocked && selectModule(module.id)}
                    className={`w-full rounded-[1rem] border p-4 text-left transition ${
                      isActive ? "border-[color:var(--primary)] bg-[rgba(124,227,255,0.08)]" : "border-white/10 bg-white/5 hover:bg-white/8"
                    } ${!unlocked ? "opacity-70" : ""}`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <div className="text-sm uppercase tracking-[0.18em] text-[color:var(--accent)]">{module.title}</div>
                        <p className="mt-1 text-xs leading-5 text-[color:var(--muted-foreground)]">{module.summary}</p>
                      </div>
                      <div className="text-right text-xs text-[color:var(--muted-foreground)]">
                        {unlocked ? `${percent}%` : "Bloqueado"}
                      </div>
                    </div>
                    <div className="mt-3 h-2 overflow-hidden rounded-full bg-black/30">
                      <div className="h-full rounded-full bg-[color:var(--primary)]" style={{ width: `${percent}%` }} />
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2 text-[0.7rem] uppercase tracking-[0.14em] text-[color:var(--muted-foreground)]">
                      {module.lessons.map((lesson) => (
                        <span key={lesson} className="rounded-full border border-white/10 bg-black/20 px-2 py-1">
                          {lesson}
                        </span>
                      ))}
                    </div>
                    {!unlocked && (
                      <p className="mt-3 text-[0.72rem] leading-5 text-[color:var(--muted-foreground)]">
                        {MODULES[moduleIndex - 1]?.unlockHint ?? module.unlockHint}
                      </p>
                    )}
                  </button>
                );
              })}
            </div>
          </article>

          <article className="panel rounded-[1.2rem] p-4">
            <h2 className="text-xl">Missão diária</h2>
            <p className="mt-2 text-sm leading-7 text-[color:var(--muted-foreground)]">
              Complete 3 tarefas para resgatar um bônus e deixar a sessão claramente mais valiosa.
            </p>
            <div className="mt-4 space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span>Progresso</span>
                <span>{dailyProgress}/3</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-black/30">
                <div className="h-full rounded-full bg-[color:var(--accent)]" style={{ width: `${(dailyProgress / 3) * 100}%` }} />
              </div>
            </div>
            <button
              type="button"
              onClick={claimDailyQuest}
              disabled={state.completedExercises.length < 3 || state.dailyClaimed}
              className="mt-4 w-full rounded-full border border-white/10 bg-white/5 px-4 py-3 text-sm font-semibold transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {state.dailyClaimed ? "Bônus já resgatado" : "Resgatar bônus diário"}
            </button>
          </article>
        </aside>

        <section className="space-y-4">
          <article className="panel rounded-[1.2rem] p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <span className="badge">{activeModule.title}</span>
                <h2 className="mt-3 text-2xl">{activeExercise.title}</h2>
                <p className="mt-2 text-sm leading-7 text-[color:var(--muted-foreground)]">{activeModule.summary}</p>
              </div>
              <div className="min-w-[12rem] rounded-[1rem] border border-white/10 bg-black/20 p-4 text-sm">
                <div className="text-xs uppercase tracking-[0.2em] text-[color:var(--muted-foreground)]">Status da sessão</div>
                <p className="mt-2 leading-6 text-white">{statusLabel}</p>
              </div>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              {[
                ["XP objetivo", `${state.xp}/${xpGoal}`],
                ["Domínio total", `${Math.round(xpProgress)}%`],
                ["Módulos abertos", `${totalModulesDone}`],
              ].map(([label, value]) => (
                <div key={label} className="rounded-[1rem] border border-white/10 bg-white/5 p-4">
                  <div className="text-[0.7rem] uppercase tracking-[0.2em] text-[color:var(--muted-foreground)]">{label}</div>
                  <div className="mt-2 text-xl font-semibold">{value}</div>
                </div>
              ))}
            </div>

            <div className="mt-4 h-2 overflow-hidden rounded-full bg-black/30">
              <div className="h-full rounded-full bg-[color:var(--primary)]" style={{ width: `${xpProgress}%` }} />
            </div>
          </article>

          <article className="panel rounded-[1.2rem] p-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="text-xl">Exercício jogável</h3>
                <p className="mt-1 text-sm leading-7 text-[color:var(--muted-foreground)]">
                  Responda aqui dentro e veja o ganho acontecer na hora.
                </p>
              </div>
              <div className="text-right text-xs uppercase tracking-[0.18em] text-[color:var(--muted-foreground)]">
                {activeExercise.kind}
              </div>
            </div>

            <div className="mt-4 rounded-[1rem] border border-white/10 bg-black/20 p-4">
              <p className="text-sm leading-7 text-white">{activeExercise.prompt}</p>
              {activeExercise.kind === "choice" && activeExercise.options && (
                <div className="mt-4 grid gap-2 sm:grid-cols-2">
                  {activeExercise.options.map((option) => {
                    const active = currentDraft === option;
                    return (
                      <button
                        key={option}
                        type="button"
                        onClick={() => saveDraft(activeExercise.id, option)}
                        className={`rounded-[0.9rem] border px-4 py-3 text-left text-sm transition ${
                          active ? "border-[color:var(--primary)] bg-[rgba(124,227,255,0.12)]" : "border-white/10 bg-white/5 hover:bg-white/10"
                        }`}
                      >
                        {option}
                      </button>
                    );
                  })}
                </div>
              )}

              {activeExercise.kind === "text" && (
                <textarea
                  value={currentDraft}
                  onChange={(event) => saveDraft(activeExercise.id, event.target.value)}
                  placeholder={activeExercise.placeholder}
                  className="mt-4 min-h-24 w-full rounded-[0.9rem] border border-white/10 bg-black/30 p-4 text-sm text-white outline-none placeholder:text-[color:var(--muted-foreground)] focus:border-[color:var(--primary)]"
                />
              )}

              {activeExercise.kind === "code" && (
                <textarea
                  value={currentDraft}
                  onChange={(event) => saveDraft(activeExercise.id, event.target.value)}
                  placeholder={activeExercise.placeholder ?? activeExercise.starterCode}
                  className="mt-4 min-h-40 w-full rounded-[0.9rem] border border-white/10 bg-[#07111f] p-4 font-mono text-sm text-[#d8f0ff] outline-none placeholder:text-[color:var(--muted-foreground)] focus:border-[color:var(--primary)]"
                />
              )}

              <div className="mt-4 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={handleSubmit}
                  className="rounded-full bg-[color:var(--primary)] px-5 py-3 text-sm font-semibold text-[color:var(--primary-foreground)] transition hover:brightness-110"
                >
                  Testar tarefa
                </button>
                <button
                  type="button"
                  onClick={handleRest}
                  className="rounded-full border border-white/10 bg-white/5 px-5 py-3 text-sm font-semibold transition hover:bg-white/10"
                >
                  Descansar +3 energia
                </button>
              </div>
            </div>
          </article>

          <article className="panel rounded-[1.2rem] p-5">
            <h3 className="text-xl">Resultado da última tarefa</h3>
            <div className="mt-4 rounded-[1rem] border border-white/10 bg-black/20 p-4">
              {state.lastResult ? (
                <>
                  <div className="text-sm uppercase tracking-[0.18em] text-[color:var(--accent)]">{state.lastResult.title}</div>
                  <p className="mt-2 text-sm leading-7 text-white">{state.lastResult.detail}</p>
                </>
              ) : (
                <p className="text-sm leading-7 text-[color:var(--muted-foreground)]">
                  Ainda não houve envio nesta sessão. Ao concluir uma tarefa, este bloco mostra o ganho e o impacto.
                </p>
              )}
            </div>
          </article>
        </section>

        <aside className="space-y-4">
          <article className="panel rounded-[1.2rem] p-4">
            <h2 className="text-xl">Fluxo de progresso</h2>
            <div className="mt-4 space-y-3">
              {MODULES.map((module) => {
                const percent = state.moduleProgress[module.id];
                const completed = completionCountByModule(module.id, state.completedExercises);
                const total = EXERCISES.filter((exercise) => exercise.moduleId === module.id).length;
                return (
                  <button
                    key={module.id}
                    type="button"
                    onClick={() => selectModule(module.id)}
                    className="w-full rounded-[1rem] border border-white/10 bg-white/5 p-4 text-left transition hover:bg-white/10"
                  >
                    <div className="flex items-center justify-between gap-3 text-sm">
                      <span className="font-semibold text-white">{module.title}</span>
                      <span className="text-[color:var(--muted-foreground)]">{completed}/{total}</span>
                    </div>
                    <div className="mt-3 h-2 overflow-hidden rounded-full bg-black/30">
                      <div className="h-full rounded-full bg-[color:var(--accent)]" style={{ width: `${percent}%` }} />
                    </div>
                    <p className="mt-3 text-xs leading-5 text-[color:var(--muted-foreground)]">
                      {module.unlockHint}
                    </p>
                  </button>
                );
              })}
            </div>
          </article>

          <article className="panel rounded-[1.2rem] p-4">
            <h2 className="text-xl">Linha de atividade</h2>
            <div className="mt-4 space-y-3">
              {state.activityFeed.length === 0 ? (
                <p className="text-sm leading-7 text-[color:var(--muted-foreground)]">
                  O histórico aparece aqui depois da primeira tarefa concluída ou tentativa.
                </p>
              ) : (
                state.activityFeed.map((item) => (
                  <div key={item.id} className="rounded-[0.9rem] border border-white/10 bg-black/20 p-3">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="text-sm font-semibold text-white">{item.title}</div>
                        <p className="mt-1 text-xs leading-5 text-[color:var(--muted-foreground)]">{item.detail}</p>
                      </div>
                      <span className={`rounded-full px-2 py-1 text-[0.7rem] uppercase tracking-[0.18em] ${item.tone === "success" ? "bg-[rgba(103,232,161,0.12)] text-[color:var(--success)]" : item.tone === "reward" ? "bg-[rgba(255,211,110,0.12)] text-[color:var(--accent)]" : "bg-[rgba(255,127,127,0.12)] text-[color:var(--danger)]"}`}>
                        {item.tone}
                      </span>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-3 text-[0.72rem] uppercase tracking-[0.16em] text-[color:var(--muted-foreground)]">
                      <span>+{item.xp} XP</span>
                      <span>+{item.coins} moedas</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </article>

          <article className="panel rounded-[1.2rem] p-4">
            <h2 className="text-xl">Próxima tarefa aberta</h2>
            <div className="mt-4 rounded-[1rem] border border-white/10 bg-black/20 p-4">
              <div className="text-sm uppercase tracking-[0.18em] text-[color:var(--accent)]">
                {activeExercise.title}
              </div>
              <p className="mt-2 text-sm leading-7 text-[color:var(--muted-foreground)]">
                {activeExercise.explanation}
              </p>
            </div>
          </article>
        </aside>
      </section>
    </main>
  );
}
