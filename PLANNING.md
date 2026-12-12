# PLANNING — App Meteo (progetto-settimana-10)
 
Pianificazione e documentazione delle scelte fatte durante lo sviluppo del progetto.
 
> 🔄 = scelta modificata o aggiunta rispetto alla pianificazione iniziale.
 
---
 
## 0. Stato di avanzamento
 
| Blocco | Contenuto | Stato |
|---|---|---|
| 0 | Setup (Recharts, `.env`, `.gitignore`) | ✅ |
| 1 | Struttura: rotte, Layout, Home, NotFound | ✅ |
| 2 | Header: data, ricerca, preferiti | ✅ |
| 3 | Recupero dati, errori, loading, AbortController | ✅ |
| 4 | Card con valori e variazioni | ✅ |
| 5 | Sidebar, alba e tramonto | ✅ |
| 6 | Grafico con Recharts | ✅ |
| 7 | Stile CSS basato sullo screenshot di riferimento | ✅ |
| 8 | Test | ✅ (5 test) |
| 9 | README e consegna | ⬜ |
 
### Struttura delle cartelle
 
```text
src/
├── components/
│   ├── fixed_components/
│   │   ├── Header.jsx
│   │   ├── Layout.jsx
│   │   └── SearchBar.jsx
│   ├── Home.jsx
│   ├── NotFound.jsx
│   ├── WeatherPage.jsx
│   ├── WeatherCard.jsx
│   ├── Sidebar.jsx
│   ├── SunCard.jsx
│   └── TemperatureChart.jsx
├── config/
│   └── config.js
├── utils/
│   └── time.js
├── tests/
├── App.jsx
└── main.jsx
```
 
- `Header.jsx`: data, preferiti e SearchBar.
- `Layout.jsx`: Header e Container con Outlet.
- `config.js`: API key e URL di base.
- `time.js`: funzioni per formattare orari e date.
 
---
 
## 1. Obiettivo del progetto
 
L'obiettivo è realizzare un'applicazione che permetta di consultare il meteo di una città scelta dall'utente, recuperando i dati direttamente dalle API di OpenWeatherMap.
 
L'utente può selezionare una città in due modi:
 
- Inserendo il nome nella barra di ricerca e premendo Enter.
- Cliccando su una delle città preferite.
 
Dopo la selezione viene aperta una pagina di dettaglio con le informazioni meteorologiche.
 
### Requisiti principali
 
- Selezione di una città e visualizzazione del relativo meteo.
- Reindirizzamento a una pagina di dettaglio dopo la selezione.
- Visualizzazione del meteo attuale, della temperatura e delle previsioni dei giorni successivi.
- Utilizzo delle API di OpenWeatherMap.
- Ricerca delle città tramite form.
- Ricerca eseguita solo al submit, non a ogni modifica dell'input.
- Gestione dei nomi incompleti, utilizzando il primo risultato restituito dalla Geocoding API.
- Messaggio di errore quando una città non viene trovata.
- Presenza di un gruppo di città preferite.
- Pagina 404 per le rotte inesistenti e per `/meteo` senza parametro.
- Link "Torna al meteo" nella pagina 404.
- Grafico delle temperature realizzato con Recharts.
 
Non ho escluso funzionalità dalla consegna: l'obiettivo è completare tutti i requisiti.
 
---
 
## 2. Dati e API
 
Per recuperare le informazioni utilizzo tre endpoint di OpenWeatherMap.
 
**Base URL:** `https://api.openweathermap.org`
 
### 2.1 Geocoding API
 
Serve a trasformare il nome della città nelle relative coordinate geografiche.
 
```http
GET /geo/1.0/direct?q={città}&limit=1&appid={API_KEY}
```
 
Restituisce un array di città con diversi campi:
 
- `name`: nome della città, generalmente in inglese.
- `local_names`: nomi localizzati, ad esempio `local_names.it`.
- `lat`: latitudine.
- `lon`: longitudine.
- `country`: codice del paese.
- `state`: stato o regione, quando disponibile.
 
Ho impostato `limit=1` perché mi interessa utilizzare il primo risultato disponibile.
 
### 2.2 Current Weather API
 
Serve a recuperare le condizioni meteorologiche attuali.
 
```http
GET /data/2.5/weather?lat={lat}&lon={lon}&units=metric&lang=it&appid={API_KEY}
```
 
