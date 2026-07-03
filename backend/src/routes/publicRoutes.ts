import { Router } from 'express';
import { getPublicJobs, getPublicJobById } from '../controllers/jobController';
import { publicApply } from '../controllers/candidateController';
import { uploadCV } from '../middleware/upload';

const router = Router();

router.get('/jobs', getPublicJobs);
router.get('/jobs/:id', getPublicJobById);
router.post('/jobs/:jobId/apply', uploadCV.single('cv'), publicApply as any);

export default router;
