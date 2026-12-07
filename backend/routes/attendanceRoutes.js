import { Router } from 'express'
import { listAttendance, markAttendance } from '../controllers/attendanceController.js'
import { adminOnly, protect } from '../middleware/auth.js'
const router = Router(); router.use(protect); router.get('/', listAttendance); router.post('/', adminOnly, markAttendance)
export default router
