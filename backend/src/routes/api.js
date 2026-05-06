import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { Prisma } from '@prisma/client';
import { z, ZodError } from 'zod';
import  prisma  from '../lib/prisma.js';

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || 'tasur-dev-secret-change-me';

const roles = ['USER', 'INSTRUCTOR', 'SHOP_PARTNER', 'INSURANCE_PARTNER', 'CITY_ADMIN', 'SUPER_ADMIN'];

const registerSchema = z.object({
  firstName: z.string({ error: 'Le prenom est obligatoire.' }).trim().min(1, 'Le prenom est obligatoire.'),
  lastName: z.string({ error: 'Le nom est obligatoire.' }).trim().min(1, 'Le nom est obligatoire.'),
  email: z.string({ error: 'Le courriel est obligatoire.' }).trim().toLowerCase().email('Courriel invalide.'),
  phone: z.string().optional().default(''),
  password: z.string().min(6, 'Le mot de passe doit contenir au moins 6 caracteres.').default('tasur974'),
  role: z.enum(roles).optional().default('USER'),
  district: z.string().optional().default('Chaudron'),
  mobilityType: z.string().optional().default('trottinette'),
  experienceLevel: z.string().optional().default('regulier')
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1)
});

const scooterSchema = z.object({
  brand: z.string().min(1),
  model: z.string().min(1),
  serialNumber: z.string().optional().nullable(),
  year: z.coerce.number().int().optional().nullable(),
  maxSpeed: z.coerce.number().int().min(1).max(90),
  autonomyKm: z.coerce.number().int().min(1).max(250),
  tireType: z.string().min(1),
  brakingSystem: z.string().min(1),
  hasLights: z.coerce.boolean(),
  hasBell: z.coerce.boolean(),
  hasInsurance: z.coerce.boolean(),
  hasHelmet: z.coerce.boolean()
});

const reportSchema = z.object({
  type: z.string().min(1),
  priority: z.string().min(1),
  district: z.string().min(1),
  description: z.string().min(4),
  latitude: z.coerce.number().optional(),
  longitude: z.coerce.number().optional()
});

const rideSchema = z.object({
  title: z.string().min(2),
  district: z.string().min(1),
  startLocation: z.string().min(1),
  endLocation: z.string().min(1),
  scheduledAt: z.coerce.date(),
  difficulty: z.string().default('moderee'),
  weatherRisk: z.string().default('vigilance pluie'),
  maxParticipants: z.coerce.number().int().min(2).max(80).default(16)
});

const groupSchema = z.object({
  name: z.string().min(2),
  district: z.string().min(1),
  description: z.string().min(4)
});

function sign(user) {
  return jwt.sign({ sub: user.id, role: user.role, email: user.email }, JWT_SECRET, { expiresIn: '8h' });
}

function publicUser(user) {
  if (!user) return null;
  const { passwordHash, ...safe } = user;
  return safe;
}

function asyncHandler(fn) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
}

function formatZodError(error) {
  return error.issues.map((issue) => ({
    field: issue.path.join('.') || 'body',
    message: issue.message
  }));
}

function readablePrismaError(error) {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === 'P2002') {
      return { status: 409, error: 'email_deja_utilise', message: 'Un compte TASUR existe deja avec ce courriel.' };
    }
    if (error.code === 'ECONNREFUSED') {
      return {
        status: 503,
        error: 'base_de_donnees_inaccessible',
        message: 'Impossible de joindre PostgreSQL. Verifiez DATABASE_URL Neon dans backend/.env, avec sslmode=require.'
      };
    }
    return { status: 400, error: 'erreur_prisma', message: `Erreur base de donnees Prisma (${error.code}).` };
  }
  if (error instanceof Prisma.PrismaClientInitializationError || error?.code === 'ECONNREFUSED') {
    return {
      status: 503,
      error: 'base_de_donnees_inaccessible',
      message: 'Connexion PostgreSQL impossible. Configurez DATABASE_URL avec l URL Neon complete.'
    };
  }
  return null;
}