I campi principali utilizzati sono:
 
- `weather[]`: descrizione, condizione meteorologica e icona.
- `main`: temperatura e umidità.
- `wind`: velocità del vento.
- `sys`: paese, alba e tramonto.
- `timezone`: differenza in secondi rispetto a UTC.
- `dt`: timestamp della rilevazione.
- `name`: nome della città.
 
### 2.3 5 Day / 3 Hour Forecast API
 
Serve a recuperare le previsioni dei cinque giorni successivi, con intervalli di tre ore.
 
```http
GET /data/2.5/forecast?lat={lat}&lon={lon}&units=metric&lang=it&appid={API_KEY}
```
 
Restituisce un oggetto contenente:
 
- `list[]`: array con le 40 previsioni.
  - `dt`: timestamp della previsione.
  - `main`: dati relativi alla temperatura.
  - `weather[]`: condizioni meteorologiche.
  - `wind`: velocità del vento.
  - `pop`: probabilità di precipitazioni.
  - `dt_txt`: data e ora della previsione.
- `city`: informazioni sulla città.
 
### 2.4 Ordine delle richieste
 
Le chiamate vengono effettuate in questo ordine:
 
1. **Geocoding API**, per ottenere latitudine e longitudine.
2. **Current Weather** e **Forecast**, che vengono eseguite contemporaneamente tramite `Promise.all`.
 
Le ultime due richieste dipendono entrambe dalle coordinate restituite dalla Geocoding API, quindi non è necessario eseguirle una dopo l'altra.
 
I dati vengono utilizzati in questo modo:
 
| API | Utilizzo |
|---|---|
| Geocoding | Nome italiano della città |
| Current Weather | Vento, temperatura, umidità e Sidebar |
| Forecast | Probabilità di pioggia, variazioni e grafico |
 
### 2.5 Campi utilizzati nell'interfaccia
 
#### Geocoding
 
- Nome della città nella Sidebar: `local_names.it`.
 
Se il nome italiano non è disponibile, utilizzo `name` come alternativa:
 
```js
place.local_names?.it ?? place.name
```
 
#### Current Weather
 
- Vento: `wind.speed`.
- Temperatura: `main.temp`.
- Umidità: `main.humidity`.
- Paese: `sys.country`, convertito da codice ISO (es. `IT`) a nome completo tramite `Intl.DisplayNames`.
- Icona meteo: `weather[0].main`.
- Descrizione: `weather[0].description`.
- Alba: `sys.sunrise`.
- Tramonto: `sys.sunset`.
- Fuso orario: `timezone`.
 
#### Forecast
 
- Probabilità di pioggia: `list[0].pop * 100`.
- Grafico: un elemento ogni otto previsioni, utilizzando `dt` e `main.temp`.
 
### 2.6 Conversione delle unità
 
Per visualizzare correttamente i valori effettuo queste conversioni:
 
| Dato | Conversione |
|---|---|
| Temperatura | Con `units=metric` arriva già in °C |
| Vento | Da m/s a km/h, moltiplicando per 3.6 |
| Probabilità di pioggia | Da 0–1 a percentuale, moltiplicando per 100 |
| Timestamp | Da secondi a millisecondi, moltiplicando per 1000 |
 
I valori delle card vengono formattati con `.toFixed(1)` per mostrare un solo decimale.
 
### 2.7 Gestione degli errori API
 
Ho previsto due situazioni differenti:
 
**Città inesistente**
 
- La Geocoding API restituisce una risposta valida con array vuoto (`[]`).
- Controllo `geoData.length === 0`, interrompo il caricamento e mostro il messaggio "Città non trovata".
 
**Errore della richiesta**
 
- Se `response.ok` è `false`, ad esempio per una API key non valida, lancio un errore che viene gestito dal `catch`.
 
In questo modo distinguo una città inesistente da un problema nel recupero dei dati.
 
### 2.8 API key e variabili d'ambiente
 
La chiave API viene salvata in un file `.env` nella directory principale:
 
```env
VITE_API_KEY=la_tua_chiave
```
 
🔄 Ho deciso di leggere la chiave una sola volta nel file `src/config/config.js`, insieme al `BASE_URL`, e di importare i valori nei componenti che ne hanno bisogno.
 
```js
export const API_KEY = import.meta.env.VITE_API_KEY;
```
 
Il file `.env` è inserito nel `.gitignore` tramite la regola:
 
