# PLANNING — App Meteo (progetto-settimana-10)
 
> Rispondi sotto ogni domanda prima di scrivere codice.
> Alla consegna togli le domande e ricava il README dalle risposte.
 
---
 
## 1. Obiettivo
1. In una frase: cosa fa l'app?
   > L'app mostra il meteo della città selezionata dall'utente, prendendo i dati direttamente dall'API.
2. Chi la usa e cosa vuole ottenere in 10 secondi?
   > L'app viene utilizzata dagli utenti, che vogliono vedere i dettagli del meteo della città selezionata.
   > La città si seleziona in due modi: scrivendo nella ricerca e premendo Enter (submit del form), oppure cliccando una delle città preferite.
3. Quali sono i requisiti obbligatori della consegna? (elencali tutti)
   > Dalla consegna:
   > 1. L'utente seleziona una città e riceve le informazioni sul meteo.
   > 2. Dopo la selezione viene reindirizzato a una pagina di dettaglio.
   > 3. Nel dettaglio vede il meteo attuale, la temperatura e i prossimi giorni.
   > 4. I dati arrivano dalle API di OpenWeatherMap.
   >
   > Requisiti aggiuntivi:
   > 5. Ricerca della città.
   > 6. La ricerca parte al submit (anche con Enter), non all'onChange.
   > 7. Nome incompleto → si prende il primo risultato della fetch.
   > 8. Messaggio di errore se la città non viene trovata.
   > 9. Gruppo di città preferite statiche.
   > 10. Rotta senza parametro → pagina "non trovata".
   > 11. Nella pagina "non trovata" c'è un link "Torna al meteo".
   > 12. Grafico fatto con Recharts.
   > 13. Rotta inesistente (es. /pippo) → pagina 404 (stesso componente del punto 10, con link "Torna al meteo").
4. Cosa NON farai (fuori dallo scope)?
   > Saltata: l'obiettivo è realizzare tutto.
 
## 2. Dati e API
5. Quali endpoint di OpenWeatherMap ti servono? Per ognuno: cosa gli passi e cosa ti restituisce?
   > Base URL: https://api.openweathermap.org
   >
   > **A. Geocoding (nome → coordinate)**
   > `GET /geo/1.0/direct?q={città}&limit=1&appid={API_KEY}`
   > Restituisce un ARRAY di città: ognuna ha `name`, `local_names`, `lat`, `lon`, `country`, `state`.
   >
   > **B. Current Weather (meteo di adesso)**
   > `GET /data/2.5/weather?lat={lat}&lon={lon}&units=metric&lang=it&appid={API_KEY}`
   > Restituisce un OGGETTO: `weather[]` (description, icon), `main` (temp, humidity…), `wind` (speed…), `sys` (country, sunrise, sunset), `timezone`, `dt`, `name`.
   >
   > **C. 5 Day / 3 Hour Forecast (prossimi giorni)**
   > `GET /data/2.5/forecast?lat={lat}&lon={lon}&units=metric&lang=it&appid={API_KEY}`
   > Restituisce un OGGETTO: `list[]` (40 previsioni, una ogni 3 ore: ognuna con `dt`, `main`, `weather[]`, `wind`, `pop`, `dt_txt`) e `city` (name, country, timezone, sunrise, sunset).
6. In che ordine vanno chiamati? Uno dipende dall'altro?
   > 1. Geocoding per prima: dà `lat` e `lon`.
   > 2. Poi Current Weather e Forecast: dipendono tutte e due SOLO dalla Geocoding, non l'una dall'altra → possono partire insieme.
   > - Current Weather → colonna laterale (temperatura, descrizione, alba, tramonto).
   > - Forecast → probabilità di pioggia (`pop`) e grafico dei prossimi giorni.
7. Quali campi della risposta ti servono per ogni pezzo dell'interfaccia?
   > **Current Weather**
   > - Card Vento → `wind.speed`
   > - Card Temperatura → `main.temp`
   > - Card Umidità → `main.humidity`
   > - Paese → `sys.country` (arriva come codice "IT": va trasformato in "Italia")
   > - Icona grande → `weather[0]` (`icon` oppure `main`)
   > - Alba / tramonto → `sys.sunrise` / `sys.sunset` (timestamp Unix in secondi, da trasformare in orario)
   >
   > **Forecast**
   > - Card Probabilità di pioggia → `list[0].pop * 100` (arriva tra 0 e 1)
   > - Grafico → un elemento ogni 8 di `list[]` (`list[0]`, `list[8]`, `list[16]`…), con `dt` (asse X) e `main.temp` (asse Y)
