import { initialPosition } from '@chesspath/engine'
import { Board } from './components/Board'

function App() {
  return (
    <>
      <h1>chessPath</h1>
      <Board position={initialPosition()} />
    </>
  )
}

export default App
