# Mine matkvitteringer – nettapp for iPhone

Nettappen lar deg ta bilde av en matkvittering eller velge en fil, lese tekst på enheten og kontrollere butikk, dato, klokkeslett, varer, antall, pris, antall varer og totalsum før lagring. Du kan også registrere manuelt, redigere og slette. Prisen er summen for varelinjen.

## Prøv på Windows

På denne PC-en kan du dobbeltklikke snarveien **Mine matkvitteringer** i mappen over. La vinduet som åpnes, være åpent mens du bruker appen; lukk det når du er ferdig. Snarveien bruker Python som allerede er installert på denne PC-en og peker på den nåværende plasseringen av prosjektet. Hvis prosjektet flyttes, må snarveien opprettes på nytt.

Du kan også åpne PowerShell i denne mappen og kjøre:

```powershell
python Start-Matkvitteringer.py
```

Hovedfilen heter `Mine-matkvitteringer.html`; `index.html` åpner denne automatisk. Kameravalg kan variere på PC, men du kan også velge et bilde. Ikke åpne HTML-filen direkte med dobbeltklikk: tekstgjenkjenningen krever en nettserver. Bruk samme adresse hver gang: nettleseren lagrer kvitteringene separat for hver adresse.

## Bruk på iPhone

For bruk på iPhone må innholdet i denne mappen, inkludert `vendor`, først publiseres på en HTTPS-adresse. Windows-snarveien og startskriptet trengs ikke på iPhone. En lokal `localhost`-adresse på Windows er ikke tilgjengelig som `localhost` på iPhone. Ikke bruk en publiseringstjeneste som endrer eller analyserer appen dersom du ikke stoler på den.

Åpne HTTPS-adressen i Safari på iPhone, trykk på **Del**, og velg **Legg til på Hjem-skjerm**. Appen får navnet «Matkvitteringer» og et eget kvitteringsikon på hjemskjermen.

Du kan trykke **Skann kvittering** for å bruke kameraet, eller **Velg PDF eller bilde** for å hente en fil fra Filer. For eksempel kan du skanne i Genius Scan, eksportere til Filer og velge filen fra mappen din. Velg én kvittering per fil; en PDF med flere sider behandles som én kvittering. Kontroller opplysningene før du lagrer.

Appen er ikke publisert automatisk; du må selv velge og sette opp en HTTPS-vert før den kan åpnes fra iPhone.

## Personvern og begrensninger

- Bilder og PDF-filer behandles med PDF.js og Tesseract.js lokalt i nettleseren og lastes ikke opp av appen. Programfilene og norsk språkmodell leveres sammen med appen. Hvis filen ligger i iCloud eller en annen skytjeneste, kan Filer hente den derfra før den velges.
- Butikkdata og gjenkjent tekst lagres i nettleserens lokale lagring på denne enheten. Bildet lagres ikke av appen.
- Nettleserdata kan slettes av brukeren eller operativsystemet. Bruk av privat nettlesing kan føre til at lagringen forsvinner. Det finnes ingen sikkerhetskopi eller synkronisering mellom enheter.
- Nettleseren og hjemskjerm-appen kan ha hver sin lagring. Bruk samme inngang hver gang.
- Selve appfilene må kunne lastes fra HTTPS-verten; appen er ikke garantert å fungere uten internett.
- Kvitteringer varierer. Appen forsøker å identifisere blant annet vanlige norske butikkjeder, kort dato og antall på egne linjer. Butikk, dato, tidspunkt og varelinjer er bare forslag; de kan bli oversett eller feiltolket. Tosifret år tolkes som 2000–2099. For vektvarer angis antall i kg. Kontroller alltid mot originalen.

## Tredjepartskomponenter

`vendor` inneholder Tesseract.js 5.1.1, Tesseract.js-core 5.1.1 og PDF.js 4.8.69 (Apache-2.0), samt norsk språkmodell fra `@tesseract.js-data/nor` 1.0.0 (pakken oppgir MIT; den underliggende språkmodellen er Apache-2.0). Lisensene følger med i mappen. Se `package.json` for versjoner.
