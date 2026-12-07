import { Router } from 'express'
import { createLeave, listLeaves, updateLeaveStatus } from '../controllers/leaveController.js'
import { adminOnly, protect } from '../middleware/auth.js'
const router = Router(); router.use(protect); router.get('/', listLeaves); router.post('/', createLeave); router.patch('/:id/status', adminOnly, updateLeaveStatus)
export default router