```gitignore
*.env
```
 
Dopo ogni modifica al file `.env` è necessario riavviare il server di sviluppo.
 
> ⚠️ La chiave API non deve essere inserita nei commit, negli screenshot o in altri contenuti pubblici.
 
---
 
## 3. Rotte
 
Ho utilizzato React Router per gestire la navigazione tra le pagine.
 
| Path | Pagina | Funzione |
|---|---|---|
| `/` | Home | Ricerca e messaggio "Cerca una città" |
| `/meteo/:city` | WeatherPage | Dettaglio meteo della città |
| `*` | NotFound | Pagina 404 |
 
La rotta dinamica è `meteo/:city`.
 
Il parametro `city` viene recuperato tramite:
 
```js
const { city } = useParams();
```
 
Se viene visitato `/meteo` senza specificare una città, React Router non trova la rotta dinamica e mostra la pagina 404.
 
Lo stesso accade quando viene inserito un percorso inesistente, ad esempio `/pippo`.
 
Nella pagina 404 è presente un link per tornare alla homepage:
 
```jsx
<Link to="/">Torna al meteo</Link>
```
 
### 3.1 Layout condiviso
 
L'Header deve rimanere visibile in tutte le pagine.
 
Per questo ho creato un componente `Layout` che contiene:
 
```jsx
<Header />
 
<Container fluid>
  <Outlet />
</Container>
```
 
Tutte le rotte sono annidate all'interno del Layout, che permette di mantenere l'Header senza doverlo ripetere nei singoli componenti.
 
---
 
## 4. Componenti
 
Ho cercato di mantenere una struttura semplice, senza creare componenti separati quando non sono necessari.
 
La regola che ho seguito è: **creare un componente autonomo quando ha una propria logica oppure quando può essere riutilizzato.**
 
### 4.1 Albero dei componenti
 
🔄 Data e preferiti sono gestiti direttamente nell'Header. Ho evitato di creare componenti separati come `CurrentDate` e `FavoriteCities`, perché in questo caso sarebbero stati inutilmente frammentati.
 
```text
Layout
├── Header
│   └── SearchBar
└── Container > Outlet
    ├── Home
    ├── WeatherPage
    │   ├── WeatherCard ×4
    │   ├── TemperatureChart
    │   └── Sidebar
    │       └── SunCard ×2
    └── NotFound
```
 
### 4.2 Componenti e props
 
| Componente | Funzione | Props |
|---|---|---|
| Header | Mostra data e città preferite | Nessuna |
| SearchBar | Gestisce la ricerca | Nessuna |
| Layout | Struttura condivisa delle pagine | Nessuna |
| Home | Homepage | Nessuna |
| NotFound | Pagina 404 | Nessuna |
| WeatherPage | Recupera e gestisce i dati meteo | Nessuna |
| WeatherCard | Mostra i valori delle card | `icon`, `title`, `value`, `variation` |
| Sidebar | Mostra il riepilogo del meteo | `current`, `place` |
| SunCard | Mostra alba e tramonto | `icon`, `title`, `timestamp`, `timezone` |
| TemperatureChart | Mostra il grafico delle temperature | `data`, `title` |
 
🔄 Per `SunCard` ho aggiunto la prop `timezone`, necessaria per visualizzare correttamente l'orario locale della città.
 
🔄 Per `Sidebar` ho aggiunto `place`, così da poter utilizzare il nome italiano restituito dalla Geocoding API.
 
### 4.3 Componenti con logica e componenti presentazionali
 
Ho diviso i componenti in base alle responsabilità.
 
**Componenti con logica:**
 
- `WeatherPage`: fetch, gestione del caricamento e degli errori.
- `SearchBar`: stato dell'input e navigazione.
 
**Componenti principalmente presentazionali:**
 
- `WeatherCard`
- `SunCard`
- `TemperatureChart`
- `Sidebar`
- `Header`
- `Home`
- `NotFound`
 
### 4.4 React Bootstrap
 
Per realizzare il layout ho utilizzato i componenti di React Bootstrap:
 
| Componente | Utilizzo |
|---|---|
| `Container`, `Row`, `Col` | Struttura e griglia responsive |
| `Form`, `Form.Control` | Barra di ricerca |
| `Nav`, `Nav.Link` | Città preferite |
| `Card` | Card meteo, alba, tramonto e grafico |
| `Alert` | Messaggi di errore |
| `Spinner` | Caricamento |
 
