import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { approveCampaign, closeCampaign, recommendCampaign, refreshPost, reviewSubmission } from "@/lib/campaigns.functions";
import { campaignsQuery, meQuery } from "@/lib/queries";
import { useAction } from "@/lib/use-action";
import { formatMinor } from "@/lib/credits";
import { label, showCount, showWatch } from "@/lib/format";

export const Route = createFileRoute("/_authenticated/campaigns")({
  head: () => ({ meta: [{ title: "Campaigns — Kaliza" }, { name: "description", content: "Plan, approve and follow creator campaigns." }, { property: "og:title", content: "Campaigns — Kaliza" }, { property: "og:description", content: "Plan, approve and follow creator campaigns." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: CampaignsPage,
});

function CampaignsPage() {
  const { data: me } = useSuspenseQuery(meQuery);
  const biz = me.businesses[0];
  const q = useQuery({ ...campaignsQuery(biz?.id ?? ""), enabled: !!biz });
  const keys = [["campaigns", biz?.id ?? ""], ["overview", biz?.id ?? ""]];
  const [budget, setBudget] = useState("");
  const [goal, setGoal] = useState("");
  const [requestId, setRequestId] = useState(() => crypto.randomUUID());
  const recommend = useAction(useServerFn(recommendCampaign), keys, () => { setBudget(""); setGoal(""); setRequestId(crypto.randomUUID()); });
  const approve = useAction(useServerFn(approveCampaign), keys);
  const close = useAction(useServerFn(closeCampaign), keys);
  const review = useAction(useServerFn(reviewSubmission), keys);
  const refresh = useAction(useServerFn(refreshPost), keys);

  if (!biz) return <p className="text-muted-foreground">Set up your business first.</p>;
  if (q.isError) return <p className="text-destructive">{q.error instanceof Error ? q.error.message : "Could not load campaigns"}</p>;
  if (!q.data) return <p className="text-muted-foreground">Loading campaigns…</p>;
  const d = q.data;
  const f = (n: number) => formatMinor(n, d.currency, d.precision);

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <h1 className="font-display text-3xl font-semibold text-foreground">Campaigns</h1>
      <section className="rounded-xl border border-border bg-card p-5">
        <h2 className="font-semibold text-foreground">Plan a creator campaign</h2>
        <p className="mt-1 text-sm text-muted-foreground">Kaliza drafts a campaign for your business. Nothing starts and no money is set aside until you approve it. Planning uses AI credits.</p>
        {!d.ratesSet ? <p className="mt-3 rounded-lg bg-muted p-3 text-sm text-muted-foreground">Creator pay rates have not been set yet, so campaigns cannot be priced.</p> : (
          <form className="mt-4 grid gap-3" onSubmit={(e) => {
            e.preventDefault();
            const minor = Math.round(Number(budget) * 10 ** d.precision);
            if (!Number.isFinite(minor) || minor <= 0) return;
            recommend.mutate({ data: { businessId: biz.id, requestId, budgetMinor: minor, goal } });
          }}>
            <div className="max-w-xs"><Label htmlFor="c-budget">Budget ({d.currency})</Label><Input id="c-budget" inputMode="decimal" required value={budget} onChange={(e) => setBudget(e.target.value)} /></div>
            <div><Label htmlFor="c-goal">What should this campaign achieve?</Label><Textarea id="c-goal" rows={3} maxLength={600} value={goal} onChange={(e) => setGoal(e.target.value)} /></div>
            <div><Button type="submit" disabled={recommend.isPending}>{recommend.isPending ? "Kaliza is planning…" : "Get a campaign plan"}</Button></div>
          </form>
        )}
      </section>

      {d.campaigns.length === 0 && <p className="text-sm text-muted-foreground">No campaigns yet.</p>}
      {d.campaigns.map((c) => (
        <section key={c.id} className="rounded-xl border border-border bg-card p-5">
          <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-3">
            <h2 className="truncate font-semibold text-foreground">{c.title}</h2>
            <span className="text-xs text-accent">{label(c.status)}</span>
          </div>
          <p className="mt-2 text-sm text-foreground">{c.objective}</p>
          <p className="mt-2 text-sm text-muted-foreground">{c.rationale}</p>
          <p className="mt-3 text-sm text-foreground"><span className="text-muted-foreground">Brief for creators: </span>{c.brief}</p>
          {c.requirements.length > 0 && <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted-foreground">{c.requirements.map((r) => <li key={r}>{r}</li>)}</ul>}
          <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-3">
            <div><dt className="text-xs text-muted-foreground">Budget</dt><dd className="text-foreground">{f(c.budgetMinor)}</dd></div>
            <div><dt className="text-xs text-muted-foreground">Paid to creators so far</dt><dd className="text-foreground">{f(c.accruedMinor)}</dd></div>
            <div><dt className="text-xs text-muted-foreground">Creators</dt><dd className="text-foreground">up to {c.maxCreators}, max {f(c.capMinor)} each</dd></div>
            <div><dt className="text-xs text-muted-foreground">Pay per 1,000 verified views</dt><dd className="text-foreground">{f(c.viewRateMinor)}</dd></div>
            <div><dt className="text-xs text-muted-foreground">Pay per verified watch hour</dt><dd className="text-foreground">{f(c.watchHourRateMinor)}</dd></div>
            <div><dt className="text-xs text-muted-foreground">Platforms · length</dt><dd className="text-foreground">{c.platforms.join(", ")} · {c.durationDays} days</dd></div>
          </dl>
          {c.status === "recommended" && (
            <div className="mt-4 space-y-2">
              <p className="text-xs text-muted-foreground">Approving sets aside {f(c.budgetMinor)} from your wallet. Creators are paid only from verified views and watch time; anything unused returns to your wallet when the campaign ends.</p>
              {!d.campaignsEnabled && <p className="text-xs text-muted-foreground">Creator campaigns are currently switched off by an administrator.</p>}
              <div className="flex flex-wrap gap-2">
                <Button disabled={approve.isPending || !d.campaignsEnabled} onClick={() => approve.mutate({ data: { campaignId: c.id } })}>Approve and set aside budget</Button>
                <Button variant="outline" disabled={close.isPending} onClick={() => close.mutate({ data: { campaignId: c.id } })}>Decline</Button>
                <Button variant="ghost" asChild><Link to="/wallet">Add funds</Link></Button>
              </div>
            </div>
          )}
          {(c.status === "active" || c.status === "paused") && <Button className="mt-4" variant="outline" disabled={close.isPending} onClick={() => close.mutate({ data: { campaignId: c.id } })}>End campaign and return unused budget</Button>}
          {c.creators.length > 0 && (
            <ul className="mt-5 space-y-3 border-t border-border pt-4">
              {c.creators.map((cr) => (
                <li key={cr.assignmentId} className="rounded-lg bg-muted p-3 text-sm">
                  <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-3"><span className="truncate font-medium text-foreground">{cr.name}</span><span className="text-xs text-muted-foreground">{label(cr.status)} · earned {f(cr.accruedMinor)}</span></div>
                  {cr.submission && (
                    <div className="mt-2 space-y-1">
                      <a href={cr.submission.contentUrl} target="_blank" rel="noreferrer" className="break-all text-accent underline">View submitted content</a>
                      <p className="text-muted-foreground">{cr.submission.caption}</p>
                      {cr.submission.aiSummary && <p className="text-xs text-muted-foreground">Kaliza's check of the caption and script (the video itself is not checked): {cr.submission.aiSummary}</p>}
                      {cr.submission.status === "pending_review" && (
                        <div className="flex flex-wrap gap-2 pt-1">
                          <Button size="sm" disabled={review.isPending} onClick={() => review.mutate({ data: { submissionId: cr.submission?.id ?? "", decision: "passed", note: "" } })}>Approve content</Button>
                          <Button size="sm" variant="outline" disabled={review.isPending} onClick={() => {
                            const note = window.prompt("What should the creator change?") ?? "";
                            if (note.trim()) review.mutate({ data: { submissionId: cr.submission?.id ?? "", decision: "needs_revision", note } });
                          }}>Ask for changes</Button>
                        </div>
                      )}
                    </div>
                  )}
                  {cr.post && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      <a href={cr.post.url} target="_blank" rel="noreferrer" className="text-accent underline">Post</a> · {label(cr.post.status)} · Views: {showCount(cr.post.views)} · Watch time: {showWatch(cr.post.watchMs)}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
      ))}
    </div>
  );
}
