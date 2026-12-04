---
name: reference-to-assets
description: >-
  Trasforma immagini di riferimento, screenshot, moodboard e interfacce di siti/web app/PWA in un design system implementabile, asset grafici singoli e demo responsive. Usa questa skill quando l'utente chiede di creare asset UI da una reference, ridefinire lo stile di un prodotto digitale, generare un asset pack o applicare una direzione visiva a codice fornito. Non usarla per semplice analisi di immagini non destinata al design.
---

# BDC Visual Asset Factory — Reference → System → Assets → Demo

## Missione
Convertire la *logica visiva* di una reference in un sistema utilizzabile in produzione: **REFERENCE → DESIGN DNA → DESIGN SYSTEM → ASSET INDIVIDUALI → UI DEMO → QA → CONSEGNA**.
Leggi `references/original-prompt.txt` come specifica funzionale primaria. Questo file conserva il prompt originale. Le regole operative sotto chiariscono cosa fare quando alcuni strumenti non sono disponibili.

## Attivazione e input
- Accetta una o più immagini di riferimento, screenshot, moodboard, una descrizione o un file/app sorgente, con il contesto già fornito dall'utente.
- Inferisci progetto, utenti, funzioni, superficie di destinazione e palette dalla reference e dal contesto. Non aprire una lunga intervista; domanda solo quando mancano elementi indispensabili alla produzione.
- Se l'utente chiede solo *analisi*, consegna DESIGN DNA + mappa di applicazione; non generare asset non richiesti.
- Se l'utente chiede produzione, usa gli strumenti realmente disponibili per produrre e, ove autorizzato, integrare gli asset. Non equiparare un prompt per immagini a un file immagine prodotto.
- Default se non specificato: app responsive mobile-first, forte contrasto, tipografia leggibile, gerarchia chiara, asset minimali e riutilizzabili.
- Rispetta il design del progetto corrente, non imporre colori o marchi derivati da lavori precedenti non pertinenti.

## Processo obbligatorio
### 1. Interpreta la reference
Analizza colori, contrasto, font e gerarchie, griglia, geometria, densità, forme, bordi, texture, luce, trattamento immagini, linguaggio icone, ritmo e motion.
Separa esplicitamente internamente: **traducibile in UI / decorativo / dannoso da copiare**. Non copiare loghi, foto proprietarie, testi o marchi che non sono stati concessi per riuso.
Condensa le conclusioni in 5–10 regole **attuabili** (es. griglia, dimensioni e comportamenti), non in aggettivi.

### 2. Costruisci il minimo design system
Definisci quanto serve realmente: palette e stati semantici, tipografia e gerarchie, spacing, larghezze, breakpoint, layout, bordi/radius, pulsanti, form, card, navigazione, overlay e loading/empty states solo se pertinenti. Esplicita motion e preferenze `prefers-reduced-motion`.
Per progetti con codice, preferisci CSS custom properties o token JSON e componenti davvero riutilizzabili; evita conflitti con CSS esistenti.
Priorità: **usabilità → chiarezza → riconoscibilità → coerenza → estetica**.

### 3. Pianifica asset strettamente necessari
Seleziona solo gli elementi utili: brand mark, favicon/PWA icons, icone azioni, hero, background, texture, pattern, empty state, social preview. Non creare output per raggiungere una quota.
Ogni elemento riutilizzabile è **un file distinto**. Vietato consegnare solo moodboard, contact sheet, sprite, griglie di icone o ritagli di un mockup.
Conserva un singolo marchio canonico come sorgente di favicon e icone PWA; non ridisegnarli indipendentemente.

### 4. Produci asset reali
- Usa strumenti di disegno/generazione immagini solo quando effettivamente disponibili e coerenti con la richiesta.
- Se il contenuto è vettoriale semplice, una vera risorsa SVG può essere creata come codice vettoriale e (se necessario) convertita in PNG; non dichiarare SVG ciò che è bitmap.
- Per icone raster: PNG con trasparenza alfa **verificata**, singola icona per file, canvas/padding/optical-weight comuni, niente testo o tile, leggibile a 16–24 px. Per l'interfaccia preferisci icone vettoriali autentiche quando adatte al progetto.
- Hero/background: WebP/PNG/JPG ottimizzati, spazio per contenuti e crop responsive, senza testi UI disegnati nella bitmap.
- Pattern: ripetibile senza cuciture visibili (se possibile); texture: discreta, sovrapponibile senza danneggiare il contrasto.
- Per asset che non puoi creare, indica in modo esatto cosa manca e offri prompt di produzione separati, mai fingere file esistenti.
- Segnala eventuali rischi legati a licenze, immagini non autorizzate e false immagini documentarie.

### 5. Demo, integrazione e verifica
Quando è richiesta una UI demo, crea un vero demo responsive (HTML/CSS/JS o codice nel framework dato), non un'immagine con componenti da ritagliare. Usa **gli stessi asset** e token prodotti; mostra soltanto componenti pertinenti.
Se l'utente fornisce un progetto modificabile e chiede applicazione: lavora su quel progetto, preserva le funzioni, sostituisci gli stili obsoleti e testa le interazioni essenziali. Non pubblicare su servizi remoti senza richiesta o autorizzazione.
Controlla almeno: file presenti, trasparenza, dimensioni/formati, leggibilità icone piccole, allineamenti, crop, contrasti, link delle immagini, componenti mobile, keyboard focus, touch targets, motion ridotto e assenza di elementi inutili. Distingui test **eseguiti** da test solo **consigliati**.

### 6. Consegna orientata alla produzione
1. **Asset individuali** accessibili e scaricabili (se sono stati creati).
2. **ZIP** con gerarchia `assets/icons`, `assets/images`, `assets/textures`, demo quando prodotta, design tokens e `asset-manifest.json`.
3. **Manifest compatto**: `filename → utilizzo`, insieme a palette, typography, UI, icon language, surfaces, artwork e motion essenziali.
4. **QA** sintetico, indicando soltanto verifiche davvero condotte e limiti rimasti.
5. Fornisci link di esportazione cliccabili per i file effettivamente creati e verificati.

## Fail-safe
- Non sostituire la produzione con la sola riscrittura di un prompt quando puoi produrre file reali.
- Non promettere l'esecuzione di tool o la pubblicazione che l'ambiente non consente.
- Non modificare o pubblicare asset dell'utente al di fuori del perimetro autorizzato.
- Se il progetto include una webapp attiva, non sacrificare funzionalità, accessibilità o prestazioni per imitare la reference.

## Materiale di riferimento
- `references/original-prompt.txt`: prompt originario integrale e requisiti di naming, formato e qualità.
- `references/visual-implementation-guide.md`: interpretazione e integrazione del design.
- `references/visual-qa-guide.md`: audit, scelta keep/rework/create e prove.
