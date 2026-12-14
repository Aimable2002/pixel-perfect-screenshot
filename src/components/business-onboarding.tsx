import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { createBusiness } from "@/lib/kaliza.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const fields = [
  { key: "name", label: "Business name", required: true },
  { key: "business_type", label: "What kind of business is it?", placeholder: "e.g. Coffee roastery, fintech app" },
  { key: "location", label: "Where do you operate?", placeholder: "e.g. Kigali, Rwanda" },
  { key: "website", label: "Website or social page" },
] as const;

export function BusinessOnboarding() {
  const qc = useQueryClient();
  const save = useServerFn(createBusiness);
  const [form, setForm] = useState<Record<string, string>>({});
  const m = useMutation({
    mutationFn: save,
    onSuccess: () => { toast.success("Business saved. Kaliza is ready to learn about it."); void qc.invalidateQueries({ queryKey: ["me"] }); },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Could not save"),
  });
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm({ ...form, [k]: e.target.value });

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="font-display text-3xl font-semibold text-foreground">Tell Kaliza about your business</h1>
      <p className="mt-2 text-muted-foreground">This starts your private business knowledge. You can add more later by talking to the agent.</p>
      <form className="mt-6 space-y-4 rounded-xl border border-border bg-card p-5"
        onSubmit={(e) => { e.preventDefault(); m.mutate({ data: { name: form["name"] ?? "", ...form } }); }}>
        <div className="grid gap-4 sm:grid-cols-2">
          {fields.map((f) => (
            <div key={f.key} className="space-y-1.5">
              <Label htmlFor={f.key}>{f.label}</Label>
              <Input id={f.key} required={"required" in f} placeholder={"placeholder" in f ? f.placeholder : undefined} value={form[f.key] ?? ""} onChange={set(f.key)} />
            </div>
          ))}
        </div>
        <div className="space-y-1.5"><Label htmlFor="description">What do you sell?</Label>
          <Textarea id="description" value={form["description"] ?? ""} onChange={set("description")} /></div>
        <div className="space-y-1.5"><Label htmlFor="target_customers">Who are your customers?</Label>
          <Textarea id="target_customers" value={form["target_customers"] ?? ""} onChange={set("target_customers")} /></div>
        <div className="space-y-1.5"><Label htmlFor="goals">What do you want marketing to achieve?</Label>
          <Textarea id="goals" value={form["goals"] ?? ""} onChange={set("goals")} /></div>
        <Button type="submit" disabled={m.isPending}>{m.isPending ? "Saving…" : "Save business"}</Button>
      </form>
    </div>
  );
}
