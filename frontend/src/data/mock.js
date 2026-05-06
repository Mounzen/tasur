export const districts = [
  { name: 'Centre-ville', risk: 'fluide', traffic: 52, slope: 'faible', visibility: 'bonne', reports: 9, x: 14, y: 12 },
  { name: 'Chaudron', risk: 'danger', traffic: 42, slope: 'moderee', visibility: 'reduite', reports: 13, x: 24, y: 35 },
  { name: 'Moufia', risk: 'danger', traffic: 49, slope: 'forte', visibility: 'faible', reports: 18, x: 44, y: 52 },
  { name: 'Sainte-Clotilde', risk: 'pluie', traffic: 56, slope: 'faible', visibility: 'bonne', reports: 23, x: 58, y: 74 },
  { name: 'La Bretagne', risk: 'fluide', traffic: 63, slope: 'moderee', visibility: 'reduite', reports: 28, x: 76, y: 88 },
  { name: 'Bellepierre', risk: 'vigilance', traffic: 70, slope: 'forte', visibility: 'faible', reports: 33, x: 8, y: 94 },
  { name: 'Montgaillard', risk: 'vigilance', traffic: 61, slope: 'moderee', visibility: 'bonne', reports: 15, x: 66, y: 15 },
  { name: 'Primat', risk: 'pluie', traffic: 40, slope: 'faible', visibility: 'bonne', reports: 8, x: 39, y: 9 },
  { name: 'Domenjod', risk: 'fluide', traffic: 34, slope: 'moderee', visibility: 'bonne', reports: 6, x: 61, y: 34 },
  { name: 'Bois de Nefles', risk: 'vigilance', traffic: 32, slope: 'forte', visibility: 'reduite', reports: 11, x: 82, y: 53 },
  { name: 'La Montagne', risk: 'danger', traffic: 45, slope: 'forte', visibility: 'faible', reports: 19, x: 12, y: 65 },
  { name: 'Camelias', risk: 'pluie', traffic: 54, slope: 'moderee', visibility: 'bonne', reports: 12, x: 28, y: 83 },
  { name: 'Bas de la Riviere', risk: 'pluie', traffic: 48, slope: 'faible', visibility: 'bonne', reports: 7, x: 10, y: 36 },
  { name: 'Le Brule', risk: 'fluide', traffic: 28, slope: 'forte', visibility: 'reduite', reports: 5, x: 24, y: 52 },
  { name: 'Saint-Francois', risk: 'fluide', traffic: 35, slope: 'forte', visibility: 'bonne', reports: 10, x: 46, y: 67 },
  { name: 'Riviere des Pluies', risk: 'vigilance', traffic: 58, slope: 'faible', visibility: 'reduite', reports: 14, x: 65, y: 83 }
];

export const modules = [
  'Circulation urbaine',
  'Equipements obligatoires',
  'Pluie tropicale',
  'Freinage d urgence',
  'Partage avec les pietons',
  'Visibilite de nuit',
  'Descente et pente',
  'Conduite responsable'
];

export const certificationSteps = [
  { title: 'Formation theorique', text: 'Modules en ligne pour apprendre les bons reflexes et regles de mobilite douce.' },
  { title: 'Quiz et pre-validation', text: 'Score theorique, niveau Bronze, Argent ou Or. Statut non certifie tant que la pratique n est pas validee.' },
  { title: 'Session pratique 30 EUR', text: 'Exercices encadres par un centre TASUR : freinage, slalom, visibilite, pente et adherence.' },
  { title: 'Attestation certifiee', text: 'Apres validation pratique, l attestation TASUR avec QR code devient officielle.' },
  { title: 'Avantages partenaires', text: 'Reduction assurance 2 a 3 EUR par mois pendant 12 mois et avantages boutiques.' }
];

export const partners = {
  assurances: ['MAIF', 'Groupama', 'Allianz', 'AXA'],
  boutiques: ['Wattiz', 'E-Twow', 'Mobilite Urbaine', 'Decathlon']
};