Per i preferiti utilizzo `Nav variant="pills"` con `Nav.Link as={NavLink}`, così React Router gestisce automaticamente la classe `active`.
 
🔄 Per le icone ho utilizzato inizialmente emoji, ad esempio ☁️ 🌧️ 💨 🌡️ 💧 🌅 🌇. Successivamente le ho sostituite con le icone di **React Bootstrap Icons**, per avere uno stile uniforme con il resto dell'interfaccia.
 
---
 
## 5. Stato e flusso dei dati
 
### 5.1 Stati utilizzati
 
#### WeatherPage
 
🔄 Ho scelto di raggruppare i dati meteorologici in un unico stato, invece di creare uno stato separato per ogni risposta API.
 
```js
const [weatherData, setWeatherData] = useState(null);
const [isLoading, setIsLoading] = useState(true);
const [error, setError] = useState(null);
```
 
`weatherData` contiene un unico oggetto con questa struttura:
 
```js
{
  current,
  forecast,
  place
}
```
 
Dove:
 
- `current` contiene i dati del meteo attuale.
- `forecast` contiene le previsioni.
- `place` contiene il risultato della Geocoding API (`geoData[0]`).
 
#### SearchBar
 
```js
const [searchText, setSearchText] = useState("");
```
 
L'input è controllato tramite `value` e `onChange`.
 
La città selezionata non viene salvata in uno stato: viene recuperata direttamente dall'URL con `useParams`.
 
### 5.2 Dove vive lo stato?
 
Lo stato `weatherData` rimane in `WeatherPage`, che è il componente genitore dei componenti che visualizzano i dati.
 
Ogni componente figlio riceve tramite props solo le informazioni di cui ha bisogno.
 
### 5.3 Città e URL
 
Ho scelto di mantenere la città nell'URL anziché in uno stato locale.
 
In questo modo:
 
- La pagina può essere ricaricata senza perdere la città.
- Il link può essere condiviso.
- La navigazione tra città diverse è gestita da React Router.
 
Ho verificato che il refresh mantenga correttamente la città selezionata.
 
### 5.4 useEffect e recupero dei dati
 
La richiesta parte quando cambia il parametro `city`.
 
```js
useEffect(() => {
  async function loadWeather() {
    // Recupero dei dati
  }
 
  loadWeather();
}, [city]);
```
 
La funzione asincrona viene dichiarata all'interno dell'effect e chiamata subito, perché il callback di `useEffect` non deve essere direttamente `async`.
 
La dipendenza è `[city]`, non `weatherData`, per evitare richieste ripetute e possibili cicli infiniti.
 
### 5.5 AbortController
 
🔄 Inizialmente avevo considerato l'utilizzo di un semplice flag `ignore`, ma ho scelto `AbortController` perché permette di annullare realmente le richieste precedenti.
 
Il funzionamento è questo:
 
1. Creo un nuovo `AbortController`.
2. Passo il suo `signal` a tutte e tre le fetch.
3. Quando cambia città, il cleanup esegue `controller.abort()`.
4. Nel `catch` controllo se l'errore è un `AbortError`.
5. Nel `finally` aggiorno `isLoading` solo se la richiesta non è stata annullata.
 
```js
const controller = new AbortController();
const { signal } = controller;
 
// Nelle fetch:
fetch(url, { signal });
 
// Cleanup:
return () => controller.abort();
```
 
Nel `catch`:
 
```js
if (err.name === "AbortError") return;
```
 
Nel `finally`:
 
```js
if (!signal.aborted) {
  setIsLoading(false);
}
```
 
Ho scelto questa soluzione per evitare che i dati di una città precedente possano sovrascrivere quelli della città selezionata successivamente.
 
Inoltre, nel pannello Network del browser, le richieste annullate risultano come `canceled`.
 
---
 
## 6. Ricerca delle città
 
### 6.1 Input controllato
 
Ho utilizzato un input controllato, con `value` e `onChange`, così da avere sempre disponibile il testo inserito dall'utente.
 
### 6.2 Evento di ricerca
 
La ricerca parte tramite `onSubmit` del form.
 
Non utilizzo `onChange` per avviare le richieste, perché voglio che la ricerca venga effettuata solo quando l'utente conferma l'inserimento.
 
Premendo Enter il form viene inviato normalmente.
 
