import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Aislamiento entre orígenes ("cross-origin isolation"). Sin estas dos cabeceras el
// navegador no deja usar SharedArrayBuffer y Stockfish solo puede ir con un hilo.
// Ojo: con `require-corp`, cualquier recurso de OTRO dominio (fuentes, imágenes...)
// tiene que enviar la cabecera Cross-Origin-Resource-Policy o se bloquea.
// En producción, el hosting tiene que enviar estas mismas cabeceras.
const isolationHeaders = {
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Cross-Origin-Embedder-Policy': 'require-corp',
}

// https://vite.dev/config/
export default defineConfig({
  // Ruta donde se publica la app. En GitHub Pages es '/chessPath/' (lo pasa el workflow
  // de .github/workflows/deploy.yml con la variable BASE_PATH); en local, '/'.
  base: process.env.BASE_PATH ?? '/',
  plugins: [react()],
  server: { headers: isolationHeaders },
  preview: { headers: isolationHeaders },
})
