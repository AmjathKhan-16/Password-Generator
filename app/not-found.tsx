import { Button } from "@/components/ui/button";
export default function NotFound() {
  return <main className="grid min-h-screen place-items-center px-4 text-center"><div><h1 className="text-4xl font-black">Page not found</h1><p className="mt-3 text-[var(--muted)]">The route you opened does not exist.</p><a href="/"><Button className="mt-5">Return home</Button></a></div></main>;
}