All'inizio della funzione di submit utilizzo:
 
```js
e.preventDefault();
```
 
per evitare il comportamento predefinito del browser.
 
### 6.3 Navigazione dopo il submit
 
Dopo aver controllato il testo inserito, utilizzo `useNavigate` per modificare l'URL:
 
```js
navigate(`/meteo/${cleanText}`);
```
 
A questo punto `WeatherPage` rileva il nuovo parametro `city` e avvia automaticamente il recupero dei dati.
 
### 6.4 Nomi incompleti e caratteri speciali
 
La Geocoding API viene chiamata con `limit=1`, quindi utilizzo il primo risultato restituito:
 
```js
geoData[0]
```
 
Per gestire correttamente spazi e caratteri speciali utilizzo `encodeURIComponent(city)`.
 
### 6.5 Input vuoto
 
Prima di navigare applico `.trim()` al testo inserito.
 
Se il risultato è vuoto, interrompo la funzione con `return`, senza modificare l'URL e senza avviare richieste.
 
---
 
## 7. Città preferite
 
Le città preferite sono salvate in un array costante, dichiarato fuori dal componente Header:
 
```js
const favoriteCities = ["Genova", "Milano", "Roma", "Napoli"];
```
 
Ogni città viene visualizzata tramite `.map()` e utilizza `cityName` come `key`.
 
Al click viene aperta la relativa pagina:
 
```text
/meteo/NomeCittà
```
 
Il recupero dei dati rimane responsabilità di `WeatherPage`.
 
### 7.1 Evidenziazione della città attiva
 
🔄 Ho scelto di utilizzare `Nav.Link as={NavLink}` all'interno di `Nav variant="pills"`.
 
In questo modo React Router aggiunge automaticamente la classe `active` alla città corrispondente all'URL corrente e Bootstrap gestisce la colorazione della pillola.
 
Ho verificato il funzionamento: la città selezionata viene evidenziata correttamente.
 
Il colore è stato poi adattato a quello dello screenshot di riferimento.
 
---
 
## 8. Stati dell'interfaccia
 
Ho previsto tre situazioni principali nella pagina di dettaglio.
 
### 8.1 Caricamento
 
Durante il recupero dei dati mostro uno spinner centrato:
 
```jsx
<Spinner animation="border" />
```
 
### 8.2 Errore
 
In caso di errore mostro:
 
```jsx
<Alert variant="danger">
  Messaggio di errore
</Alert>
```
 
L'Alert sostituisce le card, il grafico e la Sidebar, mentre l'Header rimane sempre visibile.
 
### 8.3 Contenuto normale
 
Nella `WeatherPage` controllo gli stati in questo ordine:
 
1. `isLoading`: mostro lo Spinner.
2. `error`: mostro l'Alert.
3. Nessuno dei due: mostro il contenuto meteorologico.
 
### 8.4 Prima apertura dell'applicazione
 
Quando l'utente apre l'app per la prima volta, viene visualizzata la homepage (`/`) con l'Header e il messaggio:
 
> "Cerca una città".
 
---
 
## 9. Dettaglio meteo
 
### 9.1 Card informative
 
Le quattro card mostrano:
 
| Card | Dato utilizzato |
|---|---|
| Vento | `current.wind.speed` |
| Temperatura | `current.main.temp` |
| Umidità | `current.main.humidity` |
| Probabilità di pioggia | `forecast.list[0].pop` |
 
I dati vengono convertiti nelle unità di misura necessarie prima di essere passati ai componenti.
 
### 9.2 Variazioni tra le previsioni
 
Per calcolare le variazioni ho creato una funzione `getVariation(nowValue, nextValue, unit)` fuori dal componente.
 
La funzione confronta il valore attuale con quello della previsione successiva e restituisce il valore della differenza con il relativo indicatore:
 
- `↑` se il valore aumenta.
- `↓` se il valore diminuisce.
- `=` se il valore rimane invariato.
 
La differenza viene calcolata come:
 
```js
nextValue - nowValue
```
 
Utilizzo `Math.abs()` e `.toFixed(1)` per mostrare la differenza con un solo decimale.
 
I confronti sono organizzati così:
 
- **Vento, temperatura e umidità:** Current Weather rispetto a `forecast.list[0]`.
- **Pioggia:** `forecast.list[0].pop` rispetto a `forecast.list[1].pop`.
 
