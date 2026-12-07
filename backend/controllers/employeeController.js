import User from '../models/User.js'
import Employee from '../models/Employee.js'
const populate = q => q.populate('department', 'name')
export async function listEmployees(req, res) { const filter = req.user.role === 'admin' ? {} : { user: req.user._id }; res.json(await populate(Employee.find(filter).sort({ createdAt: -1 }))) }
export async function createEmployee(req, res) {
  const { fullName, email, password, phone, address, department, designation, joiningDate, salary, role } = req.body
  if (!fullName || !email || !password || password.length < 8) return res.status(400).json({ message: 'Name, email and an 8-character password are required' })
  const user = await User.create({ fullName, email, password, phone, address, role: role || 'employee' })
  try { const employee = await Employee.create({ user: user._id, fullName, email, phone, address, department: department || null, designation, joiningDate, salary, role: role || 'employee' }); res.status(201).json(await populate(Employee.findById(employee._id))) }
  catch (error) { await User.findByIdAndDelete(user._id); throw error }
}
export async function updateEmployee(req, res) {
  const employee = await Employee.findById(req.params.id)
  if (!employee) return res.status(404).json({ message: 'Employee not found' })
  const allowed = ['fullName', 'phone', 'address', 'department', 'designation', 'joiningDate', 'salary', 'role']
  allowed.forEach(k => { if (req.body[k] !== undefined) employee[k] = req.body[k] })
  if (req.body.email && req.body.email !== employee.email) { employee.email = req.body.email; await User.findByIdAndUpdate(employee.user, { email: req.body.email }) }
  await employee.save()
  await User.findByIdAndUpdate(employee.user, { fullName: employee.fullName, email: employee.email, phone: employee.phone, address: employee.address, role: employee.role })
  res.json(await populate(Employee.findById(employee._id)))
}
export async function deleteEmployee(req, res) { const employee = await Employee.findByIdAndDelete(req.params.id); if (!employee) return res.status(404).json({ message: 'Employee not found' }); await User.findByIdAndDelete(employee.user); res.json({ message: 'Employee deleted' }) }
