import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Circle, MapContainer, Marker, Polyline, TileLayer, Tooltip, useMap } from 'react-leaflet';
import L from 'leaflet';
import {
  Award,
  BadgeCheck,
  BatteryCharging,
  Bell,
  Bike,
  BookOpenCheck,
  Building2,
  CalendarCheck,
  CalendarDays,
  ChevronRight,
  CircleGauge,
  ClipboardCheck,
  Clock3,
  Flame,
  Gauge,
  GraduationCap,
  HandCoins,
  IdCard,
  Landmark,
  Lightbulb,
  Map,
  Navigation,
  QrCode,
  Radar,
  Route,
  Send,
  Settings2,
  Shield,
  ShieldCheck,
  ShoppingBag,
  Signal,
  Sparkles,
  Star,
  TrendingDown,
  Trophy,
  User,
  UserPlus,
  Users,
  WalletCards,
  Wrench,
  Zap
} from 'lucide-react';
import { motion } from 'framer-motion';
import 'leaflet/dist/leaflet.css';
import './style.css';
import { districts, modules, partners } from './data/mock.js';
import { getCertificationLevel, getLevelTone, quizModules } from './data/quiz.js';
import { useTasurStore } from './store/useTasurStore.js';
import { api, getCurrentUser, loginUser, registerUser, setStoredToken } from './lib/api.js';

const tabs = [
  ['home', 'Accueil', Shield],
  ['access', 'Acces SaaS', Landmark],
  ['plans', 'Plans', WalletCards],
  ['admin', 'Dashboards', Building2],
  ['onboarding', 'Inscription', UserPlus],
  ['vehicle', 'Mon vehicule', Bike],
  ['community', 'Communaute', Users],
  ['map', 'Carte', Map],
  ['route', 'Trajet', Navigation],
  ['training', 'Formation', GraduationCap],
  ['certification', 'Certificat', Award],
  ['report', 'Signaler', Send],
  ['profile', 'Profil', User],
  ['city', 'Collectivite', Building2]
];

const defaultPassport = {
  firstName: 'Kevin',
  lastName: 'Morel',
  phone: '+262 692 12 34 56',
  email: 'kevin.morel@tasur.re',
  district: 'Saint-Denis / Chaudron',
  mobility: 'trottinette',
  experience: 'regulier'
};

const defaultVehicle = {
  brand: 'Xiaomi',
  model: 'Trottinette Electrique 4 Pro',
  serial: '',
  year: '2024',
  speed: '25',
  autonomy: '45',
  tires: 'Tubeless 10 pouces',
  brakes: 'Disque arriere + E-ABS',
  lights: true,
  bell: true,
  insurance: true,
  helmet: false
};

const journey = [
  { title: 'Profil', detail: 'Passeport mobilite cree', status: 'Actif', icon: IdCard },
  { title: 'Vehicule', detail: 'Diagnostic securite', status: '84/100', icon: Bike },
  { title: 'Theorie', detail: '8 modules mobilite douce', status: '75%', icon: BookOpenCheck },
  { title: 'Pratique', detail: 'Conduite + controle vehicule', status: '30 EUR', icon: CalendarCheck },
  { title: 'Certification', detail: 'Attestation QR + avantages', status: 'Pret', icon: BadgeCheck }
];

const liveMetrics = [
  ['Signalements traites', '156', '+18 cette semaine', Radar],
  ['Usagers certifies', '1 248', '+7.4% mois', ShieldCheck],
  ['Vigilance meteo', '64%', 'pluie moderee', Signal],
  ['Economies partenaires', '36 EUR', 'sur 12 mois', WalletCards]
];

const roleOptions = [
  ['USER', 'Utilisateur', 'Passeport, trottinette, formation, communaute'],
  ['INSTRUCTOR', 'Instructeur', 'Sessions pratiques, controle vehicule, certificats'],
  ['SHOP_PARTNER', 'Partenaire boutique', 'Avantages, coupons, scans QR, ventes securite'],
  ['INSURANCE_PARTNER', 'Partenaire assurance', 'Eligibilite, reductions, scoring risque'],
  ['CITY_ADMIN', 'Administrateur ville', 'Espace mairie, signalements, cartes de chaleur'],
  ['SUPER_ADMIN', 'Super administrateur', 'Organisations, roles, audits, plans, paiements']
];

const saasPlans = [
  ['Utilisateur gratuit', '0 EUR', 'Citoyens', ['Passeport mobilite', 'Carte des risques', 'Groupes de quartier']],
  ['Utilisateur certifie TASUR', '30 EUR', 'Usagers certifies', ['Session pratique', 'Certificat QR', 'Reduction assurance']],
  ['Partenaire boutique', '49 EUR/mois', 'Boutiques', ['Coupons partenaires', 'Scans QR', 'Tableau de ventes']],
  ['Partenaire assurance', '99 EUR/mois', 'Assureurs', ['Interface eligibilite', 'Regles de reduction', 'Analyse du risque']],
  ['Municipalite / ville intelligente', '299 EUR/mois', 'Mairies', ['Espace ville', 'Cartes de chaleur', 'Audit territorial']],
  ['Entreprise / Ecole / Association', '149 EUR/mois', 'Organisations', ['Cohortes', 'Defis', 'Formation groupee']]
];

const adminDashboards = {
  USER: [['Score securite', '870'], ['Trottinette', '86/100'], ['Certification', 'Pre-validee'], ['Avantages', '4']],
  INSTRUCTOR: [['Sessions semaine', '18'], ['A valider', '6'], ['Reussite', '91%'], ['CA pratique', '540 EUR']],
  SHOP_PARTNER: [['Coupons actifs', '42'], ['Leads certifies', '128'], ['Redemption', '31%'], ['CA associe', '6.8k EUR']],
  INSURANCE_PARTNER: [['Eligibles', '812'], ['Reduction', '2-3 EUR'], ['Risque baisse', '-14%'], ['Leads', '96']],
  CITY_ADMIN: [['Signalements', '156'], ['Zones rouges', '23'], ['Clubs actifs', '14'], ['Certifies', '1 248']],
  SUPER_ADMIN: [['Revenu mensuel', '18.4k EUR'], ['Organisations', '42'], ['Journaux audit', '2 918'], ['Disponibilite service', '99.98%']]
};

const saintDenisDistricts = [
  ['Centre-ville', -20.8797, 55.4484, 88, 'school zones', 'bonne'],
  ['Chaudron', -20.9022, 55.4998, 64, 'chaussees glissantes', 'pluie'],
  ['Moufia', -20.9014, 55.4838, 58, 'visibilite reduite', 'orage'],
  ['Sainte-Clotilde', -20.8914, 55.4781, 74, 'forte pluie', 'averse'],
  ['La Bretagne', -20.9249, 55.5151, 81, 'travaux', 'humide'],
  ['Bellepierre', -20.8927, 55.4373, 55, 'fortes pentes', 'brume'],
  ['Montgaillard', -20.8953, 55.4584, 76, 'intersections dangereuses', 'bonne'],
  ['Primat', -20.8886, 55.4703, 79, 'school zones', 'bonne'],
  ['Domenjod', -20.9178, 55.5192, 84, 'densite mobilite', 'bonne'],
  ['Bois de Nefles', -20.9142, 55.4459, 71, 'fortes pentes', 'reduite'],
  ['La Montagne', -20.8993, 55.4071, 62, 'visibilite reduite', 'brume'],
  ['Camelias', -20.8861, 55.4525, 78, 'school zones', 'bonne'],
  ['Butor', -20.8822, 55.4668, 69, 'accidents', 'pluie'],
  ['Providence', -20.8912, 55.4508, 82, 'zones scolaires', 'bonne'],
  ['Vauban', -20.8829, 55.4566, 73, 'intersections dangereuses', 'bonne'],
  ['Bas de la Riviere', -20.8745, 55.4399, 77, 'chaussees glissantes', 'humide'],
  ['Le Brule', -20.9511, 55.4308, 80, 'fortes pentes', 'brume'],
  ['Saint-Francois', -20.9177, 55.4557, 83, 'densite mobilite', 'bonne'],
  ['Riviere des Pluies', -20.9047, 55.5254, 67, 'forte pluie', 'averse']
].map(([name, lat, lng, score, layer, weather], index) => ({
  id: name,
  name,
  lat,
  lng,
  score,
  layer,
  weather,
  incidents: 4 + (index % 6) * 3,
  density: 42 + (index * 7) % 55
}));

const riskColors = {
  risk: '#66f2ad',
  rain: '#55c9ff',
  traffic: '#f8d26b',
  incidents: '#ff6d6d'
};

function districtTone(score) {
  if (score >= 80) return '#66f2ad';
  if (score >= 68) return '#f8d26b';
  return '#ff6d6d';
}

function buildDiagnosis(vehicle) {
  const missing = [
    !vehicle.lights && 'Eclairage avant et arriere a verifier',
    !vehicle.bell && 'Sonnette obligatoire manquante',
    !vehicle.insurance && 'Assurance non renseignee',
    !vehicle.helmet && 'Casque recommande avant session pratique'
  ].filter(Boolean);
  const speed = Number(vehicle.speed || 0);
  const autonomy = Number(vehicle.autonomy || 0);
  let score = 96 - missing.length * 10;
  if (speed > 25) score -= 12;
  if (autonomy < 20) score -= 6;
  score = Math.max(42, Math.min(98, score));

  return {
    score,
    missing,
    safetyStatus: score >= 82 ? 'Compatible TASUR' : score >= 68 ? 'A corriger' : 'Controle requis',
    insuranceStatus: vehicle.insurance ? 'Eligible reduction assurance' : 'Assurance requise',
    certificationStatus: score >= 75 ? 'Eligible session pratique' : 'Diagnostic a completer',
    maintenance: autonomy < 25 ? 'Controle batterie sous 15 jours' : 'Revision freins et pneus dans 30 jours',
    recommendation: missing.length
      ? `Votre ${vehicle.brand} ${vehicle.model} est compatible avec le parcours TASUR, mais ${missing[0].toLowerCase()} avant la session pratique.`
      : `Votre ${vehicle.brand} ${vehicle.model} est compatible avec le parcours TASUR et pret pour la validation pratique.`
  };
}