function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'authentification_requise' });
  try {
    req.auth = jwt.verify(token, JWT_SECRET);
    return next();
  } catch {
    return res.status(401).json({ error: 'jeton_invalide' });
  }
}

function requireRole(...allowed) {
  return (req, res, next) => {
    if (!allowed.includes(req.auth?.role)) return res.status(403).json({ error: 'acces_refuse' });
    return next();
  };
}

async function audit(actorId, action, entityType, entityId, metadata = {}) {
  return prisma.auditLog.create({
    data: { actorId, action, entityType, entityId, metadata }
  });
}

function scoreScooter(input) {
  const missing = [
    !input.hasLights && 'Eclairage avant/arriere a verifier',
    !input.hasBell && 'Sonnette obligatoire manquante',
    !input.hasInsurance && 'Assurance non renseignee',
    !input.hasHelmet && 'Casque recommande avant session pratique'
  ].filter(Boolean);
  let safetyScore = 96 - missing.length * 10;
  if (input.maxSpeed > 25) safetyScore -= 12;
  if (input.autonomyKm < 20) safetyScore -= 6;
  safetyScore = Math.max(42, Math.min(98, safetyScore));
  return {
    safetyScore,
    insuranceEligible: input.hasInsurance && safetyScore >= 75,
    certificationEligible: safetyScore >= 70,
    missingEquipment: missing,
    maintenanceRecommendation: missing[0]
      ? `Votre vehicule est compatible TASUR, mais ${missing[0].toLowerCase()} avant la session pratique.`
      : 'Revision freins, pneus et eclairage conseillee sous 30 jours.'
  };
}

function levelFromPercentage(percentage) {
  if (percentage >= 95) return 'Or';
  if (percentage >= 85) return 'Argent';
  if (percentage >= 70) return 'Bronze';
  return 'A retravailler';
}

async function getOrCreateCertification(userId, scooterId) {
  const existing = await prisma.certification.findFirst({ where: { userId }, orderBy: { createdAt: 'desc' } });
  if (existing) return existing;
  return prisma.certification.create({ data: { userId, scooterId } });
}

router.post('/auth/register', asyncHandler(async (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: 'validation_inscription',
      message: 'Certains champs d inscription sont invalides.',
      details: formatZodError(parsed.error)
    });
  }

  const data = parsed.data;
  try {
    const passwordHash = await bcrypt.hash(data.password, 10);
    const user = await prisma.user.create({
      data: {
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        phone: data.phone || null,
        passwordHash,
        role: data.role,
        district: data.district || null,
        mobilityType: data.mobilityType || null,
        experienceLevel: data.experienceLevel || null,
        score: 620
      }
    });
    await audit(user.id, 'USER_REGISTERED', 'User', user.id, { district: user.district, role: user.role });
    return res.status(201).json({ user: publicUser(user), token: sign(user) });
  } catch (error) {
    const readable = readablePrismaError(error);
    if (readable) return res.status(readable.status).json(readable);
    throw error;
  }
}));

router.post('/auth/login', asyncHandler(async (req, res) => {
  const data = loginSchema.parse(req.body);
  const user = await prisma.user.findUnique({ where: { email: data.email.toLowerCase() } });
  if (!user || !(await bcrypt.compare(data.password, user.passwordHash))) {
    return res.status(401).json({ error: 'identifiants_invalides' });
  }
  await audit(user.id, 'USER_LOGIN', 'User', user.id);
  res.json({ user: publicUser(user), token: sign(user) });
}));

router.get('/auth/me', requireAuth, asyncHandler(async (req, res) => {
  const user = await prisma.user.findUnique({ where: { id: req.auth.sub } });
  res.json({ user: publicUser(user) });
}));

