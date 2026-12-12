import { render, screen } from "@testing-library/react"
import Home from "../components/Home"

it("mostra il messaggio Cerca una città", () => {
  render(<Home />)
  const title = screen.getByRole("heading", { name: /cerca una città/i })
  expect(title).toBeInTheDocument()
})