# Backlog tecnico (non prioritario)

Elenco di cose da sistemare più avanti, non bloccanti per l'MVP.

## Auth

- [ ] Aggiungere un'opzione "Resta collegato" nella pagina di login.
  - Gestire la persistenza della sessione in base alla scelta dell'utente
    (sessione lunga vs sessione che scade alla chiusura del browser).
  - Verificare comportamento del refresh token Supabase in entrambi i casi.
- [x] Redirect automatico a `/login` se l'utente non è autenticato quando
  accede a un'area protetta (`/app/*`). Già presente in
  [src/app/app/layout.tsx](../src/app/app/layout.tsx); da tenere monitorato
  dopo il fix dei cookie nel client server-side
  ([src/lib/supabase/server.ts](../src/lib/supabase/server.ts)).

## Esperienze · Timeline giornaliera

- [x] Numero di giorni derivato da `start_date`/`end_date` (nessun campo
  ridondante), calcolato in
  [src/lib/domain/experience-days.ts](../src/lib/domain/experience-days.ts).
- [x] `experience_points` esteso con `day_number`, `sort_order`, `location`,
  `time_label` e rinominato `name` → `title`
  ([supabase/migrations/0003_experience_timeline.sql](../supabase/migrations/0003_experience_timeline.sql)).
- [x] Trigger DB che valida `day_number` contro la durata reale
  dell'esperienza + policy RLS insert/update/delete/select "own" (prima
  mancavano, solo il seed con service role poteva scrivere).
- [x] UI di gestione giorni con form "+" e select dei tipi di step predefiniti
  (volo, trasporto, alloggio, ristorante, bar, attività, trekking, obiettivo,
  nota, altro) in
  [src/app/app/experiences/\[id\]/page.tsx](../src/app/app/experiences/%5Bid%5D/page.tsx).
- [ ] Riordino drag&drop degli step nel giorno (oggi l'ordine è solo per
  ordine di inserimento tramite `sort_order`).
