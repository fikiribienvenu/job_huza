import User from '../models/User';
import logger from '../utils/logger';

export async function seedSuperAdmin(): Promise<void> {
  const email = process.env.SUPER_ADMIN_EMAIL || 'admin@jobhuza.com';
  const password = process.env.SUPER_ADMIN_PASSWORD || 'Admin@JobHuza2024!';
  const name = 'Super Admin';

  const existing = await User.findOne({ role: 'superadmin' });
  if (existing) {
    logger.info('Super admin already exists, skipping seed');
    return;
  }

  await User.create({ name, email, password, role: 'superadmin', status: 'active' });
  logger.info(`✅ Super admin seeded: ${email}`);
}
