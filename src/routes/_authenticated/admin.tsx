import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { adminQuery } from "@/lib/queries";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({ meta: [{ title: "Administration — Kaliza" }, { name: "description", content: "Kaliza platform administration." }, { property: "og:title", content: "Administration — Kaliza" }, { property: "og:description", content: "Kaliza platform administration." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: AdminPage,
});

function AdminPage() {
  const q = useQuery(adminQuery);
  if (q.isError) return <p className="text-destructive">{q.error instanceof Error ? q.error.message : "Not allowed"}</p>;
  if (!q.data) return <p className="text-muted-foreground">Loading platform status…</p>;
  const d = q.data;
  const flags = d.config ? [
    ["AI agent", d.config.agent_enabled], ["Payments", d.config.payments_enabled],
    ["Creator campaigns", d.config.creator_campaigns_enabled], ["Notifications", d.config.notifications_enabled],
  ] as const : [];
  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl font-semibold text-foreground">Administration</h1>
      <div className="grid gap-4 sm:grid-cols-3">
        {[["Businesses", d.counts.businesses], ["Campaigns", d.counts.campaigns], ["Payment attempts", d.counts.payments]].map(([l, v]) => (
          <div key={l} className="rounded-xl border border-border bg-card p-4"><p className="text-xs uppercase text-muted-foreground">{l}</p><p className="mt-2 font-display text-2xl font-semibold text-foreground">{v}</p></div>
        ))}
      </div>
      <section className="rounded-xl border border-border bg-card p-5">
        <h2 className="font-semibold text-foreground">Provider connections (live check)</h2>
        <ul className="mt-3 divide-y divide-border">
          {d.providers.map((p) => (
            <li key={p.name} className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 py-3 text-sm">
              <span className="text-foreground">{p.name}</span>
              <span className={p.ok ? "text-success" : "text-destructive"}>{p.ok ? "Connected" : `Failing (${p.status})`}</span>
            </li>
          ))}
        </ul>
        <p className="mt-2 text-xs text-muted-foreground">A passing connection check confirms access only, not full workflows.</p>
      </section>
      <section className="rounded-xl border border-border bg-card p-5">
        <h2 className="font-semibold text-foreground">Platform switches</h2>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {flags.map(([l, on]) => <li key={l} className="grid grid-cols-[minmax(0,1fr)_auto] rounded-lg bg-muted px-3 py-2 text-sm"><span>{l}</span><span className={on ? "text-success" : "text-muted-foreground"}>{on ? "On" : "Off"}</span></li>)}
        </ul>
        {d.config && <p className="mt-3 text-xs text-muted-foreground">Marketing fee {Number(d.config.marketing_fee_rate) * 100}% · AI markup {Number(d.config.ai_retail_markup)}× provider cost · {d.config.daily_free_ai_credits} free AI credits/day · currency {d.config.currency}</p>}
      </section>
      <section className="rounded-xl border border-border bg-card p-5">
        <h2 className="font-semibold text-foreground">Recent businesses</h2>
        <ul className="mt-3 divide-y divide-border">
          {d.recentBusinesses.map((b) => (
            <li key={b.id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 py-3 text-sm"><span className="truncate text-foreground">{b.name}</span><span className="text-muted-foreground">{b.location ?? "—"} · {b.marketing_status}</span></li>
          ))}
        </ul>
      </section>
    </div>
  );
}
