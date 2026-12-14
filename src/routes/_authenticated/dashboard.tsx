import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { ArrowRight, Bot } from "lucide-react";
import { meQuery, overviewQuery } from "@/lib/queries";
import { formatMinor } from "@/lib/credits";
import { BusinessOnboarding } from "@/components/business-onboarding";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({ meta: [{ title: "Overview — Kaliza" }, { name: "description", content: "Your Kaliza business overview." }, { property: "og:title", content: "Overview — Kaliza" }, { property: "og:description", content: "Your Kaliza business overview." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: Dashboard,
});

function Stat({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <p className="text-xs uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="mt-2 font-display text-2xl font-semibold text-foreground">{value}</p>
      {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

function Dashboard() {
  const { data: me } = useSuspenseQuery(meQuery);
  const biz = me.businesses[0];
  const ov = useQuery({ ...overviewQuery(biz?.id ?? ""), enabled: !!biz });
  if (!biz) return <BusinessOnboarding />;
  const cur = ov.data?.config?.currency ?? "USD";
  const prec = ov.data?.config?.currency_precision ?? 2;
  const c = ov.data?.credits;
  const aiCredits = c ? c.daily_credits_remaining + c.subscription_credits + c.purchased_credits : null;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
        <div className="min-w-0">
          <p className="text-sm text-muted-foreground">{biz.location ?? "Business"}</p>
          <h1 className="truncate font-display text-3xl font-semibold text-foreground">{biz.name}</h1>
        </div>
        <span className="shrink-0 rounded-full border border-border px-3 py-1 text-xs capitalize text-muted-foreground">{biz.marketing_status.replace(/_/g, " ")}</span>
      </div>

      <div className="relative overflow-hidden rounded-2xl border border-border bg-card p-6">
        <div className="pointer-events-none absolute inset-0 bg-glow opacity-70" />
        <div className="relative">
          <Bot className="h-6 w-6 text-accent" />
          <h2 className="mt-3 font-display text-xl font-semibold text-foreground">What should Kaliza work on next?</h2>
          <p className="mt-1 max-w-lg text-sm text-muted-foreground">Describe a goal — a launch, more customers in a new city, a seasonal push. Kaliza will research it and prepare a recommendation for your approval.</p>
          <Button asChild className="mt-4"><Link to="/agent">Talk to Kaliza <ArrowRight /></Link></Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Available campaign funds" value={ov.data?.wallet ? formatMinor(ov.data.wallet.remaining, cur, prec) : "—"} />
        <Stat label="Reserved for campaigns" value={ov.data?.wallet ? formatMinor(ov.data.wallet.reserved, cur, prec) : "—"} />
        <Stat label="AI credits" value={aiCredits === null ? "—" : String(aiCredits)} hint={`${ov.data?.config?.daily_free_ai_credits ?? 0} free credits every day`} />
        <Stat label="Campaigns" value={String(ov.data?.campaigns.length ?? 0)} />
      </div>

      <div className="rounded-xl border border-border bg-card p-5">
        <h2 className="font-semibold text-foreground">Campaigns</h2>
        {ov.data && ov.data.campaigns.length === 0 ? (
          <p className="mt-2 text-sm text-muted-foreground">No campaigns yet. Kaliza prepares one recommended campaign once it understands your goal — you review, approve and fund it before anything runs.</p>
        ) : (
          <ul className="mt-3 divide-y divide-border">
            {ov.data?.campaigns.map((cp) => (
              <li key={cp.id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 py-3 text-sm">
                <span className="truncate text-foreground">{cp.name}</span>
                <span className="text-muted-foreground">{cp.status} · {formatMinor(Number(cp.budget_minor), cp.currency, prec)}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
