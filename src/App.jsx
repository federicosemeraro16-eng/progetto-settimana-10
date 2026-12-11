import './App.css'
import { Route, Routes } from 'react-router'
import NotFound from './components/NotFound'
import WeatherPage from './components/WeatherPage'
import Home from './components/Home'
import Layout from './components/fixed_components/Layout'

function App() {



  return (
    <>

      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="meteo/:city" element={<WeatherPage />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>

    </>
  )
}

export default App