router.get('/users/me', requireAuth, asyncHandler(async (req, res) => {
  const user = await prisma.user.findUnique({
    where: { id: req.auth.sub },
    include: {
      scooters: { include: { diagnostics: { orderBy: { createdAt: 'desc' }, take: 5 } } },
      certifications: { orderBy: { updatedAt: 'desc' }, take: 1 },
      quizAttempts: { orderBy: { createdAt: 'desc' }, take: 12, include: { module: true } },
      reports: { orderBy: { createdAt: 'desc' }, take: 8 },
      communityActivities: { orderBy: { createdAt: 'desc' }, take: 8 }
    }
  });
  res.json({ user: publicUser(user) });
}));

router.put('/users/me', requireAuth, asyncHandler(async (req, res) => {
  const data = registerSchema.partial().omit({ password: true }).parse(req.body);
  const user = await prisma.user.update({ where: { id: req.auth.sub }, data });
  await audit(req.auth.sub, 'USER_UPDATED', 'User', user.id, data);
  res.json({ user: publicUser(user) });
}));

router.get('/users/me/history', requireAuth, asyncHandler(async (req, res) => {
  const [attempts, reports, diagnostics, activities, auditLogs] = await Promise.all([
    prisma.quizAttempt.findMany({ where: { userId: req.auth.sub }, include: { module: true }, orderBy: { createdAt: 'desc' }, take: 20 }),
    prisma.report.findMany({ where: { userId: req.auth.sub }, orderBy: { createdAt: 'desc' }, take: 20 }),
    prisma.vehicleDiagnostic.findMany({ where: { scooter: { userId: req.auth.sub } }, orderBy: { createdAt: 'desc' }, take: 20 }),
    prisma.communityActivity.findMany({ where: { userId: req.auth.sub }, orderBy: { createdAt: 'desc' }, take: 20 }),
    prisma.auditLog.findMany({ where: { actorId: req.auth.sub }, orderBy: { createdAt: 'desc' }, take: 20 })
  ]);
  res.json({ attempts, reports, diagnostics, activities, auditLogs });
}));

router.post('/scooters', requireAuth, asyncHandler(async (req, res) => {
  const input = scooterSchema.parse(req.body);
  const diagnostic = scoreScooter(input);
  const scooter = await prisma.scooter.create({
    data: { userId: req.auth.sub, ...input, safetyScore: diagnostic.safetyScore, status: diagnostic.certificationEligible ? 'compatible' : 'a_corriger' }
  });
  const savedDiagnostic = await prisma.vehicleDiagnostic.create({ data: { scooterId: scooter.id, ...diagnostic } });
  await getOrCreateCertification(req.auth.sub, scooter.id);
  await audit(req.auth.sub, 'SCOOTER_CREATED', 'Scooter', scooter.id, diagnostic);
  res.status(201).json({ scooter, diagnostic: savedDiagnostic });
}));

router.get('/scooters/me', requireAuth, asyncHandler(async (req, res) => {
  const scooters = await prisma.scooter.findMany({
    where: { userId: req.auth.sub },
    include: { diagnostics: { orderBy: { createdAt: 'desc' }, take: 10 } },
    orderBy: { updatedAt: 'desc' }
  });
  res.json({ scooters });
}));

router.put('/scooters/:id', requireAuth, asyncHandler(async (req, res) => {
  const input = scooterSchema.partial().parse(req.body);
  const existing = await prisma.scooter.findFirst({ where: { id: req.params.id, userId: req.auth.sub } });
  if (!existing) return res.status(404).json({ error: 'vehicule_introuvable' });
  const merged = { ...existing, ...input };
  const diagnostic = scoreScooter(merged);
  const scooter = await prisma.scooter.update({
    where: { id: existing.id },
    data: { ...input, safetyScore: diagnostic.safetyScore, status: diagnostic.certificationEligible ? 'compatible' : 'a_corriger' }
  });
  const savedDiagnostic = await prisma.vehicleDiagnostic.create({ data: { scooterId: scooter.id, ...diagnostic } });
  await audit(req.auth.sub, 'SCOOTER_UPDATED', 'Scooter', scooter.id, diagnostic);
  res.json({ scooter, diagnostic: savedDiagnostic });
}));

