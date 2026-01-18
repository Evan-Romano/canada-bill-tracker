import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import { getDb } from './db/index.js'
import billsRouter from './routes/bills.js'
import criteriaRouter from './routes/criteria.js'
import statsRouter from './routes/stats.js'

const app = express()
const PORT = process.env.PORT ?? 3000

// Middleware
app.use(cors())
app.use(express.json())

// Routes
app.use('/api/bills', billsRouter)
app.use('/api/criteria', criteriaRouter)
app.use('/api/stats', statsRouter)

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

// Error handler
app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('Error:', err)
  res.status(500).json({ message: err.message || 'Internal server error' })
})

// Initialize database and start server
async function start() {
  await getDb()
  console.log('Database initialized')

  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`)
    console.log(`API available at http://localhost:${PORT}/api`)
  })
}

start().catch(console.error)
