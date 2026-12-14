export default function HomePage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-zinc-950 px-6 text-zinc-100">
      <section className="max-w-xl text-center">
        <p className="mb-3 text-sm font-medium uppercase tracking-[0.2em] text-zinc-400">
          AI Code Editor
        </p>
        <h1 className="text-4xl font-semibold tracking-tight">
          Welcome to your workspace
        </h1>
        <p className="mt-4 text-zinc-400">
          You’re signed in. Your coding workspace will appear here.
        </p>
      </section>
    </main>
  )
}
