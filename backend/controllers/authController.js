import jwt from 'jsonwebtoken'
import User from '../models/User.js'
import Employee from '../models/Employee.js'

const tokenFor = id => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' })
const publicUser = user => ({ _id: user._id, fullName: user.fullName, email: user.email, phone: user.phone, address: user.address, role: user.role })
export async function login(req, res) {
  const { email, password } = req.body
  if (!email || !password) return res.status(400).json({ message: 'Email and password are required' })
  const user = await User.findOne({ email: email.toLowerCase() }).select('+password')
  if (!user || !(await user.comparePassword(password))) return res.status(401).json({ message: 'Invalid email or password' })
  res.json({ token: tokenFor(user._id), user: publicUser(user) })
}
export async function me(req, res) { res.json(publicUser(req.user)) }
export async function updateProfile(req, res) {
  const { fullName, phone, address, currentPassword, newPassword } = req.body
  if (newPassword) {
    const user = await User.findById(req.user._id).select('+password')
    if (!currentPassword || !(await user.comparePassword(currentPassword))) return res.status(400).json({ message: 'Current password is incorrect' })
    if (newPassword.length < 8) return res.status(400).json({ message: 'New password must be at least 8 characters' })
    user.password = newPassword; user.fullName = fullName || user.fullName; user.phone = phone ?? user.phone; user.address = address ?? user.address; await user.save()
    await Employee.findOneAndUpdate({ user: user._id }, { fullName: user.fullName, phone: user.phone, address: user.address })
    return res.json(publicUser(user))
  }
  const user = await User.findByIdAndUpdate(req.user._id, { fullName, phone, address }, { new: true, runValidators: true })
  await Employee.findOneAndUpdate({ user: user._id }, { fullName: user.fullName, phone: user.phone, address: user.address })
  res.json(publicUser(user))
}
