# LET V1.2 — Configuratore LEDwall standard

Caricare tutti i file e sottocartelle dello ZIP su GitHub Pages (main / root), sovrascrivendo quelli esistenti, inclusi data, docs, design.js e design-engine.js. Prima dell'aggiornamento esportare i progetti V1.1 dall'archivio. Le chiavi localStorage e i formati JSON dei moduli precedenti restano invariati. V1.2 aggiunge nuove chiavi specifiche del configuratore.

## Nuove pagine
- **Configuratore LEDwall**: prodotto/variante, base/altezza, sistema di controllo, backup e funzioni opzionali. Rifiuta dimensioni non ottenibili dal solo formato scelto. Restituisce cabinet, risoluzione nativa, superficie, rapporto d'aspetto, peso, potenza massima, linee, distinta cavi e centraline, senza schema di mapping.
- **Amministrazione LEDwall**: inserimento, modifica, duplicazione ed eliminazione dei prodotti e delle centraline, ricerca, regole di capacità per porta, potenza/margine, import/export catalogo, caricamento catalogo pubblicato.
- Stampa PDF tramite browser, file progetto JSON indipendente dall'archivio dei collaudi, riapertura con ricalcolo usando il catalogo corrente. La bozza viene conservata nel browser. Il file esportato contiene anche lo snapshot del risultato originale.
- Prodotti dimostrativi chiaramente indicati. Sinapsi 8/16/24: solo numero delle porte e modalità backup forniti dall'utente, altri dati da completare. Nessuna centralina Colorlight, NovaStar o AOTO inserita con dati non verificati.

## Prima configurazione
1. Amministrazione > Prodotti LED > Aggiungi. Ogni formato/pitch è una variante autonoma. Inserire pixel esatti (non dedotti dal pitch), consumo massimo W/m² riferito alla potenza assorbita dalla rete, peso cabinet completo, sistemi di controllo e quattro codici cavo.
2. Amministrazione > Regole di calcolo. Inserire potenza disponibile per linea e margine da lasciare inutilizzato. Nessun valore elettrico preimpostato. Calcolo per cabinet interi: floor(potenza utilizzabile / potenza cabinet). Se un cabinet non entra o mancano i dati, risultato N/D.
3. Per ogni sistema sono preimpostati 650.000 pixel/porta a 60 Hz senza funzioni aggiuntive, come indicato dall'utente. Aggiungere i limiti per larghezza e altezza e le esatte combinazioni avanzate (HDR/10 bit, 120/240 Hz, 3D, Low latency dove supportate). Senza regola non viene ipotizzata una capacità. 
4. Amministrazione > Centraline: registrare porte, capacità totale utilizzabile (pixel unici dello schermo), limiti dimensionali globali e per porta, compatibilità per combinazioni di funzioni e modalità backup. Se un modello ha limiti diversi per modalità o backup, inserire profili distinti con nome esplicito, valori effettivi e flag coerenti. I dati incompleti sono marcati preliminari.
5. Esportare il catalogo e sostituire il file data/ledwall-catalog.json su GitHub. Gli utenti senza modifiche locali caricano il catalogo pubblicato; altrimenti usare il pulsante Carica catalogo pubblicato (sostituisce le modifiche locali dopo conferma). L'amministrazione è una pagina separata, non protetta da login; il catalogo pubblicato su GitHub Pages è pubblico, non inserire dati riservati.

## Regole
- Colorlight/NovaStar: 60/120/240 Hz, 10bit/HDR, 3D, Low latency; AOTO senza 3D e Low latency. Sinapsi solo 60 Hz e backup interno. Default: backup su centralina separata, eccetto Sinapsi (stessa centralina: metà porte primarie).
- Ottimizzazione interna: rettangoli pieni di cabinet, vincolo area pixel e dimensioni, partizione a tagli orizzontali/verticali con programmazione dinamica, ricerca esatta limitata nei casi piccoli. Se non è dimostrato il minimo globale, restituisce una soluzione realizzabile e segnala il limite teorico. Nessuno schema di mapping esposto. I limiti per porta mancanti rendono il numero preliminare.
- Cavi principali segnale: porte primarie + porte backup; link segnale: cabinet meno catene primarie (backup di ritorno sulla stessa catena, non secondo cablaggio integrale). Cavi alimentazione: linee principali + link per completare le catene. Per i principali mostra codice senza lunghezza; per i link codice completo.
- Centraline: confronto tra modelli compatibili registrati, prima quelli reali/non dimostrativi e con limiti completi, poi minor numero di unità e porte inutilizzate, poi capacità residua. Una centralina primaria, oppure una coppia identica per backup separato; nessun multi-controller primario. I conteggi della distinta seguono la prima scelta; in mancanza di modelli si usa la regola generale.
- Nessun suggerimento del formato video, nessun formato misto, curve, angoli, custom o strutture. Peso dei soli cabinet, non accessori.
- Questo è un dimensionamento commerciale preliminare; verificare tecnicamente limiti effettivi, connessioni, cablaggi, protezioni, carichi e prodotti prima di ordinare/installare. Non è un progetto elettrico.

## Moduli già presenti
Driver IC Selector, Database IC (180 modelli, Rev. 05), Quality Check, Archivio progetti, Test Patterns, Manuali: conservati dalla V1.1. Nessuna modifica alle chiavi o agli schemi JSON preesistenti. Per i progetti del nuovo configuratore usare l'esportazione dedicata.

## Collaudo
Test automatizzati del motore: 12×6 cabinet P1.95 (3072×1536 px, 72 cabinet, 8 porte primarie), Sinapsi backup 16 porte, rifiuto 3×2,75 m per 500×500, vincoli geometrici, margine, modalità non configurate e ranking. Sintassi di tutti i JS e integrità JSON/ZIP controllate. Browser di test locale non disponibile nell'ambiente; da verificare su GitHub Pages interfaccia completa, import/export e stampa.
