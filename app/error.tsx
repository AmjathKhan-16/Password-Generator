"use client";
import { Button } from "@/components/ui/button";
export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <main className="grid min-h-screen place-items-center px-4 text-center"><div><h1 className="text-4xl font-black">Something went wrong</h1><p className="mt-3 text-[var(--muted)]">{error.message}</p><Button className="mt-5" onClick={reset}>Retry</Button></div></main>;
}