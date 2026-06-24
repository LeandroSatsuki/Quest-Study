"use client";

import { useEffect, useMemo, useState } from "react";

type ActionKey = "study" | "video" | "code" | "review" | "quest" | "rest";
type UpgradeKey = "organizer" | "playlist" | "thermos" | "workshop";

type SaveState = {
  xp: number;
  coins: number;
  energy: number;
  streak: number;
  sessions: number;
  focusActive: boolean;
  upgrades: Record<UpgradeKey, boolean>;
  notes: string[];
};

const STORAGE_KEY = "idle-study-quest-v2";
const BASE_MAX_ENERGY = 5;
const LEVELS = [0, 60, 150, 280, 450, 700];

const ACTIONS: Record<ActionKey, { label: string; xp: number; coins: number; energy: number; note: string }> = {
  study: { label: "Estudar", xp: 10, coins: 3, energy: -1, note: "+10 XP" },
  video: { label: "Assistir vídeo", xp: 8, coins: 2, energy: -1, note: "+8 XP" },
  code: { label: "Codar", xp: 15, coins: 6, energy: -2, note: "+15 XP" },
  review: { label: "Revisar", xp: 12, coins: 4, energy: -1, note: "+12 XP" },
  quest: { label: "Missão diária", xp: 25, coins: 10, energy: -2, note: "+25 XP" },
  rest: { label: "Descansar", xp: 0, coins: 0, energy: 3, note: "+energia" },
};

const TREE_NODES = [
  {
    title: "1. Despertar",
    description: "Ações pequenas: estudar, ver vídeo e ganhar XP rápido.",
    unlockAt: 1,
  },
  {
    title: "2. Loop básico",
    description: "Codar, revisar e sentir a rotina virar hábito.",
    unlockAt: 2,
  },
  {
    title: "3. Ritmo",
    description: "Streak, missão diária e energia como recurso.",
    unlockAt: 3,
  },
  {
    title: "4. Construção",
    description: "Projetos pequenos e recompensas melhores.",
    unlockAt: 4,
  },
  {
    title: "5. Domínio",
    description: "Desafios, árvore de habilidades e progresso avançado.",
    unlockAt: 5,
  },
] as const;

const MILESTONES = [
  { title: "Primeiro passo", requirement: 10, detail: "Ganhe 10 XP." },
  { title: "Pegando embalo", requirement: 60, detail: "Chegue ao nível 2." },
  { title: "Disciplina", requirement: 150, detail: "Chegue ao nível 3." },
  { title: "Construtor", requirement: 280, detail: "Chegue ao nível 4." },
  { title: "Mestre em treino", requirement: 450, detail: "Chegue ao nível 5." },
] as const;

const UPGRADES: Record<
  UpgradeKey,
  {
    title: string;
    cost: number;
    description: string;
    minLevel: number;
    effect: string;
  }
> = {
  organizer: {
    title: "Caderno organizado",
    cost: 12,
    description: "+4 XP ao estudar.",
    minLevel: 1,
    effect: "Melhora ações básicas.",
  },
  playlist: {
    title: "Playlist focada",
    cost: 18,
    description: "+2 XP por tick automático.",
    minLevel: 2,
    effect: "Aumenta o foco passivo.",
  },
  thermos: {
    title: "Café na mesa",
    cost: 22,
    description: "+2 de energia máxima.",
    minLevel: 2,
    effect: "Amplia a barra de energia.",
  },
  workshop: {
    title: "Oficina do construtor",
    cost: 40,
    description: "+5 XP em codar e missões.",
    minLevel: 4,
    effect: "Impulsiona tarefas grandes.",
  },
};

const INITIAL_STATE: SaveState = {
  xp: 0,
  coins: 0,
  energy: BASE_MAX_ENERGY,
  streak: 0,
  sessions: 0,
  focusActive: false,
  upgrades: {
    organizer: false,
    playlist: false,
    thermos: false,
    workshop: false,
  },
  notes: ["Nova run iniciada. O mundo ainda está vazio."],
};

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

