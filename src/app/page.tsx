import Link from "next/link";

export default function Home() {
  return (
    <main className="ui-page mx-auto flex w-full max-w-5xl flex-col justify-center px-6 py-20 sm:px-10">
      <p className="ui-muted mb-4 inline-block w-fit rounded-full border ui-border px-3 py-1 text-sm">
        Experience Social MVP
      </p>
      <h1 className="max-w-3xl text-4xl font-semibold tracking-tight sm:text-6xl">
        Vivi adesso. Pubblica dopo.
      </h1>
      <p className="ui-muted mt-6 max-w-2xl text-base leading-relaxed sm:text-lg">
        Costruiamo un social centrato sulle esperienze reali. Upload foto solo dal giorno
        successivo alla fine dell&apos;attivita e massimo 5 foto per esperienza.
      </p>
      <div className="mt-10 flex flex-col gap-3 sm:flex-row">
        <Link href="/signup" className="ui-btn-primary text-center transition">
          Crea account
        </Link>
        <Link href="/login" className="ui-btn-secondary text-center transition hover:bg-black/5">
          Accedi
        </Link>
        <Link href="/app" className="ui-btn-secondary text-center transition hover:bg-black/5">
          Vai alla dashboard
        </Link>
      </div>
      <div className="mt-16 grid gap-4 sm:grid-cols-3">
        <div className="ui-card p-4">
          <h2 className="text-sm font-semibold">Esperienze</h2>
          <p className="ui-muted mt-2 text-sm">Viaggi, escursioni, attivita e tappe.</p>
        </div>
        <div className="ui-card p-4">
          <h2 className="text-sm font-semibold">Anti-FOMO</h2>
          <p className="ui-muted mt-2 text-sm">Upload ritardato + limite massimo 5 foto.</p>
        </div>
        <div className="ui-card p-4">
          <h2 className="text-sm font-semibold">Social Import</h2>
          <p className="ui-muted mt-2 text-sm">Importa esperienze altrui come bozza ispirazione.</p>
        </div>
      </div>
    </main>
  );
}