### 9.3 Ora locale della città
 
🔄 Per gestire correttamente i fusi orari ho creato una funzione in `utils/time.js`:
 
```js
formatLocalTime(unixSeconds, timezone)
```
 
La funzione utilizza il timestamp Unix e il campo `timezone` restituito dall'API:
 
```js
new Date((unixSeconds + timezone) * 1000);
```
 
Successivamente utilizza `getUTCHours()` e `getUTCMinutes()` per ottenere l'ora locale corretta.
 
La funzione viene utilizzata per:
 
- Ora attuale della città.
- Ora dell'alba.
- Ora del tramonto.
 
Per ottenere l'ora attuale utilizzo:
 
```js
Math.floor(Date.now() / 1000)
```
 
### 9.4 Tempo relativo di alba e tramonto
 
🔄 Ho creato una seconda funzione in `utils/time.js`:
 
```js
getRelativeHours(unixSeconds)
```
 
Calcolo la differenza tra il timestamp dell'evento e l'ora attuale:
 
```js
(unixSeconds * 1000 - Date.now()) / 3600000
```
 
Il risultato viene arrotondato e gestito in questo modo:
 
- Valore negativo: "X ore fa".
- Valore positivo: "tra X ore".
- Valore zero: "adesso".
 
Ho previsto anche il singolare "ora" quando il valore è 1.
 
Per questa funzione non serve il `timezone`, perché il calcolo utilizza direttamente la differenza tra due timestamp assoluti.
 
Ho verificato il funzionamento con una città italiana: gli orari relativi di alba e tramonto risultano corretti.
 
### 9.5 Icone meteorologiche
 
🔄 Ho creato un oggetto `weatherIcons` che associa le principali condizioni meteorologiche alle rispettive icone di React Bootstrap Icons (inizialmente erano emoji):
 
- `Clear`
- `Clouds`
- `Rain`
- `Drizzle`
- `Thunderstorm`
- `Snow`
 
Per eventuali valori non previsti utilizzo `DEFAULT_ICON` come valore di fallback tramite `??`.
 
---
 
## 10. Grafico delle temperature — Recharts
 
Per mostrare l'andamento delle temperature nei cinque giorni successivi ho utilizzato Recharts.
 
### 10.1 Selezione dei dati
 
L'API restituisce 40 previsioni, una ogni tre ore.
 
Per ottenere un dato al giorno utilizzo:
 
```js
forecast.list.filter((item, index) => index % 8 === 0)
```
 
In questo modo ottengo cinque punti, uno per ciascun giorno.
 
### 10.2 Preparazione dell'array
 
I dati vengono trasformati tramite `.map()` in un array con questa struttura:
 
```js
{
  date: formatShortDate(item.dt, timezone),
  temp: Math.round(item.main.temp)
}
```
 
🔄 Ho aggiunto la funzione `formatShortDate` in `utils/time.js` per formattare le date nel fuso orario della città.
 
Il formato utilizzato è `12/12`.
 
Per il mese utilizzo `getUTCMonth() + 1`, perché in JavaScript i mesi partono da 0.
 
### 10.3 Componenti Recharts utilizzati
 
Per realizzare il grafico utilizzo:
 
- `ResponsiveContainer`: larghezza del grafico adattabile al contenitore.
- `AreaChart`: struttura principale.
- `Area`: linea e area delle temperature.
- `CartesianGrid`: griglia di riferimento.
- `XAxis`: asse delle date.
- `YAxis`: asse delle temperature, con unità in gradi.
- `Tooltip`: informazioni al passaggio del mouse.
 
Per l'area utilizzo `type="monotone"` e un riempimento sfumato tramite `linearGradient`.
 
Il titolo del grafico mostra l'ora di riferimento:
 
> "Temperature intorno alle HH:MM nei prossimi giorni"
 
L'ora viene calcolata in base al fuso orario della città selezionata.
 
Il grafico si trova sotto le card informative, nella colonna sinistra del layout (`Col lg={8}`).
 
---
 
## 11. Testing
 
Per verificare il funzionamento dell'applicazione ho utilizzato:
 
- Vitest.
- React Testing Library.
- user-event.
 
Le richieste `fetch` vengono simulate tramite mock, quindi i test non dipendono dalla rete o da una API key reale.
 
### 11.1 Test realizzati
 
Ho scritto cinque test:
 
