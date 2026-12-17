import { createFileRoute, Link, Outlet, redirect, useNavigate } from "@tanstack/react-router";
import { useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { Banknote, Bot, LayoutDashboard, Megaphone, LogOut, Shield, Video, Wallet } from "lucide-react";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { KalizaLogo } from "@/components/kaliza-logo";
import { becomeCreator } from "@/lib/kaliza.functions";
import { meQuery } from "@/lib/queries";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async () => {
    const { data } = await supabase.auth.getUser();
    if (!data.user) throw redirect({ to: "/auth" });
  },
  loader: ({ context }) => context.queryClient.ensureQueryData(meQuery),
  component: Shell,
});

function Shell() {
  const { data: me } = useSuspenseQuery(meQuery);
  const qc = useQueryClient();
  const navigate = useNavigate();
  const makeCreator = useServerFn(becomeCreator);

  useEffect(() => {
    if (sessionStorage.getItem("kaliza_account_type") === "creator" && !me.isCreator) {
      sessionStorage.removeItem("kaliza_account_type");
      void makeCreator().then(() => qc.invalidateQueries({ queryKey: ["me"] }));
    }
  }, [me.isCreator, makeCreator, qc]);

  async function signOut() {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    await navigate({ to: "/auth", replace: true });
  }

  const nav = [
    ...(me.isCreator && me.businesses.length === 0 ? [] : [
      { to: "/dashboard" as const, label: "Overview", icon: LayoutDashboard },
      { to: "/agent" as const, label: "Kaliza agent", icon: Bot },
      { to: "/campaigns" as const, label: "Campaigns", icon: Megaphone },
      { to: "/wallet" as const, label: "Wallet", icon: Wallet },
    ]),
    ...(me.isCreator ? [{ to: "/creator" as const, label: "Creator hub", icon: Video }] : []),
    ...(me.isAdmin ? [{ to: "/admin" as const, label: "Administration", icon: Shield }, { to: "/operations" as const, label: "Creator operations", icon: Banknote }] : []),
  ];

  return (
    <div className="min-h-screen bg-background md:grid md:grid-cols-[240px_minmax(0,1fr)]">
      <aside className="border-b border-sidebar-border bg-sidebar md:min-h-screen md:border-b-0 md:border-r">
        <div className="flex items-center justify-between px-4 py-4 md:block">
          <KalizaLogo />
          <button onClick={signOut} className="text-muted-foreground md:hidden" aria-label="Sign out"><LogOut className="h-4 w-4" /></button>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-3 pb-3 md:flex-col md:pb-0">
          {nav.map((n) => (
            <Link key={n.to} to={n.to} className="flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-sidebar-accent hover:text-foreground"
              activeProps={{ className: "bg-sidebar-accent text-foreground" }}>
              <n.icon className="h-4 w-4" /> {n.label}
            </Link>
          ))}
        </nav>
        <div className="mt-auto hidden px-4 py-6 md:block">
          <p className="truncate text-xs text-muted-foreground">{me.email}</p>
          <button onClick={signOut} className="mt-2 flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"><LogOut className="h-4 w-4" /> Sign out</button>
        </div>
      </aside>
      <main className="min-w-0 px-4 py-6 md:px-8 md:py-8"><Outlet /></main>
    </div>
  );
}
