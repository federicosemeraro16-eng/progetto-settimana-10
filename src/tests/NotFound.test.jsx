import { render, screen } from "@testing-library/react"
import { MemoryRouter } from "react-router"
import App from "../App"

it("su una rotta inesistente mostra la 404 con il link Torna al meteo", () => {
  render(
    <MemoryRouter initialEntries={["/pippo"]}>
      <App />
    </MemoryRouter>
  )

  const link = screen.getByRole("link", { name: /torna al meteo/i })
  expect(link).toBeInTheDocument()
})
