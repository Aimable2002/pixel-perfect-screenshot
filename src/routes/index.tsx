import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Brain, LineChart, ShieldCheck, Sparkles, Users, Wallet } from "lucide-react";
import { KalizaLogo } from "@/components/kaliza-logo";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Kaliza — Your AI marketing agency" },
      { name: "description", content: "Tell Kaliza your goal. It researches your market, builds the strategy and runs creator campaigns — you approve and fund, Kaliza does the work." },
      { property: "og:title", content: "Kaliza — Your AI marketing agency" },
      { property: "og:description", content: "Market intelligence, strategy and creator campaign execution for growing businesses." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Landing,
});

const steps = [
  { icon: Brain, title: "Understands your business", body: "Kaliza builds a private, growing knowledge base of your products, customers and market — separating confirmed facts from assumptions." },
  { icon: Sparkles, title: "Researches and plans", body: "It finds opportunities and prepares one recommended campaign with pricing and rationale. Nothing runs until you approve." },
  { icon: Users, title: "Runs creator distribution", body: "Kaliza coordinates creators, reviews content and verifies publication — no negotiating individual deals." },
  { icon: LineChart, title: "Measures and learns", body: "Creators are paid only for verified views and watch time. Every result feeds back into the next decision." },
];

function Landing() {
  return (
    <div className="min-h-screen bg-background">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
        <KalizaLogo />
        <div className="flex items-center gap-2">
          <Button asChild variant="ghost" size="sm"><Link to="/auth">Sign in</Link></Button>
          <Button asChild size="sm"><Link to="/auth">Get started</Link></Button>
        </div>
      </header>

      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-glow" />
        <div className="relative mx-auto max-w-6xl px-5 pb-20 pt-16 sm:pt-24">
          <p className="inline-flex items-center gap-2 rounded-full border border-border bg-card/60 px-3 py-1 text-xs text-muted-foreground">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" /> Marketing intelligence + execution
          </p>
          <h1 className="mt-6 max-w-3xl font-display text-4xl font-bold leading-[1.05] tracking-tight text-foreground sm:text-6xl">
            The marketing agency your business couldn't afford — <span className="text-accent">until now.</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg text-muted-foreground">
            Tell Kaliza what you want to achieve. It researches your market, builds the strategy and runs creator campaigns. You approve and fund. Kaliza does the work.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg"><Link to="/auth">Start with your business <ArrowRight /></Link></Button>
            <Button asChild size="lg" variant="outline"><Link to="/auth" search={{ as: "creator" }}>I'm a creator</Link></Button>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-16">
        <h2 className="font-display text-2xl font-semibold text-foreground sm:text-3xl">How Kaliza works</h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => (
            <div key={s.title} className="rounded-xl border border-border bg-card p-5">
              <div className="flex items-center justify-between">
                <s.icon className="h-5 w-5 text-accent" />
                <span className="font-display text-xs text-muted-foreground">0{i + 1}</span>
              </div>
              <h3 className="mt-4 font-semibold text-foreground">{s.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{s.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-4 px-5 pb-20 md:grid-cols-2">
        <div className="rounded-xl border border-border bg-card p-6">
          <Wallet className="h-5 w-5 text-primary" />
          <h3 className="mt-3 font-display text-xl font-semibold text-foreground">Transparent money, always</h3>
          <p className="mt-2 text-sm text-muted-foreground">Campaign funds, fees and AI usage are tracked in separate, auditable records. You see exactly what was reserved, spent and earned.</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-6">
          <ShieldCheck className="h-5 w-5 text-primary" />
          <h3 className="mt-3 font-display text-xl font-semibold text-foreground">No invented results</h3>
          <p className="mt-2 text-sm text-muted-foreground">Kaliza never promises sales it can't measure. Performance is reported from verified platform evidence only.</p>
        </div>
      </section>

      <footer className="border-t border-border py-8 text-center text-xs text-muted-foreground">© {new Date().getFullYear()} Kaliza</footer>
    </div>
  );
}
