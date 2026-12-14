import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { KalizaLogo } from "@/components/kaliza-logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/auth")({
  validateSearch: z.object({ as: z.string().optional() }),
  head: () => ({
    meta: [
      { title: "Sign in — Kaliza" },
      { name: "description", content: "Sign in or create your Kaliza account." },
      { property: "og:title", content: "Sign in — Kaliza" },
      { property: "og:description", content: "Sign in or create your Kaliza account." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const search = Route.useSearch();
  const navigate = useNavigate();
  const [mode, setMode] = useState<"signin" | "signup">("signup");
  const [kind, setKind] = useState<"business" | "creator">(search.as === "creator" ? "creator" : "business");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email, password,
          options: { emailRedirectTo: window.location.origin + "/dashboard", data: { account_type: kind } },
        });
        if (error) throw error;
        if (!data.session) {
          toast.success("Check your email to confirm your account, then sign in.");
          setMode("signin");
          return;
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
      if (kind === "creator") sessionStorage.setItem("kaliza_account_type", "creator");
      await navigate({ to: "/dashboard" });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-background px-4">
      <div className="pointer-events-none absolute inset-0 bg-glow" />
      <div className="relative w-full max-w-sm rounded-2xl border border-border bg-card p-6 shadow-xl">
        <KalizaLogo />
        <h1 className="mt-6 font-display text-2xl font-semibold text-foreground">
          {mode === "signup" ? "Create your account" : "Welcome back"}
        </h1>
        {mode === "signup" && (
          <div className="mt-4 grid grid-cols-2 gap-2 rounded-lg bg-muted p-1" role="radiogroup" aria-label="Account type">
            {(["business", "creator"] as const).map((k) => (
              <button key={k} type="button" role="radio" aria-checked={kind === k} onClick={() => setKind(k)}
                className={`rounded-md py-2 text-sm font-medium transition ${kind === k ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}>
                {k === "business" ? "Business" : "Creator"}
              </button>
            ))}
          </div>
        )}
        <form onSubmit={submit} className="mt-4 space-y-3">
          <div className="space-y-1.5"><Label htmlFor="email">Email</Label>
            <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></div>
          <div className="space-y-1.5"><Label htmlFor="password">Password</Label>
            <Input id="password" type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} /></div>
          <Button type="submit" className="w-full" disabled={busy}>{busy ? "Please wait…" : mode === "signup" ? "Create account" : "Sign in"}</Button>
        </form>
        <button type="button" className="mt-4 w-full text-center text-sm text-muted-foreground hover:text-foreground"
          onClick={() => setMode(mode === "signup" ? "signin" : "signup")}>
          {mode === "signup" ? "Already have an account? Sign in" : "New to Kaliza? Create an account"}
        </button>
      </div>
    </div>
  );
}
