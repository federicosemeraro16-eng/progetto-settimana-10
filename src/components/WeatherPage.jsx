import { useState, useEffect } from "react"
import { useParams } from "react-router"
import { API_KEY, BASE_URL } from "../config/config"
import { Spinner, Alert, Row, Col } from "react-bootstrap"
import WeatherCard from "./WeatherCard"
import Sidebar from "./Sidebar"
import TemperatureChart from "./TemperatureChart"
import { formatLocalTime, formatShortDate } from "../utils/time"
import { Wind, CloudRain, ThermometerHalf, DropletFill } from "react-bootstrap-icons"

const getVariation = (nowValue, nextValue, unit) => {
  const difference = nextValue - nowValue

  let arrow = "="
  let arrowClass = "text-primary"   // blu
  if (difference > 0) {
    arrow = "↑"
    arrowClass = "text-success"     // verde
  }
  if (difference < 0) {
    arrow = "↓"
    arrowClass = "text-danger"      // rosso
  }

  return (
    <>
      {Math.abs(difference).toFixed(1)} {unit} <span className={arrowClass}>{arrow}</span>
    </>
  )
}

const WeatherPage = () => {
  const { city } = useParams()

  const [weatherData, setWeatherData] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller

    const loadWeather = async () => {
      setError(null)
      setIsLoading(true)

      try {
        // 1. Geocoding: dal nome alle coordinate
        const geoUrl = `${BASE_URL}/geo/1.0/direct?q=${encodeURIComponent(city)}&limit=1&appid=${API_KEY}`
        const geoResponse = await fetch(geoUrl, { signal })
        if (!geoResponse.ok) throw new Error("Errore nel caricamento dei dati")

        const geoData = await geoResponse.json()
        if (geoData.length === 0) {
          setError(`Città non trovata: "${city}"`)
          return
        }

        const { lat, lon } = geoData[0]
        const params = `lat=${lat}&lon=${lon}&units=metric&lang=it&appid=${API_KEY}`

        // 2. Current Weather e Forecast partono INSIEME
        const [currentResponse, forecastResponse] = await Promise.all([
          fetch(`${BASE_URL}/data/2.5/weather?${params}`, { signal }),
          fetch(`${BASE_URL}/data/2.5/forecast?${params}`, { signal }),
        ])
        if (!currentResponse.ok || !forecastResponse.ok) {
          throw new Error("Errore nel caricamento dei dati")
        }

        const current = await currentResponse.json()
        const forecast = await forecastResponse.json()

        // 3. Un solo set con tutti i dati
        setWeatherData({ current, forecast, place: geoData[0] })
      } catch (err) {
        if (err.name === "AbortError") return // annullata da noi, non è un errore
        setError(err.message)
      } finally {
        if (!signal.aborted) setIsLoading(false)
      }
    }

    loadWeather()

    // Cleanup: se cambia la città, annulla le richieste in corso
    return () => {
      controller.abort()
    }
  }, [city])

  if (isLoading) {
    return (
      <div className="text-center my-5">
        <Spinner animation="border" role="status" />
      </div>
    )
  }

  if (error) {
    return (
      <Alert variant="danger" className="mt-3">
        {error}
      </Alert>
    )
  }

  const { current, forecast, place } = weatherData

  // Valori di adesso
  const temperature = current.main.temp
  const humidity = current.main.humidity
  const windKmh = current.wind.speed * 3.6
  const rainChance = forecast.list[0].pop * 100

  // Valori della prossima previsione (per le variazioni)
  const nextForecast = forecast.list[0]
  const nextTemperature = nextForecast.main.temp
  const nextHumidity = nextForecast.main.humidity
  const nextWindKmh = nextForecast.wind.speed * 3.6
  const nextRainChance = forecast.list[1].pop * 100

  const chartData = forecast.list
    .filter((item, index) => index % 8 === 0)
    .map((item) => ({
      date: formatShortDate(item.dt, current.timezone),
      temp: Math.round(item.main.temp),
    }))

  const localTime = formatLocalTime(Math.floor(Date.now() / 1000), current.timezone)

  return (
    <Row className="g-4 mt-4">
      {/* Colonna sinistra: card + grafico */}
      <Col lg={8}>
        <Row as="section" className="g-3" aria-label="Condizioni attuali">
          <Col md={6}>
            <WeatherCard
              icon={<Wind size={48} />}
              title="Vento"
              value={`${windKmh.toFixed(1)} km/h`}
              variation={getVariation(windKmh, nextWindKmh, "km/h")}
            />
          </Col>
          <Col md={6}>
            <WeatherCard
              icon={<CloudRain size={48} />}
              title="Probabilità di pioggia"
              value={`${rainChance.toFixed(1)} %`}
              variation={getVariation(rainChance, nextRainChance, "%")}
            />
          </Col>
          <Col md={6}>
            <WeatherCard
              icon={<ThermometerHalf size={48} />}
              title="Temperatura"
              value={`${temperature.toFixed(1)} °C`}
              variation={getVariation(temperature, nextTemperature, "°C")}
            />
          </Col>
          <Col md={6}>
            <WeatherCard
              icon={<DropletFill size={48} />}
              title="Umidità"
              value={`${humidity.toFixed(1)} %`}
              variation={getVariation(humidity, nextHumidity, "%")}
            />
          </Col>
        </Row>

        {/* Grafico: dopo il Row delle card, dentro la colonna sinistra */}
        <section className="mt-3" aria-label="Temperature dei prossimi giorni">
          <TemperatureChart
            data={chartData}
            title={`Temperature intorno alle ${localTime} nei prossimi giorni`}
          />
        </section>
      </Col>

      {/* Colonna destra: Sidebar */}
      <Col lg={4}>
        <Sidebar current={current} place={place} />
      </Col>
    </Row>
  )
}

export default WeatherPage