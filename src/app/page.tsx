import Link from "next/link";

const pillars = [
  {
    title: "Aprender fazendo",
    text: "Lições curtas com prática real e resultado imediato em cada tarefa.",
  },
  {
    title: "Progresso visível",
    text: "XP, domínio por módulo, streak e desbloqueios sempre à vista.",
  },
  {
    title: "Quest e feedback",
    text: "Cada exercício mostra o que avançou, o que faltou e o próximo passo.",
  },
];

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col px-4 py-8 sm:px-6 lg:px-8">
      <section className="panel pixel-border overflow-hidden rounded-[1.4rem] px-6 py-8 sm:px-10 sm:py-12">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl space-y-5">
            <span className="badge">Quest Study v1 · reset limpo</span>
            <div className="space-y-3">
              <h1 className="text-4xl leading-none sm:text-5xl lg:text-6xl">
                Plataforma de estudo com progresso real.
              </h1>
              <p className="max-w-xl text-sm leading-7 text-[color:var(--muted-foreground)] sm:text-base">
                A versão inicial já nasce como uma base para aprender programação de verdade:
                cada tarefa entrega resultado, cada módulo mostra avanço e cada conquista fica registrada.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/jogo-estudos"
                className="rounded-full bg-[color:var(--primary)] px-5 py-3 text-sm font-semibold text-[color:var(--primary-foreground)] transition hover:brightness-110"
              >
                Iniciar versão 1
              </Link>
              <a
                href="#features"
                className="rounded-full border border-white/10 bg-white/5 px-5 py-3 text-sm font-semibold transition hover:bg-white/10"
              >
                Ver a estrutura
              </a>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3 lg:w-[28rem] lg:grid-cols-1">
            {[
              ["1 trilha", "JavaScript básico como base inicial."],
              ["4 módulos", "Fundamentos, lógica, funções e DOM."],
              ["1 loop", "Lição → tarefa → feedback → avanço."],
            ].map(([title, text]) => (
              <div key={title} className="rounded-[1.1rem] border border-white/10 bg-black/20 p-4">
                <div className="text-sm font-semibold uppercase tracking-[0.18em] text-[color:var(--accent)]">
                  {title}
                </div>
                <p className="mt-2 text-sm leading-6 text-[color:var(--muted-foreground)]">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="features" className="mt-8 grid gap-4 lg:grid-cols-3">
        {pillars.map((pillar) => (
          <article key={pillar.title} className="panel-soft rounded-[1.2rem] p-5">
            <h2 className="text-xl">{pillar.title}</h2>
            <p className="mt-3 text-sm leading-7 text-[color:var(--muted-foreground)]">{pillar.text}</p>
          </article>
        ))}
      </section>

      <section className="mt-8 grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
        <article className="panel rounded-[1.2rem] p-6">
          <h2 className="text-2xl">O que a v1 já precisa provar</h2>
          <ul className="mt-4 space-y-3 text-sm leading-7 text-[color:var(--muted-foreground)]">
            <li>• O estudante executa uma tarefa real e vê o resultado logo depois.</li>
            <li>• O progresso por módulo cresce de forma clara, não apenas cosmética.</li>
            <li>• O feedback mostra XP, bônus, erro ou acerto e o próximo passo.</li>
            <li>• A plataforma funciona como aula + prática + jogo, sem virar checklist.</li>
          </ul>
        </article>

        <article className="panel rounded-[1.2rem] p-6">
          <h2 className="text-2xl">Núcleo da experiência</h2>
          <div className="mt-4 space-y-3 text-sm leading-7 text-[color:var(--muted-foreground)]">
            <p>• Quest diária</p>
            <p>• Exercícios com validação</p>
            <p>• Barra de domínio por módulo</p>
            <p>• Histórico de conquistas</p>
          </div>
        </article>
      </section>
    </main>
  );
}
