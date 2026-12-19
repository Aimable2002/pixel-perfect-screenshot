import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { checkDeposit, startDeposit } from "@/lib/payments.functions";
import { depositsQuery } from "@/lib/queries";
import { useAction } from "@/lib/use-action";
import { formatMinor } from "@/lib/credits";

export const selectClass = "h-9 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground";

export function DepositForm({ businessId, currency, precision }: { businessId: string; currency: string; precision: number }) {
  const qc = useQueryClient();
  const start = useServerFn(startDeposit);
  const check = useServerFn(checkDeposit);
  const [amount, setAmount] = useState("");
  const [phone, setPhone] = useState("");
  const [network, setNetwork] = useState<"MTN" | "AIRTEL">("MTN");
  const [requestId, setRequestId] = useState(() => crypto.randomUUID());
  const [pending, setPending] = useState<{ intentId: string; instruction: string | null } | null>(null);
  const history = useQuery(depositsQuery(businessId));

  const begin = useAction(start, [["deposits", businessId]], (out) => setPending({ intentId: out.intentId, instruction: out.instruction }));
  const status = useQuery({
    queryKey: ["depositStatus", pending?.intentId],
    enabled: !!pending,
    queryFn: async () => {
      const r = await check({ data: { intentId: pending?.intentId ?? "" } });
      if (r.status !== "processing" && r.status !== "pending") {
        await Promise.all([qc.invalidateQueries({ queryKey: ["overview", businessId] }), qc.invalidateQueries({ queryKey: ["deposits", businessId] })]);
      }
      return r;
    },
    refetchInterval: (q) => (q.state.data && q.state.data.status !== "processing" && q.state.data.status !== "pending" ? false : 6000),
    retry: false,
  });
  const done = status.data?.status === "succeeded" || status.data?.status === "failed";

  function reset() {
    setPending(null);
    setAmount("");
    setRequestId(crypto.randomUUID());
  }

  return (
    <div className="mt-5 border-t border-border pt-5">
      <h3 className="text-sm font-semibold text-foreground">Add campaign funds</h3>
      {pending ? (
        <div className="mt-3 space-y-3 rounded-lg bg-muted p-4 text-sm">
          {status.data?.status === "succeeded" ? <p className="text-success">Payment confirmed. Your funds are now available.</p>
            : status.data?.status === "failed" ? <p className="text-destructive">The payment did not go through. No money was added.</p>
            : <><p className="text-foreground">{pending.instruction ?? "Approve the payment request on your phone."}</p><p className="text-xs text-muted-foreground">Waiting for confirmation from Flutterwave… this page checks every few seconds.</p></>}
          {status.isError && <p className="text-destructive">{status.error instanceof Error ? status.error.message : "Could not check the payment"}</p>}
          <Button variant="outline" size="sm" onClick={done ? reset : () => void status.refetch()}>{done ? "Done" : "Check now"}</Button>
        </div>
      ) : (
        <form className="mt-3 grid gap-3 sm:grid-cols-3" onSubmit={(e) => {
          e.preventDefault();
          const minor = Math.round(Number(amount) * 10 ** precision);
          if (!Number.isFinite(minor) || minor <= 0) return;
          begin.mutate({ data: { businessId, requestId, amountMinor: minor, phone, network } });
        }}>
          <div><Label htmlFor="dep-amount">Amount ({currency})</Label><Input id="dep-amount" inputMode="decimal" required value={amount} onChange={(e) => setAmount(e.target.value)} /></div>
          <div><Label htmlFor="dep-phone">Mobile money number</Label><Input id="dep-phone" inputMode="tel" required placeholder="078…" value={phone} onChange={(e) => setPhone(e.target.value)} /></div>
          <div><Label htmlFor="dep-net">Network</Label>
            <select id="dep-net" className={selectClass} value={network} onChange={(e) => setNetwork(e.target.value === "AIRTEL" ? "AIRTEL" : "MTN")}><option value="MTN">MTN</option><option value="AIRTEL">Airtel</option></select></div>
          <div className="sm:col-span-3"><Button type="submit" disabled={begin.isPending}>{begin.isPending ? "Starting payment…" : "Pay with mobile money"}</Button></div>
        </form>
      )}
      {(history.data ?? []).length > 0 && (
        <ul className="mt-4 divide-y divide-border text-sm">
          {(history.data ?? []).map((d) => (
            <li key={d.id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 py-2">
              <span className="text-muted-foreground">{new Date(d.created_at).toLocaleString()}</span>
              <span className="text-foreground">{formatMinor(d.amount_minor, d.currency, precision)} · {d.status === "succeeded" ? "confirmed" : d.status === "failed" ? "failed" : "waiting"}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
