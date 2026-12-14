import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { CheckCircle2, Circle } from "lucide-react";
import { meQuery } from "@/lib/queries";

export const Route = createFileRoute("/_authenticated/creator")({
  head: () => ({ meta: [{ title: "Creator hub — Kaliza" }, { name: "description", content: "Your Kaliza creator workspace." }, { property: "og:title", content: "Creator hub — Kaliza" }, { property: "og:description", content: "Your Kaliza creator workspace." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: CreatorHub,
});

function CreatorHub() {
  const { data: me } = useSuspenseQuery(meQuery);
  const steps = [
    { done: true, label: "Creator account created" },
    { done: false, label: "Connect your social accounts so Kaliza can verify publications and views" },
    { done: false, label: "Add payout details for verified earnings" },
    { done: false, label: "Receive campaign invitations matched to your audience" },
  ];
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <h1 className="font-display text-3xl font-semibold text-foreground">Creator hub</h1>
      <p className="text-muted-foreground">Signed in as {me.email}. You'll be paid for verified views and watch time — never for promises.</p>
      <div className="rounded-xl border border-border bg-card p-5">
        <h2 className="font-semibold text-foreground">Getting set up</h2>
        <ul className="mt-4 space-y-3">
          {steps.map((s) => (
            <li key={s.label} className="flex items-start gap-3 text-sm">
              {s.done ? <CheckCircle2 className="h-5 w-5 shrink-0 text-success" /> : <Circle className="h-5 w-5 shrink-0 text-muted-foreground" />}
              <span className={s.done ? "text-foreground" : "text-muted-foreground"}>{s.label}</span>
            </li>
          ))}
        </ul>
        <p className="mt-4 rounded-lg bg-muted p-3 text-xs text-muted-foreground">Account connection and campaign invitations open once creator campaigns are switched on. We'll notify you.</p>
      </div>
    </div>
  );
}