router.post('/scooters/:id/diagnostic', requireAuth, asyncHandler(async (req, res) => {
  const scooter = await prisma.scooter.findFirst({ where: { id: req.params.id, userId: req.auth.sub } });
  if (!scooter) return res.status(404).json({ error: 'vehicule_introuvable' });
  const diagnostic = scoreScooter(scooter);
  const savedDiagnostic = await prisma.vehicleDiagnostic.create({ data: { scooterId: scooter.id, ...diagnostic } });
  await prisma.scooter.update({ where: { id: scooter.id }, data: { safetyScore: diagnostic.safetyScore } });
  await audit(req.auth.sub, 'SCOOTER_DIAGNOSTIC_CREATED', 'VehicleDiagnostic', savedDiagnostic.id, diagnostic);
  res.status(201).json({ diagnostic: savedDiagnostic });
}));

router.get('/scooters/:id/history', requireAuth, asyncHandler(async (req, res) => {
  const diagnostics = await prisma.vehicleDiagnostic.findMany({
    where: { scooterId: req.params.id, scooter: { userId: req.auth.sub } },
    orderBy: { createdAt: 'desc' }
  });
  res.json({ diagnostics });
}));

router.get('/quiz/modules', asyncHandler(async (_req, res) => {
  const modules = await prisma.quizModule.findMany({ orderBy: { order: 'asc' } });
  res.json({ modules });
}));

router.get('/quiz/modules/:id/questions', asyncHandler(async (req, res) => {
  const questions = await prisma.quizQuestion.findMany({ where: { moduleId: req.params.id } });
  const randomized = questions.sort(() => Math.random() - 0.5).slice(0, 10 + Math.floor(Math.random() * 6));
  res.json({ questions: randomized });
}));

router.post('/quiz/modules/:id/attempt', requireAuth, asyncHandler(async (req, res) => {
  const body = z.object({
    answers: z.array(z.object({
      questionId: z.string(),
      selected: z.string(),
      correct: z.boolean().optional(),
      points: z.number().optional(),
      explanation: z.string().optional()
    }))
  }).parse(req.body);
  const questions = await prisma.quizQuestion.findMany({ where: { moduleId: req.params.id } });
  const byId = new Map(questions.map((q) => [q.id, q]));
  const answers = body.answers.map((answer) => {
    const question = byId.get(answer.questionId);
    const correct = question ? question.correctAnswer === answer.selected : Boolean(answer.correct);
    return { ...answer, correctAnswer: question?.correctAnswer, correct, points: question?.points || answer.points || 0, explanation: question?.explanation || answer.explanation };
  });
  const maxScore = answers.reduce((sum, answer) => sum + (answer.points || 0), 0);
  const score = answers.reduce((sum, answer) => sum + (answer.correct ? answer.points : 0), 0);
  const percentage = maxScore ? Math.round((score / maxScore) * 100) : 0;
  const level = levelFromPercentage(percentage);
  const passed = percentage >= 70;
  const attempt = await prisma.quizAttempt.create({ data: { userId: req.auth.sub, moduleId: req.params.id, score, percentage, level, passed, answers } });

  const userAttempts = await prisma.quizAttempt.findMany({ where: { userId: req.auth.sub } });
  const bestAverage = Math.round(userAttempts.reduce((sum, item) => sum + item.percentage, percentage) / (userAttempts.length + 1));
  await prisma.certification.upsert({
    where: { id: (await getOrCreateCertification(req.auth.sub, null)).id },
    update: { theoryStatus: passed ? 'pre_validee' : 'en_cours', theoryScore: bestAverage, level },
    create: { userId: req.auth.sub, theoryStatus: passed ? 'pre_validee' : 'en_cours', theoryScore: bestAverage, level }
  });
  await prisma.communityActivity.create({ data: { userId: req.auth.sub, type: 'quiz', message: `Module ${level} termine avec ${percentage}%`, xp: passed ? 120 : 35 } });
  await audit(req.auth.sub, 'QUIZ_ATTEMPT_CREATED', 'QuizAttempt', attempt.id, { percentage, level, passed });
  res.status(201).json({ attempt });
}));

