import dotenv from 'dotenv'
import { buildApp } from './app.js'

dotenv.config()

const app = buildApp()
const PORT = process.env.PORT || 3000

const start = async () => {
  try {
    await app.listen({ port: PORT, host: '0.0.0.0' })
    console.log(`🚀 Server running at http://localhost:${PORT}`)
  } catch (err) {
    app.log.error(err)
    process.exit(1)
  }
}

start()
