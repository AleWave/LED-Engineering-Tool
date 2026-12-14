# LET V1.1 — Consolidamento

Caricare tutti i file e sottocartelle dello ZIP su GitHub Pages (main / root), inclusi data, docs e help.js. Prima dell'aggiornamento esportare un backup completo dalla V1.0. Le chiavi localStorage e gli schemi JSON preesistenti restano invariati. Nessun server, account o sincronizzazione.

## Novità
- IMD (4-in-1) nel Selector, suggerimento nel Quality Check, aiuti e trasferimento dei dati.
- Quality Check: destinazione distinta dal profilo di valutazione; grayscale dichiarato, richiesto e verificato; luminanza e refresh dichiarati separati dalle soglie e dalle misure; aiuti contestuali per i parametri tecnici principali.
- Superficie e risoluzione inserite manualmente; limite pixel difettosi selezionabile in totale, pixel/m², %, ppm. Il totale dei difettosi è il conteggio dei pixel fisici distinti; categorie descrittive possono sovrapporsi. Indicatori con denominatori mancanti restano N/V. Nessun dimensionamento automatico del LEDwall.
- Non conformità: gravità, evidenza, data ed esito del ricollaudo, conservazione dei vecchi campi; riepilogo delle verifiche KO e validazione dei campi numerici.
- Report Quality Check più compatto, A4 landscape, esito in testa, legenda, colori, punti nominati, min/max/media e campi nuovi.
- Database Rev. 05, 180 modelli; scheda MBI5040 integrata da fonte primaria Macroblock: https://www.mblock.com.tw/en/Driver_ICs/LED_Driver_ICs/detail/35 (statico, 16/12 bit, S-PWM, dot correction, protezione termica e rilevazione guasti). Restano i limiti documentali e firmware già dichiarati.

## Uso
Selector: compila requisiti, usa ?, analizza, confronta IC e stampa report. Quality Check: compila anagrafica, prove, misure e gate; gestisci non conformità, salva o esporta. Archivio: conserva, esporta e importa progetti e backup. Test Patterns: genera PNG RGB 8 bit alla risoluzione nativa. Manuali: guide tecniche originali. Dati locali al browser; conservare backup JSON esterni.

## Verifiche
Sintassi JS, integrità JSON e ZIP, test Chromium con risorse locali iniettate (fetch e storage simulati); non è un collaudo di GitHub Pages. Verificare report reali e migrazione sul browser dell'utente. I criteri di valutazione sono operativi, non certificazioni. La futura sezione Engineering & Design è esclusa da questo aggiornamento.
