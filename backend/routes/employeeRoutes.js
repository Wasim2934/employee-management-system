import { Router } from 'express'
import { createEmployee, deleteEmployee, listEmployees, updateEmployee } from '../controllers/employeeController.js'
import { adminOnly, protect } from '../middleware/auth.js'
const router = Router(); router.use(protect); router.get('/', listEmployees); router.post('/', adminOnly, createEmployee); router.put('/:id', adminOnly, updateEmployee); router.delete('/:id', adminOnly, deleteEmployee)
export default router