function Shell() {
  const [tab, setTab] = useState('home');
  const [role, setRole] = useState('USER');
  const [passport, setPassport] = useState(defaultPassport);
  const [vehicle, setVehicle] = useState(defaultVehicle);
  const [auth, setAuth] = useState({ token: null, user: null });
  const [apiStatus, setApiStatus] = useState({ loading: true, error: '', success: '' });
  const [serverData, setServerData] = useState({ scooters: [], certification: null, community: {}, city: null, userHistory: null });
  const diagnosis = useMemo(() => buildDiagnosis(vehicle), [vehicle]);
  const protectedTabs = ['admin', 'onboarding', 'vehicle', 'community', 'training', 'certification', 'report', 'profile', 'city'];
  function navigate(nextTab) {
    if (protectedTabs.includes(nextTab) && !auth.token) {
      setTab('access');
      setApiStatus({ loading: false, error: 'Connectez-vous pour acceder a cet espace TASUR.', success: '' });
      return;
    }
    setTab(nextTab);
  }
  const Page = {
    home: Home,
    access: SaaSAccess,
    plans: Plans,
    admin: AdminDashboards,
    onboarding: Onboarding,
    vehicle: Vehicle,
    community: Community,
    map: RiskMap,
    route: RouteAI,
    training: Training,
    certification: Certification,
    report: Report,
    profile: Profile,
    city: City
  }[tab];
  async function refreshBackend(nextToken = auth.token) {
    if (!nextToken) return;
    const [me, scooters, certification, groups, activity, rides, districtsApi, cityDashboard] = await Promise.allSettled([
      api('/users/me', { token: nextToken }),
      api('/scooters/me', { token: nextToken }),
      api('/certification/me', { token: nextToken }),
      api('/community/groups', { token: nextToken }),
      api('/community/activity', { token: nextToken }),
      api('/community/rides', { token: nextToken }),
      api('/municipality/districts', { token: nextToken }),
      api('/municipality/dashboard', { token: nextToken })
    ]);
    const user = me.status === 'fulfilled' ? me.value.user : null;
    const firstScooter = scooters.status === 'fulfilled' ? scooters.value.scooters?.[0] : null;
    if (user) {
      setPassport((current) => ({
        ...current,
        firstName: user.firstName || current.firstName,
        lastName: user.lastName || current.lastName,
        phone: user.phone || current.phone,
        email: user.email || current.email,
        district: user.district || current.district,
        mobility: user.mobilityType || current.mobility,
        experience: user.experienceLevel || current.experience
      }));
    }
    if (firstScooter) {
      setVehicle({
        id: firstScooter.id,
        brand: firstScooter.brand,
        model: firstScooter.model,
        serial: firstScooter.serialNumber || '',
        year: String(firstScooter.year || ''),
        speed: String(firstScooter.maxSpeed),
        autonomy: String(firstScooter.autonomyKm),
        tires: firstScooter.tireType,
        brakes: firstScooter.brakingSystem,
        lights: firstScooter.hasLights,
        bell: firstScooter.hasBell,
        insurance: firstScooter.hasInsurance,
        helmet: firstScooter.hasHelmet
      });
    }
    setServerData({
      scooters: scooters.status === 'fulfilled' ? scooters.value.scooters : [],
      certification: certification.status === 'fulfilled' ? certification.value.certification : null,
      community: {
        groups: groups.status === 'fulfilled' ? groups.value.groups : [],
        activity: activity.status === 'fulfilled' ? activity.value.activity : [],
        rides: rides.status === 'fulfilled' ? rides.value.rides : []
      },
      city: {
        districts: districtsApi.status === 'fulfilled' ? districtsApi.value.districts : [],
        dashboard: cityDashboard.status === 'fulfilled' ? cityDashboard.value : null
      },
      userHistory: user || null
    });
  }

  useEffect(() => {
    let cancelled = false;
    getCurrentUser()
      .then(async (session) => {
        if (cancelled) return;
        if (!session?.token) {
          setApiStatus({ loading: false, error: 'Aucune session active. Connectez-vous depuis Acces SaaS.', success: '' });
          return;
        }
        setAuth({ token: session.token, user: session.user });
        await refreshBackend(session.token);
        if (!cancelled) setApiStatus({ loading: false, error: '', success: 'Donnees TASUR synchronisees' });
      })
      .catch((error) => {
        setStoredToken(null);
        if (!cancelled) setApiStatus({ loading: false, error: `Session expiree : ${error.message}`, success: '' });
      });
    return () => { cancelled = true; };
  }, []);

  const appState = {
    passport,
    setPassport,
    vehicle,
    setVehicle,
    diagnosis,
    setTab: navigate,
    role,
    setRole,
    auth,
    setAuth,
    apiStatus,
    setApiStatus,
    serverData,
    refreshBackend
  };

  return (
    <div className="app">
      <div className="city-grid" />
      <header className="topbar">
        <button className="brand" onClick={() => navigate('home')} aria-label="Retour accueil TASUR">
          <span className="brand-mark"><Bike size={24} /></span>
          <span>
            <b>TASUR</b>
            <small>Passeport Mobilite Responsable</small>
          </span>
        </button>
        <div className="topbar-right">
          <span className="live-chip"><span /> {role.replace('_', ' ')}</span>
          <span className={`live-chip ${apiStatus.error ? 'warn' : ''}`}><span /> {apiStatus.loading ? 'Synchronisation...' : apiStatus.error ? 'API locale indisponible' : 'Donnees persistantes'}</span>
          <span className="live-chip"><span /> Passeport mobilite en direct</span>
          <span className="version-chip">V3 Premium</span>
        </div>
      </header>
      <main>
        {(apiStatus.error || apiStatus.success) && (
          <div className={`api-banner ${apiStatus.error ? 'error' : 'success'}`}>
            {apiStatus.error || apiStatus.success}
          </div>
        )}
        <Page {...appState} />
      </main>
      <nav className="dock" aria-label="Navigation principale">
        {tabs.map(([id, label, Icon]) => (
            <button key={id} onClick={() => navigate(id)} className={tab === id ? 'active' : ''}>
            <Icon size={17} />
            <span>{label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}

function Card({ children, className = '', delay = 0 }) {
  return (
    <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay }} className={`glass-card ${className}`}>
      {children}
    </motion.div>
  );
}

function StatusBadge({ tone = 'good', children }) {
  return <span className={`status-badge ${tone}`}>{children}</span>;
}

function StatCard({ label, value, note, Icon, delay = 0 }) {
  return (
    <Card className="stat-card" delay={delay}>
      <div className="icon-tile"><Icon size={19} /></div>
      <span>{label}</span>
      <strong>{value}</strong>
      <small>{note}</small>
    </Card>
  );
}

function ToggleField({ label, checked, onChange, Icon }) {
  return (
    <button type="button" className={`toggle-field ${checked ? 'on' : ''}`} onClick={() => onChange(!checked)}>
      <Icon size={18} />
      <span>{label}</span>
      <b>{checked ? 'Oui' : 'Non'}</b>
    </button>
  );
}

function Home({ setTab, passport, vehicle, diagnosis }) {
  return (
    <section className="hero">
      <motion.div initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} className="hero-copy">
        <div className="eyebrow"><Landmark size={17} /> Plateforme institutionnelle de mobilite connectee</div>
        <h1>TASUR devient le passeport vivant de chaque usager.</h1>
        <p>
          Une plateforme SaaS multi-role pour usagers, instructeurs, boutiques, assureurs, municipalites,
          ecoles et associations. Chaque espace relie passeport, vehicule, certification, communaute et donnees de ville intelligente.
        </p>
        <div className="actions">
          <button onClick={() => setTab('access')} className="primary-action">Entrer dans le SaaS <ChevronRight size={18} /></button>
          <button onClick={() => setTab('plans')} className="secondary-action">Voir les plans</button>
        </div>
        <div className="metric-strip">
          {liveMetrics.slice(0, 3).map(([label, value, note, Icon]) => (
            <div key={label}><Icon size={16} /><strong>{value}</strong><span>{label}</span><small>{note}</small></div>
          ))}
        </div>
        <div className="v5-trust-row">
          {['Saint-Denis operationnel', 'CINOR pret demo', 'Assureurs connectables'].map((item) => <span key={item}>{item}</span>)}
        </div>
      </motion.div>
      <Card className="passport-preview">
        <div className="panel-head">
          <div>
            <span className="section-kicker">Passeport mobilite</span>
            <h2>{passport.firstName} {passport.lastName}</h2>
          </div>
          <StatusBadge>{diagnosis.safetyStatus}</StatusBadge>
        </div>
        <VehicleHero vehicle={vehicle} diagnosis={diagnosis} />
        <div className="passport-v5-grid">
          <div><ShieldCheck size={18} /><b>Eligible assurance</b><span>2 a 3 EUR/mois pendant 12 mois</span></div>
          <div><Wrench size={18} /><b>Maintenance</b><span>Controle freins et pneus sous 30 jours</span></div>
          <div><Trophy size={18} /><b>Succes</b><span>Pluie maitrisee, trajet responsable</span></div>
        </div>
        <div className="journey-row compact">
          {journey.map(({ title, status, icon: Icon }) => (
            <div key={title}><Icon size={16} /><span>{title}</span><strong>{status}</strong></div>
          ))}
        </div>
      </Card>
    </section>
  );
}

function SaaSAccess({ role, setRole, setTab, auth, setAuth, passport, setPassport, setApiStatus, refreshBackend }) {
  const [loginForm, setLoginForm] = useState({ email: passport.email, password: 'tasur974' });
  const [registerForm, setRegisterForm] = useState({ ...passport, password: 'tasur974' });
  async function handleLogin() {
    try {
      setApiStatus({ loading: true, error: '', success: '' });
      const session = await loginUser(loginForm.email, loginForm.password);
      setAuth({ token: session.token, user: session.user });
      setRole(session.user.role || 'USER');
      await refreshBackend(session.token);
      setApiStatus({ loading: false, error: '', success: 'Connexion reussie, donnees chargees depuis PostgreSQL' });
      setTab('profile');
    } catch (error) {
      setApiStatus({ loading: false, error: error.message, success: '' });
    }
  }
  async function handleRegister() {
    try {
      setApiStatus({ loading: true, error: '', success: '' });
      const session = await registerUser({
        firstName: registerForm.firstName,
        lastName: registerForm.lastName,
        email: registerForm.email,
        phone: registerForm.phone,
        password: registerForm.password,
        role,
        district: registerForm.district,
        mobilityType: registerForm.mobility,
        experienceLevel: registerForm.experience
      });
      setAuth({ token: session.token, user: session.user });
      setPassport((current) => ({ ...current, ...registerForm }));
      await refreshBackend(session.token);
      setApiStatus({ loading: false, error: '', success: 'Inscription persistante creee' });
      setTab('onboarding');
    } catch (error) {
      setApiStatus({ loading: false, error: error.message, success: '' });
    }
  }
  function logout() {
    setStoredToken(null);
    setAuth({ token: null, user: null });
    setApiStatus({ loading: false, error: 'Session fermee. Connectez-vous pour acceder aux donnees persistantes.', success: '' });
  }
  return (
    <section>
      <div className="page-title split">
        <div>
          <span className="section-kicker">Authentification multi-role</span>
          <h1>Un point d entree pour chaque acteur TASUR.</h1>
          <p>Simulation de jeton securise et permissions : choisissez un role pour previsualiser les routes protegees, tableaux de bord et espaces SaaS.</p>
        </div>
        <StatusBadge>{role.replace('_', ' ')}</StatusBadge>
      </div>
      <div className="saas-grid">
        <Card className="auth-panel">
          <div className="panel-head"><h2>Connexion persistante</h2><ShieldCheck size={24} /></div>
          <div className="form-grid">
            <input value={loginForm.email} onChange={(e) => setLoginForm((current) => ({ ...current, email: e.target.value }))} placeholder="Courriel" />
            <input type="password" value={loginForm.password} onChange={(e) => setLoginForm((current) => ({ ...current, password: e.target.value }))} placeholder="Mot de passe" />
            <button className="primary-action" onClick={handleLogin}>Se connecter</button>
            {auth.token && <button className="secondary-action" onClick={logout}>Se deconnecter</button>}
          </div>
          <div className="panel-head auth-subhead"><h2>Acces par role</h2><StatusBadge tone="neutral">{auth.user ? 'JWT actif' : 'Connexion requise'}</StatusBadge></div>
          <div className="role-selector">
            {roleOptions.map(([id, label, detail]) => (
              <button key={id} className={role === id ? 'active' : ''} onClick={() => setRole(id)}>
                <b>{label}</b>
                <span>{detail}</span>
              </button>
            ))}
          </div>
          <div className="token-preview">
            <span className="section-kicker">Apercu du jeton securise</span>
            <code>{`{ role: "${role}", permissions: "rbac:${role.toLowerCase()}", exp: "8h" }`}</code>
          </div>
        </Card>

        <Card>
          <span className="section-kicker">Inscription utilisateur</span>
          <h2>Creer un compte TASUR persistant</h2>
          <div className="form-grid two-col">
            <input value={registerForm.firstName} onChange={(e) => setRegisterForm((current) => ({ ...current, firstName: e.target.value }))} placeholder="Prenom" />
            <input value={registerForm.lastName} onChange={(e) => setRegisterForm((current) => ({ ...current, lastName: e.target.value }))} placeholder="Nom" />
            <input value={registerForm.phone} onChange={(e) => setRegisterForm((current) => ({ ...current, phone: e.target.value }))} placeholder="Telephone" />
            <input value={registerForm.email} onChange={(e) => setRegisterForm((current) => ({ ...current, email: e.target.value }))} placeholder="Courriel" />
            <input value={registerForm.district} onChange={(e) => setRegisterForm((current) => ({ ...current, district: e.target.value }))} placeholder="Ville / quartier" />
            <input type="password" value={registerForm.password} onChange={(e) => setRegisterForm((current) => ({ ...current, password: e.target.value }))} placeholder="Mot de passe" />
            <select value={registerForm.mobility} onChange={(e) => setRegisterForm((current) => ({ ...current, mobility: e.target.value }))}><option value="trottinette">trottinette</option><option value="velo-electrique">velo electrique</option><option value="velo">velo</option><option value="marche">marche</option><option value="fauteuil-roulant">fauteuil roulant</option></select>
            <select value={registerForm.experience} onChange={(e) => setRegisterForm((current) => ({ ...current, experience: e.target.value }))}><option value="debutant">debutant</option><option value="regulier">regulier</option><option value="avance">avance</option></select>
          </div>
          <div className="actions">
            <button className="primary-action" onClick={handleRegister}>Creer le compte</button>
            <button className="secondary-action" onClick={() => setTab('admin')}>Tableau de bord role</button>
          </div>
        </Card>
      </div>
    </section>
  );
}

function Plans() {
  return (
    <section>
      <div className="page-title split">
        <div>
          <span className="section-kicker">Abonnements et plans</span>
          <h1>Packaging SaaS pour chaque segment mobilite.</h1>
          <p>Plans utilisables pour citoyens, partenaires, municipalites, ecoles, associations et grands comptes.</p>
        </div>
        <StatusBadge>6 plans</StatusBadge>
      </div>
      <div className="plans-grid">
        {saasPlans.map(([name, price, audience, features], index) => (
          <Card key={name} className="plan-card" delay={index * 0.035}>
            <span>{audience}</span>
            <h2>{name}</h2>
            <strong>{price}</strong>
            <div className="plan-features">
              {features.map((feature) => <p key={feature}><ShieldCheck size={15} /> {feature}</p>)}
            </div>
            <button className={index === 1 || index === 4 ? 'primary-action full' : 'secondary-action'}>Choisir ce plan</button>
          </Card>
        ))}
      </div>
    </section>
  );
}

function AdminDashboards({ role, setRole }) {
  const metrics = adminDashboards[role];
  return (
    <section>
      <div className="page-title split">
        <div>
          <span className="section-kicker">Tableaux de bord proteges</span>
          <h1>Tableau de bord {roleOptions.find(([id]) => id === role)?.[1]}.</h1>
          <p>Chaque role dispose de vues metier, permissions, actions critiques et journaux d audit adaptes a son espace.</p>
        </div>
        <StatusBadge tone="neutral">Protege par roles</StatusBadge>
      </div>
      <div className="role-tabs">
        {roleOptions.map(([id, label]) => <button key={id} className={role === id ? 'active' : ''} onClick={() => setRole(id)}>{label}</button>)}
      </div>
      <div className="stats-grid">
        {metrics.map(([label, value], index) => <StatCard key={label} label={label} value={value} note="metrique d espace en direct" Icon={index % 2 ? Radar : ShieldCheck} delay={index * 0.04} />)}
      </div>
      <div className="admin-grid">
        <Card>
          <div className="panel-head"><h2>Parcours metier</h2><StatusBadge>flux production</StatusBadge></div>
          <div className="workspace-flow">
            {[
              ['Formation theorique', 'Progression modules et score de pre-validation', BookOpenCheck],
              ['Reservation pratique', 'Paiement simule 30 EUR et reservation instructeur', CalendarCheck],
              ['Validation instructeur', 'Conduite + etat securite trottinette', ClipboardCheck],
              ['Generation certificat', 'Numero, verification QR, trace d audit', QrCode],
              ['Avantages', 'Eligibilite assurance et recompenses partenaires', HandCoins]
            ].map(([title, text, Icon]) => <div key={title}><Icon size={19} /><b>{title}</b><span>{text}</span></div>)}
          </div>
        </Card>
        <Card>
          <div className="panel-head"><h2>Journaux d audit</h2><StatusBadge tone="warn">immuables</StatusBadge></div>
          <div className="activity-feed">
            {[
              ['REPORT_PRIORITIZED', 'city.admin@saintdenis.re', 'reports / rep-8842'],
              ['SESSION_VALIDATED', 'instructor@tasur.re', 'practical_sessions / ses-3102'],
              ['PLAN_UPDATED', 'superadmin@tasur.io', 'subscriptions / sub-7741'],
              ['QR_VERIFIED', 'maif@partner.re', 'certifications / TASUR-974']
            ].map(([action, actor, resource]) => (
              <div key={action}><span className="feed-dot" /><b>{action}</b><p>{resource}</p><small>{actor}</small></div>
            ))}
          </div>
        </Card>
      </div>
    </section>
  );
}

const communityGroups = [
  { district: 'Chaudron', members: 342, level: 'Vigilance pluie', club: 'TASUR Chaudron', score: 91 },
  { district: 'Moufia', members: 286, level: 'Trajets campus', club: 'Club Mobilite Moufia', score: 88 },
  { district: 'Centre-ville', members: 418, level: 'Intermodalite', club: 'Rouleurs Centre-ville', score: 94 },
  { district: 'Bellepierre', members: 174, level: 'Pente et freinage', club: 'Bellepierre Mobilite Club', score: 84 }
];

const communityFeed = [
  ['Amina Payet', 'a termine le challenge Freinage pluie', '+120 XP', '2 min'],
  ['Club Moufia', 'organise une sortie securite campus vendredi', '18 invites', '11 min'],
  ['Kevin Morel', 'a partage un signalement utile a Chaudron', '+45 XP', '24 min'],
  ['Rouleurs Centre-ville', 'ouvre une session initiation centre-ville', '12 places', '38 min']
];

const challenges = [
  ['7 jours sans incident', 'Realiser 7 trajets propres avec score securite > 85', '68%', ShieldCheck],
  ['Pluie tropicale', 'Valider 3 trajets avec equipement lumiere controle', '42%', CloudIcon],
  ['Ambassadeur quartier', 'Inviter 5 usagers dans son groupe district', '80%', Users],
  ['Maintenance premium', 'Faire verifier freins, pneus et eclairage', '55%', Wrench]
];

function CloudIcon(props) {
  return <Signal {...props} />;
}

function Community({ passport, setTab, serverData, auth, setApiStatus, refreshBackend }) {
  const apiGroups = serverData.community?.groups?.length ? serverData.community.groups.map((group) => ({
    district: group.district,
    members: group.membersCount,
    level: group.collectiveScore >= 90 ? 'Club reference' : 'Vigilance quartier',
    club: group.name,
    score: group.collectiveScore
  })) : communityGroups;
  const apiFeed = serverData.community?.activity?.length ? serverData.community.activity.slice(0, 6).map((item) => [
    item.user ? `${item.user.firstName} ${item.user.lastName}` : 'Communaute TASUR',
    item.message,
    `+${item.xp} XP`,
    'recent'
  ]) : communityFeed;
  const apiRides = serverData.community?.rides?.length ? serverData.community.rides.slice(0, 3) : [];
  async function joinRide(rideId) {
    if (!rideId || !auth.token) return;
    try {
      await api(`/community/rides/${rideId}/join`, { method: 'POST', token: auth.token });
      await refreshBackend(auth.token);
      setApiStatus({ loading: false, error: '', success: 'Sortie communautaire rejointe' });
    } catch (error) {
      setApiStatus({ loading: false, error: error.message, success: '' });
    }
  }
  return (
    <section>
      <div className="page-title split">
        <div>
          <span className="section-kicker">Communaute mobilite TASUR</span>
          <h1>Strava social, securite urbaine et clubs de quartier.</h1>
          <p>Groupes par quartier, sorties communautaires, defis, invitations et activite en direct pour transformer la securite en reflexe collectif.</p>
        </div>
        <StatusBadge>Level 12 - Safe Rider</StatusBadge>
      </div>

      <div className="community-hero">
        <Card className="social-map-card">
          <div className="panel-head">
            <div><span className="section-kicker">Social map</span><h2>Rides et clubs actifs autour de Saint-Denis</h2></div>
            <StatusBadge tone="warn">8 sorties en direct</StatusBadge>
          </div>
          <div className="social-map">
            <span className="route-line r1" />
            <span className="route-line r2" />
            {apiGroups.map((g, index) => (
              <button key={g.district} className={`club-pin cp${index + 1}`} onClick={() => setTab('map')}>
                <Users size={15} />
                <b>{g.district}</b>
                <small>{g.members} membres</small>
              </button>
            ))}
            <div className="ride-invite">
              <CalendarDays size={18} />
              <b>Invitation de sortie</b>
              <span>{'Chaudron -> Centre-ville, 18h15'}</span>
            </div>
          </div>
        </Card>

        <Card className="level-card">
          <div className="avatar">{passport.firstName[0]}{passport.lastName[0]}</div>
          <span className="section-kicker">Niveau utilisateur</span>
          <h2>{passport.firstName} {passport.lastName}</h2>
          <p>Rider securite niveau 12 - 4 succes securite debloques</p>
          <div className="level-meter">
            <div className="progress-bar"><span style={{ width: '72%' }} /></div>
            <small>1 840 / 2 550 XP avant capitaine securite</small>
          </div>
          <div className="achievement-grid">
            {[
              ['Pluie maitrisee', ShieldCheck],
              ['Casque verifie', Trophy],
              ['Signalement utile', Radar],
              ['Club actif', Star]
            ].map(([label, Icon]) => <div key={label}><Icon size={18} /><span>{label}</span></div>)}
          </div>
        </Card>
      </div>

      <div className="community-grid">
        <Card>
          <div className="panel-head"><h2>Groupes par quartier</h2><StatusBadge>4 clubs locaux</StatusBadge></div>
          <div className="club-list">
            {apiGroups.map((g) => (
              <div key={g.district}>
                <span><Users size={18} /></span>
                <b>{g.club}</b>
                <small>{g.district} - {g.members} membres - score collectif {g.score}</small>
                <StatusBadge tone={g.score > 90 ? 'good' : 'warn'}>{g.level}</StatusBadge>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <div className="panel-head"><h2>Fil d activite en direct</h2><StatusBadge tone="neutral">temps reel</StatusBadge></div>
          <div className="activity-feed">
            {apiFeed.map(([name, action, reward, time]) => (
              <div key={`${name}-${time}`}>
                <span className="feed-dot" />
                <b>{name}</b>
                <p>{action}</p>
                <small>{reward} - {time}</small>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="community-grid lower">
        <Card>
          <div className="panel-head"><h2>Defis securite</h2><StatusBadge tone="warn">3 en cours</StatusBadge></div>
          <div className="challenge-list">
            {challenges.map(([title, text, progress, Icon]) => (
              <div key={title}>
                <Icon size={20} />
                <b>{title}</b>
                <p>{text}</p>
                <div className="progress-bar"><span style={{ width: progress }} /></div>
                <small>{progress} complete</small>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <div className="panel-head"><h2>Classement</h2><StatusBadge>quartier</StatusBadge></div>
          <div className="leaderboard">
            {[
              ['1', 'Amina Payet', '2 840 XP', 'Capitaine securite'],
              ['2', 'Kevin Morel', '1 840 XP', 'Rider securite'],
              ['3', 'Noah Dijoux', '1 620 XP', 'Expert pluie'],
              ['4', 'Lea Fontaine', '1 440 XP', 'Guide urbain']
            ].map(([rank, name, xp, level]) => (
              <div key={name}>
                <span>{rank}</span>
                <b>{name}</b>
                <small>{level}</small>
                <strong>{xp}</strong>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="events-grid">
        {(apiRides.length ? apiRides.map((ride) => ['Sortie communautaire', ride.title, `${ride.district} - ${new Date(ride.scheduledAt).toLocaleDateString('fr-FR')}`, Route, ride.id]) : [
          ['Sortie communautaire', 'Chaudron -> Centre-ville', 'Ce soir 18h15', Route, null],
          ['Evenement mobilite', 'Atelier lumiere et freinage', 'Samedi 09h00', CalendarDays, null],
          ['Invitation de sortie', 'Sortie debutants Moufia', '12 places ouvertes', UserPlus, null]
        ]).map(([type, title, meta, Icon, rideId], index) => (
          <Card key={title} className="event-card" delay={index * 0.04}>
            <Icon size={24} />
            <span>{type}</span>
            <h3>{title}</h3>
            <p>{meta}</p>
            <button className="secondary-action" onClick={() => joinRide(rideId)}>Rejoindre</button>
          </Card>
        ))}
      </div>
    </section>
  );
}

function Onboarding({ passport, setPassport, vehicle, setVehicle, diagnosis, setTab, auth, setAuth, setApiStatus, refreshBackend }) {
  const [step, setStep] = useState(0);
  const steps = ['Identite', 'Mobilite', 'Vehicule', 'Diagnostic'];
  const pct = ((step + 1) / steps.length) * 100;
  const updatePassport = (field, value) => setPassport((current) => ({ ...current, [field]: value }));
  const updateVehicle = (field, value) => setVehicle((current) => ({ ...current, [field]: value }));
  async function savePassportAndVehicle() {
    try {
      setApiStatus({ loading: true, error: '', success: '' });
      let token = auth.token;
      if (!token) {
        setTab('access');
        setApiStatus({ loading: false, error: 'Connectez-vous ou creez un compte avant d enregistrer le passeport.', success: '' });
        return;
      }
      await api('/users/me', {
        method: 'PUT',
        token,
        body: {
          firstName: passport.firstName,
          lastName: passport.lastName,
          phone: passport.phone,
          district: passport.district,
          mobilityType: passport.mobility,
          experienceLevel: passport.experience
        }
      });
      await api('/scooters', {
        method: 'POST',
        token,
        body: vehiclePayload(vehicle)
      });
      await refreshBackend(token);
      setApiStatus({ loading: false, error: '', success: 'Passeport et vehicule enregistres en base' });
      setTab('vehicle');
    } catch (error) {
      setApiStatus({ loading: false, error: error.message, success: '' });
    }
  }

  return (
    <section className="onboarding-layout">
      <Card className="onboarding-card">
        <div className="panel-head">
          <div>
            <span className="section-kicker">Creation du passeport</span>
            <h1>Votre identite mobilite TASUR.</h1>
          </div>
          <StatusBadge tone="neutral">Etape {step + 1}/4</StatusBadge>
        </div>
        <div className="stepper">
          {steps.map((label, index) => (
            <button key={label} onClick={() => setStep(index)} className={index <= step ? 'active' : ''}>
              <span>{index + 1}</span>{label}
            </button>
          ))}
        </div>
        <div className="progress-bar passport-progress"><span style={{ width: `${pct}%` }} /></div>

        {step === 0 && (
          <div className="form-grid two-col">
            <input value={passport.firstName} onChange={(e) => updatePassport('firstName', e.target.value)} placeholder="Prenom" />
            <input value={passport.lastName} onChange={(e) => updatePassport('lastName', e.target.value)} placeholder="Nom" />
            <input value={passport.phone} onChange={(e) => updatePassport('phone', e.target.value)} placeholder="Telephone" />
            <input value={passport.email} onChange={(e) => updatePassport('email', e.target.value)} placeholder="Courriel" />
          </div>
        )}

        {step === 1 && (
          <div className="form-grid two-col">
            <input value={passport.district} onChange={(e) => updatePassport('district', e.target.value)} placeholder="Ville / quartier" />
            <select value={passport.mobility} onChange={(e) => updatePassport('mobility', e.target.value)}>
              <option value="trottinette">trottinette</option>
              <option value="velo-electrique">velo electrique</option>
              <option value="velo">velo</option>
              <option value="marche">marche</option>
              <option value="fauteuil-roulant">fauteuil roulant</option>
            </select>
            <select value={passport.experience} onChange={(e) => updatePassport('experience', e.target.value)}>
              <option value="debutant">debutant</option>
              <option value="regulier">regulier</option>
              <option value="avance">avance</option>
            </select>
          </div>
        )}

        {step === 2 && (
          <VehicleForm vehicle={vehicle} updateVehicle={updateVehicle} />
        )}

        {step === 3 && (
          <DiagnosisPanel diagnosis={diagnosis} vehicle={vehicle} />
        )}

        <div className="onboarding-actions">
          <button className="secondary-action" onClick={() => setStep(Math.max(0, step - 1))}>Retour</button>
          {step < 3 ? (
            <button className="primary-action" onClick={() => setStep(step + 1)}>Continuer <ChevronRight size={18} /></button>
          ) : (
            <button className="primary-action" onClick={savePassportAndVehicle}>Enregistrer en base <ChevronRight size={18} /></button>
          )}
        </div>
      </Card>

      <Card className="passport-side">
        <span className="section-kicker">Apercu premium</span>
        <h2>{passport.firstName} {passport.lastName}</h2>
        <p>{passport.district} - {passport.mobility} - niveau {passport.experience}</p>
        <VehicleHero vehicle={vehicle} diagnosis={diagnosis} />
        <div className="insight-box"><Sparkles size={18} /> {diagnosis.recommendation}</div>
      </Card>
    </section>
  );
}

function VehicleForm({ vehicle, updateVehicle }) {
  return (
    <>
      <div className="form-grid two-col">
        <input value={vehicle.brand} onChange={(e) => updateVehicle('brand', e.target.value)} placeholder="Marque" />
        <input value={vehicle.model} onChange={(e) => updateVehicle('model', e.target.value)} placeholder="Modele" />
        <input value={vehicle.serial} onChange={(e) => updateVehicle('serial', e.target.value)} placeholder="Numero de serie optionnel" />
        <input value={vehicle.year} onChange={(e) => updateVehicle('year', e.target.value)} placeholder="Annee d achat" />
        <input value={vehicle.speed} onChange={(e) => updateVehicle('speed', e.target.value)} placeholder="Vitesse maximale" />
        <input value={vehicle.autonomy} onChange={(e) => updateVehicle('autonomy', e.target.value)} placeholder="Autonomie batterie" />
        <input value={vehicle.tires} onChange={(e) => updateVehicle('tires', e.target.value)} placeholder="Type de pneus" />
        <input value={vehicle.brakes} onChange={(e) => updateVehicle('brakes', e.target.value)} placeholder="Systeme de freinage" />
      </div>
      <div className="toggle-grid">
        <ToggleField label="Eclairage" checked={vehicle.lights} onChange={(v) => updateVehicle('lights', v)} Icon={Lightbulb} />
        <ToggleField label="Sonnette" checked={vehicle.bell} onChange={(v) => updateVehicle('bell', v)} Icon={Bell} />
        <ToggleField label="Assurance" checked={vehicle.insurance} onChange={(v) => updateVehicle('insurance', v)} Icon={ShieldCheck} />
        <ToggleField label="Casque" checked={vehicle.helmet} onChange={(v) => updateVehicle('helmet', v)} Icon={Shield} />
      </div>
    </>
  );
}

function vehiclePayload(vehicle) {
  return {
    brand: vehicle.brand,
    model: vehicle.model,
    serialNumber: vehicle.serial || null,
    year: vehicle.year || null,
    maxSpeed: Number(vehicle.speed || 25),
    autonomyKm: Number(vehicle.autonomy || 30),
    tireType: vehicle.tires,
    brakingSystem: vehicle.brakes,
    hasLights: Boolean(vehicle.lights),
    hasBell: Boolean(vehicle.bell),
    hasInsurance: Boolean(vehicle.insurance),
    hasHelmet: Boolean(vehicle.helmet)
  };
}

function Vehicle({ vehicle, setVehicle, diagnosis, setTab, auth, setApiStatus, refreshBackend }) {
  const updateVehicle = (field, value) => setVehicle((current) => ({ ...current, [field]: value }));
  async function saveVehicle() {
    if (!auth.token) return setApiStatus({ loading: false, error: 'Connexion requise pour enregistrer le vehicule', success: '' });
    try {
      setApiStatus({ loading: true, error: '', success: '' });
      const path = vehicle.id ? `/scooters/${vehicle.id}` : '/scooters';
      await api(path, { method: vehicle.id ? 'PUT' : 'POST', token: auth.token, body: vehiclePayload(vehicle) });
      await refreshBackend(auth.token);
      setApiStatus({ loading: false, error: '', success: 'Diagnostic vehicule persiste' });
    } catch (error) {
      setApiStatus({ loading: false, error: error.message, success: '' });
    }
  }
  return (
    <section>
      <div className="page-title split">
        <div>
          <span className="section-kicker">Mon vehicule connecte</span>
          <h1>Fiche securite de votre trottinette.</h1>
          <p>Le diagnostic TASUR relie equipements, maintenance, assurance et certification pratique.</p>
        </div>
        <StatusBadge tone={diagnosis.score >= 82 ? 'good' : 'warn'}>{diagnosis.score}/100</StatusBadge>
      </div>
      <div className="vehicle-dashboard">
        <Card className="registered-vehicle">
          <VehicleHero vehicle={vehicle} diagnosis={diagnosis} />
          <div className="vehicle-facts">
            <div><Gauge size={18} /><span>Vitesse max</span><b>{vehicle.speed} km/h</b></div>
            <div><BatteryCharging size={18} /><span>Autonomie</span><b>{vehicle.autonomy} km</b></div>
            <div><Settings2 size={18} /><span>Pneus</span><b>{vehicle.tires}</b></div>
            <div><Wrench size={18} /><span>Freinage</span><b>{vehicle.brakes}</b></div>
          </div>
        </Card>
        <Card>
          <span className="section-kicker">Diagnostic TASUR</span>
          <DiagnosisPanel diagnosis={diagnosis} vehicle={vehicle} />
          <button className="primary-action full" onClick={() => setTab('certification')}>Passer a la certification</button>
        </Card>
      </div>
      <Card className="vehicle-editor">
        <div className="panel-head">
          <h2>Mettre a jour le profil vehicule</h2>
          <StatusBadge tone="neutral">Synchronise</StatusBadge>
        </div>
        <VehicleForm vehicle={vehicle} updateVehicle={updateVehicle} />
        <button className="primary-action full" onClick={saveVehicle}>Synchroniser le vehicule</button>
      </Card>
    </section>
  );
}

function VehicleHero({ vehicle, diagnosis }) {
  return (
    <div className="vehicle-hero">
      <div className="vehicle-image" aria-label="Image modele vehicule">
        <Bike size={70} />
        <span>Image modele</span>
      </div>
      <div className="vehicle-summary">
        <span className="section-kicker">Trottinette enregistree</span>
        <h2>{vehicle.brand} {vehicle.model}</h2>
        <p>{vehicle.year} - {vehicle.speed} km/h - {vehicle.autonomy} km d autonomie</p>
        <div className="score-ring" style={{ '--score': `${diagnosis.score * 3.6}deg` }}>
          <strong>{diagnosis.score}</strong><span>Securite</span>
        </div>
      </div>
    </div>
  );
}

function DiagnosisPanel({ diagnosis }) {
  return (
    <div className="diagnosis-panel">
      <div className="diagnosis-score">
        <div className="progress-bar"><span style={{ width: `${diagnosis.score}%` }} /></div>
        <strong>Score securite vehicule : {diagnosis.score}/100</strong>
      </div>
      <div className="validation-list">
        <div><span>Statut securite</span><StatusBadge tone={diagnosis.score >= 82 ? 'good' : 'warn'}>{diagnosis.safetyStatus}</StatusBadge></div>
        <div><span>Eligibilite assurance</span><StatusBadge tone={diagnosis.insuranceStatus.includes('Eligible') ? 'good' : 'warn'}>{diagnosis.insuranceStatus}</StatusBadge></div>
        <div><span>Eligibilite certification</span><StatusBadge tone={diagnosis.certificationStatus.includes('Eligible') ? 'good' : 'warn'}>{diagnosis.certificationStatus}</StatusBadge></div>
        <div><span>Prochaine maintenance</span><StatusBadge tone="neutral">{diagnosis.maintenance}</StatusBadge></div>
      </div>
      <div className="alerts-list">
        <h3>Alertes equipements manquants</h3>
        {(diagnosis.missing.length ? diagnosis.missing : ['Aucun equipement bloquant detecte']).map((item) => <p key={item}>{item}</p>)}
      </div>
      <div className="insight-box"><Sparkles size={18} /> {diagnosis.recommendation}</div>
    </div>
  );
}

function SmartMapController({ selected }) {
  const map = useMap();
  React.useEffect(() => {
    if (selected) map.flyTo([selected.lat, selected.lng], 13, { duration: 0.8 });
  }, [map, selected]);
  return null;
}

function makeDistrictIcon(district, active) {
  return L.divIcon({
    className: '',
    html: `<div class="leaflet-district-pin ${active ? 'active' : ''}" style="--pin:${districtTone(district.score)}"><span></span><b>${district.name}</b><small>${district.score}</small></div>`,
    iconSize: [142, 46],
    iconAnchor: [71, 23]
  });
}

function RiskMap({ serverData }) {
  const { activeLayer, selectedDistrict, setActiveLayer, setSelectedDistrict, liveMode, toggleLiveMode } = useTasurStore();
  const municipalityMetrics = serverData.city?.districts || [];
  const selected = saintDenisDistricts.find((d) => d.name === selectedDistrict) || saintDenisDistricts[2];
  const sorted = useMemo(() => [...saintDenisDistricts].sort((a, b) => a.score - b.score), []);
  const trafficRoute = saintDenisDistricts.slice(0, 8).map((d) => [d.lat, d.lng]);
  return (
    <section className="v4-command">
      <Card className="map-panel v4-map-panel">
        <div className="panel-head">
          <div>
            <span className="section-kicker">Smart city command center</span>
            <h2>Carte en direct des risques mobilite a Saint-Denis</h2>
          </div>
          <div className="map-actions">
            <button className={liveMode ? 'active' : ''} onClick={toggleLiveMode}>Direct</button>
            {[
              ['risk', 'risques'],
              ['rain', 'pluie'],
              ['traffic', 'flux'],
              ['incidents', 'incidents']
            ].map(([layer, label]) => (
              <button key={layer} className={activeLayer === layer ? 'active' : ''} onClick={() => setActiveLayer(layer)}>{label}</button>
            ))}
          </div>
        </div>
        <div className={`leaflet-shell layer-${activeLayer}`}>
          <MapContainer center={[-20.902, 55.468]} zoom={12} scrollWheelZoom className="tasur-leaflet">
            <TileLayer
              attribution="&copy; OpenStreetMap"
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <SmartMapController selected={selected} />
            {saintDenisDistricts.map((d) => (
              <React.Fragment key={d.name}>
                <Circle
                  center={[d.lat, d.lng]}
                  radius={activeLayer === 'rain' ? 900 + (100 - d.score) * 18 : 560 + d.density * 6}
                  pathOptions={{
                    color: activeLayer === 'incidents' ? '#ff6d6d' : districtTone(d.score),
                    fillColor: activeLayer === 'rain' ? '#55c9ff' : districtTone(d.score),
                    fillOpacity: activeLayer === 'traffic' ? 0.18 : 0.24,
                    weight: 1.5
                  }}
                />
                <Marker
                  position={[d.lat, d.lng]}
                  icon={makeDistrictIcon(d, selectedDistrict === d.name)}
                  eventHandlers={{ click: () => setSelectedDistrict(d.name) }}
                >
                  <Tooltip direction="top">{d.layer} - securite {d.score}/100</Tooltip>
                </Marker>
              </React.Fragment>
            ))}
            <Polyline positions={trafficRoute} pathOptions={{ color: riskColors[activeLayer], weight: 4, opacity: 0.75, dashArray: '12 14' }} />
          </MapContainer>
          <div className="rain-overlay" />
          <div className="traffic-flow tf1" />
          <div className="traffic-flow tf2" />
          <div className="mobility-particles">
            {Array.from({ length: 18 }).map((_, index) => <span key={index} style={{ '--i': index }} />)}
          </div>
          <div className="weather-radar">
            <b>Score meteo mobilite</b>
            <strong>{activeLayer === 'rain' ? '62' : '78'}/100</strong>
            <span>Averses tropicales detectees sur Moufia et Sainte-Clotilde</span>
          </div>
          <div className="live-alert-stack">
            {[
              ['Moufia', 'Hausse des signalements de chaussee glissante apres la pluie', 'danger'],
              ['Bellepierre', 'Risque eleve lie a la pente et a la visibilite reduite', 'warn'],
              ['Centre-ville', 'Densite forte en zone scolaire jusqu a 17h30', 'good']
            ].map(([title, text, tone]) => (
              <div key={title}>
                <StatusBadge tone={tone}>{title}</StatusBadge>
                <span>{text}</span>
              </div>
            ))}
          </div>
        </div>
      </Card>
      <aside className="stack v4-map-side">
        <Card className="district-focus">
          <span className="section-kicker">Intelligence quartier</span>
          <h2>{selected.name}</h2>
          <div className="district-score"><strong>{selected.score}</strong><span>Score securite quartier</span></div>
          <p>Couche risque : {selected.layer}. Meteo mobilite : {selected.weather}. Indice de densite : {municipalityMetrics.find((m) => m.district === selected.name)?.mobilityDensity || selected.density}/100.</p>
          <div className="insight-box"><Sparkles size={18} /> IA : {selected.name} necessite {selected.score < 70 ? 'une intervention rapide et des alertes usagers' : 'une surveillance continue et de la prevention communautaire'}.</div>
        </Card>
        {sorted.slice(0, 8).map((d, index) => (
          <Card key={d.name} className="zone-card dynamic-zone" delay={index * 0.03}>
            <button onClick={() => setSelectedDistrict(d.name)}>
              <b>{d.name}</b>
              <small>{d.incidents} incidents - densite {d.density}%</small>
            </button>
            <StatusBadge tone={d.score >= 80 ? 'good' : d.score >= 68 ? 'warn' : 'danger'}>{d.score}/100</StatusBadge>
            <p>{d.layer} - meteo {d.weather}</p>
          </Card>
        ))}
      </aside>
    </section>
  );
}

function RouteAI({ setApiStatus }) {
  const [analyzed, setAnalyzed] = useState(false);
  const [routeResult, setRouteResult] = useState(null);
  const [routeForm, setRouteForm] = useState({ start: 'Chaudron', end: 'Centre-ville', mobility: 'trottinette' });
  async function analyzeRoute() {
    try {
      setApiStatus({ loading: true, error: '', success: '' });
      const result = await api('/route/analyze', { method: 'POST', body: routeForm });
      setRouteResult(result);
      setAnalyzed(true);
      setApiStatus({ loading: false, error: '', success: 'Trajet analyse par le backend' });
    } catch (error) {
      setAnalyzed(true);
      setApiStatus({ loading: false, error: error.message, success: '' });
    }
  }
  return (
    <section className="page-grid two">
      <Card>
        <span className="section-kicker">Assistant trajet IA</span>
        <h1>Composer un trajet adapte aux conditions urbaines.</h1>
        <div className="form-grid">
          <input placeholder="Depart ex: Chaudron" value={routeForm.start} onChange={(e) => setRouteForm((current) => ({ ...current, start: e.target.value }))} />
          <input placeholder="Arrivee ex: Centre-ville" value={routeForm.end} onChange={(e) => setRouteForm((current) => ({ ...current, end: e.target.value }))} />
          <select value={routeForm.mobility} onChange={(e) => setRouteForm((current) => ({ ...current, mobility: e.target.value }))}><option>trottinette</option><option>velo</option><option>marche</option><option>fauteuil electrique</option></select>
          <button onClick={analyzeRoute} className="primary-action">Analyser le trajet</button>
        </div>
      </Card>
      <Card className="route-card">
        <div className="panel-head"><div><span className="section-kicker">Trajet recommande</span><h2>Score securite {routeResult?.score || 82}/100</h2></div><Route size={26} /></div>
        <div className="route-timeline">
          {[
            ['Chaudron', 'Vigilance pluie, chaussee glissante', 'warn'],
            ['Bellepierre', 'Pente forte, freinage anticipe', 'danger'],
            ['Centre-ville', 'Circulation fluide, priorite pietons', 'good']
          ].map(([title, text, tone]) => <div key={title}><span className={`timeline-dot ${tone}`} /><b>{title}</b><p>{text}</p></div>)}
        </div>
        <div className="insight-box"><Sparkles size={18} /> {analyzed ? (routeResult?.recommendation || 'Trajet praticable avec vigilance pluie moderee. Depart conseille avant 18h.') : 'Simulation prete : TASUR combine meteo, pente, signalements et densite pietonne.'}</div>
      </Card>
    </section>
  );
}

function shuffleQuestions(questions, seed = Date.now()) {
  const copy = [...questions];
  let value = seed % 2147483647;
  for (let i = copy.length - 1; i > 0; i -= 1) {
    value = (value * 48271) % 2147483647;
    const j = value % (i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, 10 + (seed % 6));
}

function Training({ auth, setApiStatus, refreshBackend }) {
  const { quizProgress, saveQuizResult } = useTasurStore();
  const [selectedModule, setSelectedModule] = useState(null);
  const [sessionSeed, setSessionSeed] = useState(Date.now());
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [finished, setFinished] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const sessionQuestions = useMemo(
    () => selectedModule ? shuffleQuestions(selectedModule.questions, sessionSeed) : [],
    [selectedModule, sessionSeed]
  );
  const currentQuestion = sessionQuestions[currentIndex];
  const liveScore = answers.reduce((sum, answer) => sum + (answer.correct ? answer.points : 0), 0);
  const maxScore = sessionQuestions.reduce((sum, question) => sum + question.points, 0);
  const progressPct = sessionQuestions.length ? ((currentIndex + (selectedAnswer ? 1 : 0)) / sessionQuestions.length) * 100 : 0;

  React.useEffect(() => {
    if (!selectedModule || finished) return undefined;
    const timer = setInterval(() => setSeconds((value) => value + 1), 1000);
    return () => clearInterval(timer);
  }, [selectedModule, finished, sessionSeed]);

  function startModule(module) {
    setSelectedModule(module);
    setSessionSeed(Date.now() + Math.floor(Math.random() * 10000));
    setCurrentIndex(0);
    setAnswers([]);
    setSelectedAnswer(null);
    setFinished(false);
    setSeconds(0);
  }

  function answerQuestion(answer) {
    if (selectedAnswer) return;
    const correct = answer === currentQuestion.correctAnswer;
    setSelectedAnswer(answer);
    setAnswers((current) => [...current, {
      questionId: currentQuestion.id,
      title: currentQuestion.title,
      selected: answer,
      correctAnswer: currentQuestion.correctAnswer,
      correct,
      points: currentQuestion.points,
      weakArea: currentQuestion.weakArea,
      explanation: currentQuestion.explanation
    }]);
  }

  async function nextQuestion() {
    if (currentIndex < sessionQuestions.length - 1) {
      setCurrentIndex((value) => value + 1);
      setSelectedAnswer(null);
      return;
    }
    const finalAnswers = answers;
    const score = finalAnswers.reduce((sum, answer) => sum + (answer.correct ? answer.points : 0), 0);
    const percentage = Math.round((score / maxScore) * 100);
    const level = getCertificationLevel(percentage);
    const weakAreas = finalAnswers.filter((answer) => !answer.correct).map((answer) => answer.weakArea);
    saveQuizResult(selectedModule.id, {
      moduleTitle: selectedModule.title,
      score,
      maxScore,
      percentage,
      level,
      weakAreas,
      mistakes: finalAnswers.filter((answer) => !answer.correct),
      durationSeconds: seconds
    });
    if (auth.token) {
      try {
        await api(`/quiz/modules/${selectedModule.id}/attempt`, {
          method: 'POST',
          token: auth.token,
          body: {
            answers: finalAnswers.map((answer) => ({
              questionId: answer.questionId,
              selected: answer.selected,
              correct: answer.correct,
              points: answer.points,
              explanation: answer.explanation
            }))
          }
        });
        await refreshBackend(auth.token);
        setApiStatus({ loading: false, error: '', success: 'Resultat du quiz persiste en base' });
      } catch (error) {
        setApiStatus({ loading: false, error: error.message, success: '' });
      }
    }
    setFinished(true);
  }

  if (selectedModule && finished) {
    const result = quizProgress[selectedModule.id] || {};
    const mistakes = answers.filter((answer) => !answer.correct);
    const weakest = mistakes[0]?.weakArea || selectedModule.topics[0];
    return (
      <section className="quiz-shell">
        <Card className="quiz-result-card">
          <div className="result-burst"><Trophy size={44} /></div>
          <span className="section-kicker">Resultat du module</span>
          <h1>{selectedModule.title}</h1>
          <div className="result-score">
            <strong>{result.percentage}%</strong>
            <StatusBadge tone={getLevelTone(result.level)}>{result.level}</StatusBadge>
          </div>
          <p>{result.percentage >= 70 ? 'Module valide pour la pre-certification TASUR.' : 'Module non valide. Une nouvelle session aleatoire est necessaire.'}</p>
          <div className="result-grid">
            <div><b>{result.score}/{result.maxScore}</b><span>points</span></div>
            <div><b>{mistakes.length}</b><span>erreurs</span></div>
            <div><b>{Math.floor(seconds / 60)}m {seconds % 60}s</b><span>duree</span></div>
            <div><b>{result.bestPercentage || result.percentage}%</b><span>meilleur score</span></div>
          </div>
          <div className="insight-box"><Sparkles size={18} /> {selectedModule.recommendations[weakest] || 'Poursuivez l entrainement avant la session pratique TASUR.'}</div>
          <div className="mistake-list">
            {mistakes.slice(0, 4).map((mistake) => (
              <div key={mistake.questionId}>
                <b>{mistake.weakArea}</b>
                <p>{mistake.title}</p>
                <small>Bonne reponse : {mistake.correctAnswer}</small>
              </div>
            ))}
            {!mistakes.length && <div><b>Aucune erreur</b><p>Excellente maitrise de ce module.</p><small>Pret pour l etape suivante.</small></div>}
          </div>
          <div className="actions">
            <button className="secondary-action" onClick={() => startModule(selectedModule)}>Recommencer avec de nouvelles questions</button>
            <button className="primary-action" onClick={() => {
              const next = quizModules[(quizModules.findIndex((m) => m.id === selectedModule.id) + 1) % quizModules.length];
              startModule(next);
            }}>Module suivant</button>
            <button className="secondary-action" onClick={() => setSelectedModule(null)}>Tous les modules</button>
          </div>
        </Card>
      </section>
    );
  }

  if (selectedModule && currentQuestion) {
    const answered = Boolean(selectedAnswer);
    const correct = selectedAnswer === currentQuestion.correctAnswer;
    return (
      <section className="quiz-shell">
        <Card className="quiz-card">
          <div className="panel-head">
            <div>
              <span className="section-kicker">Quiz de certification TASUR</span>
              <h1>{selectedModule.title}</h1>
            </div>
            <div className="quiz-live">
              <StatusBadge tone="neutral"><Clock3 size={13} /> {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')}</StatusBadge>
              <StatusBadge>{liveScore} pts</StatusBadge>
            </div>
          </div>
          <div className="quiz-progress-line"><span style={{ width: `${progressPct}%` }} /></div>
          <motion.div key={currentQuestion.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="question-stage">
            <div className="question-meta">
              <span>Question {currentIndex + 1}/{sessionQuestions.length}</span>
              <StatusBadge tone={currentQuestion.difficulty === 'difficile' ? 'danger' : currentQuestion.difficulty === 'moyen' ? 'warn' : 'good'}>{currentQuestion.difficulty} - {currentQuestion.points} pts</StatusBadge>
            </div>
            <h2>{currentQuestion.title}</h2>
            <div className="answer-grid">
              {currentQuestion.answers.map((answer) => (
                <button
                  key={answer}
                  className={`${selectedAnswer === answer ? 'selected' : ''} ${answered && answer === currentQuestion.correctAnswer ? 'correct' : ''} ${answered && selectedAnswer === answer && answer !== currentQuestion.correctAnswer ? 'wrong' : ''}`}
                  onClick={() => answerQuestion(answer)}
                >
                  {answer}
                </button>
              ))}
            </div>
            {answered && (
              <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className={`explanation-card ${correct ? 'success' : 'retry'}`}>
                <b>{correct ? 'Bonne reponse' : 'Correction necessaire'}</b>
                <p>{currentQuestion.explanation}</p>
              </motion.div>
            )}
          </motion.div>
          <div className="quiz-footer">
            <button className="secondary-action" onClick={() => setSelectedModule(null)}>Quitter le module</button>
            <button className="primary-action" disabled={!answered} onClick={nextQuestion}>{currentIndex < sessionQuestions.length - 1 ? 'Question suivante' : 'Voir les resultats'}</button>
          </div>
        </Card>
      </section>
    );
  }

  return (
    <section>
      <div className="page-title split">
        <div>
          <span className="section-kicker">Moteur premium de certification</span>
          <h1>Quiz dynamique de mobilite TASUR.</h1>
          <p>8 modules, 320 questions realistes en francais, sessions aleatoires, score en direct, seuils de validation et historique persistant.</p>
        </div>
        <StatusBadge>Bronze 70% - Argent 85% - Or 95%</StatusBadge>
      </div>
      <div className="quiz-overview">
        {quizModules.map((module, index) => {
          const progress = quizProgress[module.id];
          return (
            <Card key={module.id} className="quiz-module-card" delay={index * 0.025}>
              <div className="panel-head">
                <GraduationCap size={24} />
                <StatusBadge tone={progress?.completed ? getLevelTone(progress.level) : 'neutral'}>{progress?.level || 'Non commence'}</StatusBadge>
              </div>
              <h2>{module.title}</h2>
              <p>{module.theme}</p>
              <div className="module-stats">
                <span>40 questions</span>
                <span>10-15/session</span>
                <span>{progress?.attempts || 0} essais</span>
              </div>
              <div className="progress-bar"><span style={{ width: `${progress?.bestPercentage || 0}%` }} /></div>
              <button className="primary-action full" onClick={() => startModule(module)}>{progress?.completed ? 'Ameliorer le score' : 'Demarrer le module'}</button>
            </Card>
          );
        })}
      </div>
    </section>
  );
}

function Certification({ diagnosis, vehicle, auth, serverData, setApiStatus, refreshBackend }) {
  const [certification, setCertification] = useState(serverData.certification);
  useEffect(() => { setCertification(serverData.certification); }, [serverData.certification]);
  async function bookPractical() {
    if (!auth.token) return setApiStatus({ loading: false, error: 'Connexion requise pour reserver', success: '' });
    try {
      setApiStatus({ loading: true, error: '', success: '' });
      await api('/certification/book-practical', { method: 'POST', token: auth.token, body: { scheduledAt: new Date(Date.now() + 7 * 86400000).toISOString() } });
      await refreshBackend(auth.token);
      setApiStatus({ loading: false, error: '', success: 'Session pratique 30 EUR reservee' });
    } catch (error) {
      setApiStatus({ loading: false, error: error.message, success: '' });
    }
  }
  async function generateCertificate() {
    if (!auth.token) return setApiStatus({ loading: false, error: 'Connexion requise pour generer le certificat', success: '' });
    try {
      setApiStatus({ loading: true, error: '', success: '' });
      const result = await api('/certification/generate', { method: 'POST', token: auth.token, body: { scooterId: vehicle.id } });
      setCertification(result.certification);
      await refreshBackend(auth.token);
      setApiStatus({ loading: false, error: '', success: 'Certificat TASUR genere avec QR' });
    } catch (error) {
      setApiStatus({ loading: false, error: error.message, success: '' });
    }
  }
  return (
    <section>
      <div className="page-title split">
        <div><span className="section-kicker">Certification TASUR</span><h1>La session pratique valide le conducteur et le vehicule.</h1><p>L instructeur TASUR controle la capacite de conduite et l etat de securite de la trottinette avant activation du certificat.</p></div>
        <StatusBadge>Parcours pre-valide</StatusBadge>
      </div>
      <div className="journey-row">
        {journey.map(({ title, detail, status, icon: Icon }, index) => <Card key={title} className="journey-step" delay={index * 0.04}><Icon size={20} /><strong>{title}</strong><span>{detail}</span><StatusBadge tone={index < 3 ? 'good' : index === 3 ? 'warn' : 'neutral'}>{status}</StatusBadge></Card>)}
      </div>
      <div className="cert-grid">
        <Card className="cert-status">
          <div className="panel-head"><h2>Validation officielle</h2><ShieldCheck size={25} /></div>
          <div className="validation-list">
            {[
              ['Progression formation theorique', certification?.theoryStatus || 'en cours', 'good'],
              ['Score de pre-validation', certification?.theoryScore ? `${certification.theoryScore}/1000` : '870/1000', 'good'],
              ['Reservation session pratique', certification?.practicalStatus || '30 EUR', 'warn'],
              ['Validation aptitude conduite', certification?.instructorValidation || 'En attente', 'neutral'],
              ['Etat securite trottinette', `${diagnosis.score}/100`, diagnosis.score >= 82 ? 'good' : 'warn']
            ].map(([label, value, tone]) => <div key={label}><span>{label}</span><StatusBadge tone={tone}>{value}</StatusBadge></div>)}
          </div>
          <button className="primary-action full" onClick={bookPractical}><CalendarCheck size={18} /> Reserver la session pratique</button>
        </Card>
        <Card className="certificate">
          <div className="cert-ribbon">CERTIFICAT TASUR</div><ShieldCheck size={38} /><h2>Attestation TASUR certifiee</h2><h3>Kevin Morel</h3>
          <p>Niveau ARGENT - {vehicle.brand} {vehicle.model} controlee</p>
          <div className="cert-meta"><span>ID {certification?.certificateNumber || 'TASUR-974-2026-0842'}</span><span>{certification?.certificateStatus === 'genere' ? 'QR actif et verification disponible' : 'Activation apres validation conduite + vehicule'}</span></div>
          <button className="secondary-action" onClick={generateCertificate}>Generer le certificat</button>
        </Card>
        <Card className="qr-card">
          <div className="panel-head"><h2>Carte verification QR</h2><QrCode size={25} /></div>
          <div className="qr-code" aria-label="QR code verification TASUR">{Array.from({ length: 49 }).map((_, i) => <span key={i} className={(i * 7 + i) % 5 < 2 ? 'dark' : ''} />)}</div>
          <p>Verification publique : statut, niveau, validation pratique, etat vehicule et identifiant anti-fraude.</p>
        </Card>
      </div>
      <Card className="official-cert-strip">
        <div>
          <span className="section-kicker">Generation officielle</span>
          <h2>Certificat pret apres validation instructeur</h2>
          <p>Le QR code confirme le niveau, la date de validite, l instructeur, le vehicule controle et l eligibilite assurance.</p>
        </div>
        <div className="cert-mini-timeline">
          {['Theorie validee', 'Paiement 30 EUR', 'Session pratique', 'QR actif'].map((item, index) => <span key={item} className={index < 2 ? 'done' : ''}>{item}</span>)}
        </div>
      </Card>
      <div className="benefit-grid">
        <Card className="benefit-card"><TrendingDown size={24} /><h2>Reduction assurance</h2><strong>2 a 3 EUR / mois</strong><p>Pendant 12 mois, soit 24 a 36 EUR d economie annuelle pour un profil certifie.</p><div className="partner-row">{partners.assurances.map((p) => <span key={p}>{p}</span>)}</div></Card>
        <Card className="benefit-card"><ShoppingBag size={24} /><h2>Remises boutique partenaires</h2><strong>jusqu a -15%</strong><p>Casques, eclairage, entretien, accessoires de securite et revisions partenaires.</p><div className="partner-row">{partners.boutiques.map((p) => <span key={p}>{p}</span>)}</div></Card>
      </div>
    </section>
  );
}

function Report({ auth, setApiStatus, refreshBackend }) {
  const [form, setForm] = useState({
    type: 'Route glissante',
    priority: 'eleve',
    district: 'Chaudron',
    description: "Chaussee glissante apres l'averse, circulation dense pres de l'arret de bus."
  });
  const [sentReport, setSentReport] = useState(null);
  async function submitReport() {
    if (!auth.token) return setApiStatus({ loading: false, error: 'Connexion requise pour envoyer un signalement', success: '' });
    try {
      setApiStatus({ loading: true, error: '', success: '' });
      const result = await api('/reports', { method: 'POST', token: auth.token, body: form });
      setSentReport(result.report);
      await refreshBackend(auth.token);
      setApiStatus({ loading: false, error: '', success: 'Signalement enregistre et visible collectivite' });
    } catch (error) {
      setApiStatus({ loading: false, error: error.message, success: '' });
    }
  }
  return (
    <section className="page-grid two">
      <Card><span className="section-kicker">Signalement citoyen</span><h1>Prioriser les risques terrain.</h1><div className="form-grid"><select value={form.type} onChange={(e) => setForm((current) => ({ ...current, type: e.target.value }))}><option>Route glissante</option><option>Nid de poule</option><option>Eclairage absent</option><option>Accident</option><option>Vehicule genant</option></select><select value={form.priority} onChange={(e) => setForm((current) => ({ ...current, priority: e.target.value }))}><option value="faible">faible</option><option value="moyen">moyen</option><option value="eleve">eleve</option><option value="urgent">urgent</option></select><input value={form.district} onChange={(e) => setForm((current) => ({ ...current, district: e.target.value }))} placeholder="Quartier" /><textarea placeholder="Commentaire utile a la collectivite" value={form.description} onChange={(e) => setForm((current) => ({ ...current, description: e.target.value }))} /><button className="primary-action" onClick={submitReport}>Envoyer le signalement</button></div></Card>
      <Card className="inspector-card"><Radar size={28} /><h2>Traitement TASUR</h2><p>{sentReport?.aiSummary || 'Le signalement alimente la carte des risques, les alertes trajet et la priorisation des zones municipales.'}</p><div className="validation-list"><div><span>Analyse IA</span><StatusBadge>instantanee</StatusBadge></div><div><span>Priorite</span><StatusBadge tone="warn">{form.priority}</StatusBadge></div><div><span>Destination</span><StatusBadge tone="neutral">tableau ville</StatusBadge></div></div></Card>
    </section>
  );
}

function Profile({ passport, vehicle, diagnosis }) {
  return (
    <section className="page-grid profile-layout">
      <Card className="profile-card"><div className="avatar">{passport.firstName[0]}{passport.lastName[0]}</div><h1>{passport.firstName} {passport.lastName}</h1><p>{passport.district} - {passport.mobility} - niveau {passport.experience}</p><div className="profile-stats"><div><strong>870</strong><span>Score</span></div><div><strong>48</strong><span>Trajets</span></div><div><strong>{diagnosis.score}</strong><span>Vehicule</span></div></div></Card>
      <Card><span className="section-kicker">Parcours personnel</span><h2>Prochaine etape : validation conduite + vehicule</h2><VehicleHero vehicle={vehicle} diagnosis={diagnosis} /><div className="route-timeline">{journey.map(({ title, detail }, index) => <div key={title}><span className={`timeline-dot ${index < 3 ? 'good' : index === 3 ? 'warn' : 'neutral'}`} /><b>{title}</b><p>{detail}</p></div>)}</div></Card>
    </section>
  );
}

function City({ serverData }) {
  const cityMetrics = serverData.city?.districts || [];
  const dashboard = serverData.city?.dashboard;
  const reportsTotal = dashboard?.reportsWeek || cityMetrics.reduce((sum, item) => sum + (item.reportsCount || 0), 0) || 156;
  const redZones = dashboard?.redZones || cityMetrics.filter((item) => item.riskScore >= 60).length || 23;
  const weather = dashboard?.weatherVigilance || (cityMetrics.length ? Math.round(cityMetrics.reduce((sum, item) => sum + item.weatherRisk, 0) / cityMetrics.length) : 64);
  const cityStats = [
    ['Signalements stockes', String(reportsTotal), 'base PostgreSQL', Radar],
    ['Zones a prioriser', String(redZones), 'calcul territorial', ShieldCheck],
    ['Vigilance meteo', `${weather}%`, 'pluie tropicale', Signal],
    ['Quartiers suivis', String(cityMetrics.length || 19), 'Saint-Denis', WalletCards]
  ];
  return (
    <section>
      <div className="page-title split"><div><span className="section-kicker">Tableau de bord ville intelligente</span><h1>Pilotage territorial pour partenaires publics et prives.</h1></div><StatusBadge>Donnees consolidees</StatusBadge></div>
      <div className="stats-grid">{cityStats.map(([label, value, note, Icon], index) => <StatCard key={label} label={label} value={value} note={note} Icon={Icon} delay={index * 0.04} />)}</div>
      <div className="page-grid city-dashboard">
        <Card className="chart-card"><div className="panel-head"><h2>Signalements par zone</h2><StatusBadge tone="warn">hausse pluie</StatusBadge></div><div className="bar-chart">{(cityMetrics.length ? cityMetrics : districts).slice(0, 8).map((d) => <div key={d.district || d.name}><span>{d.district || d.name}</span><b style={{ height: `${Math.max(22, (d.reportsCount || d.reports) * 2)}px` }} /><small>{d.reportsCount || d.reports}</small></div>)}</div></Card>
        <Card><h2>Priorites IA</h2><div className="priority-list">{(cityMetrics.length ? [...cityMetrics].sort((a, b) => b.riskScore - a.riskScore).slice(0, 5).map((m) => m.district) : ['Chaudron', 'Sainte-Clotilde', 'La Bretagne', 'Centre-ville', 'Moufia']).map((z, i) => <div key={z}><span>{i + 1}</span><b>{z}</b><small>{i < 2 ? 'Intervention conseillee' : 'Surveillance renforcee'}</small></div>)}</div><div className="insight-box"><Zap size={18} /> Le secteur Moufia progresse sur les risques pluie et visibilite apres 18h.</div></Card>
      </div>
      <div className="municipal-v5-grid">
        {[
          ['Signalements citoyens stockes', String(reportsTotal), 'Donnees lues depuis les signalements persistants'],
          ['Densite mobilite douce', '74/100', 'Flux eleves entre Moufia et Sainte-Clotilde'],
          ['Meteo mobilite', 'Vigilance', 'Chaussees brillantes et visibilite reduite'],
          ['Plan intervention', '3 zones', 'Moufia, Bellepierre, Chaudron a prioriser']
        ].map(([title, value, text]) => <Card key={title} className="municipal-insight"><span>{title}</span><strong>{value}</strong><p>{text}</p></Card>)}
      </div>
    </section>
  );
}

createRoot(document.getElementById('root')).render(<Shell />);
