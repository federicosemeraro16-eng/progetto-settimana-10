import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { MemoryRouter } from "react-router"
import { vi } from "vitest"
import App from "../App"

it("cercando una città con Enter va alla pagina della città", async () => {
  vi.spyOn(globalThis, "fetch").mockResolvedValue({
    ok: true,
    json: async () => [],
  })
  const user = userEvent.setup()

  render(
    <MemoryRouter initialEntries={["/"]}>
      <App />
    </MemoryRouter>
  )

  const input = screen.getByRole("searchbox")
  await user.type(input, "Roma{Enter}")

  // Se siamo arrivati su /meteo/Roma, la pagina ha cercato proprio "Roma"
  expect(await screen.findByText(/città non trovata: "Roma"/i)).toBeInTheDocument()
  // E il messaggio della home non c'è più
  expect(screen.queryByText(/cerca una città/i, { selector: "h2" })).not.toBeInTheDocument()

  vi.restoreAllMocks()
})

it("con l'input vuoto non succede niente", async () => {
  const fetchSpy = vi.spyOn(globalThis, "fetch")
  const user = userEvent.setup()

  render(
    <MemoryRouter initialEntries={["/"]}>
      <App />
    </MemoryRouter>
  )

  await user.type(screen.getByRole("searchbox"), "   {Enter}")

  // Siamo ancora sulla home, e nessuna fetch è partita
  expect(screen.getByRole("heading", { name: /cerca una città/i })).toBeInTheDocument()
  expect(fetchSpy).not.toHaveBeenCalled()

  vi.restoreAllMocks()
})