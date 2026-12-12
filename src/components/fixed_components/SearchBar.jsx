import { useState } from "react"
import { useNavigate } from "react-router"
import { Form } from "react-bootstrap"
import { Search } from "react-bootstrap-icons"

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
    <Form onSubmit={handleSubmit} className="search-wrapper">
      <Search className="search-icon" size={22} />
      <Form.Control
        type="search"
        placeholder="Cerca una città"
        className="search-input"
        value={searchText}
        onChange={(e) => setSearchText(e.target.value)}
      />
    </Form>
  )
}

export default SearchBar