- [ ] Campi specifici per tipo di step (es. orario arrivo/partenza per i
  voli, check-in/check-out per l'alloggio) invece dei soli campi generici
  `time_label`/`location`/`note`.

## Esperienze · Modifica

- [x] **Redesign UX**: pagina `/edit` rimossa e assorbita nella pagina di
  dettaglio unica ([\[id\]/page.tsx](../src/app/app/experiences/%5Bid%5D/page.tsx)),
  con due tab in stile "foglio Excel" gestite da
  [experience-tabs.tsx](../src/components/experience-tabs.tsx): "Informazioni
  generali" (form di modifica, o vista sola-lettura se completata) e
  "Dettaglio giorni" (gestione step, o vista sola-lettura se completata). Di
  default si entra sulla prima tab; il link "Gestisci giorni" apre
  direttamente la seconda (`?tab=days`). Box foto/voto resta in cima,
  indipendente dalle tab, visibile solo quando l'esperienza è chiusa
  (giorno successivo alla fine).
- [x] Componenti di sola lettura riusabili tra profilo e feed:
  [general-info-read-only.tsx](../src/components/general-info-read-only.tsx)
  e [day-detail-read-only.tsx](../src/components/day-detail-read-only.tsx).
- [x] Nel profilo, le esperienze completate mostrano un badge "✓ Completata"
  al posto del pulsante "Gestisci giorni"
  ([experiences/page.tsx](../src/app/app/experiences/page.tsx)).
- [x] Nel feed, il dettaglio esperienza mostra ora le stesse due sezioni in
  sola lettura (senza box voto/foto) e il voto complessivo, che prima non
  veniva mai mostrato ([feed/\[id\]/page.tsx](../src/app/app/feed/[id]/page.tsx),
  [feed.ts](../src/lib/domain/feed.ts)).
- [x] Trigger DB `trg_cleanup_points_on_date_shrink`: se si riducono le date,
  elimina automaticamente lato DB gli step fuori range
  ([supabase/migrations/0004_experience_edit_and_sharing.sql](../supabase/migrations/0004_experience_edit_and_sharing.sql)).
- [ ] Avviso dinamico (via JS) che mostri *quanti* giorni/step verrebbero
  rimossi prima di confermare il salvataggio, invece del solo testo statico
  attuale.

## Condivisione (sharing)

- [x] Tabella `experience_shares` + RLS (owner gestisce, utente condiviso
  legge solo le proprie condivisioni) e policy select aggiuntive su
  `experiences`/`experience_photos`/`experience_points` per rendere visibile
  il contenuto a chi è stato condiviso, indipendentemente da `visibility`.
  Le policy incrociate usano funzioni `security definer`
  (`is_experience_owner`, `is_experience_shared_with_me`) per evitare
  `infinite recursion detected in policy`
  ([0004_experience_edit_and_sharing.sql](../supabase/migrations/0004_experience_edit_and_sharing.sql)).
- [x] Ricerca utenti libera per nome/username via
  [src/app/api/users/search/route.ts](../src/app/api/users/search/route.ts).
- [x] Selettore utenti con chip avatar+nome nel form
  ([share-user-picker.tsx](../src/app/app/experiences/share-user-picker.tsx))
  e stack di avatar con tooltip nativo su lista esperienze, profilo pubblico
  e feed ([share-avatar-stack.tsx](../src/components/share-avatar-stack.tsx)).
- [x] Gli errori di insert su `experience_shares` non vengono più ignorati
  silenziosamente ma fanno redirect con messaggio d'errore
  ([actions.ts](../src/app/app/experiences/actions.ts)).
- [x] **Bug fix**: `z.string().uuid()` in
  [experience.ts](../src/lib/validators/experience.ts) rifiutava con
  "Invalid UUID" gli id degli utenti demo del seed (nibble di versione non
  RFC4122, es. `a0000000-...`). Sostituito con una regex di formato più
  permissiva; il tipo `uuid` della colonna Postgres resta comunque la
  garanzia reale.
- [x] **Bug fix**: `getSharesByExperienceId` provava a fare un embed
  PostgREST `profiles(...)` su `experience_shares`, ma non esiste una FK
  diretta tra le due tabelle (entrambe puntano solo a `auth.users`), quindi
  la query falliva silenziosamente e le condivisioni esistenti non
  comparivano mai in modifica. Ora sono due query separate, come già in
  `attachAuthors` di [feed.ts](../src/lib/domain/feed.ts).
- [x] **Bug fix**: lo stack di avatar in
  [experiences/page.tsx](../src/app/app/experiences/page.tsx) era assoluto
  in alto a destra e si sovrapponeva al pulsante "Gestisci giorni". Reso
  configurabile via prop `className` in
  [share-avatar-stack.tsx](../src/components/share-avatar-stack.tsx); in
  questa pagina ora è impilato sopra il pulsante invece che in overlay.

## Profilo

- [x] **Bug fix**: la registrazione non crea mai una riga in `profiles`, per
  cui il primo salvataggio da Impostazioni profilo (es. modifica del nome)
  con `update(...).eq("id", user.id)` non aggiornava nulla (0 righe
  corrispondenti). `updateProfile` ora usa `upsert`
  ([profile-actions.ts](../src/app/app/experiences/profile-actions.ts)).
- [ ] Creare automaticamente la riga `profiles` alla registrazione (es.
  trigger su `auth.users` o step esplicito in `signUpWithPassword`), invece
  di fare affidamento sull'upsert al primo salvataggio profilo.
- [x] Upload foto profilo da file locale, non solo via URL: bucket storage
  `avatars` + policy RLS per-utente
  ([0006_avatar_uploads.sql](../supabase/migrations/0006_avatar_uploads.sql)),
  form aggiornato in
  [settings/page.tsx](../src/app/app/experiences/settings/page.tsx) (il file
  ha precedenza sull'URL se entrambi sono compilati).
- [x] Upload da file locale anche per le foto esperienza, con `addExperiencePhoto`
  in [actions.ts](../src/app/app/experiences/actions.ts) e bucket storage
  `experience-photos` + policy RLS per-esperienza
  ([0007_experience_completion.sql](../supabase/migrations/0007_experience_completion.sql)).

## Esperienze · Completamento e feed

- [x] Colonna `overall_rating` (1-5) su `experiences`
  ([0007_experience_completion.sql](../supabase/migrations/0007_experience_completion.sql)).
- [x] Il feed e il profilo pubblico mostrano solo esperienze con
  `status = 'publishable'`
  ([feed.ts](../src/lib/domain/feed.ts),
  [u/\[username\]/page.tsx](../src/app/app/u/%5Busername%5D/page.tsx)).
- [x] Azione `saveExperienceCompletion`: richiede un voto 1-5, consentita solo
  dal giorno successivo alla fine (stessa regola anti-FOMO delle foto),
  porta lo status a `publishable`
  ([actions.ts](../src/app/app/experiences/actions.ts)).
- [x] Trigger DB `trg_block_locked_experience_edit` /
  `trg_block_locked_experience_points`: una volta `publishable`, titolo,
  categoria, date, luogo, note, visibilità e giorni/step non sono più
  modificabili lato DB (oltre al blocco lato UI in `edit/page.tsx` e
  `[id]/page.tsx`); restano modificabili solo foto e voto
  ([0007_experience_completion.sql](../supabase/migrations/0007_experience_completion.sql)).
- [x] Popup di promemoria al login per le esperienze concluse ma non ancora
  completate (foto/voto mancanti), con dismiss per sessione via
  `sessionStorage`
  ([completion-reminder-modal.tsx](../src/components/completion-reminder-modal.tsx),
  richiamato da [layout.tsx](../src/app/app/layout.tsx)).
- [x] Query estratta in
  [pending-completions.ts](../src/lib/domain/pending-completions.ts) e
  riusata da layout, profilo e feed (invece di essere duplicata).
- [x] Box persistente (non dismissibile) `CompletionBanner`
  ([completion-banner.tsx](../src/components/completion-banner.tsx)),
  mostrata nel profilo ([experiences/page.tsx](../src/app/app/experiences/page.tsx))
  e fissata (`sticky`) in cima al feed ([feed/page.tsx](../src/app/app/feed/page.tsx)).
- [x] Nel profilo, ogni esperienza mostra "Completa attività" al posto di
  "Gestisci giorni" quando la data odierna supera la data fine e lo status
  non è ancora `publishable`
  ([experiences/page.tsx](../src/app/app/experiences/page.tsx)).
- [x] **Bug fix**: `experience_photos` ha RLS abilitata dalla 0001 ma non ha
  mai avuto policy di insert/update/delete (solo select), quindi il primo
  upload foto falliva con "new row violates row-level security policy".
  Aggiunte le policy per il proprietario
  ([0008_experience_photos_rls.sql](../supabase/migrations/0008_experience_photos_rls.sql)).
- [ ] Nessuna UI per eliminare una foto già caricata o per annullare il
  completamento di un'esperienza (oggi solo aggiunta foto e aggiornamento
  voto).
- [ ] Il popup di promemoria mostra solo le prime 3 esperienze pendenti;
  valutare paginazione o link "vedi tutte" se il numero cresce.

- [ ] Debounce sulla ricerca utenti (oggi parte una richiesta ad ogni tasto
  dopo 2 caratteri).
- [ ] Dare priorità agli amici nella ricerca prima di cercare su tutto il
  sistema (oggi è ricerca libera, come da richiesta esplicita per l'MVP).
- [ ] Stato "in attesa/accettata" per la condivisione, se in futuro si vuole
  una conferma esplicita da parte del destinatario prima che compaia nel suo
  feed.
- [ ] Limite massimo di utenti condivisibili per esperienza (oggi nessun
  tetto).
- [ ] Evento analytics alla condivisione, coerente con "Analytics + test
  critici" del backlog di delivery in [AGENTS.md](../AGENTS.md).

## Esplora e Cerca · Piano di sviluppo

Regola di esecuzione: completare e validare ogni milestone prima di iniziare
quella successiva. `Esplora` mostra esperienze reali e distinte; `Cerca`
restituisce proposte aggregate basate su ciò che ha fatto la community.

### Milestone 1 · Fondamenta discovery (completata)

- [x] Definire metadati strutturati minimi: tipo attività, difficoltà, area,
  paese, caratteristiche e stato di eleggibilità per Esplora.
- [x] Aggiungere migrazione SQL con vincoli, indici e valori di default
  compatibili con le esperienze esistenti.
- [x] Creare query di dominio separate per Esplora e Cerca.
- [x] Aggiungere navigazione e pagine `/app/explore` e `/app/search`.
- [x] Esplora: mostrare esperienze pubbliche, completate ed eleggibili,
  diversificate almeno per autore e località.
- [x] Cerca: form gratuito con attività, durata, difficoltà, area e feature;
  restituire un primo set deterministico di proposte basate su esperienze
  reali, con pulsante "Carica altri".
- [x] Dal dettaglio di un'esperienza che supporta una proposta, tornare alla
  ricerca preservando filtri, limite e risultati già mostrati; mantenere il
  ritorno anche cambiando tab nel dettaglio.
- [x] Aggiornare i dati demo per esercitare filtri e risultati.
- [x] Aggiungere test per filtri, eleggibilità e ranking deterministico.
- [x] Gate: validare UX, qualità risultati e distinzione Esplora/Cerca prima
  di procedere alla milestone 2.

### Milestone 1.1 · Motore di ricerca estendibile (in corso)

- [x] Definire `SearchIntent` come contratto unico per ricerca guidata free e
  interpretazione naturale premium.
- [x] Introdurre una tassonomia applicativa iniziale per attività, feature e
  sinonimi, mantenendo slug canonici indipendenti dalle label UI.
- [x] Estendere la ricerca guidata con attività e difficoltà multiple,
  intervallo di durata e feature obbligatorie, preferite ed escluse.
- [x] Aggiungere ricerca keyword gratuita su titolo, area, attività, feature
  e descrizione, con normalizzazione dei sinonimi noti.
- [x] Distinguere hard filter e preferenze nel ranking e spiegare perché una
  proposta corrisponde alla ricerca.
- [x] Preparare la UI premium "Chiedi al planner" come anteprima bloccata,
  senza collegare ancora entitlement o provider AI.
- [x] Aggiungere test del contratto, sinonimi, combinazioni multiple,
  esclusioni e ranking per preferenze.
- [ ] Introdurre un registro di metriche numeriche estendibili (durata in
  ore, distanza, dislivello, budget) con unità e validazione per attività.
- [ ] Mostrare filtri condizionali in base alle attività selezionate, senza
  caricare il form con campi non pertinenti.
- [ ] Cercare e aggregare anche gli step della timeline, non soltanto i dati
  generali dell'esperienza.
- [ ] Rendere gli errori di validazione del `SearchIntent` visibili nel form
  invece di demandarli alla pagina di errore Next.js.
- [ ] Gate: validare il motore su trekking giornaliero, viaggio urbano e una
  terza attività outdoor prima di iniziare salvataggi/popolarità.

### Milestone 2 · Salvataggi, qualità e diversificazione

- [ ] Introdurre preferiti/salvataggi con RLS e conteggi aggregati.
- [ ] Aggiungere segnali di completezza, qualità, popolarità e freschezza.
- [ ] Raggruppare esperienze simili in cluster senza eliminare i record
  originali; limitare i risultati ripetitivi per cluster.
- [ ] Rendere "Carica altri" cursor-based, escludendo cluster e proposte già
  mostrati nella sessione.
- [ ] Aggiungere badge con soglie verificabili: community, popolare,
  emergente, editoriale e verificata.
- [ ] Gate: verificare che i risultati siano vari e che i claim siano
  supportati da dati sufficienti.

### Milestone 3 · Premium e importazione

- [ ] Definire entitlement premium lato server; la ricerca resta disponibile
  agli utenti free.
- [ ] Free: consultazione completa e salvataggio, senza importazione.
- [ ] Premium: importare una proposta come esperienza, aggiungerla a
  un'esperienza esistente o importare singoli step in un giorno.
- [ ] Mantenere attribuzione alle esperienze e ai creator sorgente.
- [ ] Impedire import/modifica automatica su esperienze `publishable`.
- [ ] Tracciare funnel ricerca → apertura → salvataggio → importazione →
  completamento.
- [ ] Gate: validare conversione premium e reale utilizzo delle importazioni.

### Milestone 4 · Assistente contestuale premium

- [ ] Suggerire attività durante esperienze `planned` o `active` usando
  finestra temporale, partenza/arrivo, luoghi obbligatori, trasporto e
  preferenze.
- [ ] Generare più alternative fattibili e consentire "Aggiungi al giorno",
  "Cambia tappa" e "Genera alternativa".
- [ ] Separare calcoli deterministici (tempi, distanze, orari) dalla sintesi
  AI.
- [ ] Integrare progressivamente provider autorizzati per luoghi, percorsi,
  ristoranti e orari, mostrando sempre la provenienza del dato.
- [ ] Gate: validare accuratezza temporale e utilità in un caso reale, ad
  esempio quattro ore a Barcellona con Sagrada Familia e tapas.

### Milestone 5 · Creator program e monetizzazione

- [ ] Profili creator con analytics su aperture, salvataggi, importazioni e
  completamenti qualificati.
- [ ] Ranking creator basato soprattutto su utilizzo e completamento, non
  soltanto sui like.
- [ ] Definire verifica, moderazione, originalità e requisiti minimi prima di
  rendere monetizzabile un contenuto.
- [ ] Pilotare compensi per importazioni/completamenti qualificati; valutare
  in seguito vendita diretta o fondo creator.
- [ ] Aggiungere controlli antifrode, contestazioni, aspetti fiscali e
  termini del marketplace prima di qualsiasi payout.
- [ ] Gate: introdurre monetizzazione creator solo dopo aver validato domanda
  premium e utilizzo ricorrente delle esperienze importate.

