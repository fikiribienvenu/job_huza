import { Router } from 'express';
import {
  getDashboardStats, listHRs, getHRById,
  approveHR, suspendHR, reactivateHR,
  updateSubscription, deleteHR,
} from '../controllers/adminController';
import { authenticate, requireRole } from '../middleware/auth';

const router = Router();

router.use(authenticate, requireRole('superadmin'));

router.get('/dashboard', getDashboardStats);
router.get('/hrs', listHRs);
router.get('/hrs/:id', getHRById);
router.patch('/hrs/:id/approve', approveHR);
router.patch('/hrs/:id/suspend', suspendHR);
router.patch('/hrs/:id/reactivate', reactivateHR);
router.patch('/hrs/:id/subscription', updateSubscription);
router.delete('/hrs/:id', deleteHR);

export default router;