function getLevel(xp: number) {
  let level = 1;
  for (let index = 0; index < LEVELS.length; index += 1) {
    if (xp >= LEVELS[index]) {
      level = index + 1;
    }
  }
  return level;
}

function getCurrentTier(level: number) {
  return TREE_NODES.findLast((node) => level >= node.unlockAt) ?? TREE_NODES[0];
}

function getMaxEnergy(upgrades: Record<UpgradeKey, boolean>) {
  return BASE_MAX_ENERGY + (upgrades.thermos ? 2 : 0);
}

function loadInitialState(): SaveState {
  if (typeof window === "undefined") {
    return INITIAL_STATE;
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_STATE;

    const parsed = JSON.parse(raw) as Partial<SaveState>;
    const upgrades = (parsed.upgrades ?? {}) as Partial<Record<UpgradeKey, boolean>>;

    return {
      xp: Number(parsed.xp ?? INITIAL_STATE.xp),
      coins: Number(parsed.coins ?? INITIAL_STATE.coins),
      energy: Number(parsed.energy ?? INITIAL_STATE.energy),
      streak: Number(parsed.streak ?? INITIAL_STATE.streak),
      sessions: Number(parsed.sessions ?? INITIAL_STATE.sessions),
      focusActive: Boolean(parsed.focusActive ?? INITIAL_STATE.focusActive),
      upgrades: {
        organizer: Boolean(upgrades.organizer ?? INITIAL_STATE.upgrades.organizer),
        playlist: Boolean(upgrades.playlist ?? INITIAL_STATE.upgrades.playlist),
        thermos: Boolean(upgrades.thermos ?? INITIAL_STATE.upgrades.thermos),
        workshop: Boolean(upgrades.workshop ?? INITIAL_STATE.upgrades.workshop),
      },
      notes: Array.isArray(parsed.notes) && parsed.notes.length > 0 ? parsed.notes.slice(0, 5) : INITIAL_STATE.notes,
    };
  } catch {
    return INITIAL_STATE;
  }
}

function actionReward(action: ActionKey, upgrades: Record<UpgradeKey, boolean>) {
  const base = ACTIONS[action];
  const bonusXp =
    (action === "study" && upgrades.organizer ? 4 : 0) +
    (action === "code" && upgrades.workshop ? 5 : 0) +
    (action === "quest" && upgrades.workshop ? 5 : 0);
  const bonusCoins = action === "quest" && upgrades.workshop ? 2 : 0;

  return {
    xp: base.xp + bonusXp,
    coins: base.coins + bonusCoins,
    energy: base.energy,
  };
}

function formatActionNote(action: ActionKey, xp: number, coins: number) {
  if (action === "rest") {
    return "Descansou e recuperou energia.";
  }

  return `${ACTIONS[action].label}: +${xp} XP, +${coins} moedas.`;
}

function formatPassiveNote(xp: number, coins: number) {
  return `Foco automático: +${xp} XP, +${coins} moedas.`;
}