router.get('/quiz/me/progress', requireAuth, asyncHandler(async (req, res) => {
  const attempts = await prisma.quizAttempt.findMany({ where: { userId: req.auth.sub }, include: { module: true }, orderBy: { createdAt: 'desc' } });
  const progress = Object.values(attempts.reduce((acc, attempt) => {
    const current = acc[attempt.moduleId];
    if (!current || attempt.percentage > current.bestPercentage) {
      acc[attempt.moduleId] = { module: attempt.module, bestPercentage: attempt.percentage, level: attempt.level, passed: attempt.passed, attempts: attempts.filter((a) => a.moduleId === attempt.moduleId).length };
    }
    return acc;
  }, {}));
  res.json({ progress, attempts });
}));

router.get('/certification/me', requireAuth, asyncHandler(async (req, res) => {
  const scooter = await prisma.scooter.findFirst({ where: { userId: req.auth.sub }, orderBy: { updatedAt: 'desc' } });
  const certification = await getOrCreateCertification(req.auth.sub, scooter?.id);
  res.json({ certification });
}));

router.post('/certification/book-practical', requireAuth, asyncHandler(async (req, res) => {
  const scooter = await prisma.scooter.findFirst({ where: { userId: req.auth.sub }, orderBy: { updatedAt: 'desc' } });
  const scheduledAt = req.body?.scheduledAt ? new Date(req.body.scheduledAt) : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  const session = await prisma.practicalSession.create({ data: { userId: req.auth.sub, scooterId: scooter?.id, scheduledAt, price: 30, status: 'reservee' } });
  const certification = await getOrCreateCertification(req.auth.sub, scooter?.id);
  await prisma.certification.update({ where: { id: certification.id }, data: { scooterId: scooter?.id, practicalStatus: 'reservee' } });
  await audit(req.auth.sub, 'PRACTICAL_SESSION_BOOKED', 'PracticalSession', session.id, { price: 30 });
  res.status(201).json({ session, payment: { amount: 30, currency: 'EUR', status: 'simulation_payee' } });
}));

router.post('/certification/instructor-validate', requireAuth, requireRole('INSTRUCTOR', 'SUPER_ADMIN'), asyncHandler(async (req, res) => {
  const data = z.object({ userId: z.string(), scooterId: z.string().optional(), notes: z.string().optional() }).parse(req.body);
  const certification = await getOrCreateCertification(data.userId, data.scooterId);
  const updated = await prisma.certification.update({
    where: { id: certification.id },
    data: { instructorValidation: 'validee', practicalStatus: 'validee', certificateStatus: 'pret_generation' }
  });
  await audit(req.auth.sub, 'INSTRUCTOR_VALIDATED', 'Certification', updated.id, data);
  res.json({ certification: updated });
}));

router.post('/certification/generate', requireAuth, asyncHandler(async (req, res) => {
  const certification = await getOrCreateCertification(req.auth.sub, req.body?.scooterId);
  const number = `TASUR-974-${new Date().getFullYear()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
  const qr = `https://tasur.re/verify/${number}`;
  const updated = await prisma.certification.update({
    where: { id: certification.id },
    data: {
      certificateStatus: 'genere',
      instructorValidation: certification.instructorValidation === 'en_attente' ? 'simulation_validee' : certification.instructorValidation,
      practicalStatus: certification.practicalStatus === 'non_reservee' ? 'simulation_validee' : certification.practicalStatus,
      certificateNumber: number,
      qrCodeValue: qr,
      validUntil: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000)
    }
  });
  await audit(req.auth.sub, 'CERTIFICATE_GENERATED', 'Certification', updated.id, { certificateNumber: number });
  res.status(201).json({ certification: updated });
}));

