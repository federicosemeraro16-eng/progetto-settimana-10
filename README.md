# 🌤️ App Meteo
 
Applicazione web sviluppata con **React** per consultare le condizioni meteorologiche delle città di tutto il mondo, utilizzando le API di [OpenWeatherMap](https://openweathermap.org/).
 
L'utente può cercare una città oppure selezionarne una tra quelle preferite e accedere a una pagina di dettaglio con le informazioni meteo attuali, le previsioni delle prossime ore, gli orari di alba e tramonto e un grafico delle temperature dei cinque giorni successivi.
 
---
 
## ✨ Funzionalità
 
- **Ricerca delle città:** la ricerca viene eseguita solo al submit del form, anche premendo Enter, evitando richieste a ogni carattere digitato.
- **Ricerca con nome incompleto:** viene selezionato il primo risultato disponibile (ad esempio, `Salern` restituisce Salerno).
- **Città preferite:** accesso rapido a Genova, Milano, Roma e Napoli, con evidenziazione della città attualmente selezionata.
- **Pagina di dettaglio** (`/meteo/:city`):
  - Quattro card informative:
    - Vento (km/h).
    - Probabilità di pioggia (%).
    - Temperatura (°C).
    - Umidità (%).
  - Ogni card mostra la variazione rispetto alla previsione successiva, utilizzando gli indicatori `↑` `↓` `=`.
  - Sidebar con città, paese, ora locale, temperatura attuale, descrizione e icona meteorologica.
  - Orari di alba e tramonto convertiti nel fuso orario locale della città, con indicazione del tempo relativo (ad esempio, "6 ore fa" o "tra 2 ore").
  - Grafico ad area delle temperature previste nei successivi cinque giorni, confrontate alla stessa ora, realizzato con Recharts.
- **Gestione degli errori:** messaggio "Città non trovata" quando la città non esiste e messaggio dedicato in caso di errore durante le richieste API.
- **Stato di caricamento:** spinner visualizzato durante il recupero dei dati.
- **Pagina 404:** visualizzata per le rotte inesistenti e per `/meteo` senza una città specificata, con link "Torna al meteo".
- **URL condivisibili:** la città selezionata è salvata nell'URL, permettendo di condividere la pagina e mantenere la stessa visualizzazione anche dopo un refresh.
 
---
 
## 🛠️ Tecnologie utilizzate
 
| Tecnologia | Utilizzo |
|---|---|
| React | Libreria per la costruzione dell'interfaccia |
| Vite | Ambiente di sviluppo e build |
| React Router | Gestione della navigazione e delle rotte |
| React Bootstrap | Componenti e layout responsive |
| Bootstrap | Framework CSS |
| React Bootstrap Icons | Icone dell'interfaccia |
| Recharts | Grafici delle temperature |
| Vitest | Framework per i test |
| React Testing Library | Test dei componenti React |
| user-event | Simulazione delle interazioni utente |
| OpenWeatherMap API | Recupero dei dati meteorologici |
 
---
 
## 🚀 Installazione e avvio
 
### 1. Clonare il repository
 
```bash
git clone <url-del-repository>
cd <nome-del-progetto>
```
 
### 2. Installare le dipendenze
 
```bash
npm install
```
 
### 3. Configurare la API key
 
Crea un file `.env` nella directory principale del progetto e inserisci la tua chiave API di OpenWeatherMap:
 
```env
VITE_API_KEY=la_tua_chiave
```
 
La registrazione su [OpenWeatherMap](https://openweathermap.org/) è gratuita.
 
> **Nota:** il file `.env` non è incluso nel repository. Una chiave API appena generata potrebbe richiedere fino a un paio d'ore prima di diventare operativa.
 
### 4. Avviare il server di sviluppo
 
```bash
npm run dev
```
 
L'applicazione sarà disponibile all'indirizzo locale indicato da Vite nel terminale.
 
### Altri comandi disponibili
 
| Comando | Descrizione |
|---|---|
| `npm run dev` | Avvia il server di sviluppo |
| `npm test` | Esegue i test con Vitest |
| `npm run build` | Genera la build di produzione |
| `npm run preview` | Avvia un'anteprima locale della build |
 
---
 
## 🗺️ Struttura delle rotte
 
| Path | Pagina | Descrizione |
|---|---|---|
| `/` | Home | Ricerca delle città e accesso ai preferiti. Mostra il messaggio "Cerca una città". |
| `/meteo/:city` | Dettaglio meteo | Visualizzazione delle informazioni meteorologiche della città selezionata. |
| `*` | 404 | Pagina di errore per tutte le rotte non riconosciute, compreso `/meteo` senza città. |
 
L'header, contenente data, barra di ricerca e città preferite, rimane sempre visibile grazie al componente `Layout`, che utilizza `Outlet` di React Router per visualizzare il contenuto delle diverse pagine.
 
---
 
## 🔌 Recupero e gestione dei dati
 
L'applicazione utilizza le API di OpenWeatherMap per recuperare le informazioni meteorologiche.
 
Il caricamento dei dati avviene attraverso tre passaggi:
 
1. **Geocoding API:** converte il nome della città inserito dall'utente nelle relative coordinate geografiche (`lat`, `lon`) e recupera il nome localizzato in italiano. Se la risposta è un array vuoto, la città non viene considerata valida e le richieste successive non vengono eseguite.
2. **Current Weather API:** recupera le condizioni meteorologiche attuali.
3. **5 Day / 3 Hour Forecast API:** recupera le previsioni meteorologiche per i cinque giorni successivi, con intervalli di tre ore.
 
Le ultime due richieste vengono eseguite contemporaneamente tramite `Promise.all`, poiché entrambe dipendono esclusivamente dalle coordinate geografiche.
 
### Gestione delle richieste
 
Le chiamate API vengono effettuate all'interno di un `useEffect`, con `[city]` come dipendenza.
 
Quando l'utente cambia città mentre una richiesta è ancora in corso, il cleanup dell'effect utilizza `AbortController` per annullare la richiesta precedente.
 
In questo modo si evita che i dati relativi a una città precedente sovrascrivano quelli della nuova città selezionata.
 
### Conversione dei dati
 
Per visualizzare correttamente le informazioni vengono effettuate alcune conversioni:
 
- **Velocità del vento:** da m/s a km/h, moltiplicando il valore per 3.6.
- **Probabilità di pioggia:** da valore decimale (0–1) a percentuale, moltiplicando per 100.
- **Orari:** conversione dei timestamp Unix nell'ora locale della città, utilizzando il campo `timezone` restituito dall'API.
 
---
 
## 📁 Struttura del progetto
 
```text
src/
├── components/
│   ├── fixed_components/
│   │   ├── Header.jsx          # Data, ricerca e preferiti
│   │   ├── Layout.jsx          # Header condiviso e Outlet
│   │   └── SearchBar.jsx       # Barra di ricerca
│   ├── Home.jsx                # Homepage
│   ├── NotFound.jsx            # Pagina 404
│   ├── WeatherPage.jsx         # Fetch, stati e pagina di dettaglio
│   ├── WeatherCard.jsx         # Card delle informazioni meteo
│   ├── Sidebar.jsx             # Riepilogo meteo della città
│   ├── SunCard.jsx             # Alba e tramonto
│   └── TemperatureChart.jsx    # Grafico delle temperature
├── config/
│   └── config.js               # API key e URL di base
├── utils/
│   └── time.js                 # Formattazione di orari e date
├── tests/                      # Test con Vitest
├── App.jsx                     # Configurazione delle rotte
└── main.jsx                    # Entry point dell'applicazione
```
 
---
 
## 🧪 Test
 
Il progetto include **5 test automatizzati** realizzati con Vitest e React Testing Library.
 
Le richieste `fetch` vengono sostituite con implementazioni simulate (mock), quindi i test non effettuano chiamate alla rete e non richiedono una API key funzionante.
 
I test verificano i seguenti comportamenti:
 
1. La homepage visualizza correttamente il messaggio "Cerca una città".
2. Una rotta inesistente mostra la pagina 404 con il link "Torna al meteo".
3. La ricerca di una città inesistente mostra il messaggio "Città non trovata".
4. L'inserimento di una città e la pressione di Enter portano correttamente alla pagina di dettaglio.
5. L'invio del form con il campo di ricerca vuoto non produce alcuna navigazione o richiesta.
 
Per eseguire i test:
 
```bash
npm test
```
 
---
 
<p align="center">Sviluppato con React, Vite e OpenWeatherMap API.</p>
 