| Test | Comportamento verificato |
|---|---|
| Home | Visualizzazione del messaggio "Cerca una città" |
| Pagina 404 | Visualizzazione della pagina non trovata e del link "Torna al meteo" |
| Città inesistente | Visualizzazione del messaggio "Città non trovata" |
| Ricerca | Invio del form con Enter e navigazione alla pagina della città |
| Input vuoto | Nessuna navigazione quando il campo è vuoto |
 
Per il test della città inesistente simulo la risposta della Geocoding API con un array vuoto e `ok: true`.
 
Per i test della Home e della pagina 404 non è necessario simulare le fetch, perché non vengono effettuate richieste meteorologiche.
 
### 11.2 Metodi di ricerca degli elementi
 
Durante i test ho utilizzato tre metodi di React Testing Library:
 
- `getBy`: cerca immediatamente un elemento e genera un errore se non lo trova.
- `queryBy`: cerca immediatamente un elemento e restituisce `null` se non esiste. Utile per verificare le assenze.
- `findBy`: attende che un elemento venga visualizzato. Da utilizzare con `await`.
 
Per eseguire i test:
 
```bash
npm test
```
 
---
 
## 12. Roadmap di sviluppo
 
Ho suddiviso il lavoro in blocchi per procedere gradualmente, verificando le funzionalità prima di passare a quelle successive.
 
L'ordine seguito è stato:
 
1. Setup del progetto e configurazione delle dipendenze.
2. Creazione delle rotte e del Layout.
3. Realizzazione di Home e NotFound.
4. Header con data, ricerca e preferiti.
5. Collegamento alle API e gestione dei dati.
6. Gestione degli stati di caricamento e degli errori.
7. Creazione delle card informative e delle variazioni.
8. Sidebar con alba e tramonto.
9. Grafico delle temperature con Recharts.
10. Sistemazione dello stile CSS.
11. Test con Vitest e React Testing Library.
12. README e preparazione della consegna.
 
Il primo risultato funzionante è stato raggiunto con il blocco 1, completando la struttura di base e la navigazione.
 
> **Nota:** la verifica manuale iniziale di tutte le rotte (`/`, `/meteo/Roma`, `/meteo`, `/pippo`) è stata saltata. In caso di problemi di navigazione, è quindi opportuno ricontrollare la configurazione delle rotte.
 
---
 
## 13. Sicurezza e consegna
 
### 13.1 Protezione della API key
 
Ho verificato che `.env` sia presente nel `.gitignore` tramite la regola:
 
```gitignore
*.env
```
 
Prima di ogni commit controllo con:
 
```bash
git status
```
 
Il file `.env` e il file `ESERCIZI.md` non devono comparire tra i file da caricare sul repository.
 
### 13.2 Convenzioni per i commit
 
Ho deciso di utilizzare questi prefissi:
 
| Prefisso | Utilizzo |
|---|---|
| `feat:` | Nuova funzionalità |
| `fix:` | Correzione di un errore |
| `style:` | Modifiche CSS e grafiche |
 
Quando possibile, preferisco effettuare un commit per ogni blocco completato, così da mantenere una cronologia ordinata.
 
### 13.3 README
 
Nel README ho inserito le istruzioni necessarie per avviare il progetto su un altro computer:
 
1. Clonare il repository.
2. Installare le dipendenze con `npm install`.
3. Creare un proprio file `.env` con la variabile `VITE_API_KEY`.
4. Inserire una chiave personale di OpenWeatherMap.
5. Avviare il progetto con `npm run dev`.
 
Il mio file `.env` non viene caricato su GitHub.
 
Una chiave API appena generata potrebbe impiegare fino a un paio d'ore per attivarsi.
 
Ho deciso di non creare un `.env.example`, perché le istruzioni per configurare la chiave sono già presenti nel README.
 
### 13.4 Stato finale
 
Il progetto è stato completato nelle sue funzionalità principali.
 
Sono presenti:
 
- Ricerca delle città.
- Città preferite.
- Navigazione tramite React Router.
- Recupero dei dati da OpenWeatherMap.
- Gestione degli errori e del caricamento.
- Annullamento delle richieste precedenti con AbortController.
- Card informative con variazioni.
- Sidebar con ora locale, alba e tramonto.
- Grafico delle temperature con Recharts.
- Layout e stile CSS.
- Cinque test automatizzati.
 