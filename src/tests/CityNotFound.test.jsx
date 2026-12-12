import { render, screen } from "@testing-library/react"
import { MemoryRouter } from "react-router"
import { vi } from "vitest"
import App from "../App"

it("se la città non esiste mostra il messaggio di errore", async () => {
  // La Geocoding finta risponde: tutto ok, ma nessuna città trovata
  vi.spyOn(globalThis, "fetch").mockResolvedValue({
    ok: true,
    json: async () => [],
  })

  render(
    <MemoryRouter initialEntries={["/meteo/ghgj"]}>
      <App />
    </MemoryRouter>
  )

  expect(await screen.findByText(/città non trovata/i)).toBeInTheDocument()

  vi.restoreAllMocks()
})
