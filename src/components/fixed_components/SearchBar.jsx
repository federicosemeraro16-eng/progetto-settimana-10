import { useState } from "react"
import { useNavigate } from "react-router"
import { Form } from "react-bootstrap"

const SearchBar = () => {
  const [searchText, setSearchText] = useState("")
  const navigate = useNavigate()

  const handleSubmit = (e) => {
    e.preventDefault()

    const cleanText = searchText.trim()
    if (cleanText === "") return

    navigate(`/meteo/${cleanText}`)
  }

  return (
    <Form onSubmit={handleSubmit}>
      <Form.Control
        type="search"
        placeholder="Cerca una città"
        value={searchText}
        onChange={(e) => setSearchText(e.target.value)}
      />
    </Form>
  )
}

export default SearchBar