8. In che unità arrivano i dati e in che unità li devi mostrare?
   > - Temperatura: senza `units=metric` arriva in Kelvin; con `units=metric` arriva già in °C.
   > - Vento: arriva in m/s → per i km/h moltiplico per 3.6 (1 m/s = 3.6 km/h).
   > - Probabilità di pioggia: arriva tra 0 e 1 → moltiplico per 100.
   > - Alba/tramonto/dt: arrivano in secondi → moltiplico per 1000 prima di `new Date()`, che vuole i millisecondi.
9. Cosa restituisce l'API quando la città non esiste?
   > - Città inesistente: la Geocoding risponde con status 200 e un array vuoto `[]` (non è un errore, il `catch` non scatta).
   >   → controllo se l'array è vuoto; se sì, NON chiamo Current Weather e Forecast e mostro "Città non trovata: "{testo cercato}"".
   > - Errore della richiesta (es. API key sbagliata): status 401, `response.ok` è `false`
   >   → mostro un messaggio diverso, es. "Errore nel caricamento dei dati".
10. Dove salvi la API key e come eviti che finisca su GitHub?
   > - La salvo nel file `.env`, con il nome che inizia per `VITE_` (es. `VITE_API_KEY`).
   > - La leggo nel codice con `import.meta.env.VITE_API_KEY`.
   > - Inserisco `.env` nel `.gitignore`, così non finisce su GitHub.
 
## 3. Rotte
11. Quali pagine/rotte ha l'app? Scrivi ogni path.
   > - `/` → Home: solo ricerca e preferiti, con un messaggio tipo "Cerca una città".
   > - `/meteo/:city` → pagina di dettaglio (es. `/meteo/Firenze`).
   > - `*` → pagina non trovata (404) con link "Torna al meteo". Copre sia `/meteo` senza città sia rotte inesistenti come `/pippo`.
12. Quale rotta ha un parametro dinamico? Come si chiama il parametro?
   > `/meteo/:city` → parametro `city`, letto con `const { city } = useParams()` (il nome nelle graffe deve essere identico a quello del path).
13. Cosa succede se visiti la rotta del dettaglio senza parametro?
   > `/meteo` non attiva `/meteo/:city` → finisce nella rotta `*` → pagina 404.
14. Cosa succede se visiti una rotta che non esiste?
   > Finisce nella rotta `*` → pagina 404 (stesso componente), con link "Torna al meteo".
15. Quali parti restano sempre visibili su tutte le pagine? (pensa a Layout e Outlet)
   > L'header (data, ricerca, preferiti) resta sempre visibile. Lo metto in un componente `Layout` con `<Outlet />`, e le rotte `/`, `/meteo/:city` e `*` sono annidate dentro.
 
## 4. Componenti
16. Disegna l'albero dei componenti (chi contiene chi).
   > ```
   > Layout
   > ├── Header
   > │   ├── CurrentDate
   > │   ├── SearchBar        (al submit cambia l'URL)
   > │   └── FavoriteCities   (al click cambia l'URL)
   > └── <Outlet />
   >     ├── Home             (rotta "/")
   >     ├── WeatherPage      (rotta "/meteo/:city": legge city con useParams, fa le fetch, mostra l'Alert di errore)
   >     │   ├── WeatherCard ×4   (vento, pioggia, temperatura, umidità: stesso componente, props diverse)
   >     │   ├── TemperatureChart
   >     │   └── Sidebar
   >     │       └── SunCard ×2   (alba, tramonto: stesso componente, props diverse)
   >     └── NotFound         (rotta "*")
   > ```
17. Per ogni componente: cosa mostra? Riceve props? Quali?
   > - `WeatherCard` → props `icon`, `title`, `value`, `variation`.
   > - `SunCard` → props `title` ("Alba"/"Tramonto"), `timestamp` (`sys.sunrise`/`sys.sunset`).
   > - `TemperatureChart` → un array già pronto, tipo `[{ date: "12/12", temp: 14 }, …]`.
   > - `Sidebar` → i dati della Current Weather e il nome della città, già caricati dalla `WeatherPage`.
   > - `SearchBar`, `FavoriteCities` → nessuna prop: cambiano l'URL da soli (`useNavigate` / `Link`/`NavLink`).
