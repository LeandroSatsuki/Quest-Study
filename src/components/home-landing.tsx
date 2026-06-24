import Link from "next/link";

export function HomeLanding() {
  return (
    <main className="min-h-screen bg-background px-4 py-10 text-foreground sm:px-6 lg:px-8">
      <div className="mx-auto flex min-h-[calc(100vh-5rem)] max-w-5xl flex-col justify-center gap-8">
        <section className="rounded-[2rem] border border-border bg-card p-6 shadow-sm sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-muted-foreground">
            Quest Study
          </p>
          <h1 className="mt-3 font-heading text-4xl font-bold leading-tight sm:text-5xl">
            Um jogo de estudo que cresce com você
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-muted-foreground sm:text-base">
            Progresso visível, pequenas recompensas e evolução constante para manter o ritmo de estudo.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/jogo-estudos"
              className="inline-flex h-12 items-center justify-center rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
            >
              Abrir jogo
            </Link>
            <span className="inline-flex h-12 items-center justify-center rounded-xl border border-border bg-background px-5 text-sm font-semibold text-muted-foreground">
              Textual • Incremental • Leve
            </span>
          </div>
        </section>

        <section className="grid gap-4 md:grid-cols-3">
          <InfoCard title="XP e níveis" description="Cada ação rende progresso claro e desbloqueia novas camadas." />
          <InfoCard title="Missões diárias" description="Objetivos curtos com bônus para reforçar disciplina." />
          <InfoCard title="Salvamento local" description="Seu avanço fica guardado no navegador, sem complicação." />
        </section>
      </div>
    </main>
  );
}

function InfoCard({ title, description }: { title: string; description: string }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
      <p className="text-sm font-semibold">{title}</p>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">{description}</p>
    </div>
  );
}
