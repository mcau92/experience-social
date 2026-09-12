export default function AboutProjectPage() {
  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Info progetto</h1>
        <p className="ui-muted mt-2">
          Pagina temporanea con lo scopo di Experience Social durante la fase MVP.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="ui-card p-5">
          <h2 className="font-semibold">Esperienze</h2>
          <p className="ui-muted mt-2 text-sm">Crea e gestisci viaggio/escursione/attivita.</p>
        </div>
        <div className="ui-card p-5">
          <h2 className="font-semibold">Anti-FOMO</h2>
          <p className="ui-muted mt-2 text-sm">
            Upload foto dal giorno dopo la fine e massimo 5 foto per esperienza.
          </p>
        </div>
        <div className="ui-card p-5">
          <h2 className="font-semibold">Social Import</h2>
          <p className="ui-muted mt-2 text-sm">Importa esperienze altrui come bozza ispirazione.</p>
        </div>
      </div>
    </section>
  );
}