18. Quali componenti sono "stupidi" (mostrano solo dati) e quali fanno logica o fetch?
   > - Con logica: `WeatherPage` (fetch, caricamento, errore), `SearchBar` (stato dell'input + navigazione al submit).
   > - "Stupidi": `WeatherCard`, `SunCard`, `TemperatureChart`, `Sidebar`, `CurrentDate`, `FavoriteCities`, `Home`, `NotFound`.
19. Quali componenti di react-bootstrap userai?
   > - `Container`, `Row`, `Col` → griglia (contenuto + colonna laterale, card 2×2).
   > - `Form`, `Form.Control` → barra di ricerca.
   > - `Alert` → "Città non trovata" / errore di caricamento.
   > - `Spinner` → caricamento.
 
## 5. Stato e flusso dei dati
20. Quali stati servono? Per ognuno: nome, valore iniziale, in quale componente vive.
   > **WeatherPage**
   > - `weatherData` → `useState(null)`: un oggetto unico `{ current, forecast }`, salvato con un solo `set` quando arrivano tutte e due le fetch.
   > - `isLoading` → `useState(true)`: si parte già in caricamento, così al primo render c'è lo Spinner e non si leggono dati `null`.
   > - `error` → `useState(null)`: all'inizio nessun errore.
   > - La città NON è uno stato: si legge dall'URL con `useParams`.
   >
   > **SearchBar**
   > - testo dell'input → `useState("")` (input controllato).
21. Lo stato serve a più componenti? Dove lo metti allora?
   > `weatherData` serve a card, grafico e Sidebar → lo tiene la `WeatherPage` (genitore comune) e lo passa ai figli come props.
22. La città da mostrare dove "vive": in uno stato o nell'URL? Perché?
   > Nell'URL (`/meteo/:city`, letta con `useParams`). Se ricarichi la pagina o condividi il link, la città resta; uno stato invece ripartirebbe dal valore iniziale.
23. Quando parte la fetch? Quale valore metti nelle dipendenze di useEffect?
   > In un `useEffect` della `WeatherPage` con dipendenze `[city]`: riparte ogni volta che cambia la città nell'URL.
   > NON `[weatherData]`: la fetch aggiorna `weatherData` → l'effetto riparte → ciclo infinito.
24. Serve un cleanup nell'useEffect? Cosa succede se cambi città mentre la fetch precedente non è finita?
   > Sì. Se clicco Roma e subito Napoli, la risposta di Roma può arrivare dopo e sovrascrivere Napoli (dati sbagliati con URL `/meteo/Napoli`).
   > → Il cleanup dell'`useEffect` (la funzione nel `return`), quando cambia `city`, segna la fetch precedente come da ignorare o la annulla.
 
## 6. Ricerca
25. Input controllato o no? Perché?
   > Controllato (`value` + `onChange` collegati allo stato): al submit ho già pronto il testo scritto.
26. A quale evento parte la ricerca? Perché non all'onChange?
   > `onSubmit` sul `<Form>` (Enter lo fa scattare da solo). Prima riga: `e.preventDefault()` per non ricaricare la pagina.
27. Dopo il submit cosa succede: cambi stato, cambi URL o entrambi?
   > Cambio l'URL con `navigate` → `/meteo/` + testo scritto. La `WeatherPage` vede la nuova `city` e fa partire la fetch.
28. Nome incompleto: come ottieni la città giusta?
   > Geocoding con `limit=1` → prendo l'elemento `[0]` dell'array. Se il nome tronco non dà risultati → array vuoto → "Città non trovata". Da testare con vari nomi.
29. Input vuoto: cosa fai?
   > Controllo con `.trim()`: se è vuoto esco dalla funzione, senza navigare e senza chiamare l'API.
 
## 7. Preferiti
30. Dove tieni la lista delle città preferite?
   > In un array costante fuori dal componente: non cambia mai, quindi niente stato.
31. Cosa succede al click su un preferito?
   > Porta a `/meteo/Roma` (come il submit della ricerca). La fetch la fa solo la `WeatherPage`.
32. Come capisce un preferito di essere "attivo"?
   > Uso `NavLink`: quando l'URL corrisponde al suo `to`, aggiunge da solo la classe `active`, che stilizzo nel CSS.
 
## 8. Stati dell'interfaccia
33. Cosa vede l'utente durante il caricamento?
   > Lo `Spinner` di react-bootstrap.
34. Cosa vede in caso di errore? Cosa sparisce e cosa resta?
   > L'`Alert` al posto di card, grafico e Sidebar; l'header (data, ricerca, preferiti) resta.
   > Ordine dei controlli nella `WeatherPage`: prima `isLoading` → Spinner; poi `error` → Alert; altrimenti card, grafico e Sidebar.
35. Cosa vede la prima volta che apre l'app?
   > La home `/`: header + messaggio "Cerca una città".
 
## 9. Dettaglio meteo
36. Per ogni card (vento, pioggia, temperatura, umidità): da quale campo arriva il valore?
   > Vedi domanda 7.
37. Le variazioni con freccia ↑ ↓ =: rispetto a cosa confronti?
   > Il piano Free non ha dati storici (niente "ieri") → confronto adesso con la prossima previsione.
   > - Vento, temperatura, umidità: valore della Current Weather vs `list[0]`.
   > - Pioggia: il valore è già `list[0].pop` → lo confronto con `list[1].pop`.
   > - Mostro la differenza in valore assoluto; freccia ↑ se sale, ↓ se scende, = se è uguale.
   >   Es. 15.1 °C adesso, 14.1 °C dopo → `1 °C ↓`.
38. Come calcoli l'ora locale della città?
   > Con `timezone` della Current Weather: spostamento in secondi rispetto a UTC (es. −18000 per New York). `new Date()` da solo dà l'ora del mio PC (Roma).
   > Lo stesso `timezone` va applicato anche ad alba e tramonto, che arrivano in UTC.
39. Come calcoli "6 ore fa" / "tra 2 ore" per alba e tramonto?
   > Calcolo `alba − adesso` (stessa unità!). Negativo → "X ore fa"; positivo → "tra X ore".
   > Qui il `timezone` NON serve: sono due momenti assoluti in UTC. Il `timezone` serve solo per mostrare l'orario (es. "07:50").
40. Come scegli l'icona grande in base al meteo?
   > Un oggetto che associa `weather[0].main` ("Clouds", "Rain", "Clear"…) alla mia icona.
   > Per i valori non previsti ("Mist", "Fog", "Snow"…) uso un'icona di default, altrimenti avrei `undefined`.
 
## 10. Grafico (Recharts)
41. Quali dati entrano nel grafico? Come li selezioni dalla risposta delle previsioni?
   > Un elemento ogni 8 di `list[]` (`list[0]`, `list[8]`, `list[16]`…): 8 × 3 ore = un punto al giorno, alla stessa ora.
42. Che forma deve avere l'array che passi al grafico?
   > `[{ date: "12/12", temp: 14 }, …]` (data da `dt`, temperatura da `main.temp`).
43. Quali componenti Recharts ti servono?
   > `AreaChart` + `Area dataKey="temp"` (linea con area colorata), `XAxis dataKey="date"`, `YAxis`, `Tooltip` (riquadro al passaggio del mouse).
 
## 11. Testing
44. Quali comportamenti testi? (almeno: ricerca, errore, pagina non trovata)
   > - Città inesistente → compare "Città non trovata" → `await findByText(...)` (il testo arriva dopo la fetch).
   > - Pagina 404 (`/pippo`) → ci sono il testo e il link "Torna al meteo".
   > - Ricerca → dopo il submit si arriva al dettaglio della città.
   > Ripasso query: `getBy` cerca subito (errore se manca); `queryBy` cerca subito (null se manca: per testare un'assenza); `findBy` aspetta (Promise, con `await`).
45. Quali fetch devi mockare?
   > - Test "città non trovata": mock della Geocoding che restituisce `[]` con `ok: true`.
   > - Test 404: nessun mock, `NotFound` non fa fetch.
 
## 12. Roadmap
46. In che ordine costruisci i pezzi? Dividi in blocchi piccoli.
   > 1. Struttura: rotte + Layout + Header (statico) + pagina 404, senza dati.
   > 2. Fetch nella `WeatherPage` con Spinner ed errore, mostrando i dati grezzi (nome città + temperatura).
   > 3. Card + Sidebar con i dati veri (km/h, %, variazioni, ora locale, alba/tramonto).
   > 4. Grafico Recharts.
   > 5. Preferiti con NavLink attivo + ricerca completa.
   > 6. CSS come nello screenshot.
   > 7. Test.
   > 8. README.
47. Qual è il primo blocco che, una volta finito, puoi già vedere funzionare?
   > Il blocco 1: navigo tra `/`, `/meteo/Roma`, `/meteo` e `/pippo` e vedo header fisso e 404.
 
## 13. Sicurezza e consegna
48. `.env` è nel `.gitignore`?
   > Da controllare mentre scrivo il codice e prima di ogni commit.
49. Cosa scrivi nel README per far partire il progetto a un'altra persona?
   > 1. `npm install`
   > 2. Creare un proprio `.env` con `VITE_API_KEY=` + la propria chiave di OpenWeatherMap (il mio `.env` non è su GitHub).
   > 3. `npm run dev`
 