router.get('/certification/:id/verify', asyncHandler(async (req, res) => {
  const certification = await prisma.certification.findFirst({
    where: { OR: [{ id: req.params.id }, { certificateNumber: req.params.id }, { qrCodeValue: req.params.id }] },
    include: { user: true, scooter: true }
  });
  if (!certification) return res.status(404).json({ valid: false });
  res.json({
    valid: certification.certificateStatus === 'genere',
    certificateNumber: certification.certificateNumber,
    holder: `${certification.user.firstName} ${certification.user.lastName}`,
    scooter: certification.scooter ? `${certification.scooter.brand} ${certification.scooter.model}` : null,
    level: certification.level,
    validUntil: certification.validUntil,
    insuranceDiscount: '2 a 3 EUR/mois pendant 12 mois'
  });
}));

router.post('/reports', requireAuth, asyncHandler(async (req, res) => {
  const input = reportSchema.parse(req.body);
  const report = await prisma.report.create({
    data: {
      userId: req.auth.sub,
      ...input,
      aiSummary: `Signalement ${input.type} priorise a ${input.district} : ${input.priority}.`
    }
  });
  await prisma.communityActivity.create({ data: { userId: req.auth.sub, type: 'signalement', message: `Signalement utile envoye a ${input.district}`, xp: 45 } });
  await audit(req.auth.sub, 'REPORT_CREATED', 'Report', report.id, { district: input.district, priority: input.priority });
  res.status(201).json({ report });
}));

router.get('/reports/me', requireAuth, asyncHandler(async (req, res) => {
  const reports = await prisma.report.findMany({ where: { userId: req.auth.sub }, orderBy: { createdAt: 'desc' } });
  res.json({ reports });
}));

router.get('/reports', requireAuth, requireRole('CITY_ADMIN', 'SUPER_ADMIN'), asyncHandler(async (_req, res) => {
  const reports = await prisma.report.findMany({ orderBy: { createdAt: 'desc' }, take: 100 });
  res.json({ reports });
}));

router.put('/reports/:id/status', requireAuth, requireRole('CITY_ADMIN', 'SUPER_ADMIN'), asyncHandler(async (req, res) => {
  const report = await prisma.report.update({ where: { id: req.params.id }, data: { status: req.body.status || 'traite' } });
  await audit(req.auth.sub, 'REPORT_STATUS_UPDATED', 'Report', report.id, { status: report.status });
  res.json({ report });
}));

router.get('/community/groups', asyncHandler(async (_req, res) => {
  const groups = await prisma.communityGroup.findMany({ orderBy: [{ collectiveScore: 'desc' }, { membersCount: 'desc' }] });
  res.json({ groups });
}));

router.post('/community/groups', requireAuth, asyncHandler(async (req, res) => {
  const input = groupSchema.parse(req.body);
  const group = await prisma.communityGroup.create({ data: { ...input, collectiveScore: 80, membersCount: 1 } });
  await audit(req.auth.sub, 'COMMUNITY_GROUP_CREATED', 'CommunityGroup', group.id, input);
  res.status(201).json({ group });
}));

router.get('/community/activity', asyncHandler(async (_req, res) => {
  const activity = await prisma.communityActivity.findMany({ include: { user: true }, orderBy: { createdAt: 'desc' }, take: 40 });
  res.json({ activity: activity.map((item) => ({ ...item, user: publicUser(item.user) })) });
}));

router.post('/community/rides', requireAuth, asyncHandler(async (req, res) => {
  const input = rideSchema.parse(req.body);
  const ride = await prisma.ride.create({ data: { creatorId: req.auth.sub, ...input } });
  await prisma.communityActivity.create({ data: { userId: req.auth.sub, type: 'sortie', message: `Nouvelle sortie : ${ride.title}`, xp: 60 } });
  await audit(req.auth.sub, 'RIDE_CREATED', 'Ride', ride.id, input);
  res.status(201).json({ ride });
}));

