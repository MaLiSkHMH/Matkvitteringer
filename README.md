# Mine matkvitteringer – nettapp for iPhone

Nettappen lar deg ta bilde av en matkvittering, lese tekst på enheten og kontrollere butikk, dato, klokkeslett, varer, antall og pris før lagring. Du kan også registrere manuelt, redigere og slette. Prisen er summen for varelinjen.

## Prøv på Windows

På denne PC-en kan du dobbeltklikke snarveien **Mine matkvitteringer** i mappen over. La vinduet som åpnes, være åpent mens du bruker appen; lukk det når du er ferdig. Snarveien bruker Python som allerede er installert på denne PC-en og peker på den nåværende plasseringen av prosjektet. Hvis prosjektet flyttes, må snarveien opprettes på nytt.

Du kan også åpne PowerShell i denne mappen og kjøre:

```powershell
python Start-Matkvitteringer.py
```

Hovedfilen heter `Mine-matkvitteringer.html`; `index.html` åpner denne automatisk. Kameravalg kan variere på PC, men du kan også velge et bilde. Ikke åpne HTML-filen direkte med dobbeltklikk: tekstgjenkjenningen krever en nettserver. Bruk samme adresse hver gang: nettleseren lagrer kvitteringene separat for hver adresse.

## Bruk på iPhone

For bruk på iPhone må innholdet i denne mappen, inkludert `vendor`, først publiseres på en HTTPS-adresse. Windows-snarveien og startskriptet trengs ikke på iPhone. En lokal `localhost`-adresse på Windows er ikke tilgjengelig som `localhost` på iPhone. Ikke bruk en publiseringstjeneste som endrer eller analyserer appen dersom du ikke stoler på den.

Åpne HTTPS-adressen i Safari på iPhone, trykk på **Del**, og velg **Legg til på Hjem-skjerm**. Appen får navnet «Matkvitteringer» og et eget kvitteringsikon på hjemskjermen. Åpne appen derfra, trykk **Skann kvittering**, ta et bilde, kontroller informasjonen og lagre. Følg eventuelle forespørsler fra iPhone om kameratilgang.

Appen er ikke publisert automatisk; du må selv velge og sette opp en HTTPS-vert før den kan åpnes fra iPhone.

## Personvern og begrensninger

- Bildet behandles med Tesseract.js lokalt i nettleseren og lastes ikke opp av appen. OCR-programmet og norsk språkmodell leveres sammen med appen.
- Butikkdata og gjenkjent tekst lagres i nettleserens lokale lagring på denne enheten. Bildet lagres ikke av appen.
- Nettleserdata kan slettes av brukeren eller operativsystemet. Bruk av privat nettlesing kan føre til at lagringen forsvinner. Det finnes ingen sikkerhetskopi eller synkronisering mellom enheter.
- Nettleseren og hjemskjerm-appen kan ha hver sin lagring. Bruk samme inngang hver gang.
- Selve appfilene må kunne lastes fra HTTPS-verten; appen er ikke garantert å fungere uten internett.
- Kvitteringer varierer. Butikk, dato, tidspunkt og varelinjer er bare forslag. Separat antall, rabatter og priser kan overses eller feiltolkes. Kontroller alltid mot originalen.

## Tredjepartskomponenter

`vendor` inneholder Tesseract.js 5.1.1 og Tesseract.js-core 5.1.1 (Apache-2.0), samt norsk språkmodell fra `@tesseract.js-data/nor` 1.0.0 (pakken oppgir MIT; den underliggende språkmodellen er Apache-2.0). Apache-2.0-lisensen følger med i mappen. Se `package.json` for versjoner.
