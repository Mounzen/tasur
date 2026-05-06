import { Router } from 'express';
import { nanoid } from 'nanoid';
import { z } from 'zod';
import { signToken, requireAuth, requireRole, audit } from '../middleware/auth.js';
import { auditLogs, community, organizations, plans, roleDashboards, roles } from '../data/saasMock.js';

const router = Router();

const registerUserSchema = z.object({
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  email: z.string().email(),
  phone: z.string().optional(),
  city: z.string().optional(),
  district: z.string().optional(),
  mobilityType: z.string().optional(),
  experienceLevel: z.string().optional(),
  role: z.enum(roles).default('USER')
});

const organizationSchema = z.object({
  name: z.string().min(2),
  type: z.enum(['SHOP', 'INSURANCE', 'MUNICIPALITY', 'SCHOOL', 'ASSOCIATION', 'ENTERPRISE', 'INSTRUCTOR_CENTER']),
  email: z.string().email().optional(),
  city: z.string().optional(),
  workspaceSlug: z.string().min(3)
});

const scooterSchema = z.object({
  brand: z.string().min(1),
  model: z.string().min(1),
  serialNumber: z.string().optional(),
  purchaseYear: z.number().int().optional(),
  maxSpeedKmh: z.number().int().min(5).max(80),
  batteryKm: z.number().int().min(1).max(200),
  tireType: z.string(),
  brakingSystem: z.string(),
  hasLights: z.boolean(),
  hasBell: z.boolean(),
  hasInsurance: z.boolean(),
  hasHelmet: z.boolean()
});

function scoreScooter(input) {
  const missing = [
    !input.hasLights && 'lights',
    !input.hasBell && 'bell',
    !input.hasInsurance && 'insurance',
    !input.hasHelmet && 'helmet'
  ].filter(Boolean);
  let score = 96 - missing.length * 10;
  if (input.maxSpeedKmh > 25) score -= 12;
  if (input.batteryKm < 20) score -= 6;
  return { score: Math.max(40, Math.min(98, score)), missing };
}

router.get('/meta/roles', (_req, res) => res.json({ roles }));
router.get('/plans', (_req, res) => res.json({ plans }));
router.get('/organizations', requireAuth, requireRole('CITY_ADMIN', 'SUPER_ADMIN'), (_req, res) => res.json({ organizations }));
router.get('/community', (_req, res) => res.json(community));
router.get('/audit-logs', requireAuth, requireRole('SUPER_ADMIN', 'CITY_ADMIN'), (_req, res) => res.json({ auditLogs }));

router.post('/auth/register', audit('USER_REGISTERED', 'users'), (req, res) => {
  const parsed = registerUserSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'validation_failed', details: parsed.error.flatten() });
  const user = { id: `usr_${nanoid(10)}`, ...parsed.data, level: 1, xp: 0 };
  return res.status(201).json({ user, token: signToken(user), audit: req.audit });
});

router.post('/auth/login', (req, res) => {
  const role = roles.includes(req.body?.role) ? req.body.role : 'USER';
  const user = {
    id: `usr_${role.toLowerCase()}`,
    email: req.body?.email || `${role.toLowerCase()}@tasur.io`,
    firstName: role.split('_')[0],
    lastName: 'Demo',
    role
  };
  return res.json({ user, token: signToken(user) });
});

router.post('/onboarding/organization', requireAuth, audit('ORGANIZATION_REGISTERED', 'organizations'), (req, res) => {
  const parsed = organizationSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'validation_failed', details: parsed.error.flatten() });
  return res.status(201).json({ organization: { id: `org_${nanoid(10)}`, ...parsed.data }, audit: req.audit });
});

router.post('/onboarding/partner', requireAuth, audit('PARTNER_REGISTERED', 'organizations'), (req, res) => {
  const parsed = organizationSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'validation_failed', details: parsed.error.flatten() });
  return res.status(201).json({ partner: { id: `partner_${nanoid(10)}`, ...parsed.data, status: 'pending_review' }, audit: req.audit });
});

router.post('/scooters', requireAuth, audit('SCOOTER_REGISTERED', 'scooters'), (req, res) => {
  const parsed = scooterSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'validation_failed', details: parsed.error.flatten() });
  const diagnosis = scoreScooter(parsed.data);
  return res.status(201).json({
    scooter: { id: `sco_${nanoid(10)}`, userId: req.auth.sub, ...parsed.data, safetyScore: diagnosis.score },
    diagnosis,
    audit: req.audit
  });
});

router.get('/dashboards/:role', requireAuth, (req, res) => {
  const role = req.params.role.toUpperCase();
  if (!roleDashboards[role]) return res.status(404).json({ error: 'unknown_role_dashboard' });
  if (req.auth.role !== role && req.auth.role !== 'SUPER_ADMIN') return res.status(403).json({ error: 'forbidden' });
  return res.json(roleDashboards[role]);
});

router.post('/certifications/book-practical', requireAuth, audit('PRACTICAL_SESSION_BOOKED', 'practical_sessions'), (req, res) => {
  return res.status(201).json({
    session: {
      id: `ses_${nanoid(10)}`,
      userId: req.auth.sub,
      scheduledAt: req.body?.scheduledAt || '2026-05-12T14:00:00.000Z',
      priceCents: 3000,
      paymentStatus: 'PENDING'
    },
    payment: { id: `pay_${nanoid(10)}`, amountCents: 3000, status: 'PENDING', purpose: 'TASUR practical session' },
    audit: req.audit
  });
});

router.post('/certifications/pay', requireAuth, audit('PAYMENT_SIMULATED', 'payments'), (_req, res) => {
  return res.json({ payment: { id: `pay_${nanoid(10)}`, amountCents: 3000, status: 'PAID', providerRef: `sim_${nanoid(8)}` } });
});

router.post('/certifications/:id/instructor-validation', requireAuth, requireRole('INSTRUCTOR', 'SUPER_ADMIN'), audit('INSTRUCTOR_VALIDATED_CERTIFICATION', 'certifications'), (req, res) => {
  return res.json({
    certification: {
      id: req.params.id,
      status: 'CERTIFIED',
      ridingAbilityValidated: true,
      scooterSafetyValidated: true,
      certificateNumber: `TASUR-974-${new Date().getFullYear()}-${nanoid(6).toUpperCase()}`,
      qrVerificationCode: `qr_${nanoid(14)}`,
      insuranceEligible: true,
      partnerRewardsReady: true
    },
    audit: req.audit
  });
});

router.get('/certifications/verify/:qr', (req, res) => {
  return res.json({
    valid: true,
    qrVerificationCode: req.params.qr,
    status: 'CERTIFIED',
    holder: 'Kevin Morel',
    vehicle: 'Xiaomi Electric Scooter 4 Pro',
    insuranceDiscount: '2-3 EUR/month for 12 months',
    partnerRewards: ['-15% helmet', '-10% lighting kit', 'free brake inspection']
  });
});

export default router;
