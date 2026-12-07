import { Router } from 'express'
import { createDepartment, deleteDepartment, listDepartments, updateDepartment } from '../controllers/departmentController.js'
import { adminOnly, protect } from '../middleware/auth.js'
const router = Router(); router.use(protect); router.get('/', listDepartments); router.post('/', adminOnly, createDepartment); router.put('/:id', adminOnly, updateDepartment); router.delete('/:id', adminOnly, deleteDepartment)
export default router
