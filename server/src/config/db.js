// Opens the single Mongoose connection the whole app shares.
import mongoose from 'mongoose'
import { env } from './env.js'

export const connectDB = async () => {
  mongoose.set('strictQuery', true) // ignore filter fields that aren't in the schema

  mongoose.connection.on('disconnected', () => console.warn('⚠️  MongoDB disconnected'))
  mongoose.connection.on('reconnected', () => console.log('🔁 MongoDB reconnected'))

  const conn = await mongoose.connect(env.MONGO_URI)
  console.log(`✅ MongoDB connected: ${conn.connection.host}/${conn.connection.name}`)
  return conn
}

export const disconnectDB = () => mongoose.connection.close()
