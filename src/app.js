import Fastify from 'fastify'
import cors from '@fastify/cors'

import authRoutes from './routes/auth.routes.js'

export function buildApp() {
    const app = Fastify({ logger: true })

    // ✅ Enable CORS
    app.register(cors, {
        origin: '*', // allow all origins (for dev)
        methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization'],
    })

    // Register routes
    app.register(authRoutes, { prefix: '/auth' })

    return app
}
