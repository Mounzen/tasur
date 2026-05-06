import bcrypt from 'bcryptjs';
import { quizModules } from '../../frontend/src/data/quiz.js';
import { prisma } from '../src/lib/prisma.js';


const districts = [
  ['Centre-ville', 38, 42, 68, 'moyenne'],
  ['Chaudron', 64, 72, 81, 'haute'],
  ['Moufia', 70, 78, 86, 'critique'],
  ['Sainte-Clotilde', 58, 69, 76, 'haute'],
  ['La Bretagne', 41, 55, 63, 'moyenne'],
  ['Bellepierre', 66, 74, 58, 'haute'],
  ['Montgaillard', 44, 52, 66, 'moyenne'],
  ['Primat', 36, 45, 61, 'moyenne'],
  ['Domenjod', 28, 39, 48, 'basse'],
  ['Bois de Nefles', 48, 61, 52, 'moyenne'],
  ['La Montagne', 55, 69, 47, 'haute'],
  ['Camelias', 46, 57, 64, 'moyenne'],
  ['Butor', 52, 66, 72, 'haute'],
  ['Providence', 34, 41, 59, 'basse'],
  ['Vauban', 43, 48, 68, 'moyenne'],
  ['Bas de la Riviere', 47, 62, 55, 'moyenne'],
  ['Le Brule', 50, 71, 39, 'haute'],
  ['Saint-Francois', 37, 50, 44, 'basse'],
  ['Riviere des Pluies', 54, 70, 63, 'haute']
];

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
      ? `Vehicule compatible TASUR, mais ${missing[0].toLowerCase()} avant session pratique.`
      : 'Revision freins, pneus et eclairage conseillee sous 30 jours.'
  };
}

async function clearData() {
  await prisma.auditLog.deleteMany();
  await prisma.communityActivity.deleteMany();
  await prisma.rideParticipant.deleteMany();
  await prisma.ride.deleteMany();
  await prisma.communityGroup.deleteMany();
  await prisma.report.deleteMany();
  await prisma.practicalSession.deleteMany();
  await prisma.certification.deleteMany();
  await prisma.quizAttempt.deleteMany();
  await prisma.quizQuestion.deleteMany();
  await prisma.quizModule.deleteMany();
  await prisma.vehicleDiagnostic.deleteMany();
  await prisma.scooter.deleteMany();
  await prisma.municipalityMetric.deleteMany();
  await prisma.user.deleteMany();
}

async function seedUsers() {
  const passwordHash = await bcrypt.hash('tasur974', 10);
  const users = [
    ['Kevin', 'Morel', 'kevin.morel@tasur.re', 'USER', 'Chaudron', 'trottinette', 'regulier', 870],
    ['Amina', 'Payet', 'amina.payet@tasur.re', 'USER', 'Moufia', 'velo-electrique', 'avance', 940],
    ['Noah', 'Dijoux', 'noah.dijoux@tasur.re', 'USER', 'Sainte-Clotilde', 'trottinette', 'debutant', 720],
    ['Claire', 'Robert', 'instructeur@tasur.re', 'INSTRUCTOR', 'Centre-ville', 'trottinette', 'avance', 980],
    ['Mairie', 'Saint-Denis', 'ville@saintdenis.re', 'CITY_ADMIN', 'Centre-ville', 'marche', 'avance', 900],
    ['Admin', 'TASUR', 'admin@tasur.re', 'SUPER_ADMIN', 'Saint-Denis', 'trottinette', 'avance', 990]
  ];

  const created = [];
  for (const [firstName, lastName, email, role, district, mobilityType, experienceLevel, score] of users) {
    created.push(await prisma.user.create({
      data: {
        firstName,
        lastName,
        email,
        phone: '+262 692 12 34 56',
        passwordHash,
        role,
        district,
        mobilityType,
        experienceLevel,
        score
      }
    }));
  }
  return created;
}

async function seedQuiz() {
  for (const module of quizModules) {
    const createdModule = await prisma.quizModule.create({
      data: {
        id: module.id,
        title: module.title,
        description: module.theme,
        order: module.order,
        totalQuestions: module.questions.length
      }
    });
    await prisma.quizQuestion.createMany({
      data: module.questions.map((question) => ({
        moduleId: createdModule.id,
        question: question.title,
        options: question.answers,
        correctAnswer: question.correctAnswer,
        explanation: question.explanation,
        difficulty: question.difficulty,
        points: question.points
      }))
    });
  }
}

