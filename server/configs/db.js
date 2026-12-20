import mongoose from 'mongoose'

let connection
export function connectDB() {
  if (!process.env.MONGODB_URI) throw Object.assign(new Error('Set MONGODB_URI to connect MongoDB.'), { status: 503 })
  connection ??= mongoose.connect(process.env.MONGODB_URI, { dbName: 'car-rental', serverSelectionTimeoutMS: 5000 })
    .catch(() => {
      connection = undefined
      throw Object.assign(new Error('Could not connect to MongoDB. Check the Atlas URI and network access.'), { status: 503 })
    })
  return connection
}

export async function withDatabase(_req, _res, next) {
  await connectDB()
  next()
}
