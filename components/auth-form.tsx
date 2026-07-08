"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import { KeyRound, LockKeyhole, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { loginSchema, registerSchema } from "@/lib/validators";

export function AuthForm({ mode }: { mode: "login" | "register" | "forgot" | "reset" }) {
  const [message, setMessage] = useState("");
  const schema = mode === "register" ? registerSchema : mode === "login" ? loginSchema : z.object({ email: z.string().email(), password: z.string().min(8).optional() });
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<any>({ resolver: zodResolver(schema), defaultValues: { remember: true } });

  async function onSubmit(values: any) {
    setMessage("");

    if (mode === "login") {
      const result = await signIn("credentials", {
        email: values.email,
        password: values.password,
        redirect: false,
        callbackUrl: "/dashboard"
      });

      if (result?.ok) {
        window.location.href = result.url || "/dashboard";
        return;
      }

      setMessage("Invalid email or password. Create an account first, then login.");
      return;
    }

    const path = mode === "register" ? "/api/auth/register" : mode === "forgot" ? "/api/auth/forgot-password" : "/api/auth/reset-password";
    const response = await fetch(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(values) });
    const data = await response.json().catch(() => ({}));
    setMessage(response.ok ? data.message ?? "Success" : data.error ?? "Request failed");
  }

  const title = mode === "login" ? "Login" : mode === "register" ? "Create account" : mode === "forgot" ? "Forgot password" : "Reset password";

  return (
    <main className="grid min-h-screen place-items-center px-4 py-8">
      <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
        <a href="/" className="mb-5 flex items-center justify-center gap-3"><span className="grid size-11 place-items-center rounded-lg bg-[var(--primary)] text-white"><LockKeyhole /></span><strong>CipherSafe</strong></a>
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2">{mode === "register" ? <UserPlus /> : <KeyRound />} {title}</CardTitle></CardHeader>
          <CardContent>
            <form className="grid gap-4" onSubmit={handleSubmit(onSubmit)}>
              {mode === "register" && <Field label="Name" error={errors.name?.message as string}><Input {...register("name")} placeholder="Your name" /></Field>}
              <Field label="Email" error={errors.email?.message as string}><Input {...register("email")} type="email" placeholder="you@example.com" /></Field>
              {(mode === "login" || mode === "register" || mode === "reset") && <Field label="Password" error={errors.password?.message as string}><Input {...register("password")} type="password" placeholder="8+ characters" /></Field>}
              {mode === "login" && <label className="flex items-center gap-2 text-sm font-bold"><input type="checkbox" {...register("remember")} /> Remember me</label>}
              <Button disabled={isSubmitting} type="submit" className="w-full">{isSubmitting ? "Please wait..." : title}</Button>
            </form>
            {message && <p className="mt-4 rounded-lg bg-emerald-50 p-3 text-sm font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-100">{message}</p>}
            <div className="mt-5 grid gap-2 text-center text-sm text-[var(--muted)]">
              <a href="/auth/login">Login</a><a href="/auth/register">Register</a><a href="/auth/forgot-password">Forgot password?</a>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </main>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return <label className="grid gap-2 text-sm font-bold">{label}{children}{error && <span className="text-xs text-red-600">{error}</span>}</label>;
}
