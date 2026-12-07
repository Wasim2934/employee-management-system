import 'dotenv/config'
import mongoose from 'mongoose'
import User from '../models/User.js'

const [fullName, email, password] = process.argv.slice(2)
if (!fullName || !email || !password || password.length < 8) {
  console.error('Usage: npm run create-admin -- "Full Name" email@example.com password (8+ characters)')
  process.exit(1)
}
try {
  await mongoose.connect(process.env.MONGODB_URI)
  if (await User.exists({ role: 'admin' })) throw new Error('An administrator already exists. Ask an admin to create another account.')
  const user = await User.create({ fullName, email, password, role: 'admin' })
  console.log(`Administrator created: ${user.email}`)
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
} finally { await mongoose.disconnect() }
