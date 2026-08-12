import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Dev-time proxy so fetches to /catalogue-data/* hit the real VM directly,
// avoiding CORS and matching the exact paths used in production (where
// nginx serves /catalogue-data/ as a sibling of this app under /catalogue/).
const CATALOGUE_DATA_ORIGIN = 'http://3.67.207.224'

export default defineConfig({
  plugins: [react()],
  // Deployed under /adel/ alongside the existing /catalogue/ app and
  // /catalogue-data/ endpoint on the same nginx — see DEPLOYMENT.md.
  // Change this (and the matching nginx location) if you deploy elsewhere.
  base: '/adel/',
  server: {
    proxy: {
      '/catalogue-data': {
        target: CATALOGUE_DATA_ORIGIN,
        changeOrigin: true,
      },
    },
  },
})
