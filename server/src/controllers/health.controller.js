// GET /api/health — lets you (and Render later) check the API and DB are alive.
import mongoose from 'mongoose'

const dbStates = ['disconnected', 'connected', 'connecting', 'disconnecting']

export const getHealth = (req, res) => {
  const db = dbStates[mongoose.connection.readyState] || 'unknown'
  res.status(db === 'connected' ? 200 : 503).json({
    success: db === 'connected',
    service: 'scalecraft-api',
    db,
    uptime: Math.round(process.uptime()),
    // Deployment check: must be YOUR public IP. If it's a proxy/datacenter IP, adjust TRUST_PROXY.
    clientIp: req.ip,
    timestamp: new Date().toISOString(),
  })
}
