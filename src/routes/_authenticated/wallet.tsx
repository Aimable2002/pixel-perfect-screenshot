import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { meQuery, overviewQuery } from "@/lib/queries";
import { formatMinor } from "@/lib/credits";
import { DepositForm } from "@/components/deposit-form";

export const Route = createFileRoute("/_authenticated/wallet")({
  head: () => ({ meta: [{ title: "Wallet — Kaliza" }, { name: "description", content: "Campaign funds and AI credits." }, { property: "og:title", content: "Wallet — Kaliza" }, { property: "og:description", content: "Campaign funds and AI credits." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: WalletPage,
});

function Row({ label, value }: { label: string; value: string }) {
  return <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 py-3 text-sm"><span className="text-muted-foreground">{label}</span><span className="font-medium text-foreground">{value}</span></div>;
}

function WalletPage() {
  const { data: me } = useSuspenseQuery(meQuery);
  const biz = me.businesses[0];
  const ov = useQuery({ ...overviewQuery(biz?.id ?? ""), enabled: !!biz });
  if (!biz) return <p className="text-muted-foreground">Set up your business first.</p>;
  const cur = ov.data?.config?.currency ?? "USD";
  const p = ov.data?.config?.currency_precision ?? 2;
  const w = ov.data?.wallet;
  const c = ov.data?.credits;
  const f = (n: number | undefined) => (n === undefined ? "—" : formatMinor(n, cur, p));
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <h1 className="font-display text-3xl font-semibold text-foreground">Wallet</h1>
      <section className="rounded-xl border border-border bg-card p-5">
        <h2 className="font-semibold text-foreground">Campaign funds</h2>
        <p className="mt-1 text-xs text-muted-foreground">Money for campaigns is kept separate from AI usage.</p>
        <div className="mt-3 divide-y divide-border">
          <Row label="Total deposited" value={f(w?.gross)} />
          <Row label="Kaliza fee" value={f(w?.fees)} />
          <Row label="Reserved for approved campaigns" value={f(w?.reserved)} />
          <Row label="Spent" value={f(w?.spend)} />
          <Row label="Available" value={f(w?.remaining)} />
        </div>
        {ov.data?.config?.payments_enabled ? <DepositForm businessId={biz.id} currency={cur} precision={p} /> : <p className="mt-4 rounded-lg bg-muted p-3 text-xs text-muted-foreground">Deposits are switched off by an administrator.</p>}
      </section>
      <section className="rounded-xl border border-border bg-card p-5">
        <h2 className="font-semibold text-foreground">AI credits</h2>
        <div className="mt-3 divide-y divide-border">
          <Row label="Free today" value={String(c?.daily_credits_remaining ?? ov.data?.config?.daily_free_ai_credits ?? "—")} />
          <Row label="From subscription" value={String(c?.subscription_credits ?? 0)} />
          <Row label="Purchased" value={String(c?.purchased_credits ?? 0)} />
          <Row label="Held for running tasks" value={String(c?.reserved_credits ?? 0)} />
        </div>
      </section>
    </div>
  );
}
