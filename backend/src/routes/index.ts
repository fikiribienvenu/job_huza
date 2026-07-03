import { Router } from 'express';
import authRoutes from './authRoutes';
import adminRoutes from './adminRoutes';
import jobRoutes from './jobRoutes';
import candidateRoutes from './candidateRoutes';
import screeningRoutes from './screeningRoutes';
import publicRoutes from './publicRoutes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/admin', adminRoutes);
router.use('/jobs', jobRoutes);
router.use('/candidates', candidateRoutes);
router.use('/screen', screeningRoutes);
router.use('/public', publicRoutes);

export default router;