async function seedScooters(users) {
  const vehicles = [
    [users[0], { brand: 'Xiaomi', model: 'Trottinette Electrique 4 Pro', serialNumber: 'XIA-974-2024-0842', year: 2024, maxSpeed: 25, autonomyKm: 45, tireType: 'Tubeless 10 pouces', brakingSystem: 'Disque arriere + E-ABS', hasLights: true, hasBell: true, hasInsurance: true, hasHelmet: false }],
    [users[1], { brand: 'Wattiz', model: 'Urbain Pro Reunion', serialNumber: 'WAT-SDN-2041', year: 2025, maxSpeed: 25, autonomyKm: 62, tireType: 'Renforces pluie tropicale', brakingSystem: 'Double disque hydraulique', hasLights: true, hasBell: true, hasInsurance: true, hasHelmet: true }],
    [users[2], { brand: 'Ninebot', model: 'F2 Plus', serialNumber: null, year: 2023, maxSpeed: 25, autonomyKm: 30, tireType: 'Pneus chambre a air', brakingSystem: 'Tambour avant + electrique', hasLights: false, hasBell: true, hasInsurance: false, hasHelmet: false }]
  ];

  const scooters = [];
  for (const [user, vehicle] of vehicles) {
    const diagnostic = scoreScooter(vehicle);
    const scooter = await prisma.scooter.create({
      data: { userId: user.id, ...vehicle, safetyScore: diagnostic.safetyScore, status: diagnostic.certificationEligible ? 'compatible' : 'a_corriger' }
    });
    await prisma.vehicleDiagnostic.create({ data: { scooterId: scooter.id, ...diagnostic } });
    await prisma.certification.create({
      data: {
        userId: user.id,
        scooterId: scooter.id,
        theoryStatus: user.score >= 850 ? 'pre_validee' : 'en_cours',
        theoryScore: user.score,
        practicalStatus: user.score >= 900 ? 'validee' : 'non_reservee',
        instructorValidation: user.score >= 900 ? 'validee' : 'en_attente',
        certificateStatus: user.score >= 900 ? 'genere' : 'non_genere',
        certificateNumber: user.score >= 900 ? `TASUR-974-2026-${user.score}` : null,
        qrCodeValue: user.score >= 900 ? `https://tasur.re/verify/TASUR-974-2026-${user.score}` : null,
        level: user.score >= 950 ? 'Or' : user.score >= 850 ? 'Argent' : 'Bronze',
        validUntil: user.score >= 900 ? new Date('2027-05-06T00:00:00.000Z') : null
      }
    });
    scooters.push(scooter);
  }
  return scooters;
}

async function seedTerritory(users) {
  await prisma.municipalityMetric.createMany({
    data: districts.map(([district, reportsCount, riskScore, weatherRisk, priorityLevel], index) => ({
      district,
      reportsCount,
      riskScore,
      weatherRisk,
      mobilityDensity: 42 + ((index * 7) % 55),
      priorityLevel
    }))
  });

  await prisma.communityGroup.createMany({
    data: [
      { name: 'TASUR Chaudron', district: 'Chaudron', description: 'Club securite pluie et trajets domicile-travail.', collectiveScore: 91, membersCount: 342 },
      { name: 'Sainte-Clotilde Riders', district: 'Sainte-Clotilde', description: 'Sorties encadrees, eclairage et partage pietons.', collectiveScore: 88, membersCount: 286 },
      { name: 'Bellepierre Mobility Club', district: 'Bellepierre', description: 'Ateliers descente, pente et freinage progressif.', collectiveScore: 84, membersCount: 174 },
      { name: 'Rouleurs Centre-ville', district: 'Centre-ville', description: 'Intermodalite, zones scolaires et circulation apaisee.', collectiveScore: 94, membersCount: 418 }
    ]
  });

  await prisma.report.createMany({
    data: [
      { userId: users[0].id, type: 'Route glissante', priority: 'eleve', district: 'Chaudron', description: 'Chaussee glissante apres averse pres de l arret de bus.', latitude: -20.9022, longitude: 55.4998, aiSummary: 'Priorite elevee apres pluie tropicale au Chaudron.', status: 'analyse' },
      { userId: users[1].id, type: 'Visibilite reduite', priority: 'urgent', district: 'Moufia', description: 'Eclairage public faible sur axe campus apres 18h.', latitude: -20.9014, longitude: 55.4838, aiSummary: 'Intervention lumiere conseillee a Moufia.', status: 'recu' },
      { userId: users[2].id, type: 'Pente dangereuse', priority: 'eleve', district: 'Bellepierre', description: 'Freinage difficile sous pluie sur portion descendante.', latitude: -20.8927, longitude: 55.4373, aiSummary: 'Risque pente + pluie a prioriser.', status: 'planifie' }
    ]
  });

  const ride = await prisma.ride.create({
    data: {
      creatorId: users[1].id,
      title: 'Sortie securite Moufia - Centre-ville',
      district: 'Moufia',
      startLocation: 'Campus Moufia',
      endLocation: 'Barachois',
      scheduledAt: new Date('2026-05-15T14:15:00.000Z'),
      difficulty: 'moderee',
      weatherRisk: 'vigilance pluie',
      maxParticipants: 18
    }
  });
  await prisma.rideParticipant.create({ data: { rideId: ride.id, userId: users[0].id, status: 'inscrit' } });

  await prisma.communityActivity.createMany({
    data: [
      { userId: users[1].id, type: 'quiz', message: 'Amina a valide Pluie tropicale niveau Or', xp: 120 },
      { userId: users[0].id, type: 'signalement', message: 'Kevin a partage un signalement utile au Chaudron', xp: 45 },
      { userId: users[2].id, type: 'participation', message: 'Noah a rejoint une sortie debutants a Sainte-Clotilde', xp: 35 },
      { userId: users[1].id, type: 'sortie', message: 'Nouvelle sortie securite campus vendredi', xp: 60 }
    ]
  });

  await prisma.auditLog.createMany({
    data: [
      { actorId: users[0].id, action: 'USER_REGISTERED', entityType: 'User', entityId: users[0].id, metadata: { source: 'seed' } },
      { actorId: users[1].id, action: 'RIDE_CREATED', entityType: 'Ride', entityId: ride.id, metadata: { district: 'Moufia' } },
      { actorId: users[4].id, action: 'MUNICIPALITY_DASHBOARD_OPENED', entityType: 'MunicipalityMetric', entityId: null, metadata: { scope: 'Saint-Denis' } }
    ]
  });
}

async function main() {
  await clearData();
  const users = await seedUsers();
  await seedQuiz();
  await seedScooters(users);
  await seedTerritory(users);
  console.log(`Seed TASUR termine : ${users.length} utilisateurs, ${quizModules.length} modules, ${quizModules.reduce((sum, module) => sum + module.questions.length, 0)} questions.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
