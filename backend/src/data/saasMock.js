export const roles = [
  'USER',
  'INSTRUCTOR',
  'SHOP_PARTNER',
  'INSURANCE_PARTNER',
  'CITY_ADMIN',
  'SUPER_ADMIN'
];

export const plans = [
  { code: 'free-user', name: 'Free user', price: 0, audience: 'Citoyens', features: ['Passeport mobilite', 'Carte des risques', 'Communaute locale'] },
  { code: 'certified-user', name: 'TASUR Certified user', price: 3000, audience: 'Usagers certifies', features: ['Session pratique 30 EUR', 'QR certificate', 'Assurance eligible'] },
  { code: 'shop-partner', name: 'Shop Partner', price: 4900, audience: 'Boutiques mobilite', features: ['Rewards', 'Leads certifies', 'Dashboard boutique'] },
  { code: 'insurance-partner', name: 'Insurance Partner', price: 9900, audience: 'Assureurs', features: ['Eligibility API', 'Discount rules', 'Risk analytics'] },
  { code: 'municipality', name: 'Municipality / Smart City', price: 29900, audience: 'Mairies', features: ['Workspace ville', 'Heatmaps', 'Audit reports'] },
  { code: 'enterprise-school', name: 'Enterprise / School / Association', price: 14900, audience: 'Organisations', features: ['Cohortes', 'Challenges', 'Formation groupee'] }
];

export const organizations = [
  { id: 'org-city-saint-denis', name: 'Ville de Saint-Denis', type: 'MUNICIPALITY', workspaceSlug: 'saint-denis-smart-city', plan: 'municipality' },
  { id: 'org-shop-wattiz', name: 'Wattiz Reunion', type: 'SHOP', workspaceSlug: 'wattiz-reunion', plan: 'shop-partner' },
  { id: 'org-insurance-maif', name: 'MAIF Mobilite Douce', type: 'INSURANCE', workspaceSlug: 'maif-mobilite', plan: 'insurance-partner' },
  { id: 'org-school-campus', name: 'Campus Moufia', type: 'SCHOOL', workspaceSlug: 'campus-moufia', plan: 'enterprise-school' }
];

export const roleDashboards = {
  USER: {
    title: 'User dashboard',
    metrics: [['Safety score', '870'], ['Scooter score', '86'], ['Certification', 'Pre-validee'], ['Rewards', '4 actifs']],
    actions: ['Completer theorie', 'Reserver pratique', 'Rejoindre ride district']
  },
  INSTRUCTOR: {
    title: 'Instructor dashboard',
    metrics: [['Sessions semaine', '18'], ['A valider', '6'], ['Taux reussite', '91%'], ['CA pratique', '540 EUR']],
    actions: ['Valider conduite', 'Controler scooter', 'Generer certificat']
  },
  SHOP_PARTNER: {
    title: 'Shop dashboard',
    metrics: [['Coupons actifs', '42'], ['Leads certifies', '128'], ['Panier moyen', '47 EUR'], ['Taux redemption', '31%']],
    actions: ['Publier remise', 'Scanner QR', 'Suivre conversions']
  },
  INSURANCE_PARTNER: {
    title: 'Insurance dashboard',
    metrics: [['Eligibles', '812'], ['Reductions/mois', '2-3 EUR'], ['Sinistralite', '-14%'], ['Contrats leads', '96']],
    actions: ['Verifier QR', 'Appliquer reduction', 'Exporter risques']
  },
  CITY_ADMIN: {
    title: 'Municipality dashboard',
    metrics: [['Signalements', '156'], ['Zones rouges', '23'], ['Clubs actifs', '14'], ['Certifies ville', '1 248']],
    actions: ['Prioriser zone', 'Publier event', 'Exporter audit']
  },
  SUPER_ADMIN: {
    title: 'Super admin dashboard',
    metrics: [['MRR', '18 420 EUR'], ['Organisations', '42'], ['Audits', '2 918'], ['API health', '99.98%']],
    actions: ['Gerer roles', 'Auditer paiements', 'Superviser tenants']
  }
};

export const community = {
  groups: [
    { id: 'grp-chaudron', district: 'Chaudron', name: 'Chaudron Safe Riders', members: 342, safetyScore: 91 },
    { id: 'grp-moufia', district: 'Moufia', name: 'Moufia Mobility Club', members: 286, safetyScore: 88 },
    { id: 'grp-centre', district: 'Centre-ville', name: 'Urban Core Riders', members: 418, safetyScore: 94 }
  ],
  rides: [
    { id: 'ride-1', title: 'Chaudron vers Centre-ville', start: 'Chaudron', destination: 'Centre-ville', scheduledAt: '2026-05-06T18:15:00.000Z', safetyScore: 87 },
    { id: 'ride-2', title: 'Campus Moufia debutants', start: 'Moufia', destination: 'Sainte-Clotilde', scheduledAt: '2026-05-07T07:45:00.000Z', safetyScore: 92 }
  ],
  events: [
    { id: 'evt-1', title: 'Atelier lumiere et freinage', type: 'maintenance', startsAt: '2026-05-09T09:00:00.000Z', capacity: 24 },
    { id: 'evt-2', title: 'Challenge pluie tropicale', type: 'challenge', startsAt: '2026-05-10T08:00:00.000Z', capacity: 120 }
  ],
  leaderboard: [
    { rank: 1, name: 'Amina Payet', xp: 2840, level: 'Safety Captain' },
    { rank: 2, name: 'Kevin Morel', xp: 1840, level: 'Safe Rider' },
    { rank: 3, name: 'Noah Dijoux', xp: 1620, level: 'Rain Expert' }
  ]
};

export const auditLogs = [
  { id: 'audit-1', actor: 'city.admin@saintdenis.re', action: 'REPORT_PRIORITIZED', resource: 'reports', resourceId: 'rep-8842', createdAt: '2026-05-06T08:18:00.000Z' },
  { id: 'audit-2', actor: 'instructor@tasur.re', action: 'SESSION_VALIDATED', resource: 'practical_sessions', resourceId: 'ses-3102', createdAt: '2026-05-06T09:04:00.000Z' },
  { id: 'audit-3', actor: 'superadmin@tasur.io', action: 'PLAN_UPDATED', resource: 'subscriptions', resourceId: 'sub-7741', createdAt: '2026-05-06T09:44:00.000Z' }
];
