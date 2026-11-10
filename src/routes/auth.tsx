import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { z } from "zod";
import { ArrowLeft, Loader2, MailCheck } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Logo, Mascot } from "@/components/bitey/Mascot";
import { cn } from "@/lib/utils";

const searchSchema = z.object({
  mode: z.enum(["signin", "signup", "forgot"]).optional(),
  redirect: z.string().optional(),
});

export const Route = createFileRoute("/auth")({
  validateSearch: (s) => searchSchema.parse(s),
  head: () => ({
    meta: [
      { title: "Sign in — BITEY" },
      { name: "description", content: "Sign in or create your BITEY account to start tracking meals." },
      { property: "og:title", content: "Sign in — BITEY" },
      { property: "og:description", content: "Sign in or create your BITEY account." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AuthPage,
});

function safeRedirect(r?: string) {
  if (!r) return "/home";
  try {
    const u = new URL(r, window.location.origin);
    if (u.origin !== window.location.origin) return "/home";
    return u.pathname + u.search;
  } catch {
    return "/home";
  }
}

function AuthPage() {
  const search = Route.useSearch();
  const navigate = useNavigate();
  const [mode, setMode] = useState<"signin" | "signup" | "forgot">(search.mode ?? "signup");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState<null | "confirm" | "reset">(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) navigate({ to: safeRedirect(search.redirect) as "/home", replace: true });
    });
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_IN" && session) navigate({ to: safeRedirect(search.redirect) as "/home", replace: true });
    });
    return () => data.subscription.unsubscribe();
  }, [navigate, search.redirect]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: window.location.origin + "/home", data: { display_name: name.trim() || undefined } },
        });
        if (error) throw error;
        if (!data.session) setSent("confirm");
      } else if (mode === "signin") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      } else {
        const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/reset-password` });
        if (error) throw error;
        setSent("reset");
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setBusy(false);
    }
  }

  async function google() {
    setBusy(true);
    const result = await lovable.auth.signInWithOAuth("google", { redirect_uri: window.location.origin + "/auth" });
    if (result.error) {
      toast.error(result.error.message ?? "Google sign-in failed");
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-dvh flex-col px-5 pb-10 pt-[max(env(safe-area-inset-top),1.25rem)]">
      <div className="mx-auto flex w-full max-w-md items-center justify-between">
        <Link to="/" className="press glass grid size-10 place-items-center rounded-full" aria-label="Back">
          <ArrowLeft className="size-5" />
        </Link>
        <Logo size={28} />
        <span className="size-10" />
      </div>

      <div className="mx-auto mt-8 w-full max-w-md animate-rise">
        {sent ? (
          <div className="glass rounded-[2rem] p-8 text-center">
            <div className="mx-auto grid size-14 place-items-center rounded-2xl bg-leaf/25 text-leaf-deep">
              <MailCheck className="size-7" />
            </div>
            <h1 className="text-heading mt-5">Check your inbox</h1>
            <p className="mt-2 text-muted-foreground">
              {sent === "confirm"
                ? `We sent a confirmation link to ${email}. Open it to start using BITEY.`
                : `We sent a password reset link to ${email}.`}
            </p>
            <Button variant="ghost" className="mt-6" onClick={() => { setSent(null); setMode("signin"); }}>
              Back to sign in
            </Button>
          </div>
        ) : (
          <>
            <Mascot
              mood="wave"
              size={60}
              say={mode === "signup" ? "Hi! I'm Bitey. Let's get you set up." : mode === "signin" ? "Welcome back, buddy!" : "No worries, it happens."}
            />
            <h1 className="text-title mt-6">
              {mode === "signup" ? "Create your account" : mode === "signin" ? "Sign in" : "Reset your password"}
            </h1>

            <div className="glass mt-6 rounded-[2rem] p-5 sm:p-6">
              {mode !== "forgot" && (
                <>
                  <button
                    type="button"
                    onClick={google}
                    disabled={busy}
                    className="press flex h-12 w-full items-center justify-center gap-[10px] rounded-full border border-[#747775] bg-[#FFFFFF] px-3 text-[14px] font-medium leading-5 text-[#1F1F1F] disabled:opacity-60"
                  >
                    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/></svg>
                    Continue with Google
                  </button>
                  <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground">
                    <span className="h-px flex-1 bg-border" />
                    or with email
                    <span className="h-px flex-1 bg-border" />
                  </div>
                </>
              )}

              <form onSubmit={onSubmit} className="space-y-4">
                {mode === "signup" && (
                  <div className="space-y-1.5">
                    <Label htmlFor="name">What should Bitey call you?</Label>
                    <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your first name" autoComplete="given-name" maxLength={40} />
                  </div>
                )}
                <div className="space-y-1.5">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" autoComplete="email" />
                </div>
                {mode !== "forgot" && (
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="password">Password</Label>
                      {mode === "signin" && (
                        <button type="button" onClick={() => setMode("forgot")} className="text-xs font-medium text-muted-foreground hover:text-foreground">
                          Forgot password?
                        </button>
                      )}
                    </div>
                    <Input
                      id="password"
                      type="password"
                      required
                      minLength={8}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={mode === "signup" ? "At least 8 characters" : "Your password"}
                      autoComplete={mode === "signup" ? "new-password" : "current-password"}
                    />
                  </div>
                )}
                <Button type="submit" size="lg" className="w-full" disabled={busy}>
                  {busy && <Loader2 className="animate-spin" />}
                  {mode === "signup" ? "Create account" : mode === "signin" ? "Sign in" : "Send reset link"}
                </Button>
              </form>
            </div>

            <p className="mt-6 text-center text-sm text-muted-foreground">
              {mode === "signup" ? "Already have an account? " : mode === "signin" ? "New to BITEY? " : "Remembered it? "}
              <button
                type="button"
                className={cn("font-semibold text-foreground underline-offset-4 hover:underline")}
                onClick={() => setMode(mode === "signup" ? "signin" : mode === "signin" ? "signup" : "signin")}
              >
                {mode === "signup" ? "Sign in" : mode === "signin" ? "Create one" : "Sign in"}
              </button>
            </p>
          </>
        )}
      </div>
    </div>
  );
}
