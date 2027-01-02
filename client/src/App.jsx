import { useState } from 'react'
import AlertSimulator from './components/AlertSimulator'
import './App.css'

function App() {
  const [count, setCount] = useState(0)

  return (
    <main style={{ padding: "32px", minHeight: "100vh" }}>
      <AlertSimulator />
    </main>
  )
}

export default App
