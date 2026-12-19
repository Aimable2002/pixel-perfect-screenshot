import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { selectClass } from "@/components/deposit-form";
import { getCreatorHub, joinCampaign, refreshCreatorAccounts, refreshPost, registerPost, requestPayout, saveCreatorProfile, startAccountConnect, submitContent } from "@/lib/campaigns.functions";
import { creatorHubQuery } from "@/lib/queries";
import { useAction } from "@/lib/use-action";
import { formatMinor } from "@/lib/credits";
import { label, showCount, showWatch } from "@/lib/format";

export const Route = createFileRoute("/_authenticated/creator")({
  head: () => ({ meta: [{ title: "Creator hub — Kaliza" }, { name: "description", content: "Your Kaliza creator workspace." }, { property: "og:title", content: "Creator hub — Kaliza" }, { property: "og:description", content: "Your Kaliza creator workspace." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: CreatorHub,
});

const PLATFORMS = ["tiktok", "instagram", "facebook", "youtube"] as const;
const KEYS = [["creatorHub"]];
const card = "rounded-xl border border-border bg-card p-5";

function CreatorHub() {
  const q = useQuery(creatorHubQuery);
  const connectFn = useServerFn(startAccountConnect);
  const refreshFn = useServerFn(refreshCreatorAccounts);
  const payoutFn = useServerFn(requestPayout);
  const save = useAction(useServerFn(saveCreatorProfile), KEYS, () => toast.success("Profile saved"));
  const connect = useAction(connectFn, KEYS, (out) => { window.open(out.url, "_blank", "noopener"); });
  const refreshAccounts = useAction((_: void) => refreshFn(), KEYS, (out) => toast.success(out.count ? `${out.count} connected account(s) found` : "No connected accounts found yet"));
  const join = useAction(useServerFn(joinCampaign), KEYS);
  const payout = useAction((_: void) => payoutFn({ data: { requestId: crypto.randomUUID() } }), KEYS, () => toast.success("Payout requested"));

  if (q.isError) return <p className="text-destructive">{q.error instanceof Error ? q.error.message : "Could not load your creator hub"}</p>;
  if (!q.data) return <p className="text-muted-foreground">Loading your creator hub…</p>;
  const d = q.data;
  const f = (n: number) => formatMinor(n, d.currency, d.precision);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <h1 className="font-display text-3xl font-semibold text-foreground">Creator hub</h1>
      <p className="text-muted-foreground">You are paid for verified views and watch time on posts made from your connected accounts — never for promises.</p>

      <section className={card}>
        <h2 className="font-semibold text-foreground">Your profile and payout details</h2>
        <form key={d.profile?.displayName ?? "new"} className="mt-4 grid gap-3 sm:grid-cols-2" onSubmit={(e) => {
          e.preventDefault();
          const fd = new FormData(e.currentTarget);
          save.mutate({ data: { displayName: String(fd.get("name") ?? ""), bio: String(fd.get("bio") ?? ""), payoutPhone: String(fd.get("phone") ?? ""), payoutNetwork: fd.get("network") === "AIRTEL" ? "AIRTEL" : "MTN" } });
        }}>
          <div className="sm:col-span-2"><Label htmlFor="cr-name">Display name</Label><Input id="cr-name" name="name" required minLength={2} defaultValue={d.profile?.displayName ?? ""} /></div>
          <div className="sm:col-span-2"><Label htmlFor="cr-bio">About your audience</Label><Textarea id="cr-bio" name="bio" rows={2} maxLength={500} defaultValue={d.profile?.bio ?? ""} /></div>
          <div><Label htmlFor="cr-phone">Mobile money number for payouts</Label><Input id="cr-phone" name="phone" inputMode="tel" placeholder="078…" defaultValue={d.profile?.payoutPhone ? `0${d.profile.payoutPhone}` : ""} /></div>
          <div><Label htmlFor="cr-net">Network</Label><select id="cr-net" name="network" className={selectClass} defaultValue={d.profile?.payoutNetwork ?? "MTN"}><option value="MTN">MTN</option><option value="AIRTEL">Airtel</option></select></div>
          <div><Button type="submit" disabled={save.isPending}>Save</Button></div>
        </form>
      </section>

      <section className={card}>
        <h2 className="font-semibold text-foreground">Connected social accounts</h2>
        <p className="mt-1 text-sm text-muted-foreground">Connecting lets Kaliza confirm your posts and read their views. A link opens in a new tab; come back and press “Check my connections” when you are done.</p>
        {d.accounts.length > 0 && <ul className="mt-3 divide-y divide-border text-sm">{d.accounts.map((a) => <li key={a.id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 py-2"><span className="truncate text-foreground">{a.display_name ?? a.username ?? "Account"}</span><span className="text-muted-foreground">{a.platform}{a.followers !== null ? ` · ${showCount(a.followers)} followers` : ""}</span></li>)}</ul>}
        {d.profile ? (
          <div className="mt-4 flex flex-wrap gap-2">
            {PLATFORMS.map((p) => <Button key={p} size="sm" variant="outline" disabled={connect.isPending} onClick={() => connect.mutate({ data: { platform: p } })}>Connect {p}</Button>)}
            <Button size="sm" disabled={refreshAccounts.isPending} onClick={() => refreshAccounts.mutate()}>Check my connections</Button>
          </div>
        ) : <p className="mt-3 text-sm text-muted-foreground">Save your profile first.</p>}
      </section>

      <section className={card}>
        <h2 className="font-semibold text-foreground">Open campaigns</h2>
        {!d.campaignsEnabled && <p className="mt-2 text-sm text-muted-foreground">Creator campaigns are currently switched off by an administrator.</p>}
        {d.campaignsEnabled && d.open.length === 0 && <p className="mt-2 text-sm text-muted-foreground">No open campaigns right now.</p>}
        <ul className="mt-3 space-y-3">
          {d.open.map((c) => (
            <li key={c.id} className="rounded-lg bg-muted p-3 text-sm">
              <p className="font-medium text-foreground">{c.title}</p>
              <p className="mt-1 text-muted-foreground">{c.brief}</p>
              <p className="mt-2 text-xs text-muted-foreground">{c.platforms.join(", ")} · {f(c.viewRateMinor)} per 1,000 verified views · {f(c.watchHourRateMinor)} per verified watch hour · up to {f(c.capMinor)}</p>
              <Button className="mt-3" size="sm" disabled={join.isPending} onClick={() => join.mutate({ data: { campaignId: c.id } })}>Join campaign</Button>
            </li>
          ))}
        </ul>
      </section>

      <section className={card}>
        <h2 className="font-semibold text-foreground">Your campaign work</h2>
        {d.work.length === 0 && <p className="mt-2 text-sm text-muted-foreground">You have not joined a campaign yet.</p>}
        <ul className="mt-3 space-y-4">{d.work.map((w) => <WorkItem key={w.assignmentId} w={w} accounts={d.accounts} f={f} />)}</ul>
      </section>

      <section className={card}>
        <h2 className="font-semibold text-foreground">Earnings</h2>
        <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
          <div><dt className="text-xs text-muted-foreground">Earned from verified performance</dt><dd className="text-foreground">{f(d.earnedMinor)}</dd></div>
          <div><dt className="text-xs text-muted-foreground">Available to withdraw</dt><dd className="text-foreground">{f(d.availableMinor)}</dd></div>
        </dl>
        <p className="mt-2 text-xs text-muted-foreground">Minimum payout {f(d.minPayoutMinor)} · payout fee {(d.payoutFeeRate * 100).toFixed(1)}%. Payouts are sent to your mobile money number by the Kaliza team after review.</p>
        <Button className="mt-3" disabled={payout.isPending || d.availableMinor <= 0 || d.availableMinor < d.minPayoutMinor} onClick={() => payout.mutate()}>Request payout</Button>
        {d.payouts.length > 0 && <ul className="mt-4 divide-y divide-border text-sm">{d.payouts.map((p) => <li key={p.id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 py-2"><span className="text-muted-foreground">{new Date(p.requested_at).toLocaleDateString()}{p.admin_note ? ` · ${p.admin_note}` : ""}</span><span className="text-foreground">{f(p.net_minor)} · {label(p.status)}</span></li>)}</ul>}
      </section>
    </div>
  );
}

type Hub = Awaited<ReturnType<typeof getCreatorHub>>;

function WorkItem({ w, accounts, f }: { w: Hub["work"][number]; accounts: Hub["accounts"]; f: (n: number) => string }) {
  const submit = useAction(useServerFn(submitContent), KEYS, () => toast.success("Content sent for review"));
  const register = useAction(useServerFn(registerPost), KEYS, (out) => { if (out.verified) toast.success("Post verified"); else toast.error("We could not find that post on your connected account yet. Try again in a little while."); });
  const refresh = useAction(useServerFn(refreshPost), KEYS);
  const usable = accounts.filter((a) => w.platforms.includes(a.platform));
  const running = w.campaignStatus === "active";
  return (
    <li className="rounded-lg bg-muted p-3 text-sm">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-3"><span className="truncate font-medium text-foreground">{w.title}</span><span className="text-xs text-muted-foreground">{running ? label(w.status) : "Campaign ended"}</span></div>
      <p className="mt-1 text-muted-foreground">{w.brief}</p>
      {w.requirements.length > 0 && <ul className="mt-2 list-disc pl-5 text-xs text-muted-foreground">{w.requirements.map((r) => <li key={r}>{r}</li>)}</ul>}
      <p className="mt-2 text-xs text-muted-foreground">Earned {f(w.accruedMinor)} of up to {f(w.capMinor)}</p>
      {w.submission?.feedback && <p className="mt-2 text-xs text-foreground">Feedback: {w.submission.feedback}</p>}
      {running && (w.status === "accepted" || w.status === "revision_requested") && (
        <form className="mt-3 grid gap-2" onSubmit={(e) => {
          e.preventDefault();
          const fd = new FormData(e.currentTarget);
          submit.mutate({ data: { assignmentId: w.assignmentId, contentUrl: String(fd.get("url") ?? ""), caption: String(fd.get("caption") ?? ""), script: String(fd.get("script") ?? "") } });
        }}>
          <Label htmlFor={`url-${w.assignmentId}`}>Link to your draft video</Label><Input id={`url-${w.assignmentId}`} name="url" type="url" required placeholder="https://…" />
          <Label htmlFor={`cap-${w.assignmentId}`}>Caption</Label><Textarea id={`cap-${w.assignmentId}`} name="caption" rows={2} required minLength={3} maxLength={2200} />
          <Label htmlFor={`scr-${w.assignmentId}`}>Script or talking points (optional)</Label><Textarea id={`scr-${w.assignmentId}`} name="script" rows={2} maxLength={4000} />
          <div><Button type="submit" size="sm" disabled={submit.isPending}>Send for review</Button></div>
        </form>
      )}
      {running && w.status === "approved" && (!w.post || w.post.status !== "verified") && (
        usable.length === 0 ? <p className="mt-3 text-xs text-muted-foreground">Connect an account on {w.platforms.join(" or ")} to register your post.</p> : (
          <form className="mt-3 grid gap-2" onSubmit={(e) => {
            e.preventDefault();
            const fd = new FormData(e.currentTarget);
            register.mutate({ data: { assignmentId: w.assignmentId, accountId: String(fd.get("account") ?? ""), postUrl: String(fd.get("post") ?? "") } });
          }}>
            <Label htmlFor={`acc-${w.assignmentId}`}>Account you posted from</Label>
            <select id={`acc-${w.assignmentId}`} name="account" className={selectClass}>{usable.map((a) => <option key={a.id} value={a.id}>{a.platform} · {a.display_name ?? a.username ?? "account"}</option>)}</select>
            <Label htmlFor={`post-${w.assignmentId}`}>Link to the published post</Label><Input id={`post-${w.assignmentId}`} name="post" type="url" required placeholder="https://…" defaultValue={w.post?.url ?? ""} />
            <div><Button type="submit" size="sm" disabled={register.isPending}>{register.isPending ? "Verifying…" : "Verify my post"}</Button></div>
          </form>
        )
      )}
      {w.post && (
        <div className="mt-3 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 text-xs text-muted-foreground">
          <span>{label(w.post.status)} · Views: {showCount(w.post.views)} · Watch time: {showWatch(w.post.watchMs)}</span>
          {w.post.status === "verified" && <Button size="sm" variant="outline" disabled={refresh.isPending} onClick={() => refresh.mutate({ data: { publicationId: w.post?.id ?? "" } })}>Update numbers</Button>}
        </div>
      )}
    </li>
  );
}
