import { Router } from 'express';
import { triggerScreening, getScreeningResults, getScreeningStatus } from '../controllers/screeningController';
import { authenticate, requireRole, requireActiveSubscription } from '../middleware/auth';

const router = Router();

router.use(authenticate, requireRole('hr'), requireActiveSubscription);

router.post('/:jobId', triggerScreening);
router.get('/:jobId/results', getScreeningResults);
router.get('/status/:resultId', getScreeningStatus);

export default router;
