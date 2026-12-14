# LET – LED Engineering Tool V0.1

Web app statica, senza dipendenze esterne. Estrarre lo ZIP e caricare **il contenuto** della cartella nella root del repository (index.html deve trovarsi accanto al README). In Settings > Pages, scegliere Deploy from a branch, main, /(root), Save.

## Funzioni
- Questionario e preselezione per scan, refresh e corrente, con dati mancanti separati.
- Catalogo dei 165 modelli importato dal PDF comparativo Rev. 01, con fonti originali.
- Preferenza qualitativa PWM e indicazione del profilo Colorlight, non certificazione.
- Quality Check: segnaposto per versione futura.

## Limiti
Le specifiche del catalogo sono riportate dal PDF precedente e non sono state riverificate individualmente per questa release. Non usare le raccomandazioni come approvazione di produzione. Non esiste un punteggio di compatibilità convalidato. Grayscale, pitch, luminosità, costo e compatibilità di firmware richiedono verifica esterna. Il refresh è un dato dichiarato, non simultaneo allo scan massimo. I dati sono pubblici se caricati su repository pubblico.

Per test locale: `python -m http.server 8000` nella cartella, poi aprire http://localhost:8000. Non aprire direttamente index.html tramite file:// perché il browser può bloccare il caricamento JSON.
