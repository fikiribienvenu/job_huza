import { Router } from 'express';
import {
  uploadCandidates, uploadResume,
  getCandidates, deleteCandidate,
  getApplications, updateApplicationStatus,
} from '../controllers/candidateController';
import { authenticate, requireRole, requireActiveSubscription } from '../middleware/auth';
import { uploadCSV, uploadCV } from '../middleware/upload';

const router = Router();

router.use(authenticate, requireRole('hr'), requireActiveSubscription);

router.post('/upload', uploadCSV.single('file'), uploadCandidates);
router.post('/upload-resume', uploadCV.single('cv'), uploadResume);
router.get('/', getCandidates);
router.delete('/:id', deleteCandidate);
router.get('/applications', getApplications);
router.patch('/applications/:id/status', updateApplicationStatus);

export default router;
