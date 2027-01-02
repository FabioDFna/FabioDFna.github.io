# Readit

Webapp personale per leggere **10 pagine al giorno per tutto il 2027**: libri, fumetti, manga ed ebook, senza distinzione. Obiettivo annuale: **3.650 pagine**, con regola flessibile — le pagine extra e i recuperi compensano i giorni saltati.

## Funzionalità

- **Oggi**: anello del progresso giornaliero, totale annuale, credito/debito sul ritmo dell'anno e ritmo necessario per finire in tempo.
- **Registrazione**: titolo, tipo, pagine, giorno (qualsiasi giorno passato del 2027), voto e nota facoltativi.
- **Libreria**: letture in corso anche parallele, avanzamento per titolo, finiti e abbandonati.
- **Obiettivi**: giornaliero, settimanale, mensile e annuale; livelli, traguardi, serie di giorni consecutivi, sfide extra e ricompense personalizzate.
- **Statistiche**: calendario annuale interattivo, grafici degli ultimi 14 giorni e per mese, record, medie, confronto per tipo di lettura e previsione di fine anno.
- **Promemoria serale** alle 21:00 se non hai registrato pagine (nei limiti consentiti dal browser).
- **Installabile** come PWA e utilizzabile offline dopo la prima apertura.
- **Privacy**: i dati restano solo sul telefono (`localStorage`). Nessun account, nessuna sincronizzazione, nessun tracciamento.

## Uso

Servi la cartella via HTTPS (per esempio GitHub Pages) e apri l'indirizzo dal telefono:

- Android/Chrome: menu **⋮ → Installa app** oppure **Aggiungi a schermata Home**.
- iPhone/Safari: **Condividi → Aggiungi a Home**.

In locale, per provare: `python3 -m http.server 8000` e apri `http://localhost:8000`.

## Struttura

- `index.html` — interfaccia, stili e logica (la logica pura è nello script `#readit-logic`).
- `manifest.webmanifest` — metadati PWA e icone.
- `sw.js` — service worker: cache dell'app per l'uso offline.
- `icons/` — icone 192, 512 e maskable.
- `tests/logic.test.mjs` — test della logica: `node tests/logic.test.mjs`.

Nessuna dipendenza e nessuna build: HTML, CSS e JavaScript puri.
