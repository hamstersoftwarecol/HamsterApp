import { formatMoney } from "@hamsterapp/core-utils";

// Next.js exige export default en las páginas del App Router; es la única excepción a la regla de exports con nombre.
export default function Home() {
  const samplePrice = formatMoney({ amountMinor: 45_990_000, currency: "COP" });

  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col justify-center gap-6 px-4 py-16">
      <p className="text-xs font-semibold uppercase tracking-[0.3em] text-zinc-500">Sprint 0</p>
      <h1 className="text-5xl font-extrabold lowercase tracking-tight">
        hamster<span className="text-[#1E5BFF]">app</span>
      </h1>
      <p className="max-w-prose text-lg text-zinc-600 dark:text-zinc-300">
        Busca, compara y compra vuelos en pesos colombianos. El buscador llega en el sprint 1.
      </p>
      <p className="text-sm text-zinc-500">
        Ejemplo de formato de precio (TE-07): <span className="font-mono">{samplePrice}</span>
      </p>
    </main>
  );
}
