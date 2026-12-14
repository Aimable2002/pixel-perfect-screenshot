import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useRef, useState } from "react";
import { Send, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { meQuery, messagesQuery } from "@/lib/queries";
import { sendAgentMessage } from "@/lib/kaliza.functions";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export const Route = createFileRoute("/_authenticated/agent")({
  head: () => ({ meta: [{ title: "Kaliza agent" }, { name: "description", content: "Work with your Kaliza marketing agent." }, { property: "og:title", content: "Kaliza agent" }, { property: "og:description", content: "Work with your Kaliza marketing agent." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: AgentPage,
});

const starters = [
  "What do you need to know about my business to plan a campaign?",
  "Who are my most promising customer segments?",
  "Draft a creator campaign idea for next month.",
];

function AgentPage() {
  const { data: me } = useSuspenseQuery(meQuery);
  const biz = me.businesses[0];
  const qc = useQueryClient();
  const send = useServerFn(sendAgentMessage);
  const msgs = useQuery({ ...messagesQuery(biz?.id ?? ""), enabled: !!biz });
  const [text, setText] = useState("");
  const [pending, setPending] = useState<string | null>(null);
  const end = useRef<HTMLDivElement>(null);
  const pendingRef = useRef("");

  const m = useMutation({
    mutationFn: send,
    onSuccess: async () => { await qc.invalidateQueries({ queryKey: ["messages", biz?.id] }); await qc.invalidateQueries({ queryKey: ["overview", biz?.id] }); setPending(null); },
    onError: (e) => { setText((t) => t || pendingRef.current); setPending(null); toast.error(e instanceof Error ? e.message : "Kaliza couldn't respond"); },
  });

  useEffect(() => { end.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs.data, pending]);

  if (!biz) return <p className="text-muted-foreground">Set up your business first on the <Link to="/dashboard" className="text-accent underline">overview</Link>.</p>;

  function submit(content: string) {
    const c = content.trim();
    if (!c || m.isPending) return;
    setPending(c); pendingRef.current = c; setText("");
    m.mutate({ data: { businessId: biz!.id, content: c, requestId: crypto.randomUUID() } });
  }

  const list = msgs.data?.messages ?? [];
  return (
    <div className="mx-auto flex h-[calc(100vh-8rem)] max-w-3xl flex-col">
      <h1 className="font-display text-2xl font-semibold text-foreground">Kaliza agent</h1>
      <p className="text-sm text-muted-foreground">Working on {biz.name}. Each reply uses AI credits based on actual usage.</p>
      <div className="mt-4 flex-1 space-y-4 overflow-y-auto rounded-xl border border-border bg-card p-4">
        {list.length === 0 && !pending && (
          <div className="py-8 text-center">
            <Sparkles className="mx-auto h-6 w-6 text-accent" />
            <p className="mt-2 text-sm text-muted-foreground">Start with a goal, or try one of these:</p>
            <div className="mt-4 flex flex-col items-center gap-2">
              {starters.map((s) => <button key={s} onClick={() => submit(s)} className="rounded-full border border-border px-4 py-2 text-sm text-foreground hover:bg-muted">{s}</button>)}
            </div>
          </div>
        )}
        {list.map((msg) => <Bubble key={msg.id} role={msg.role} content={msg.content} />)}
        {pending && <><Bubble role="user" content={pending} /><div className="text-sm text-muted-foreground animate-pulse">Kaliza is thinking…</div></>}
        <div ref={end} />
      </div>
      <form className="mt-3 flex gap-2" onSubmit={(e) => { e.preventDefault(); submit(text); }}>
        <Textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="Tell Kaliza what you want to achieve…" className="min-h-12 flex-1 resize-none"
          onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); submit(text); } }} />
        <Button type="submit" size="icon" className="h-12 w-12 shrink-0" disabled={m.isPending} aria-label="Send"><Send /></Button>
      </form>
    </div>
  );
}

function Bubble({ role, content }: { role: string; content: string }) {
  const mine = role === "user";
  return (
    <div className={`flex ${mine ? "justify-end" : "justify-start"}`}>
      <div className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm ${mine ? "bg-primary text-primary-foreground" : "bg-muted text-foreground"}`}>{content}</div>
    </div>
  );
}
