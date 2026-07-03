import { Router } from 'express';
import {
  createJob, getHRJobs, getJobById,
  updateJob, publishJob, closeJob, deleteJob,
} from '../controllers/jobController';
import { authenticate, requireRole, requireActiveSubscription } from '../middleware/auth';

const router = Router();

router.use(authenticate, requireRole('hr'), requireActiveSubscription);

router.post('/', createJob);
router.get('/', getHRJobs);
router.get('/:id', getJobById);
router.patch('/:id', updateJob);
router.patch('/:id/publish', publishJob);
router.patch('/:id/close', closeJob);
router.delete('/:id', deleteJob);

export default router;