export function IdleStudyQuest() {
  const [state, setState] = useState<SaveState>(loadInitialState);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  useEffect(() => {
    if (!state.focusActive) return;

    const interval = window.setInterval(() => {
      setState((current) => {
        if (!current.focusActive) return current;

        const maxEnergy = getMaxEnergy(current.upgrades);
        if (current.energy <= 0) {
          return {
            ...current,
            focusActive: false,
            notes: ["Foco pausado: energia zerada.", ...current.notes].slice(0, 5),
          };
        }

        const passiveXp = current.upgrades.playlist ? 4 : 2;
        const passiveCoins = current.upgrades.playlist ? 2 : 1;

        return {
          ...current,
          xp: current.xp + passiveXp,
          coins: current.coins + passiveCoins,
          energy: clamp(current.energy - 1, 0, maxEnergy),
          sessions: current.sessions + 1,
          notes: [formatPassiveNote(passiveXp, passiveCoins), ...current.notes].slice(0, 5),
        };
      });
    }, 15000);

    return () => window.clearInterval(interval);
  }, [state.focusActive, state.upgrades]);

  const level = getLevel(state.xp);
  const currentTier = getCurrentTier(level);
  const maxEnergy = getMaxEnergy(state.upgrades);
  const nextThreshold = LEVELS[level] ?? LEVELS[LEVELS.length - 1];
  const previousThreshold = LEVELS[level - 1] ?? 0;
  const xpProgress =
    nextThreshold === previousThreshold ? 100 : ((state.xp - previousThreshold) / (nextThreshold - previousThreshold)) * 100;
  const activeMilestones = MILESTONES.filter((milestone) => state.xp >= milestone.requirement).length;

  const unlockedActions = useMemo(() => {
    if (level >= 5) return ["study", "video", "code", "review", "quest", "rest"] as ActionKey[];
    if (level >= 4) return ["study", "video", "code", "review", "rest"] as ActionKey[];
    if (level >= 3) return ["study", "video", "code", "rest"] as ActionKey[];
    if (level >= 2) return ["study", "video", "rest"] as ActionKey[];
    return ["study", "rest"] as ActionKey[];
  }, [level]);

  const currentMission = useMemo(() => {
    if (level === 1) return "Ganhe 30 XP para abrir o Loop básico.";
    if (level === 2) return "Faça 3 sessões curtas para ativar o Ritmo.";
    if (level === 3) return "Complete uma missão diária para reforçar o streak.";
    if (level === 4) return "Finalize 1 mini projeto ou protótipo.";
    return "Acerte um desafio sem ajuda e desbloqueie o domínio.";
  }, [level]);

  const hasUpgrade = Object.values(state.upgrades).some(Boolean);
  const dailyQuests = [
    {
      title: "Treino básico",
      detail: "Faça 2 sessões de estudo.",
      reward: "+20 XP",
      done: state.sessions >= 2,
      progress: Math.min(state.sessions, 2) / 2,
    },
    {
      title: "Mente ativa",
      detail: "Chegue a 100 XP acumulados.",
      reward: "+30 XP",
      done: state.xp >= 100,
      progress: Math.min(state.xp, 100) / 100,
    },
    {
      title: "Primeiro upgrade",
      detail: "Compre qualquer melhoria na loja.",
      reward: "+50 moedas",
      done: hasUpgrade,
      progress: hasUpgrade ? 1 : 0,
    },
  ] as const;
  const dailyQuestDoneCount = dailyQuests.filter((quest) => quest.done).length;

  function pushNote(text: string) {
    setState((current) => ({
      ...current,
      notes: [text, ...current.notes].slice(0, 5),
    }));
  }

  function performAction(action: ActionKey) {
    setState((current) => {
      const reward = actionReward(action, current.upgrades);
      const currentMaxEnergy = getMaxEnergy(current.upgrades);

      if (action !== "rest" && current.energy <= 0) {
        return {
          ...current,
          notes: ["Sem energia. Descance para continuar.", ...current.notes].slice(0, 5),
        };
      }

      return {
        ...current,
        xp: current.xp + reward.xp,
        coins: current.coins + reward.coins,
        energy: clamp(current.energy + reward.energy, 0, currentMaxEnergy),
        streak: action === "rest" ? current.streak : current.streak + 1,
        sessions: action === "rest" ? current.sessions : current.sessions + 1,
        notes: [formatActionNote(action, reward.xp, reward.coins), ...current.notes].slice(0, 5),
      };
    });
  }

  function toggleFocus() {
    if (state.energy <= 0 && !state.focusActive) {
      pushNote("Sem energia para iniciar o foco.");
      return;
    }

    setState((current) => ({
      ...current,
      focusActive: !current.focusActive,
      notes: [current.focusActive ? "Foco pausado." : "Foco iniciado.", ...current.notes].slice(0, 5),
    }));
  }

  function purchaseUpgrade(upgradeKey: UpgradeKey) {
    setState((current) => {
      const upgrade = UPGRADES[upgradeKey];
      const alreadyOwned = current.upgrades[upgradeKey];
      const levelNow = getLevel(current.xp);

      if (alreadyOwned || levelNow < upgrade.minLevel || current.coins < upgrade.cost) {
        return {
          ...current,
          notes: [
            alreadyOwned
              ? `${upgrade.title} já está desbloqueado.`
              : levelNow < upgrade.minLevel
                ? `${upgrade.title} exige nível ${upgrade.minLevel}.`
                : `Moedas insuficientes para ${upgrade.title}.`,
            ...current.notes,
          ].slice(0, 5),
        };
      }

      const nextUpgrades = { ...current.upgrades, [upgradeKey]: true } as Record<UpgradeKey, boolean>;
      const nextEnergy = clamp(current.energy, 0, getMaxEnergy(nextUpgrades));

      return {
        ...current,
        coins: current.coins - upgrade.cost,
        energy: nextEnergy,
        upgrades: nextUpgrades,
        notes: [`Upgrade comprado: ${upgrade.title}.`, ...current.notes].slice(0, 5),
      };
    });
  }

  function resetRun() {
    setState(INITIAL_STATE);
  }

  return (
    <main className="min-h-screen bg-background px-4 py-8 text-foreground sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <section className="overflow-hidden rounded-[2rem] border border-border bg-card p-6 shadow-sm sm:p-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
            <div className="space-y-4">
              <div className="inline-flex rounded-full border border-border bg-background px-3 py-1 text-[0.7rem] font-semibold uppercase tracking-[0.25em] text-muted-foreground">
                Idle Study Quest
              </div>

              <div className="space-y-2">
                <h1 className="font-heading text-4xl font-bold leading-tight sm:text-5xl">
                  Um jogo de estudo que cresce com você
                </h1>
                <p className="max-w-2xl text-sm leading-7 text-muted-foreground sm:text-[0.95rem]">
                  Minimalista, textual e incremental. Cada ação pequena entrega XP, abre recursos e faz a interface evoluir.
                </p>
              </div>
            </div>

            <div className="grid min-w-0 gap-3 sm:grid-cols-2 lg:w-[28rem]">
              <StatCard label="Nível" value={`Lv ${level}`} helper={currentTier.title} />
              <StatCard label="XP" value={`${state.xp}`} helper={`${Math.max(nextThreshold - state.xp, 0)} para o próximo nível`} />
              <StatCard label="Moedas" value={`${state.coins}`} helper="moeda para upgrades futuros" />
              <StatCard label="Energia" value={`${state.energy}/${maxEnergy}`} helper="use descansos quando zerar" />
            </div>
          </div>

          <div className="mt-6 space-y-3">
            <div className="flex items-center justify-between gap-3 text-xs font-semibold uppercase tracking-[0.22em] text-muted-foreground">
              <span>Progresso do nível</span>
              <span>{Math.max(0, Math.min(100, Math.round(xpProgress)))}%</span>
            </div>
            <div className="h-3 overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-primary transition-all duration-500"
                style={{ width: `${Math.max(0, Math.min(100, xpProgress))}%` }}
              />
            </div>
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="space-y-6">
            <div className="rounded-[2rem] border border-border bg-card p-6 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted-foreground">Ações rápidas</p>
                  <h2 className="mt-2 font-heading text-2xl font-semibold">Faça a run acontecer</h2>
                </div>
                <button
                  type="button"
                  onClick={resetRun}
                  className="rounded-full border border-border bg-background px-4 py-2 text-sm font-semibold transition hover:bg-muted"
                >
                  Resetar run
                </button>
              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {unlockedActions.map((actionKey) => {
                  const action = ACTIONS[actionKey];
                  const disabled = actionKey !== "rest" && state.energy <= 0;
                  return (
                    <button
                      key={actionKey}
                      type="button"
                      onClick={() => performAction(actionKey)}
                      disabled={disabled}
                      className={`rounded-2xl border p-4 text-left transition hover:-translate-y-0.5 hover:bg-muted/70 disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-50 ${
                        disabled ? "border-border bg-background" : "border-border bg-background"
                      }`}
                    >
                      <p className="text-sm font-semibold">{action.label}</p>
                      <p className="mt-1 text-sm leading-6 text-muted-foreground">{action.note}</p>
                    </button>
                  );
                })}
              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={toggleFocus}
                  className={`rounded-2xl border p-4 text-left transition hover:bg-muted/70 ${
                    state.focusActive ? "border-primary bg-primary/5" : "border-border bg-background"
                  }`}
                >
                  <p className="text-sm font-semibold">{state.focusActive ? "Parar foco" : "Iniciar foco"}</p>
                  <p className="mt-1 text-sm leading-6 text-muted-foreground">
                    {state.focusActive
                      ? "Ganhos automáticos estão ligados e sua run continua em segundo plano."
                      : "Ative o foco para ganhar XP automático a cada 15 segundos."}
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => performAction("rest")}
                  className="rounded-2xl border border-border bg-background p-4 text-left transition hover:bg-muted/70"
                >
                  <p className="text-sm font-semibold">Recuperar energia</p>
                  <p className="mt-1 text-sm leading-6 text-muted-foreground">Use o descanso para voltar ao jogo mais rápido.</p>
                </button>
              </div>

              <div className="mt-5 rounded-2xl border border-border bg-background p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-muted-foreground">Missão atual</p>
                <p className="mt-2 text-sm leading-7 text-foreground/80">{currentMission}</p>
              </div>
            </div>

            <div className="rounded-[2rem] border border-border bg-card p-6 shadow-sm">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted-foreground">Missões do dia</p>
                  <h2 className="mt-2 font-heading text-2xl font-semibold">Complete o trio e ganhe bônus</h2>
                </div>
                <p className="text-sm text-muted-foreground">
                  {dailyQuestDoneCount}/3 concluídas hoje.
                </p>
              </div>

              <div className="mt-5 space-y-3">
                {dailyQuests.map((quest) => (
                  <div
                    key={quest.title}
                    className={`rounded-2xl border p-4 ${quest.done ? "border-accent bg-accent/15" : "border-border bg-background"}`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-sm font-semibold">{quest.title}</p>
                        <p className="mt-1 text-sm leading-6 text-muted-foreground">{quest.detail}</p>
                      </div>
                      <span className="text-xs font-semibold uppercase tracking-[0.22em] text-muted-foreground">
                        {quest.reward}
                      </span>
                    </div>
                    <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${quest.done ? "bg-accent" : "bg-primary"}`}
                        style={{ width: `${Math.max(0, Math.min(100, Math.round(quest.progress * 100)))}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-[2rem] border border-border bg-card p-6 shadow-sm">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted-foreground">Loja</p>
                  <h2 className="mt-2 font-heading text-2xl font-semibold">Upgrades que mudam a run</h2>
                </div>
                <p className="text-sm text-muted-foreground">Gaste moedas para acelerar seu crescimento.</p>
              </div>

              <div className="mt-5 grid gap-3 xl:grid-cols-2">
                {Object.entries(UPGRADES).map(([upgradeKey, upgrade]) => {
                  const owned = state.upgrades[upgradeKey as UpgradeKey];
                  const levelNow = getLevel(state.xp);
                  const locked = levelNow < upgrade.minLevel;
                  const unaffordable = state.coins < upgrade.cost;
                  const disabled = owned || locked || unaffordable;

                  return (
                    <button
                      key={upgradeKey}
                      type="button"
                      onClick={() => purchaseUpgrade(upgradeKey as UpgradeKey)}
                      disabled={disabled}
                      className={`rounded-2xl border p-4 text-left transition hover:bg-muted/70 disabled:cursor-not-allowed disabled:opacity-60 ${
                        owned ? "border-accent bg-accent/15" : "border-border bg-background"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-sm font-semibold">{upgrade.title}</p>
                        <span className="text-xs font-semibold uppercase tracking-[0.22em] text-muted-foreground">
                          {owned ? "comprado" : `Lv ${upgrade.minLevel} • ${upgrade.cost} moedas`}
                        </span>
                      </div>
                      <p className="mt-2 text-sm leading-6 text-muted-foreground">{upgrade.description}</p>
                      <p className="mt-2 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                        {upgrade.effect}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="rounded-[2rem] border border-border bg-card p-6 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted-foreground">Árvore de progresso</p>
              <h2 className="mt-2 font-heading text-2xl font-semibold">O mundo abre em camadas</h2>

              <div className="mt-5 space-y-4">
                {TREE_NODES.map((node) => {
                  const unlocked = level >= node.unlockAt;
                  return (
                    <div
                      key={node.title}
                      className={`rounded-2xl border p-4 transition ${
                        unlocked ? "border-primary/30 bg-primary/5" : "border-border bg-background"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <p className="font-semibold">{node.title}</p>
                        <span className={`text-xs font-semibold uppercase tracking-[0.22em] ${unlocked ? "text-primary" : "text-muted-foreground"}`}>
                          {unlocked ? "Desbloqueado" : `Nível ${node.unlockAt}`}
                        </span>
                      </div>
                      <p className="mt-2 text-sm leading-6 text-muted-foreground">{node.description}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <aside className="space-y-6">
            <div className="rounded-[2rem] border border-border bg-card p-6 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted-foreground">Marcos</p>
              <h2 className="mt-2 font-heading text-2xl font-semibold">Conquistas visíveis</h2>

              <div className="mt-5 space-y-3">
                {MILESTONES.map((milestone) => {
                  const done = state.xp >= milestone.requirement;
                  return (
                    <div
                      key={milestone.title}
                      className={`rounded-2xl border p-4 ${done ? "border-accent bg-accent/20" : "border-border bg-background"}`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-sm font-semibold">{milestone.title}</p>
                        <span className={`text-xs font-semibold uppercase tracking-[0.22em] ${done ? "text-accent-foreground" : "text-muted-foreground"}`}>
                          {done ? "feito" : `${milestone.requirement} XP`}
                        </span>
                      </div>
                      <p className="mt-2 text-sm leading-6 text-muted-foreground">{milestone.detail}</p>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-[2rem] border border-border bg-card p-6 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted-foreground">Status da run</p>
              <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                <MiniStat label="Sessões" value={state.sessions} />
                <MiniStat label="Streak" value={`${state.streak}x`} />
                <MiniStat label="Conquistas" value={activeMilestones} />
                <MiniStat label="Tier atual" value={currentTier.title} />
              </div>
            </div>

            <div className="rounded-[2rem] border border-border bg-card p-6 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted-foreground">Log recente</p>
              <div className="mt-4 space-y-3">
                {state.notes.map((note) => (
                  <div key={note} className="rounded-2xl border border-border bg-background p-3 text-sm leading-6 text-foreground/80">
                    {note}
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </section>
      </div>
    </main>
  );
}

function StatCard({ label, value, helper }: { label: string; value: string; helper: string }) {
  return (
    <div className="rounded-2xl border border-border bg-background p-4">
      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-muted-foreground">{label}</p>
      <p className="mt-2 text-2xl font-semibold">{value}</p>
      <p className="mt-1 text-sm leading-6 text-muted-foreground">{helper}</p>
    </div>
  );
}

function MiniStat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-2xl border border-border bg-background p-4">
      <p className="text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-muted-foreground">{label}</p>
      <p className="mt-2 text-lg font-semibold">{value}</p>
    </div>
  );
}
