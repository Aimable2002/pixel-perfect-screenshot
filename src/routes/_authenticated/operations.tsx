import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getOperations, processPayout, refreshAllPosts, saveCreatorSettings } from "@/lib/campaigns.functions";
import { operationsQuery } from "@/lib/queries";
import { useAction } from "@/lib/use-action";
import { formatMinor } from "@/lib/credits";
import { label } from "@/lib/format";

export const Route = createFileRoute("/_authenticated/operations")({
  head: () => ({ meta: [{ title: "Creator operations — Kaliza" }, { name: "description", content: "Creator pay rates, payouts and post verification." }, { property: "og:title", content: "Creator operations — Kaliza" }, { property: "og:description", content: "Creator pay rates, payouts and post verification." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: OperationsPage,
});

const KEYS = [["operations"], ["admin"]];
const card = "rounded-xl border border-border bg-card p-5";
type Ops = Awaited<ReturnType<typeof getOperations>>;

function OperationsPage() {
  const q = useQuery(operationsQuery);
  const refreshFn = useServerFn(refreshAllPosts);
  const save = useAction(useServerFn(saveCreatorSettings), KEYS, () => toast.success("Settings saved"));
  const pay = useAction(useServerFn(processPayout), KEYS);
  const refreshAll = useAction((_: void) => refreshFn(), KEYS, (out) => toast.success(`${out.checked} post(s) checked${out.failed ? `, ${out.failed} could not be checked` : ""}`));
  if (q.isError) return <p className="text-destructive">{q.error instanceof Error ? q.error.message : "Not allowed"}</p>;
  if (!q.data) return <p className="text-muted-foreground">Loading…</p>;
  const d: Ops = q.data;
  const unit = 10 ** d.precision;
  const f = (n: number) => formatMinor(n, d.currency, d.precision);
  const s = d.settings;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <h1 className="font-display text-3xl font-semibold text-foreground">Creator operations</h1>
      <section className={card}>
        <h2 className="font-semibold text-foreground">Creator pay settings</h2>
        <p className="mt-1 text-sm text-muted-foreground">New campaigns copy these rates when they are planned; running campaigns keep the rates they started with.</p>
        <form className="mt-4 grid gap-3 sm:grid-cols-2" onSubmit={(e) => {
          e.preventDefault();
          const fd = new FormData(e.currentTarget);
          const n = (k: string) => Number(fd.get(k));
          if ([n("view"), n("watch"), n("fee"), n("min"), n("max")].some((v) => !Number.isFinite(v) || v < 0)) { toast.error("Enter valid numbers"); return; }
          save.mutate({ data: { enabled: fd.get("enabled") === "on", viewRateMinor: Math.round(n("view") * unit), watchHourRateMinor: Math.round(n("watch") * unit), payoutFeeRate: n("fee") / 100, minPayoutMinor: Math.round(n("min") * unit), maxCreators: Math.round(n("max")) } });
        }}>
          <div><Label htmlFor="s-view">Pay per 1,000 verified views ({d.currency})</Label><Input id="s-view" name="view" inputMode="decimal" required defaultValue={s.viewRateMinor === null ? "" : s.viewRateMinor / unit} /></div>
          <div><Label htmlFor="s-watch">Pay per verified watch hour ({d.currency})</Label><Input id="s-watch" name="watch" inputMode="decimal" required defaultValue={s.watchHourRateMinor === null ? "" : s.watchHourRateMinor / unit} /></div>
          <div><Label htmlFor="s-fee">Payout fee (%)</Label><Input id="s-fee" name="fee" inputMode="decimal" required defaultValue={s.payoutFeeRate * 100} /></div>
          <div><Label htmlFor="s-min">Minimum payout ({d.currency})</Label><Input id="s-min" name="min" inputMode="decimal" required defaultValue={s.minPayoutMinor / unit} /></div>
          <div><Label htmlFor="s-max">Most creators per campaign</Label><Input id="s-max" name="max" inputMode="numeric" required defaultValue={s.maxCreators} /></div>
          <label className="flex items-center gap-2 self-end text-sm text-foreground"><input type="checkbox" name="enabled" defaultChecked={s.enabled} className="h-4 w-4" /> Creator campaigns switched on</label>
          <div><Button type="submit" disabled={save.isPending}>Save settings</Button></div>
        </form>
      </section>

      <section className={card}>
        <h2 className="font-semibold text-foreground">Payout requests</h2>
        <p className="mt-1 text-sm text-muted-foreground">Send the money yourself, then record the transfer reference here. Kaliza does not send payouts automatically yet.</p>
        {d.payouts.length === 0 && <p className="mt-3 text-sm text-muted-foreground">No payout requests.</p>}
        <ul className="mt-3 space-y-3">
          {d.payouts.map((p) => (
            <li key={p.id} className="rounded-lg bg-muted p-3 text-sm">
              <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-3"><span className="truncate text-foreground">{p.creator} · {p.network} 0{p.phone}</span><span className="text-muted-foreground">{label(p.status)}{p.reference ? ` · ${p.reference}` : ""}</span></div>
              <p className="mt-1 text-xs text-muted-foreground">Send {f(p.netMinor)} (earned {f(p.grossMinor)}, fee {f(p.feeMinor)}) · requested {new Date(p.requestedAt).toLocaleDateString()}</p>
              {p.status === "requested" && (
                <form className="mt-2 flex flex-wrap items-end gap-2" onSubmit={(e) => {
                  e.preventDefault();
                  const fd = new FormData(e.currentTarget);
                  const action = (e.nativeEvent as SubmitEvent).submitter?.getAttribute("value") === "rejected" ? "rejected" : "paid";
                  pay.mutate({ data: { payoutId: p.id, action, reference: String(fd.get("ref") ?? ""), note: String(fd.get("note") ?? "") } });
                }}>
                  <div><Label htmlFor={`ref-${p.id}`}>Transfer reference</Label><Input id={`ref-${p.id}`} name="ref" maxLength={120} /></div>
                  <div><Label htmlFor={`note-${p.id}`}>Note to creator</Label><Input id={`note-${p.id}`} name="note" maxLength={500} /></div>
                  <Button type="submit" size="sm" value="paid" disabled={pay.isPending}>Mark as paid</Button>
                  <Button type="submit" size="sm" variant="outline" value="rejected" disabled={pay.isPending}>Reject</Button>
                </form>
              )}
            </li>
          ))}
        </ul>
      </section>

      <section className={card}>
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
          <h2 className="font-semibold text-foreground">Creator posts</h2>
          <Button size="sm" variant="outline" disabled={refreshAll.isPending} onClick={() => refreshAll.mutate()}>{refreshAll.isPending ? "Checking…" : "Update verified numbers"}</Button>
        </div>
        {d.posts.length === 0 && <p className="mt-3 text-sm text-muted-foreground">No posts registered yet.</p>}
        <ul className="mt-3 divide-y divide-border text-sm">
          {d.posts.map((p) => <li key={p.id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 py-2"><a href={p.post_url} target="_blank" rel="noreferrer" className="truncate text-accent underline">{p.post_url}</a><span className="text-muted-foreground">{p.platform} · {label(p.status)}</span></li>)}
        </ul>
      </section>

      <section className={card}>
        <h2 className="font-semibold text-foreground">Creator campaigns</h2>
        {d.campaigns.length === 0 && <p className="mt-3 text-sm text-muted-foreground">No campaigns yet.</p>}
        <ul className="mt-3 divide-y divide-border text-sm">
          {d.campaigns.map((c) => <li key={c.id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 py-2"><span className="truncate text-foreground">{c.title}</span><span className="text-muted-foreground">{label(c.status)} · {f(c.accrued_minor)} of {f(c.budget_minor)}</span></li>)}
        </ul>
      </section>
    </div>
  );
}
