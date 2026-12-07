import Department from '../models/Department.js'
import Employee from '../models/Employee.js'
export async function listDepartments(req, res) { res.json(await Department.find().sort({ name: 1 })) }
export async function createDepartment(req, res) { const department = await Department.create(req.body); res.status(201).json(department) }
export async function updateDepartment(req, res) { const department = await Department.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true }); if (!department) return res.status(404).json({ message: 'Department not found' }); res.json(department) }
export async function deleteDepartment(req, res) { if (await Employee.exists({ department: req.params.id })) return res.status(400).json({ message: 'Move employees to another department before deleting this one' }); const d = await Department.findByIdAndDelete(req.params.id); if (!d) return res.status(404).json({ message: 'Department not found' }); res.json({ message: 'Department deleted' }) }