router.get('/community/rides', asyncHandler(async (_req, res) => {
  const rides = await prisma.ride.findMany({ include: { creator: true, participants: true }, orderBy: { scheduledAt: 'asc' }, take: 40 });
  res.json({ rides: rides.map((ride) => ({ ...ride, creator: publicUser(ride.creator) })) });
}));

router.post('/community/rides/:id/join', requireAuth, asyncHandler(async (req, res) => {
  const participant = await prisma.rideParticipant.upsert({
    where: { rideId_userId: { rideId: req.params.id, userId: req.auth.sub } },
    update: { status: 'inscrit' },
    create: { rideId: req.params.id, userId: req.auth.sub, status: 'inscrit' }
  });
  await prisma.communityActivity.create({ data: { userId: req.auth.sub, type: 'participation', message: 'Inscription a une sortie communautaire', xp: 35 } });
  await audit(req.auth.sub, 'RIDE_JOINED', 'RideParticipant', participant.id, { rideId: req.params.id });
  res.status(201).json({ participant });
}));

router.get('/municipality/dashboard', requireAuth, requireRole('CITY_ADMIN', 'SUPER_ADMIN'), asyncHandler(async (_req, res) => {
  const [reportsCount, certifiedUsers, metrics, reports] = await Promise.all([
    prisma.report.count(),
    prisma.certification.count({ where: { certificateStatus: 'genere' } }),
    prisma.municipalityMetric.findMany({ orderBy: [{ priorityLevel: 'desc' }, { riskScore: 'desc' }] }),
    prisma.report.findMany({ orderBy: { createdAt: 'desc' }, take: 20 })
  ]);
  const redZones = metrics.filter((m) => m.riskScore >= 70).length;
  res.json({
    reportsWeek: reportsCount,
    redZones,
    certifiedUsers,
    weatherVigilance: Math.round(metrics.reduce((sum, m) => sum + m.weatherRisk, 0) / Math.max(1, metrics.length)),
    metrics,
    reports,
    priorities: metrics.slice(0, 6),
    aiRecommendations: [
      'Moufia presente une hausse de chaussees glissantes apres les averses.',
      'Bellepierre doit etre priorise pour pente et visibilite reduite.',
      'Chaudron concentre les signalements utiles autour des axes scolaires.'
    ]
  });
}));

router.get('/municipality/districts', asyncHandler(async (_req, res) => {
  const districts = await prisma.municipalityMetric.findMany({ orderBy: { district: 'asc' } });
  res.json({ districts });
}));

router.get('/municipality/reports', requireAuth, requireRole('CITY_ADMIN', 'SUPER_ADMIN'), asyncHandler(async (_req, res) => {
  const reports = await prisma.report.findMany({ orderBy: { createdAt: 'desc' } });
  res.json({ reports });
}));

router.get('/municipality/priorities', asyncHandler(async (_req, res) => {
  const priorities = await prisma.municipalityMetric.findMany({ orderBy: [{ riskScore: 'desc' }, { reportsCount: 'desc' }], take: 8 });
  res.json({ priorities });
}));

router.get('/audit', requireAuth, requireRole('SUPER_ADMIN', 'CITY_ADMIN'), asyncHandler(async (_req, res) => {
  const auditLogs = await prisma.auditLog.findMany({ include: { actor: true }, orderBy: { createdAt: 'desc' }, take: 100 });
  res.json({ auditLogs: auditLogs.map((item) => ({ ...item, actor: publicUser(item.actor) })) });
}));

router.post('/route/analyze', asyncHandler(async (req, res) => {
  const start = req.body?.start || 'Chaudron';
  const end = req.body?.end || 'Centre-ville';
  res.json({
    score: 82,
    duration: '12 min',
    distance: '4.2 km',
    alerts: [`Chaussee glissante pres de ${start}`, 'Pente importante a Bellepierre', 'Visibilite reduite apres 18h'],
    recommendation: `Trajet ${start} -> ${end} praticable avec vigilance pluie moderee. Depart conseille avant 18h.`
  });
}));

export default router;
