import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Plane, Shield, Lock, Unlock, Users, Database, Clock, AlertTriangle,
  CheckCircle, XCircle, RefreshCw, Globe, FileText, Terminal, ChevronDown,
  ChevronUp, Key, ShieldAlert, UserCheck, Calendar, Sliders, Award,
  ArrowRight, Activity, Bell, Eye, EyeOff, RotateCcw, Server, Wifi, WifiOff,
  ShieldCheck, GitCommit, Layers, AlertOctagon, Ban, HelpCircle, CheckSquare
} from 'lucide-react';

// ============================================================================
// 1. INITIAL SEED DATA (Grounded in SkyConnect Architecture Section 5)
// ============================================================================
const INITIAL_DB = {
  Users: [
    {
      user_id: 'USR-101',
      username: 'sofia.alvarez@email.com',
      password: 'Password123!',
      full_name: 'Sofia Alvarez',
      role: 'PASSENGER',
      role_label: 'Passenger (SkyGold)',
      hub: 'MIA',
      mfa_required: false,
      permissions: ['VIEW_OWN_PNR', 'SELF_REBOOK', 'MANAGE_OWN_PRIVACY'],
      encrypted_pii: 'AES256-GCM:9f84c2e1...a10b [Passport/Contact Encrypted]',
      masked_pii: 'PASS-****8821 • +1 (305) ***-**94',
      locked: false,
      failed_attempts: 0
    },
    {
      user_id: 'USR-204',
      username: 'mvance@skyconnect.aero',
      password: 'GateOps2026!',
      full_name: 'Marcus Vance',
      role: 'GATE_AGENT',
      role_label: 'Gate Agent (MIA Gate D14)',
      hub: 'MIA',
      mfa_required: true,
      mfa_code: '482910',
      permissions: ['VIEW_FLIGHT_MANIFEST', 'PROCESS_IDB', 'ISSUE_VOUCHERS', 'REBOOK_PAX'],
      encrypted_pii: 'AES256-GCM:3d71e9b0...c84f [Employee Badge/SSN Encrypted]',
      masked_pii: 'EMP-204 • Badge #MIA-8841',
      locked: false,
      failed_attempts: 0
    },
    {
      user_id: 'USR-309',
      username: 'erostova@skyconnect.aero',
      password: 'FlightOps2026!',
      full_name: 'Capt. Elena Rostova',
      role: 'OPS_CONTROLLER',
      role_label: 'Flight Operations Controller (MIA Ops)',
      hub: 'MIA',
      mfa_required: true,
      mfa_code: '915304',
      permissions: ['VIEW_OPS_DASHBOARD', 'PROCESS_ACARS', 'ACK_AIRWORTHINESS', 'ESCALATE_OPS'],
      encrypted_pii: 'AES256-GCM:7b12a4f9...e92d [ATP License/Medical Encrypted]',
      masked_pii: 'EMP-309 • Dispatch Auth #FAA-902',
      locked: false,
      failed_attempts: 0
    },
    {
      user_id: 'USR-412',
      username: 'dkim@skyconnect.aero',
      password: 'CrewSched2026!',
      full_name: 'David Kim',
      role: 'CREW_SCHEDULER',
      role_label: 'Crew Scheduler (Crew Operations)',
      hub: 'MIA',
      mfa_required: true,
      mfa_code: '637192',
      permissions: ['VIEW_CREW_ROSTER', 'CHECK_PART117', 'CREW_OVERRIDE', 'VIEW_CREW_PII'],
      encrypted_pii: 'AES256-GCM:5e09f1c3...b37a [Employee Record Encrypted]',
      masked_pii: 'EMP-412 • Sched Auth #CS-412',
      locked: false,
      failed_attempts: 0
    }
  ],
  Flights: [
    {
      flight_id: 'SC-402',
      route: 'MIA → ATL',
      departure: '17:45 EST',
      gate: 'D14',
      aircraft_tail: 'N842SC (B737-800)',
      status: 'DELAYED',
      delay_reason: 'Weather / ATC Ground Delay Program (+65m)',
      acars_health: 'WARNING',
      capacity: 180,
      booked: 184,
      overbooked_flagged: false
    },
    {
      flight_id: 'SC-118',
      route: 'MIA → DFW',
      departure: '18:30 EST',
      gate: 'D22',
      aircraft_tail: 'N915SC (A321neo)',
      status: 'ON TIME',
      delay_reason: null,
      acars_health: 'NOMINAL',
      capacity: 190,
      booked: 174,
      occupied_seats: ['12A', '12B', '14C', '15F'],
      overbooked_flagged: false
    },
    {
      flight_id: 'SC-709',
      route: 'MIA → JFK',
      departure: '19:15 EST',
      gate: 'E04',
      aircraft_tail: 'N304SC (B737-MAX8)',
      status: 'ON TIME',
      delay_reason: null,
      acars_health: 'NOMINAL',
      capacity: 172,
      booked: 168,
      occupied_seats: ['10A', '11D'],
      overbooked_flagged: false
    }
  ],
  Bookings: [
    {
      booking_id: 'PNR-88412',
      user_id: 'USR-101',
      passenger_name: 'Sofia Alvarez',
      flight_id: 'SC-402',
      seat: '14A',
      fare_class: 'Main Cabin (Y)',
      loyalty_tier: 'SkyGold',
      check_in_order: 12,
      dot_idb_priority_score: 88,
      status: 'DISRUPTED_DELAYED',
      disruption_acknowledged: false,
      voucher_issued: false,
      voucher_amount: 0,
      compensation_status: 'NONE'
    },
    {
      booking_id: 'PNR-99201',
      user_id: 'USR-102',
      passenger_name: 'Liam O’Connor',
      flight_id: 'SC-402',
      seat: '29E',
      fare_class: 'Basic Economy (B)',
      loyalty_tier: 'General',
      check_in_order: 179,
      dot_idb_priority_score: 14,
      status: 'CONFIRMED',
      disruption_acknowledged: false,
      voucher_issued: false,
      voucher_amount: 0,
      compensation_status: 'NONE'
    },
    {
      booking_id: 'PNR-99345',
      user_id: 'USR-103',
      passenger_name: 'Mei-Ling Zhou',
      flight_id: 'SC-402',
      seat: '27B',
      fare_class: 'Basic Economy (B)',
      loyalty_tier: 'General',
      check_in_order: 165,
      dot_idb_priority_score: 22,
      status: 'CONFIRMED',
      disruption_acknowledged: false,
      voucher_issued: false,
      voucher_amount: 0,
      compensation_status: 'NONE'
    },
    {
      booking_id: 'PNR-99510',
      user_id: 'USR-104',
      passenger_name: 'Carlos Mendoza',
      flight_id: 'SC-402',
      seat: '19C',
      fare_class: 'Main Cabin (M)',
      loyalty_tier: 'SkySilver',
      check_in_order: 84,
      dot_idb_priority_score: 56,
      status: 'CONFIRMED',
      disruption_acknowledged: false,
      voucher_issued: false,
      voucher_amount: 0,
      compensation_status: 'NONE'
    }
  ],
  Privacy_Preferences: [
    {
      pref_id: 'PRF-101',
      user_id: 'USR-101',
      share_itinerary_sabre_amadeus: true,
      automated_rebooking: true,
      personalization_analytics: false,
      partner_marketing: false,
      encrypted_at_rest: true,
      last_updated: '2026-12-01 14:10:00 EST'
    }
  ],
  Crew_Assignments: [
    {
      assignment_id: 'ASN-501',
      flight_id: 'SC-402',
      crew_id: 'CRW-01',
      crew_name: 'Capt. Marcus Sterling',
      crew_role: 'Captain',
      duty_hours_logged: 6.5,
      max_duty_limit: 13.0,
      rest_hours_prior: 12.5,
      faa_117_compliant: true,
      version: 1,
      override_id: null,
      status: 'ASSIGNED'
    },
    {
      assignment_id: 'ASN-502',
      flight_id: 'SC-402',
      crew_id: 'CRW-02',
      crew_name: 'FO Hannah Lin',
      crew_role: 'First Officer',
      duty_hours_logged: 11.8,
      max_duty_limit: 13.0,
      rest_hours_prior: 10.2,
      faa_117_compliant: true,
      version: 1,
      override_id: null,
      status: 'AT_RISK_DELAY'
    },
    {
      assignment_id: 'ASN-503',
      flight_id: 'STANDBY-MIA',
      crew_id: 'CRW-03',
      crew_name: 'Capt. Maya Lin (Reserve)',
      crew_role: 'Captain / FO Qualified',
      duty_hours_logged: 1.5,
      max_duty_limit: 13.0,
      rest_hours_prior: 14.0,
      faa_117_compliant: true,
      version: 1,
      override_id: null,
      status: 'AVAILABLE_RESERVE'
    },
    {
      assignment_id: 'ASN-504',
      flight_id: 'SC-709',
      crew_id: 'CRW-04',
      crew_name: "FO Liam O'Connor",
      crew_role: 'First Officer',
      duty_hours_logged: 11.5,
      max_duty_limit: 13.0,
      rest_hours_prior: 7.5,
      faa_117_compliant: false,
      version: 1,
      override_id: null,
      status: 'REST_DEFICIT'
    },
    {
      assignment_id: 'ASN-505',
      flight_id: 'SC-118',
      crew_id: 'CRW-05',
      crew_name: 'Capt. Sarah Jenkins',
      crew_role: 'Captain',
      duty_hours_logged: 10.8,
      max_duty_limit: 13.0,
      rest_hours_prior: 8.2,
      faa_117_compliant: false,
      version: 1,
      override_id: null,
      status: 'REST_DEFICIT'
    }
  ],
  Alerts: [
    {
      alert_id: 'ALT-901',
      acars_msg_id: 'MSG-7710',
      flight_id: 'SC-402',
      source: 'ACARS / FAA ATC',
      severity: 'WARNING',
      message: 'MIA-ATL Ground Delay Program (+65 min). FO H. Lin approaching 13h Part 117 duty cap.',
      acknowledged: false,
      acknowledged_by: null,
      timestamp: '16:12:04 EST'
    }
  ],
  Audit_Logs: [
    {
      tx_id: 'TX-0001',
      timestamp: '16:00:00 EST',
      actor_id: 'SYSTEM',
      actor_role: 'PLATFORM_INIT',
      service: 'Relational DB (ACID)',
      action: 'SEED_DATABASE',
      outcome: 'SUCCESS',
      details: 'Initialized SkyConnect Miami Pilot operational datastore with AES-256-GCM PII encryption.'
    }
  ]
};

// ============================================================================
// 2. MULTILINGUAL TRANSLATIONS FOR PASSENGER PORTAL (FR-9 / NFR-11)
// ============================================================================
const TRANSLATIONS = {
  EN: {
    welcome: 'Welcome back',
    flightStatus: 'Flight Status & Proactive Disruption Alert (Use Case 1.1)',
    delayedBanner: 'Proactive Disruption Alert (MH #2): Flight SC-402 (MIA → ATL) is delayed by 65 minutes due to ATC Weather Program.',
    ackAlertBtn: 'Acknowledge Disruption Alert',
    alertAcked: 'Disruption Alert Acknowledged & Logged to Notification Service',
    rebookTitle: 'Self-Service Rebooking & Disruption Benefits (FR-3, FR-4, FR-5)',
    rebookDesc: 'Select an available seat on alternate flight SC-118 (18:30 MIA → DFW) and claim your $25 meal/lounge voucher.',
    seatLabel: 'Select Seat on SC-118 (Occupied: 12A, 12B, 14C, 15F)',
    rebookBtn: 'Confirm Rebooking on SC-118 + Issue $25 Voucher',
    rebookedDone: 'Confirmed on Alternate Flight SC-118 & $25 Meal/Lounge Voucher Issued!',
    privacyTitle: 'GDPR / CCPA Privacy & Data-Use Preferences (Use Case 1.2 / MH #8)',
    privacySub: 'Records are encrypted at rest (NFR-6) and persisted via ACID transaction.',
    opShare: 'Share Itinerary Data with Sabre/Amadeus Partners (Required for automated rebooking)',
    autoRebook: 'Automated Disruption Rebooking Engine',
    analytics: 'Personalized Offer & Flight Analytics',
    marketing: 'Third-Party Alliance Marketing',
    savePrefs: 'Save Encrypted Preferences',
    conflictErr: 'VALIDATION BLOCKED (Use Case 1.2 Error #3): "Automated Disruption Rebooking = ON" conflicts with "Share Itinerary Data with Sabre/Amadeus Partners = OFF". No database write occurred.',
    dbFailErr: 'DATA STORE WRITE FAILURE (Use Case 1.2 Error #2): Simulated primary relational datastore timeout. ACID transaction rolled back; prior settings preserved.'
  },
  ES: {
    welcome: 'Bienvenido de nuevo',
    flightStatus: 'Estado del Vuelo y Alerta Proactiva (Caso de Uso 1.1)',
    delayedBanner: 'Alerta Proactiva (MH #2): El vuelo SC-402 (MIA → ATL) tiene un retraso de 65 minutos por clima.',
    ackAlertBtn: 'Confirmar Recepción de Alerta',
    alertAcked: 'Alerta Confirmada y Registrada en el Servicio de Notificaciones',
    rebookTitle: 'Cambio de Reserva y Beneficios (FR-3, FR-4, FR-5)',
    rebookDesc: 'Seleccione un asiento disponible en SC-118 (18:30) y reclame su vale de $25.',
    seatLabel: 'Seleccionar Asiento en SC-118 (Ocupados: 12A, 12B, 14C, 15F)',
    rebookBtn: 'Confirmar Cambio a SC-118 + Vale de $25',
    rebookedDone: '¡Confirmado en SC-118 y Vale de $25 Emitido!',
    privacyTitle: 'Preferencias de Privacidad GDPR / CCPA (Caso de Uso 1.2)',
    privacySub: 'Registros cifrados en reposo (NFR-6) mediante transacción ACID.',
    opShare: 'Compartir Itinerario con Socios Sabre/Amadeus (Requerido para cambio automático)',
    autoRebook: 'Motor Automatizado de Cambio de Reserva',
    analytics: 'Analítica de Vuelos y Ofertas',
    marketing: 'Marketing de Socios de Alianza',
    savePrefs: 'Guardar Preferencias Cifradas',
    conflictErr: 'VALIDACIÓN BLOQUEADA (Error #3): El cambio automático requiere habilitar el intercambio de itinerario con Sabre/Amadeus.',
    dbFailErr: 'ERROR DE BASE DE DATOS (Error #2): Tiempo de espera agotado. Transacción ACID revertida.'
  },
  PT: {
    welcome: 'Bem-vindo de volta',
    flightStatus: 'Status do Voo e Alerta Proativo (Caso de Uso 1.1)',
    delayedBanner: 'Alerta Proativo (MH #2): O voo SC-402 (MIA → ATL) está atrasado 65 minutos devido ao clima.',
    ackAlertBtn: 'Confirmar Recebimento do Alerta',
    alertAcked: 'Alerta Confirmado e Registrado no Serviço de Notificações',
    rebookTitle: 'Remarcação Autônoma e Benefícios (FR-3, FR-4, FR-5)',
    rebookDesc: 'Selecione um assento disponível no voo SC-118 (18:30) e resgate seu voucher de $25.',
    seatLabel: 'Selecionar Assento no SC-118 (Ocupados: 12A, 12B, 14C, 15F)',
    rebookBtn: 'Confirmar Remarcação SC-118 + Voucher de $25',
    rebookedDone: 'Confirmado no SC-118 e Voucher de $25 Emitido!',
    privacyTitle: 'Preferências de Privacidade GDPR / CCPA (Caso de Uso 1.2)',
    privacySub: 'Registros criptografados em repouso (NFR-6) via transação ACID.',
    opShare: 'Compartilhar Itinerário com Parceiros Sabre/Amadeus',
    autoRebook: 'Motor Automatizado de Remarcação',
    analytics: 'Análise de Voos e Ofertas',
    marketing: 'Marketing de Parceiros da Aliança',
    savePrefs: 'Salvar Preferências Criptografadas',
    conflictErr: 'VALIDAÇÃO BLOQUEADA (Erro #3): A remarcação automática exige o compartilhamento com Sabre/Amadeus.',
    dbFailErr: 'FALHA NO BANCO DE DADOS (Erro #2): Tempo limite esgotado. Transação ACID revertida.'
  },
  HT: {
    welcome: 'Byenveni ankò',
    flightStatus: 'Estati Vòl ak Alèt Pwoaktif (Ka Itilizasyon 1.1)',
    delayedBanner: 'Alèt Pwoaktif (MH #2): Vòl SC-402 (MIA → ATL) gen 65 minit reta akoz move tan.',
    ackAlertBtn: 'Konfime Ou Resevwa Alèt la',
    alertAcked: 'Alèt la Konfime epi Anrejistre',
    rebookTitle: 'Chanje Rezèvasyon ak Avantaj (FR-3, FR-4, FR-5)',
    rebookDesc: 'Chwazi yon chèz lib sou vòl SC-118 (18:30) epi pran koupon $25 ou.',
    seatLabel: 'Chwazi Chèz sou SC-118 (Okipe: 12A, 12B, 14C, 15F)',
    rebookBtn: 'Konfime SC-118 + Koupon $25',
    rebookedDone: 'Nouvo Vòl SC-118 Konfime epi Koupon $25 Soti!',
    privacyTitle: 'Preferans Konfidansyalite GDPR / CCPA (Ka Itilizasyon 1.2)',
    privacySub: 'Tout done yo chifre (NFR-6) epi sove ak tranzaksyon ACID.',
    opShare: 'Pataje Done Vwayaj ak Patnè Sabre/Amadeus',
    autoRebook: 'Sistèm Otomatik pou Chanje Rezèvasyon',
    analytics: 'Analiz Vòl ak Òf Pèsonalize',
    marketing: 'Maketing Patnè Alyans yo',
    savePrefs: 'Sove Preferans Chifre yo',
    conflictErr: 'VALIDASYON BLOKE (Erè #3): Chanjman otomatik mande pou pataje done ak Sabre/Amadeus.',
    dbFailErr: 'ERÈ NAN BAZ DONE A (Erè #2): Koneksyon koupe. Tranzaksyon ACID anile.'
  }
};

// ============================================================================
// 3. MAIN APPLICATION COMPONENT
// ============================================================================
export default function App() {
  // Persistent Database State backed by localStorage
  const [db, setDb] = useState(() => {
    try {
      const saved = localStorage.getItem('skyconnect_sfoms_db_v2');
      return saved ? JSON.parse(saved) : INITIAL_DB;
    } catch {
      return INITIAL_DB;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('skyconnect_sfoms_db_v2', JSON.stringify(db));
    } catch (e) {
      console.error('LocalStorage persistence error:', e);
    }
  }, [db]);

  // Auth & Session Security State (NFR-5, Use Case 1.2, Use Case 2.1 Error #3)
  const [currentUser, setCurrentUser] = useState(null);
  const [sessionExpiredBanner, setSessionExpiredBanner] = useState(false);
  const [preservedWorkspaceNote, setPreservedWorkspaceNote] = useState('');
  const [secondsRemaining, setSecondsRemaining] = useState(300); // 5 minutes (NFR-5)

  // Login Form State
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState('');
  const [mfaPendingUser, setMfaPendingUser] = useState(null);
  const [mfaInput, setMfaInput] = useState('');

  // Security & PII Visibility State (NFR-6)
  const [revealEncryptedPii, setRevealEncryptedPii] = useState(false);
  const [showRbacMatrix, setShowRbacMatrix] = useState(false);

  // Live Sequence Trace State (Shows Architecture Execution Flow)
  const [sequenceTrace, setSequenceTrace] = useState({
    title: 'API Gateway Ready — Select an action to trace microservice & database execution',
    status: 'IDLE',
    steps: [
      { actor: 'Client UI', label: 'Presentation Layer', state: 'idle' },
      { actor: 'API Gateway', label: 'JWT & RBAC Check', state: 'idle' },
      { actor: 'Domain Service', label: 'Business Rules Engine', state: 'idle' },
      { actor: 'Relational DB', label: 'ACID Commit / Audit', state: 'idle' }
    ]
  });

  // Database & API Gateway Inspector Drawer State
  const [dbDrawerOpen, setDbDrawerOpen] = useState(true);
  const [activeDbTab, setActiveDbTab] = useState('Audit_Logs');

  // Role-specific interactive states (preserved across session timeout per Use Case 2.1 Error #3)
  const [lang, setLang] = useState('EN');
  const [simulateDbFailure, setSimulateDbFailure] = useState(false);
  const [selectedRebookSeat, setSelectedRebookSeat] = useState('11C');
  const [seatValidationError, setSeatValidationError] = useState('');

  // Gate Agent (Workflow C) states
  const [compEngineOutage, setCompEngineOutage] = useState(false);
  const [noAltFlights, setNoAltFlights] = useState(false);
  const [paxDisputeMode, setPaxDisputeMode] = useState(false);
  const [manualCompAmount, setManualCompAmount] = useState('400');
  const [compValidationError, setCompValidationError] = useState('');
  const [selectedIdbBooking, setSelectedIdbBooking] = useState('PNR-99201');

  // Ops Controller (Workflow D) states
  const [acarsMsgInput, setAcarsMsgInput] = useState('MSG-8821|SC-402|ENG2_BLEED_TEMP_HIGH');
  const [processedAcarsIds, setProcessedAcarsIds] = useState(['MSG-7710']);

  // Crew Scheduler (Workflow B) states
  const [overrideCrewId, setOverrideCrewId] = useState('CRW-04');
  const [overrideFlightId, setOverrideFlightId] = useState('SC-402');
  const [overrideReasonCode, setOverrideReasonCode] = useState('WEATHER_DELAY_RECOVERY');
  const [overrideReason, setOverrideReason] = useState('');
  const [overrideFieldErrors, setOverrideFieldErrors] = useState({});
  const [simulateConcurrentConflict, setSimulateConcurrentConflict] = useState(false);

  // Global Banner State
  const [feedbackBanner, setFeedbackBanner] = useState(null);

  // Helper: Append immutable Audit Log & update DB atomically
  const commitTransaction = useCallback((updaterFn, auditEntry) => {
    setDb((prevDb) => {
      const nextDb = updaterFn(prevDb);
      const txNumber = String(prevDb.Audit_Logs.length + 1).padStart(4, '0');
      const now = new Date().toLocaleTimeString('en-US', { hour12: false }) + ' EST';
      const newLog = {
        tx_id: `TX-${txNumber}`,
        timestamp: now,
        actor_id: auditEntry.actor_id || 'ANONYMOUS',
        actor_role: auditEntry.actor_role || 'UNAUTHENTICATED',
        service: auditEntry.service || 'API Gateway',
        action: auditEntry.action,
        outcome: auditEntry.outcome || 'SUCCESS',
        details: auditEntry.details
      };
      return {
        ...nextDb,
        Audit_Logs: [newLog, ...nextDb.Audit_Logs]
      };
    });
  }, []);

  const notify = (type, text) => {
    setFeedbackBanner({ type, text });
  };

  // ==========================================================================
  // INTERACTIVE AUTHORIZATION & SECURITY BOUNDARY TESTER (RBAC / NFR-6)
  // ==========================================================================
  const handleTestUnauthorizedAction = (attemptType) => {
    if (!currentUser) return;

    if (attemptType === 'CREW_OVERRIDE_PROBE') {
      const isAuthorized = currentUser.permissions.includes('CREW_OVERRIDE');
      if (!isAuthorized) {
        setSequenceTrace({
          title: 'Use Case 3.3 Error #1: Unauthorized Crew Schedule Override Probe',
          status: 'SECURITY_BLOCKED',
          steps: [
            { actor: `${currentUser.role} UI`, label: 'POST /api/v1/crew/override', state: 'done' },
            { actor: 'API Gateway', label: '403 FORBIDDEN (Missing CREW_OVERRIDE)', state: 'error' },
            { actor: 'Crew Service', label: 'Blocked — Never Reached', state: 'skipped' },
            { actor: 'Audit Log', label: 'Security Violation Recorded', state: 'done' }
          ]
        });
        commitTransaction((d) => d, {
          actor_id: currentUser.user_id,
          actor_role: currentUser.role,
          service: 'API Gateway / RBAC Enforcer',
          action: 'UNAUTHORIZED_CREW_OVERRIDE_ATTEMPT',
          outcome: '403_UNAUTHORIZED',
          details: `Use Case 3.3 Error #1: User ${currentUser.full_name} (${currentUser.role}) attempted privileged Crew Schedule Override without CREW_OVERRIDE scope. Blocked with HTTP 403.`
        });
        notify(
          'security',
          `403 FORBIDDEN (Use Case 3.3 Error #1): Role [${currentUser.role}] lacks "CREW_OVERRIDE" permission. Request blocked at API Gateway and logged to Security Audit.`
        );
      } else {
        notify(
          'success',
          `RBAC Check Passed: ${currentUser.full_name} (${currentUser.role}) holds valid CREW_OVERRIDE authorization scope.`
        );
      }
    } else if (attemptType === 'RESTRICTED_PII_PROBE') {
      const isAuthorized = currentUser.permissions.includes('VIEW_CREW_PII');
      if (!isAuthorized) {
        setSequenceTrace({
          title: 'NFR-6 Security Boundary: Restricted Crew PII & Compliance Log Probe',
          status: 'SECURITY_BLOCKED',
          steps: [
            { actor: `${currentUser.role} UI`, label: 'GET /api/v1/crew/pii-records', state: 'done' },
            { actor: 'API Gateway', label: '403 FORBIDDEN (NFR-6 PII Policy)', state: 'error' },
            { actor: 'KMS / Vault', label: 'Decryption Key Denied', state: 'skipped' },
            { actor: 'Audit Log', label: 'PII Access Violation Logged', state: 'done' }
          ]
        });
        commitTransaction((d) => d, {
          actor_id: currentUser.user_id,
          actor_role: currentUser.role,
          service: 'API Gateway / KMS Security',
          action: 'UNAUTHORIZED_CREW_PII_READ',
          outcome: '403_UNAUTHORIZED',
          details: `NFR-6 Violation Blocked: ${currentUser.full_name} (${currentUser.role}) denied access to encrypted crew medical/duty PII store.`
        });
        notify(
          'security',
          `403 FORBIDDEN (NFR-6): Role [${currentUser.role}] is restricted from decrypting Crew PII & FAA compliance records. Violation logged.`
        );
      } else {
        notify(
          'success',
          `RBAC Check Passed: ${currentUser.full_name} (${currentUser.role}) is authorized to inspect Crew Compliance records.`
        );
      }
    }
  };

  // ==========================================================================
  // SESSION INACTIVITY TIMER (NFR-5: 5-Minute Auto Logout + State Preservation)
  // ==========================================================================
  useEffect(() => {
    if (!currentUser) return;

    const timer = setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          handleSessionTimeout();
          return 300;
        }
        return prev - 1;
      });
    }, 1000);

    const resetTimer = () => setSecondsRemaining(300);
    window.addEventListener('mousemove', resetTimer);
    window.addEventListener('keydown', resetTimer);
    window.addEventListener('click', resetTimer);

    return () => {
      clearInterval(timer);
      window.removeEventListener('mousemove', resetTimer);
      window.removeEventListener('keydown', resetTimer);
      window.removeEventListener('click', resetTimer);
    };
  }, [currentUser]);

  const handleSessionTimeout = () => {
    if (!currentUser) return;
    const userCopy = currentUser;
    commitTransaction((d) => d, {
      actor_id: userCopy.user_id,
      actor_role: userCopy.role,
      service: 'Identity & Session Service',
      action: 'SESSION_INACTIVITY_TIMEOUT',
      outcome: 'SYSTEM_ERROR_HANDLED',
      details: `NFR-5: Session expired after inactivity for ${userCopy.full_name}. In-progress workspace state preserved (Use Case 2.1 Error #3).`
    });
    setPreservedWorkspaceNote(
      `Session expired for ${userCopy.full_name} (${userCopy.role_label}) per NFR-5. Re-authenticate below to immediately resume your preserved workspace state without losing unsaved inputs.`
    );
    setSessionExpiredBanner(true);
    setLoginEmail(userCopy.username);
    setLoginPassword('');
    setMfaPendingUser(null);
    setCurrentUser(null);
  };

  // ==========================================================================
  // AUTHENTICATION & LOCKOUT LOGIC (Use Case 1.2 + MFA for Employees)
  // ==========================================================================
  const handleQuickFill = (user) => {
    setAuthError('');
    setMfaPendingUser(null);
    setLoginEmail(user.username);
    setLoginPassword(user.password);
  };

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    setAuthError('');

    const targetUser = db.Users.find(
      (u) => u.username.toLowerCase() === loginEmail.trim().toLowerCase()
    );

    if (!targetUser) {
      commitTransaction((d) => d, {
        actor_id: loginEmail || 'UNKNOWN',
        actor_role: 'UNAUTHENTICATED',
        service: 'Authentication Service',
        action: 'LOGIN_FAILED_UNKNOWN_USER',
        outcome: '403_UNAUTHORIZED',
        details: `Failed login attempt for unrecognized identifier "${loginEmail}".`
      });
      setAuthError('Authentication Failed: User identifier not found in SkyConnect Identity Store.');
      return;
    }

    if (targetUser.locked) {
      commitTransaction((d) => d, {
        actor_id: targetUser.user_id,
        actor_role: targetUser.role,
        service: 'Authentication Service',
        action: 'LOGIN_BLOCKED_ACCOUNT_LOCKED',
        outcome: '403_UNAUTHORIZED',
        details: `Use Case 1.2 Error #1: Blocked login attempt on locked account ${targetUser.username}.`
      });
      setAuthError(
        `ACCOUNT LOCKED (Use Case 1.2 Error #1): ${targetUser.username} is locked after 3 failed password attempts. Click "Unlock All Accounts" to reset.`
      );
      return;
    }

    if (targetUser.password !== loginPassword) {
      const nextAttempts = targetUser.failed_attempts + 1;
      const shouldLock = nextAttempts >= 3;

      commitTransaction(
        (prev) => ({
          ...prev,
          Users: prev.Users.map((u) =>
            u.user_id === targetUser.user_id
              ? { ...u, failed_attempts: nextAttempts, locked: shouldLock }
              : u
          )
        }),
        {
          actor_id: targetUser.user_id,
          actor_role: targetUser.role,
          service: 'Authentication Service',
          action: shouldLock ? 'ACCOUNT_LOCKED_3_FAILURES' : 'LOGIN_INVALID_PASSWORD',
          outcome: shouldLock ? '403_UNAUTHORIZED' : 'VALIDATION_ERROR',
          details: shouldLock
            ? `Use Case 1.2 Error #1: Account ${targetUser.username} locked after 3 consecutive failed attempts.`
            : `Invalid password for ${targetUser.username} (Attempt ${nextAttempts}/3).`
        }
      );

      setAuthError(
        shouldLock
          ? 'SECURITY LOCKOUT TRIGGERED (Use Case 1.2 Error #1): Account locked after 3 failed login attempts.'
          : `Invalid password. Attempt ${nextAttempts} of 3 before automatic security lockout.`
      );
      return;
    }

    if (targetUser.mfa_required) {
      setMfaPendingUser(targetUser);
      setMfaInput(targetUser.mfa_code);
      commitTransaction((d) => d, {
        actor_id: targetUser.user_id,
        actor_role: targetUser.role,
        service: 'Identity & MFA Service',
        action: 'MFA_CHALLENGE_ISSUED',
        outcome: 'SUCCESS',
        details: `Primary credentials verified for ${targetUser.username}. Employee MFA token challenge issued (Section 4.5).`
      });
      return;
    }

    completeLogin(targetUser);
  };

  const handleMfaVerify = (e) => {
    e.preventDefault();
    if (!mfaPendingUser) return;
    if (mfaInput.trim() !== mfaPendingUser.mfa_code) {
      commitTransaction((d) => d, {
        actor_id: mfaPendingUser.user_id,
        actor_role: mfaPendingUser.role,
        service: 'Identity & MFA Service',
        action: 'MFA_VERIFICATION_FAILED',
        outcome: '403_UNAUTHORIZED',
        details: `Invalid 6-digit MFA code entered for ${mfaPendingUser.username}.`
      });
      setAuthError('Invalid MFA verification code. Enter the 6-digit token shown above.');
      return;
    }
    completeLogin(mfaPendingUser);
  };

  const completeLogin = (user) => {
    commitTransaction(
      (prev) => ({
        ...prev,
        Users: prev.Users.map((u) =>
          u.user_id === user.user_id ? { ...u, failed_attempts: 0 } : u
        )
      }),
      {
        actor_id: user.user_id,
        actor_role: user.role,
        service: 'API Gateway / RBAC',
        action: 'SESSION_AUTHENTICATED',
        outcome: 'SUCCESS',
        details: `Authenticated ${user.full_name} with role [${user.role}]. Scoped JWT issued (5m TTL, NFR-5).`
      }
    );
    setCurrentUser(user);
    setMfaPendingUser(null);
    setSecondsRemaining(300);
    setSessionExpiredBanner(false);
    setAuthError('');
    setSequenceTrace({
      title: `Authenticated Session Active: ${user.full_name} [${user.role}]`,
      status: 'SUCCESS',
      steps: [
        { actor: 'Login UI', label: 'Credentials + MFA Submitted', state: 'done' },
        { actor: 'Identity Service', label: 'Verified & Reset Fail Counter', state: 'done' },
        { actor: 'API Gateway', label: `RBAC Scope: ${user.role}`, state: 'done' },
        { actor: 'Audit Log', label: 'Session Issued (5m TTL)', state: 'done' }
      ]
    });
  };

  const handleLogout = () => {
    if (currentUser) {
      commitTransaction((d) => d, {
        actor_id: currentUser.user_id,
        actor_role: currentUser.role,
        service: 'Identity & Session Service',
        action: 'USER_LOGOUT',
        outcome: 'SUCCESS',
        details: `${currentUser.full_name} signed out voluntarily.`
      });
    }
    setCurrentUser(null);
    setMfaPendingUser(null);
    setPreservedWorkspaceNote('');
    setSessionExpiredBanner(false);
  };

  const unlockAllAccounts = () => {
    commitTransaction(
      (prev) => ({
        ...prev,
        Users: prev.Users.map((u) => ({ ...u, locked: false, failed_attempts: 0 }))
      }),
      {
        actor_id: 'ADMIN_RECOVERY',
        actor_role: 'PLATFORM_ADMIN',
        service: 'Identity Service',
        action: 'UNLOCK_ALL_ACCOUNTS',
        outcome: 'SUCCESS',
        details: 'Reset failed attempt counters and unlocked all demo accounts.'
      }
    );
    setAuthError('');
    notify('success', 'All user accounts unlocked and failed login counters reset to 0.');
  };

  const resetDatabase = () => {
    localStorage.removeItem('skyconnect_sfoms_db_v2');
    setDb({
      ...INITIAL_DB,
      Audit_Logs: [
        {
          tx_id: 'TX-0001',
          timestamp: new Date().toLocaleTimeString('en-US', { hour12: false }) + ' EST',
          actor_id: currentUser ? currentUser.user_id : 'SYSTEM',
          actor_role: currentUser ? currentUser.role : 'PLATFORM_RESET',
          service: 'Relational DB (ACID)',
          action: 'DATABASE_RESET_TO_SEED',
          outcome: 'SUCCESS',
          details: 'Restored all relational tables to initial Miami Hub Pilot seed state.'
        }
      ]
    });
    setProcessedAcarsIds(['MSG-7710']);
    setAuthError('');
    setSeatValidationError('');
    setCompValidationError('');
    setOverrideFieldErrors({});
    notify('info', 'Relational database and audit logs reset to clean Miami Pilot seed state.');
  };

  // ==========================================================================
  // WORKFLOW A HANDLERS: PASSENGER (Use Cases 1.1 & 1.2)
  // ==========================================================================
  const handleAcknowledgeDisruption = () => {
    const t = TRANSLATIONS[lang];
    setSequenceTrace({
      title: 'Use Case 1.1: Passenger Acknowledges Flight Disruption Alert',
      status: 'SUCCESS',
      steps: [
        { actor: 'Passenger Portal', label: 'Acknowledge Alert Click', state: 'done' },
        { actor: 'API Gateway', label: 'Authenticated (USR-101)', state: 'done' },
        { actor: 'Notification Service', label: 'Delivery Confirmed (MH #2)', state: 'done' },
        { actor: 'Bookings DB', label: 'disruption_acknowledged = true', state: 'done' }
      ]
    });
    commitTransaction(
      (prev) => ({
        ...prev,
        Bookings: prev.Bookings.map((b) =>
          b.booking_id === 'PNR-88412' ? { ...b, disruption_acknowledged: true } : b
        )
      }),
      {
        actor_id: currentUser.user_id,
        actor_role: currentUser.role,
        service: 'Notification & Passenger Service',
        action: 'ACKNOWLEDGE_DISRUPTION_ALERT',
        outcome: 'SUCCESS',
        details: 'Use Case 1.1 Happy Path: Passenger Sofia Alvarez acknowledged SC-402 delay notice in portal.'
      }
    );
    notify('success', t.alertAcked);
  };

  const handleSavePrivacyPrefs = (updatedPrefs) => {
    const t = TRANSLATIONS[lang];

    // Use Case 1.2 Error Flow #3: Conflicting Preferences Validation (Pre-Write)
    if (updatedPrefs.automated_rebooking && !updatedPrefs.share_itinerary_sabre_amadeus) {
      setSequenceTrace({
        title: 'Use Case 1.2 Error #3: Conflicting Privacy Preferences Blocked',
        status: 'VALIDATION_ERROR',
        steps: [
          { actor: 'Passenger UI', label: 'Submit Preference Update', state: 'done' },
          { actor: 'API Gateway', label: 'RBAC Verified (USR-101)', state: 'done' },
          { actor: 'Preference Service', label: 'Conflict Rule Failed (Pre-Write)', state: 'error' },
          { actor: 'Data Store', label: 'Write Prevented — DB Untouched', state: 'skipped' }
        ]
      });
      commitTransaction((d) => d, {
        actor_id: currentUser.user_id,
        actor_role: currentUser.role,
        service: 'Preference Validation Rules',
        action: 'PRIVACY_UPDATE_REJECTED_CONFLICT',
        outcome: 'VALIDATION_ERROR',
        details: 'Use Case 1.2 Error #3: Rejected conflicting settings (automated_rebooking=true requires share_itinerary_sabre_amadeus=true).'
      });
      notify('error', t.conflictErr);
      return;
    }

    // Use Case 1.2 Error Flow #2: Simulated Database Write Failure & ACID Rollback
    if (simulateDbFailure) {
      setSequenceTrace({
        title: 'Use Case 1.2 Error #2: Data Store Write Failure & ACID Rollback',
        status: 'SYSTEM_ERROR',
        steps: [
          { actor: 'Passenger UI', label: 'Submit Preference Update', state: 'done' },
          { actor: 'Preference Service', label: 'Domain Validation Passed', state: 'done' },
          { actor: 'Data Store', label: 'Write Timeout — TX Rolled Back', state: 'error' },
          { actor: 'Passenger UI', label: 'Shown "Save Failed" (No False Success)', state: 'done' }
        ]
      });
      commitTransaction((d) => d, {
        actor_id: currentUser.user_id,
        actor_role: currentUser.role,
        service: 'Relational Data Store',
        action: 'PRIVACY_UPDATE_DB_ROLLBACK',
        outcome: 'SYSTEM_ERROR_HANDLED',
        details: 'Use Case 1.2 Error #2: Simulated datastore write failure. ACID transaction rolled back; prior encrypted settings intact.'
      });
      notify('error', t.dbFailErr);
      return;
    }

    // Happy Path: Encrypted Commit
    const now = new Date().toLocaleTimeString('en-US', { hour12: false }) + ' EST';
    setSequenceTrace({
      title: 'Use Case 1.2 Happy Path: Encrypted Privacy Preferences Persisted',
      status: 'SUCCESS',
      steps: [
        { actor: 'Passenger UI', label: 'Submit Preference Update', state: 'done' },
        { actor: 'Preference Service', label: 'No Rule Conflicts Detected', state: 'done' },
        { actor: 'KMS / Data Store', label: 'AES-256 Encrypted ACID Commit', state: 'done' },
        { actor: 'Audit Log', label: 'GDPR/CCPA Change Recorded', state: 'done' }
      ]
    });
    commitTransaction(
      (prev) => ({
        ...prev,
        Privacy_Preferences: prev.Privacy_Preferences.map((p) =>
          p.user_id === currentUser.user_id
            ? { ...p, ...updatedPrefs, last_updated: `2026-12-01 ${now}` }
            : p
        )
      }),
      {
        actor_id: currentUser.user_id,
        actor_role: currentUser.role,
        service: 'Preference Service & KMS',
        action: 'UPDATE_PRIVACY_PREFERENCES',
        outcome: 'SUCCESS',
        details: `Encrypted GDPR/CCPA preferences committed (SabreShare=${updatedPrefs.share_itinerary_sabre_amadeus}, AutoRebook=${updatedPrefs.automated_rebooking}, Analytics=${updatedPrefs.personalization_analytics}).`
      }
    );
    notify('success', 'Encrypted GDPR/CCPA privacy preferences committed to relational datastore (NFR-4, NFR-6).');
  };

  const handlePassengerSelfRebook = () => {
    const t = TRANSLATIONS[lang];
    setSeatValidationError('');
    const targetFlight = db.Flights.find((f) => f.flight_id === 'SC-118');
    const cleanSeat = selectedRebookSeat.trim().toUpperCase();

    // Strict Seat Format & Availability Validation
    if (!/^[1-3][0-9][A-F]$/.test(cleanSeat)) {
      setSeatValidationError('Invalid seat format. Enter a valid row (10–39) and seat letter (A–F), e.g., 11C.');
      commitTransaction((d) => d, {
        actor_id: currentUser.user_id,
        actor_role: currentUser.role,
        service: 'Passenger Rebooking Validator',
        action: 'REBOOK_INVALID_SEAT_FORMAT',
        outcome: 'VALIDATION_ERROR',
        details: `Rejected invalid seat identifier "${selectedRebookSeat}" during SC-118 self-service rebooking.`
      });
      return;
    }

    if (targetFlight?.occupied_seats?.includes(cleanSeat)) {
      setSeatValidationError(`Seat ${cleanSeat} on SC-118 is already occupied (${targetFlight.occupied_seats.join(', ')}). Select an open seat.`);
      commitTransaction((d) => d, {
        actor_id: currentUser.user_id,
        actor_role: currentUser.role,
        service: 'Sabre/Amadeus Inventory Adapter',
        action: 'REBOOK_SEAT_CONFLICT_BLOCKED',
        outcome: 'VALIDATION_ERROR',
        details: `Prevented double-booking on occupied seat ${cleanSeat} for flight SC-118.`
      });
      return;
    }

    setSequenceTrace({
      title: 'FR-3 / FR-5: Self-Service Rebooking & Voucher Issuance (ACID)',
      status: 'SUCCESS',
      steps: [
        { actor: 'Passenger Portal', label: `Request SC-118 Seat ${cleanSeat}`, state: 'done' },
        { actor: 'Sabre/Amadeus Adapter', label: 'Seat Inventory Locked', state: 'done' },
        { actor: 'Payment Adapter', label: '$25 Meal/Lounge Voucher Issued', state: 'done' },
        { actor: 'Relational DB', label: 'PNR-88412 Updated Atomically', state: 'done' }
      ]
    });

    commitTransaction(
      (prev) => ({
        ...prev,
        Bookings: prev.Bookings.map((b) =>
          b.booking_id === 'PNR-88412'
            ? {
                ...b,
                flight_id: 'SC-118',
                seat: cleanSeat,
                status: 'REBOOKED_CONFIRMED',
                voucher_issued: true,
                voucher_amount: 25
              }
            : b
        ),
        Flights: prev.Flights.map((f) =>
          f.flight_id === 'SC-118'
            ? {
                ...f,
                booked: f.booked + 1,
                occupied_seats: [...(f.occupied_seats || []), cleanSeat]
              }
            : f.flight_id === 'SC-402'
            ? { ...f, booked: f.booked - 1 }
            : f
        )
      }),
      {
        actor_id: currentUser.user_id,
        actor_role: currentUser.role,
        service: 'Passenger & Sabre/Amadeus Adapter',
        action: 'SELF_SERVICE_REBOOK_AND_VOUCHER',
        outcome: 'SUCCESS',
        details: `ACID Rebooking: PNR-88412 moved from delayed SC-402 to SC-118 (Seat ${cleanSeat}) + $25 voucher issued.`
      }
    );
    notify('success', `${t.rebookedDone} (Seat ${cleanSeat})`);
  };

  // ==========================================================================
  // WORKFLOW C HANDLERS: GATE AGENT (Use Case 1.3 Overbooking / IDB)
  // ==========================================================================
  const handleFlagOverbooked = () => {
    setSequenceTrace({
      title: 'Use Case 1.3 Steps 1–8: Flag Overbooked & Rank by DOT Priority',
      status: 'SUCCESS',
      steps: [
        { actor: 'Gate Agent Portal', label: '1. Flag SC-402 Overbooked', state: 'done' },
        { actor: 'Overbooking Service', label: '3. Query Sabre Manifest', state: 'done' },
        { actor: 'DOT Rules Engine', label: '5. Rank by Fare/Tier/Check-In', state: 'done' },
        { actor: 'Gate Agent Portal', label: '8. Display Ranked Candidates', state: 'done' }
      ]
    });
    commitTransaction(
      (prev) => ({
        ...prev,
        Flights: prev.Flights.map((f) =>
          f.flight_id === 'SC-402' ? { ...f, overbooked_flagged: true } : f
        )
      }),
      {
        actor_id: currentUser.user_id,
        actor_role: currentUser.role,
        service: 'Disruption & Overbooking Service',
        action: 'FLAG_FLIGHT_OVERBOOKED',
        outcome: 'SUCCESS',
        details: 'Flight SC-402 flagged overbooked (184/180). Passengers ranked per DOT boarding priority criteria.'
      }
    );
    notify('info', 'Flight SC-402 flagged overbooked. Eligible passengers ranked by DOT priority score.');
  };

  const handleProcessIdbCompensation = () => {
    setCompValidationError('');
    const targetBooking = db.Bookings.find((b) => b.booking_id === selectedIdbBooking);
    if (!targetBooking) return;

    // Use Case 1.3 Error Flow #3: Passenger Disputes IDB Selection
    if (paxDisputeMode) {
      setSequenceTrace({
        title: 'Use Case 1.3 Error #3: Passenger Disputes IDB Selection -> Supervisor Hold',
        status: 'SYSTEM_ERROR',
        steps: [
          { actor: 'Gate Agent Portal', label: 'Passenger Disputes Eligibility', state: 'done' },
          { actor: 'Overbooking Service', label: 'Workflow Placed on Hold', state: 'error' },
          { actor: 'Operations / DOT Log', label: 'Supervisor Override Requested', state: 'done' }
        ]
      });
      commitTransaction(
        (prev) => ({
          ...prev,
          Bookings: prev.Bookings.map((b) =>
            b.booking_id === selectedIdbBooking
              ? { ...b, status: 'IDB_DISPUTE_SUPERVISOR_HOLD' }
              : b
          )
        }),
        {
          actor_id: currentUser.user_id,
          actor_role: currentUser.role,
          service: 'Overbooking Service & DOT Log',
          action: 'IDB_DISPUTE_SUPERVISOR_HOLD',
          outcome: 'SYSTEM_ERROR_HANDLED',
          details: `Use Case 1.3 Error #3: ${targetBooking.passenger_name} (${targetBooking.booking_id}) disputed IDB selection. Workflow paused; supervisor override requested.`
        }
      );
      notify(
        'warning',
        `Use Case 1.3 Error #3 Handled: Workflow placed on HOLD for ${targetBooking.passenger_name} and escalated for Supervisor Override.`
      );
      return;
    }

    // Use Case 1.3 Error Flow #2: No Alternate Flights Available
    if (noAltFlights) {
      setSequenceTrace({
        title: 'Use Case 1.3 Error #2: No Alternate Flights Available -> Escalate to Ops',
        status: 'SYSTEM_ERROR',
        steps: [
          { actor: 'Overbooking Service', label: 'Search Alternate Flights', state: 'done' },
          { actor: 'Sabre/Amadeus GDS', label: '0 Seats Available Today', state: 'error' },
          { actor: 'Operations Desk', label: 'Case Escalated for Manual Handling', state: 'done' }
        ]
      });
      commitTransaction(
        (prev) => ({
          ...prev,
          Bookings: prev.Bookings.map((b) =>
            b.booking_id === selectedIdbBooking
              ? { ...b, status: 'ESCALATED_NO_ALT_FLIGHT' }
              : b
          )
        }),
        {
          actor_id: currentUser.user_id,
          actor_role: currentUser.role,
          service: 'Reservation & Operations Escalation',
          action: 'IDB_NO_ALTERNATE_FLIGHTS_ESCALATED',
          outcome: 'SYSTEM_ERROR_HANDLED',
          details: `Use Case 1.3 Error #2: No alternate flights found for ${targetBooking.passenger_name}. Escalated to Operations Desk rather than silent failure.`
        }
      );
      notify(
        'warning',
        `Use Case 1.3 Error #2 Handled: No alternate seats available. Passenger notified and case escalated to Operations.`
      );
      return;
    }

    // Use Case 1.3 Error Flow #1: Compensation Engine Outage -> Validate Manual Entry
    let compDollars = 800;
    if (compEngineOutage) {
      const parsed = Number(manualCompAmount);
      if (Number.isNaN(parsed) || parsed < 100 || parsed > 1550) {
        setCompValidationError('Validation Error: DOT manual compensation must be between $100 and $1,550.');
        commitTransaction((d) => d, {
          actor_id: currentUser.user_id,
          actor_role: currentUser.role,
          service: 'Gate Agent Input Validator',
          action: 'INVALID_MANUAL_COMPENSATION_AMOUNT',
          outcome: 'VALIDATION_ERROR',
          details: `Rejected out-of-range manual compensation amount "$${manualCompAmount}" (Must be $100–$1,550).`
        });
        return;
      }
      compDollars = parsed;
    }

    const modeLabel = compEngineOutage
      ? 'MANUAL_FALLBACK_PENDING_RECONCILIATION'
      : 'DOT_COMPLIANT_AUTO_ISSUED';

    setSequenceTrace({
      title: compEngineOutage
        ? 'Use Case 1.3 Error #1: Manual Compensation Entry & Reconciliation Flag'
        : 'Use Case 1.3 Happy Path: DOT IDB Rebooking & Compensation Logged',
      status: compEngineOutage ? 'SYSTEM_ERROR' : 'SUCCESS',
      steps: [
        { actor: 'Gate Agent Portal', label: `Confirm ${targetBooking.passenger_name}`, state: 'done' },
        { actor: 'Reservation System', label: 'Rebooked onto SC-709 (Seat 16F)', state: 'done' },
        {
          actor: 'Compensation Engine',
          label: compEngineOutage ? `Offline -> Manual $${compDollars}` : `Auto-Calculated $${compDollars}`,
          state: compEngineOutage ? 'error' : 'done'
        },
        { actor: 'Operations / DOT Log', label: 'Regulatory Event Recorded', state: 'done' }
      ]
    });

    commitTransaction(
      (prev) => ({
        ...prev,
        Bookings: prev.Bookings.map((b) =>
          b.booking_id === selectedIdbBooking
            ? {
                ...b,
                flight_id: 'SC-709',
                seat: '16F',
                status: 'IDB_REBOOKED_COMPENSATED',
                voucher_issued: true,
                voucher_amount: compDollars,
                compensation_status: modeLabel
              }
            : b
        ),
        Flights: prev.Flights.map((f) =>
          f.flight_id === 'SC-402'
            ? { ...f, booked: Math.max(f.capacity, f.booked - 1) }
            : f.flight_id === 'SC-709'
            ? { ...f, booked: f.booked + 1 }
            : f
        )
      }),
      {
        actor_id: currentUser.user_id,
        actor_role: currentUser.role,
        service: compEngineOutage ? 'Gate Manual Fallback' : 'Compensation Engine & DOT Log',
        action: compEngineOutage ? 'IDB_MANUAL_COMPENSATION_FLAGGED' : 'IDB_COMPENSATION_ISSUED',
        outcome: compEngineOutage ? 'SYSTEM_ERROR_HANDLED' : 'SUCCESS',
        details: compEngineOutage
          ? `Use Case 1.3 Error #1: Compensation Engine offline. Agent entered $${compDollars} manually for ${targetBooking.passenger_name}; flagged PENDING_RECONCILIATION.`
          : `DOT IDB completed for ${targetBooking.passenger_name}: rebooked onto SC-709 + $${compDollars} compensation logged.`
      }
    );

    notify(
      compEngineOutage ? 'warning' : 'success',
      compEngineOutage
        ? `Manual Fallback Logged: $${compDollars} compensation issued to ${targetBooking.passenger_name} and flagged for reconciliation.`
        : `DOT Compliance Logged: ${targetBooking.passenger_name} rebooked onto SC-709 with $${compDollars} compensation.`
    );
  };

  // ==========================================================================
  // WORKFLOW D HANDLERS: FLIGHT OPS CONTROLLER (Use Cases 2.1, 2.2, 2.3)
  // ==========================================================================
  const handleProcessAcarsStream = (mode) => {
    const now = new Date().toLocaleTimeString('en-US', { hour12: false }) + ' EST';

    // Use Case 2.3 Error #1: Corrupted / Malformed ACARS Message
    if (mode === 'CORRUPTED') {
      setSequenceTrace({
        title: 'Use Case 2.3 Error #1: Corrupted ACARS Message Flagged for Manual Review',
        status: 'VALIDATION_ERROR',
        steps: [
          { actor: 'ACARS Adapter', label: 'Receive Raw Frame', state: 'done' },
          { actor: 'Validation Service', label: 'Checksum / Schema Failed', state: 'error' },
          { actor: 'Message Log', label: 'Quarantined for Manual Review', state: 'done' },
          { actor: 'Ops Dashboard', label: 'Bad Data Blocked from Publishing', state: 'skipped' }
        ]
      });
      commitTransaction((d) => d, {
        actor_id: 'ACARS_ADAPTER',
        actor_role: 'EXTERNAL_INTEGRATION',
        service: 'ACARS Validation Service',
        action: 'ACARS_MESSAGE_VALIDATION_FAILED',
        outcome: 'VALIDATION_ERROR',
        details: 'Use Case 2.3 Error #1: Corrupted ACARS frame (bad CRC checksum) quarantined for manual review rather than dropped or published.'
      });
      notify(
        'error',
        'Use Case 2.3 Error #1 Handled: Corrupted ACARS message failed schema validation and was quarantined for manual review.'
      );
      return;
    }

    // Parse message ID from input
    const parts = acarsMsgInput.split('|');
    const msgId = (parts[0] || 'MSG-8821').trim();
    const flightId = (parts[1] || 'SC-402').trim();
    const payload = (parts[2] || 'ENG2_BLEED_TEMP_EXCEEDANCE').trim();

    // Use Case 2.3 Error #3: Duplicate ACARS Message ID
    if (mode === 'DUPLICATE' || processedAcarsIds.includes(msgId)) {
      const dupId = mode === 'DUPLICATE' ? processedAcarsIds[0] : msgId;
      setSequenceTrace({
        title: `Use Case 2.3 Error #3: Duplicate ACARS Message (${dupId}) Discarded`,
        status: 'SYSTEM_ERROR',
        steps: [
          { actor: 'ACARS Adapter', label: `Receive ${dupId}`, state: 'done' },
          { actor: 'Validation Service', label: 'Duplicate ID Detected', state: 'error' },
          { actor: 'Message Log', label: 'Logged Duplicate & Discarded', state: 'done' },
          { actor: 'Alerting Service', label: 'Prevented Double Alerting', state: 'skipped' }
        ]
      });
      commitTransaction((d) => d, {
        actor_id: 'ACARS_ADAPTER',
        actor_role: 'EXTERNAL_INTEGRATION',
        service: 'ACARS Deduplication Filter',
        action: 'ACARS_DUPLICATE_DISCARDED',
        outcome: 'SYSTEM_ERROR_HANDLED',
        details: `Use Case 2.3 Error #3: Duplicate ACARS message ID "${dupId}" detected and discarded without re-alerting.`
      });
      notify(
        'warning',
        `Use Case 2.3 Error #3 Handled: Duplicate ACARS Message ID "${dupId}" detected and discarded without duplicate alerting.`
      );
      return;
    }

    // Happy Path: Valid Critical Airworthiness Alert (<5s SLA NFR-16)
    const newAlertId = `ALT-${900 + db.Alerts.length + 1}`;
    setProcessedAcarsIds((prev) => [...prev, msgId]);
    setSequenceTrace({
      title: `Use Case 2.2 & 2.3 Happy Path: ACARS ${msgId} Validated & Alert Routed (<5s)`,
      status: 'SUCCESS',
      steps: [
        { actor: 'ACARS System', label: `Frame ${msgId} Received`, state: 'done' },
        { actor: 'Validation Service', label: 'Schema & ID Verified', state: 'done' },
        { actor: 'Event Bus', label: 'Published to Ops & MRO (<5s)', state: 'done' },
        { actor: 'Alerts DB', label: `${newAlertId} Persisted`, state: 'done' }
      ]
    });

    commitTransaction(
      (prev) => ({
        ...prev,
        Flights: prev.Flights.map((f) =>
          f.flight_id === flightId ? { ...f, acars_health: 'CRITICAL_MEL_CHECK' } : f
        ),
        Alerts: [
          {
            alert_id: newAlertId,
            acars_msg_id: msgId,
            flight_id: flightId,
            source: 'ACARS Telemetry Adapter',
            severity: 'CRITICAL',
            message: `${payload} (Tail N842SC) — Immediate MRO & Dispatch Review Required (<5s NFR-16).`,
            acknowledged: false,
            acknowledged_by: null,
            timestamp: now
          },
          ...prev.Alerts
        ]
      }),
      {
        actor_id: 'ACARS_ADAPTER',
        actor_role: 'EXTERNAL_INTEGRATION',
        service: 'Event Bus -> Operations Service',
        action: 'ACARS_AIRWORTHINESS_ALERT_PUBLISHED',
        outcome: 'SUCCESS',
        details: `Validated ACARS ${msgId} and routed critical airworthiness alert ${newAlertId} for ${flightId} within 5s SLA (NFR-16).`
      }
    );
    setAcarsMsgInput(`MSG-${Math.floor(8000 + Math.random() * 1999)}|SC-402|HYD_SYS_B_PRESSURE_LOW`);
    notify('error', `CRITICAL ACARS ALERT (${newAlertId}): ${payload} on ${flightId}!`);
  };

  const handleAcknowledgeAlert = (alertId) => {
    setSequenceTrace({
      title: `Use Case 2.2 Steps 8–11: Controller Acknowledges Alert ${alertId}`,
      status: 'SUCCESS',
      steps: [
        { actor: 'Ops Controller', label: `Acknowledge ${alertId}`, state: 'done' },
        { actor: 'API Gateway', label: 'Verified OPS_CONTROLLER', state: 'done' },
        { actor: 'Alert Service', label: 'Timer Cleared (No Escalation)', state: 'done' },
        { actor: 'Alert Log', label: 'Acknowledgment Committed', state: 'done' }
      ]
    });
    commitTransaction(
      (prev) => ({
        ...prev,
        Alerts: prev.Alerts.map((a) =>
          a.alert_id === alertId
            ? { ...a, acknowledged: true, acknowledged_by: currentUser.full_name }
            : a
        )
      }),
      {
        actor_id: currentUser.user_id,
        actor_role: currentUser.role,
        service: 'Operations Alert Service',
        action: 'ACKNOWLEDGE_AIRWORTHINESS_ALERT',
        outcome: 'SUCCESS',
        details: `Flight Ops Controller ${currentUser.full_name} acknowledged ${alertId} and coordinated with MRO/Dispatch.`
      }
    );
    notify('success', `Alert ${alertId} acknowledged and logged to Operations Alert Store.`);
  };

  // ==========================================================================
  // WORKFLOW B HANDLERS: CREW SCHEDULER (Use Cases 3.2 & 3.3 Override)
  // ==========================================================================
  const handleManualCrewOverride = (e) => {
    e.preventDefault();
    setOverrideFieldErrors({});
    const selectedCrew = db.Crew_Assignments.find((c) => c.crew_id === overrideCrewId);
    if (!selectedCrew) return;

    // 1. Strict Input Validation (Reason code + minimum 15-char justification)
    const errors = {};
    if (!overrideReasonCode) {
      errors.reasonCode = 'Select a valid operational override category.';
    }
    if (!overrideReason.trim() || overrideReason.trim().length < 15) {
      errors.reason = `Justification note must be at least 15 characters for FAA audit compliance (currently ${
        overrideReason.trim().length
      } chars).`;
    }

    if (Object.keys(errors).length > 0) {
      setOverrideFieldErrors(errors);
      setSequenceTrace({
        title: 'Input Validation Blocked: Incomplete Override Justification',
        status: 'VALIDATION_ERROR',
        steps: [
          { actor: 'Scheduling UI', label: 'Submit Override Form', state: 'done' },
          { actor: 'Input Validator', label: 'Min 15-Char Reason Failed', state: 'error' },
          { actor: 'FAA Rules Engine', label: 'Not Invoked', state: 'skipped' },
          { actor: 'Crew DB', label: 'No Changes Made', state: 'skipped' }
        ]
      });
      commitTransaction((d) => d, {
        actor_id: currentUser.user_id,
        actor_role: currentUser.role,
        service: 'Crew Input Validator',
        action: 'OVERRIDE_REJECTED_MISSING_JUSTIFICATION',
        outcome: 'VALIDATION_ERROR',
        details: 'Blocked manual schedule override due to missing or insufficient (<15 chars) operational justification note.'
      });
      notify('error', 'Input Validation Error: Complete all required override fields (minimum 15-character justification).');
      return;
    }

    // 2. Use Case 3.3 Error Flow #3: Concurrent Schedule Modification Conflict
    if (simulateConcurrentConflict) {
      setSequenceTrace({
        title: 'Use Case 3.3 Error #3: Concurrent Schedule Conflict Detected (Optimistic Lock)',
        status: 'SYSTEM_ERROR',
        steps: [
          { actor: 'Scheduling UI', label: `Submit Override (v${selectedCrew.version})`, state: 'done' },
          { actor: 'Crew Service', label: `Version Mismatch (DB is v${selectedCrew.version + 1})`, state: 'error' },
          { actor: 'Crew DB', label: 'Overwrite Prevented', state: 'skipped' },
          { actor: 'Scheduling UI', label: 'Prompt Refresh Latest Roster', state: 'done' }
        ]
      });
      commitTransaction((d) => d, {
        actor_id: currentUser.user_id,
        actor_role: currentUser.role,
        service: 'Crew Concurrency Control',
        action: 'OVERRIDE_BLOCKED_CONCURRENT_EDIT',
        outcome: 'SYSTEM_ERROR_HANDLED',
        details: `Use Case 3.3 Error #3: Detected concurrent modification on ${selectedCrew.crew_name} by another scheduler. Prompted user to refresh before retrying.`
      });
      notify(
        'warning',
        `Use Case 3.3 Error #3 Handled: Another scheduler modified ${selectedCrew.crew_name}'s record while your form was open. Uncheck conflict toggle or refresh roster to retry.`
      );
      return;
    }

    // 3. Use Case 3.3 Error Flow #2 & NFR-14: FAA Part 117 Rest & Duty Compliance Check
    const violatesRest = selectedCrew.rest_hours_prior < 10.0;
    const violatesDuty = selectedCrew.duty_hours_logged + 2.5 > selectedCrew.max_duty_limit;

    if (violatesRest || violatesDuty) {
      const reasonMsg = violatesRest
        ? `FAA 14 CFR Part 117 VIOLATION: ${selectedCrew.crew_name} only has ${selectedCrew.rest_hours_prior}h rest (Minimum 10.0h required).`
        : `FAA 14 CFR Part 117 VIOLATION: Assigning ${overrideFlightId} (+2.5h) pushes ${selectedCrew.crew_name} to ${(
            selectedCrew.duty_hours_logged + 2.5
          ).toFixed(1)}h (Exceeds ${selectedCrew.max_duty_limit}h max duty limit).`;

      setSequenceTrace({
        title: 'Use Case 3.3 Error #2: FAA Part 117 Compliance Rule Blocked Override',
        status: 'VALIDATION_ERROR',
        steps: [
          { actor: 'Scheduling UI', label: `Assign ${selectedCrew.crew_name} -> ${overrideFlightId}`, state: 'done' },
          { actor: 'API Gateway', label: 'CREW_OVERRIDE Verified', state: 'done' },
          { actor: 'FAA Rules Engine', label: `BLOCKED (${selectedCrew.rest_hours_prior}h Rest < 10h)`, state: 'error' },
          { actor: 'Audit Log', label: 'Blocked Attempt Recorded', state: 'done' }
        ]
      });

      commitTransaction((d) => d, {
        actor_id: currentUser.user_id,
        actor_role: currentUser.role,
        service: 'FAA Part 117 Rules Engine',
        action: 'MANUAL_OVERRIDE_BLOCKED_PART117',
        outcome: 'VALIDATION_ERROR',
        details: `Use Case 3.3 Error #2: Blocked override assigning ${selectedCrew.crew_name} to ${overrideFlightId}. ${reasonMsg}`
      });

      notify('error', `OVERRIDE BLOCKED — ${reasonMsg}`);
      return;
    }

    // 4. Happy Path: Valid Override -> Commit to Crew_Assignments & Audit_Logs
    const overrideId = `OVR-${Math.floor(100 + Math.random() * 900)}`;
    setSequenceTrace({
      title: `Use Case 3.3 Happy Path: Override ${overrideId} Passed FAA Part 117 & Committed`,
      status: 'SUCCESS',
      steps: [
        { actor: 'Scheduling UI', label: `Assign ${selectedCrew.crew_name} -> ${overrideFlightId}`, state: 'done' },
        { actor: 'API Gateway', label: 'CREW_OVERRIDE Authorized', state: 'done' },
        { actor: 'FAA Rules Engine', label: `Compliant (${selectedCrew.rest_hours_prior}h Rest)`, state: 'done' },
        { actor: 'Crew DB & Audit', label: `${overrideId} Committed (ACID)`, state: 'done' }
      ]
    });

    commitTransaction(
      (prev) => ({
        ...prev,
        Crew_Assignments: prev.Crew_Assignments.map((c) =>
          c.crew_id === overrideCrewId
            ? {
                ...c,
                flight_id: overrideFlightId,
                duty_hours_logged: Number((c.duty_hours_logged + 2.5).toFixed(1)),
                faa_117_compliant: true,
                version: c.version + 1,
                override_id: overrideId,
                status: 'OVERRIDE_ASSIGNED'
              }
            : c
        )
      }),
      {
        actor_id: currentUser.user_id,
        actor_role: currentUser.role,
        service: 'Crew Service & Audit Store',
        action: 'MANUAL_SCHEDULE_OVERRIDE_COMMITTED',
        outcome: 'SUCCESS',
        details: `Override ${overrideId} [${overrideReasonCode}]: Assigned ${selectedCrew.crew_name} to ${overrideFlightId}. FAA Part 117 Verified. Note: "${overrideReason.trim()}"`
      }
    );

    setOverrideReason('');
    notify(
      'success',
      `Manual Override ${overrideId} approved! ${selectedCrew.crew_name} assigned to ${overrideFlightId} and permanently logged.`
    );
  };

  const formatCountdown = (sec) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
  };

  // ==========================================================================
  // RENDER: LOGIN / AUTHENTICATION SCREEN (When currentUser is null)
  // ==========================================================================
  if (!currentUser) {
    return (
      <div className="min-h-screen bg-[#0B192C] text-slate-100 flex flex-col justify-between">
        {/* Top Brand Bar */}
        <header className="bg-[#07111F] border-b border-slate-800 px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-sky-600 p-2 rounded-lg shadow-lg shadow-sky-900/40">
              <Plane className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-white">
                SkyConnect Airlines <span className="text-sky-400 font-normal">| SFOMS</span>
              </h1>
              <p className="text-xs text-slate-400">
                Smart Flight Operations Management System — Miami Hub Pilot (MIA)
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 text-xs">
            <span className="px-2.5 py-1 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-800 flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5" /> Zero-Trust API Gateway Active
            </span>
            <button
              onClick={() => setDbDrawerOpen(!dbDrawerOpen)}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 flex items-center gap-1.5 transition"
            >
              <Database className="w-3.5 h-3.5 text-sky-400" />
              {dbDrawerOpen ? 'Hide DB Inspector' : 'Show DB Inspector'}
            </button>
          </div>
        </header>

        {/* Main Auth Container */}
        <main className="max-w-6xl w-full mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Demo Role Quick-Select Cards */}
          <div className="lg:col-span-7 space-y-5">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-sky-400">
                Role-Based Access Control (RBAC) & Identity
              </span>
              <h2 className="text-2xl font-bold text-white mt-1">
                Select a SkyConnect Persona to Authenticate
              </h2>
              <p className="text-sm text-slate-300 mt-1">
                Click any persona card below to populate credentials, or test failed login lockout (3 attempts) and employee MFA enforcement manually.
              </p>
            </div>

            {sessionExpiredBanner && (
              <div className="p-4 rounded-xl bg-amber-950/90 border border-amber-500 text-amber-100 text-sm flex items-start gap-3 shadow-lg">
                <Clock className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-amber-300">
                    Session Inactivity Timeout Triggered (NFR-5 & Use Case 2.1 Error #3)
                  </p>
                  <p className="mt-1 text-xs leading-relaxed">{preservedWorkspaceNote}</p>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {db.Users.map((u) => {
                const isSelected = loginEmail.toLowerCase() === u.username.toLowerCase();
                return (
                  <button
                    key={u.user_id}
                    type="button"
                    onClick={() => handleQuickFill(u)}
                    className={`text-left p-4 rounded-xl border transition-all ${
                      isSelected
                        ? 'bg-sky-950/80 border-sky-400 ring-2 ring-sky-400/30'
                        : 'bg-slate-900/80 border-slate-700 hover:border-slate-500 hover:bg-slate-800/90'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-mono px-2 py-0.5 rounded bg-slate-950 text-sky-300 border border-slate-700">
                        {u.role}
                      </span>
                      {u.locked ? (
                        <span className="text-xs font-semibold px-2 py-0.5 rounded bg-red-950 text-red-300 border border-red-800 flex items-center gap-1">
                          <Lock className="w-3 h-3" /> LOCKED
                        </span>
                      ) : u.mfa_required ? (
                        <span className="text-xs px-2 py-0.5 rounded bg-indigo-950 text-indigo-300 border border-indigo-800">
                          MFA Required
                        </span>
                      ) : (
                        <span className="text-xs px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800">
                          Self-Service
                        </span>
                      )}
                    </div>
                    <p className="font-bold text-white mt-2.5">{u.full_name}</p>
                    <p className="text-xs text-slate-400">{u.role_label}</p>
                    <div className="mt-3 pt-2.5 border-t border-slate-800 text-[11px] font-mono text-slate-400 flex justify-between">
                      <span>{u.username}</span>
                      <span>Fails: {u.failed_attempts}/3</span>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={unlockAllAccounts}
                className="text-xs px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 flex items-center gap-1.5"
              >
                <Unlock className="w-3.5 h-3.5 text-emerald-400" /> Unlock All Accounts
              </button>
              <button
                type="button"
                onClick={resetDatabase}
                className="text-xs px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 flex items-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5 text-amber-400" /> Reset Demo Database
              </button>
            </div>
          </div>

          {/* Right Column: Login & MFA Form */}
          <div className="lg:col-span-5 bg-slate-900 border border-slate-700 rounded-2xl p-6 shadow-2xl">
            {!mfaPendingUser ? (
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div className="flex items-center gap-2.5 pb-3 border-b border-slate-800">
                  <Key className="w-5 h-5 text-sky-400" />
                  <div>
                    <h3 className="font-bold text-white">Central Identity Sign-In</h3>
                    <p className="text-xs text-slate-400">Use Case 1.2 & Section 4.5 Security</p>
                  </div>
                </div>

                {authError && (
                  <div className="p-3 rounded-lg bg-red-950/95 border border-red-700 text-red-200 text-xs flex items-start gap-2">
                    <ShieldAlert className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                    <span>{authError}</span>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    SkyConnect Email / Username
                  </label>
                  <input
                    type="text"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="e.g., dkim@skyconnect.aero"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-slate-950 border border-slate-700 text-white text-sm focus:outline-none focus:border-sky-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="Enter password (try wrong password 3x to test lockout)"
                      className="w-full px-3.5 py-2.5 rounded-lg bg-slate-950 border border-slate-700 text-white text-sm focus:outline-none focus:border-sky-500 pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-200"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 px-4 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-semibold text-sm shadow-lg shadow-sky-900/40 transition flex items-center justify-center gap-2"
                >
                  Authenticate via API Gateway <ArrowRight className="w-4 h-4" />
                </button>

                <p className="text-[11px] text-slate-400 leading-relaxed pt-2">
                  <strong>Security Notice:</strong> Staff roles require Multi-Factor Authentication (MFA). Sessions automatically expire after 5 minutes of inactivity (NFR-5).
                </p>
              </form>
            ) : (
              <form onSubmit={handleMfaVerify} className="space-y-4">
                <div className="flex items-center gap-2.5 pb-3 border-b border-slate-800">
                  <Shield className="w-5 h-5 text-indigo-400" />
                  <div>
                    <h3 className="font-bold text-white">Employee MFA Verification</h3>
                    <p className="text-xs text-slate-400">
                      Verifying {mfaPendingUser.full_name} ({mfaPendingUser.role})
                    </p>
                  </div>
                </div>

                {authError && (
                  <div className="p-3 rounded-lg bg-red-950/90 border border-red-700 text-red-200 text-xs">
                    {authError}
                  </div>
                )}

                <div className="p-3 rounded-lg bg-indigo-950/70 border border-indigo-700/70 text-xs text-indigo-200">
                  Simulated Authenticator Token for <strong>{mfaPendingUser.username}</strong>:{' '}
                  <span className="font-mono font-bold text-white bg-indigo-900 px-1.5 py-0.5 rounded">
                    {mfaPendingUser.mfa_code}
                  </span>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Enter 6-Digit MFA Code
                  </label>
                  <input
                    type="text"
                    maxLength={6}
                    required
                    value={mfaInput}
                    onChange={(e) => setMfaInput(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-slate-950 border border-slate-700 text-white font-mono text-center text-lg tracking-widest focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setMfaPendingUser(null)}
                    className="w-1/3 py-2.5 px-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold"
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    className="w-2/3 py-2.5 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm shadow-lg"
                  >
                    Verify & Launch Workspace
                  </button>
                </div>
              </form>
            )}
          </div>
        </main>

        {/* Bottom Database & Audit Log Inspector Drawer */}
        <DatabaseInspectorDrawer
          db={db}
          isOpen={dbDrawerOpen}
          setIsOpen={setDbDrawerOpen}
          activeTab={activeDbTab}
          setActiveTab={setActiveDbTab}
          onReset={resetDatabase}
        />
      </div>
    );
  }

  // ==========================================================================
  // RENDER: AUTHENTICATED ROLE-BASED WORKSPACE
  // ==========================================================================
  const passengerBooking = db.Bookings.find((b) => b.booking_id === 'PNR-88412');
  const passengerPrefs = db.Privacy_Preferences.find((p) => p.user_id === 'USR-101');
  const t = TRANSLATIONS[lang];

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 flex flex-col justify-between">
      {/* Top Operations Header (#0B192C Deep Navy) */}
      <header className="bg-[#0B192C] text-white border-b border-slate-800 px-4 sm:px-6 py-3.5 sticky top-0 z-30 shadow-md">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="bg-sky-600 p-2 rounded-lg">
              <Plane className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-base tracking-tight">SkyConnect SFOMS</span>
                <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-sky-950 text-sky-300 border border-sky-700">
                  {currentUser.role}
                </span>
              </div>
              <p className="text-xs text-slate-300">
                Logged in as <strong className="text-white">{currentUser.full_name}</strong> •{' '}
                {currentUser.role_label}
              </p>
            </div>
          </div>

          {/* Right Controls: NFR-5 Session Countdown + Timeout Trigger + Logout */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div
              className={`px-3 py-1.5 rounded-lg border text-xs font-mono flex items-center gap-2 ${
                secondsRemaining < 60
                  ? 'bg-red-950 border-red-700 text-red-200'
                  : 'bg-slate-900 border-slate-700 text-slate-200'
              }`}
              title="NFR-5: Automatic logout after 5 minutes of inactivity"
            >
              <Clock className="w-3.5 h-3.5 text-sky-400" />
              <span>Session TTL: {formatCountdown(secondsRemaining)}</span>
            </div>

            <button
              onClick={handleSessionTimeout}
              className="px-3 py-1.5 rounded-lg bg-amber-600/20 hover:bg-amber-600/30 text-amber-300 border border-amber-500/60 text-xs font-semibold transition"
              title="Demonstrate NFR-5 Timeout & Use Case 2.1 Error #3 State Preservation"
            >
              Simulate Session Expiry
            </button>

            <button
              onClick={handleLogout}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-red-900/70 text-slate-200 hover:text-red-200 border border-slate-700 text-xs font-semibold transition"
            >
              Sign Out
            </button>
          </div>
        </div>
      </header>

      {/* Main Role Workspace Content */}
      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-5 space-y-5 flex-1">
        {/* Global Transaction / Validation / Security Alert Banner */}
        {feedbackBanner && (
          <div
            className={`p-4 rounded-xl border-2 shadow-sm flex items-center justify-between gap-3 text-sm ${
              feedbackBanner.type === 'security'
                ? 'bg-purple-50 border-purple-400 text-purple-950'
                : feedbackBanner.type === 'error'
                ? 'bg-red-50 border-red-400 text-red-950'
                : feedbackBanner.type === 'warning'
                ? 'bg-amber-50 border-amber-400 text-amber-950'
                : feedbackBanner.type === 'success'
                ? 'bg-emerald-50 border-emerald-400 text-emerald-950'
                : 'bg-sky-50 border-sky-400 text-sky-950'
            }`}
          >
            <div className="flex items-center gap-2.5 font-semibold">
              {feedbackBanner.type === 'security' ? (
                <Ban className="w-5 h-5 text-purple-700 shrink-0" />
              ) : feedbackBanner.type === 'error' ? (
                <XCircle className="w-5 h-5 text-red-600 shrink-0" />
              ) : feedbackBanner.type === 'warning' ? (
                <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
              ) : (
                <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0" />
              )}
              <span>{feedbackBanner.text}</span>
            </div>
            <button
              onClick={() => setFeedbackBanner(null)}
              className="text-xs font-bold px-2 py-1 rounded bg-white/70 hover:bg-white"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Interactive Authorization & Security Control Bar (RBAC + NFR-6 PII Protection) */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="w-5 h-5 text-sky-700 shrink-0" />
              <div className="text-xs">
                <span className="font-bold text-slate-900">
                  API Gateway Authorization & PII Protection (NFR-6):
                </span>{' '}
                <span className="font-mono text-slate-600">
                  Scopes: [{currentUser.permissions.join(', ')}]
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handleTestUnauthorizedAction('CREW_OVERRIDE_PROBE')}
                className="px-2.5 py-1.5 rounded-lg bg-purple-50 hover:bg-purple-100 text-purple-900 border border-purple-300 text-xs font-semibold flex items-center gap-1.5 transition"
              >
                <Ban className="w-3.5 h-3.5 text-purple-700" /> Test Unauthorized Crew Override (403)
              </button>

              <button
                type="button"
                onClick={() => handleTestUnauthorizedAction('RESTRICTED_PII_PROBE')}
                className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 text-xs font-semibold flex items-center gap-1.5 transition"
              >
                <Lock className="w-3.5 h-3.5 text-slate-700" /> Test Restricted Crew PII Access
              </button>

              <button
                type="button"
                onClick={() => setShowRbacMatrix(!showRbacMatrix)}
                className="px-2.5 py-1.5 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-900 border border-sky-200 text-xs font-semibold"
              >
                {showRbacMatrix ? 'Hide RBAC Matrix' : 'View RBAC Matrix'}
              </button>
            </div>
          </div>

          {/* Masked vs. Encrypted PII Indicator Row (NFR-6) */}
          <div className="pt-2.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 font-mono">
              <span className="text-slate-500">Active Session PII Record:</span>
              <span className="px-2 py-0.5 rounded bg-slate-100 border border-slate-200 text-slate-800 font-semibold">
                {revealEncryptedPii ? currentUser.encrypted_pii : currentUser.masked_pii}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setRevealEncryptedPii(!revealEncryptedPii)}
              className="text-xs font-semibold text-sky-700 hover:text-sky-900 flex items-center gap-1"
            >
              {revealEncryptedPii ? (
                <>
                  <EyeOff className="w-3.5 h-3.5" /> Show Masked UI View
                </>
              ) : (
                <>
                  <Eye className="w-3.5 h-3.5" /> Inspect AES-256-GCM Ciphertext (NFR-6)
                </>
              )}
            </button>
          </div>

          {/* Collapsible RBAC Permission Matrix */}
          {showRbacMatrix && (
            <div className="pt-3 border-t border-slate-200 overflow-x-auto">
              <table className="w-full text-left border-collapse text-[11px] font-mono">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                    <th className="py-1.5 px-2.5">Role</th>
                    <th className="py-1.5 px-2.5">Self-Service PNR & Privacy</th>
                    <th className="py-1.5 px-2.5">Overbooking / IDB & Vouchers</th>
                    <th className="py-1.5 px-2.5">ACARS & Airworthiness</th>
                    <th className="py-1.5 px-2.5">Crew Override & FAA 117</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  <tr>
                    <td className="py-1.5 px-2.5 font-bold">PASSENGER</td>
                    <td className="py-1.5 px-2.5 text-emerald-700">ALLOW (Own PNR)</td>
                    <td className="py-1.5 px-2.5 text-red-600">DENY (403)</td>
                    <td className="py-1.5 px-2.5 text-red-600">DENY (403)</td>
                    <td className="py-1.5 px-2.5 text-red-600">DENY (403)</td>
                  </tr>
                  <tr>
                    <td className="py-1.5 px-2.5 font-bold">GATE_AGENT</td>
                    <td className="py-1.5 px-2.5 text-slate-500">READ (Manifest)</td>
                    <td className="py-1.5 px-2.5 text-emerald-700">ALLOW (Use Case 1.3)</td>
                    <td className="py-1.5 px-2.5 text-red-600">DENY (403)</td>
                    <td className="py-1.5 px-2.5 text-red-600">DENY (403)</td>
                  </tr>
                  <tr>
                    <td className="py-1.5 px-2.5 font-bold">OPS_CONTROLLER</td>
                    <td className="py-1.5 px-2.5 text-slate-500">READ (Aggregated)</td>
                    <td className="py-1.5 px-2.5 text-emerald-700">ESCALATION ONLY</td>
                    <td className="py-1.5 px-2.5 text-emerald-700">ALLOW (Use Case 2.1–2.3)</td>
                    <td className="py-1.5 px-2.5 text-red-600">DENY (403)</td>
                  </tr>
                  <tr>
                    <td className="py-1.5 px-2.5 font-bold">CREW_SCHEDULER</td>
                    <td className="py-1.5 px-2.5 text-red-600">DENY (403)</td>
                    <td className="py-1.5 px-2.5 text-red-600">DENY (403)</td>
                    <td className="py-1.5 px-2.5 text-slate-500">READ (Alerts)</td>
                    <td className="py-1.5 px-2.5 text-emerald-700">ALLOW (Use Case 3.2–3.3)</td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Live End-to-End Sequence Diagram Execution Trace Bar */}
        <div className="bg-slate-900 text-slate-100 rounded-xl p-4 border border-slate-700 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <GitCommit className="w-4 h-4 text-sky-400" />
              <span className="text-xs font-bold tracking-wide text-white">
                {sequenceTrace.title}
              </span>
            </div>
            <span
              className={`text-[11px] font-mono font-bold px-2 py-0.5 rounded ${
                sequenceTrace.status === 'SUCCESS'
                  ? 'bg-emerald-950 text-emerald-300 border border-emerald-700'
                  : sequenceTrace.status === 'VALIDATION_ERROR'
                  ? 'bg-red-950 text-red-300 border border-red-700'
                  : sequenceTrace.status === 'SYSTEM_ERROR'
                  ? 'bg-amber-950 text-amber-300 border border-amber-700'
                  : sequenceTrace.status === 'SECURITY_BLOCKED'
                  ? 'bg-purple-950 text-purple-300 border border-purple-700'
                  : 'bg-slate-800 text-slate-400'
              }`}
            >
              {sequenceTrace.status}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {sequenceTrace.steps.map((step, i) => (
              <div
                key={i}
                className={`p-2.5 rounded-lg border text-xs flex flex-col justify-between ${
                  step.state === 'done'
                    ? 'bg-emerald-950/40 border-emerald-700/70 text-emerald-200'
                    : step.state === 'error'
                    ? 'bg-red-950/60 border-red-600 text-red-200'
                    : step.state === 'skipped'
                    ? 'bg-slate-950/60 border-slate-800 text-slate-500'
                    : 'bg-slate-800/60 border-slate-700 text-slate-300'
                }`}
              >
                <span className="font-mono text-[10px] uppercase opacity-80">
                  {i + 1}. {step.actor}
                </span>
                <span className="font-semibold mt-1">{step.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* ==================================================================
            WORKFLOW A: PASSENGER (Sofia Alvarez - Use Cases 1.1 & 1.2)
            ================================================================== */}
        {currentUser.role === 'PASSENGER' && (
          <div className="space-y-6">
            {/* Multilingual Bar (FR-9 / NFR-11) */}
            <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  {t.welcome}, {currentUser.full_name}
                </h2>
                <p className="text-xs text-slate-500">
                  Booking Reference: <span className="font-mono font-semibold">PNR-88412</span> • Tier:{' '}
                  {passengerBooking?.loyalty_tier}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Globe className="w-4 h-4 text-sky-600" />
                <span className="text-xs font-semibold text-slate-600">Language (NFR-11):</span>
                {['EN', 'ES', 'PT', 'HT'].map((code) => (
                  <button
                    key={code}
                    onClick={() => setLang(code)}
                    className={`px-2.5 py-1 rounded-md text-xs font-bold transition ${
                      lang === code
                        ? 'bg-sky-600 text-white shadow-sm'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {code === 'EN'
                      ? 'English'
                      : code === 'ES'
                      ? 'Español'
                      : code === 'PT'
                      ? 'Português'
                      : 'Kreyòl Ayisyen'}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Flight Status, Alert Ack & Self-Service Rebooking */}
              <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-slate-900 flex items-center gap-2">
                    <Plane className="w-5 h-5 text-sky-600" /> {t.flightStatus}
                  </h3>
                  <span
                    className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                      passengerBooking?.status === 'REBOOKED_CONFIRMED'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {passengerBooking?.status === 'REBOOKED_CONFIRMED'
                      ? 'REBOOKED • ON TIME'
                      : 'DELAYED (+65m)'}
                  </span>
                </div>

                {passengerBooking?.status !== 'REBOOKED_CONFIRMED' ? (
                  <div className="p-3.5 rounded-lg bg-amber-50 border border-amber-300 text-xs text-amber-950 space-y-2.5">
                    <div className="flex items-start gap-2.5">
                      <Bell className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                      <span>{t.delayedBanner}</span>
                    </div>
                    <button
                      type="button"
                      onClick={handleAcknowledgeDisruption}
                      disabled={passengerBooking?.disruption_acknowledged}
                      className={`px-3 py-1.5 rounded text-xs font-bold transition ${
                        passengerBooking?.disruption_acknowledged
                          ? 'bg-emerald-100 text-emerald-800 cursor-default'
                          : 'bg-amber-600 hover:bg-amber-500 text-white'
                      }`}
                    >
                      {passengerBooking?.disruption_acknowledged
                        ? `✓ ${t.alertAcked}`
                        : t.ackAlertBtn}
                    </button>
                  </div>
                ) : (
                  <div className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-300 text-xs text-emerald-900 flex items-start gap-2.5">
                    <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{t.rebookedDone}</span>
                  </div>
                )}

                <div className="grid grid-cols-3 gap-3 p-3.5 bg-slate-50 rounded-lg border border-slate-200 text-xs">
                  <div>
                    <span className="text-slate-500 block">Assigned Flight</span>
                    <span className="font-mono font-bold text-slate-900 text-sm">
                      {passengerBooking?.flight_id}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Seat</span>
                    <span className="font-mono font-bold text-slate-900 text-sm">
                      {passengerBooking?.seat}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Voucher Benefit</span>
                    <span className="font-mono font-bold text-emerald-700 text-sm">
                      {passengerBooking?.voucher_issued
                        ? `$${passengerBooking.voucher_amount} Active`
                        : 'Eligible ($25)'}
                    </span>
                  </div>
                </div>

                {/* Seat Validation & Self-Service Rebooking */}
                <div className="pt-2 border-t border-slate-100 space-y-3">
                  <div>
                    <h4 className="text-sm font-bold text-slate-800">{t.rebookTitle}</h4>
                    <p className="text-xs text-slate-600 mt-0.5">{t.rebookDesc}</p>
                  </div>

                  {passengerBooking?.status !== 'REBOOKED_CONFIRMED' && (
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        {t.seatLabel}
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={selectedRebookSeat}
                          onChange={(e) => setSelectedRebookSeat(e.target.value)}
                          placeholder="e.g., 11C"
                          className="w-28 px-3 py-2 rounded-lg border border-slate-300 font-mono text-xs font-bold uppercase"
                        />
                        <button
                          type="button"
                          onClick={() => setSelectedRebookSeat('12A')}
                          className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-semibold border border-slate-300"
                        >
                          Test Occupied Seat (12A)
                        </button>
                      </div>
                      {seatValidationError && (
                        <p className="mt-1.5 text-xs font-semibold text-red-600 flex items-center gap-1">
                          <XCircle className="w-3.5 h-3.5 shrink-0" /> {seatValidationError}
                        </p>
                      )}
                    </div>
                  )}

                  <button
                    onClick={handlePassengerSelfRebook}
                    disabled={passengerBooking?.status === 'REBOOKED_CONFIRMED'}
                    className={`w-full py-2.5 px-4 rounded-lg text-xs font-bold transition ${
                      passengerBooking?.status === 'REBOOKED_CONFIRMED'
                        ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
                        : 'bg-sky-600 hover:bg-sky-500 text-white shadow'
                    }`}
                  >
                    {passengerBooking?.status === 'REBOOKED_CONFIRMED'
                      ? t.rebookedDone
                      : t.rebookBtn}
                  </button>
                </div>
              </div>

              {/* GDPR / CCPA Privacy & Data-Use Preferences (Use Case 1.2) */}
              <PassengerPrivacyCard
                prefs={passengerPrefs}
                t={t}
                simulateDbFailure={simulateDbFailure}
                setSimulateDbFailure={setSimulateDbFailure}
                onSave={handleSavePrivacyPrefs}
              />
            </div>
          </div>
        )}

        {/* ==================================================================
            WORKFLOW C: GATE AGENT (Marcus Vance - Use Case 1.3 Overbooking)
            ================================================================== */}
        {currentUser.role === 'GATE_AGENT' && (
          <div className="space-y-6">
            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-sky-600">
                    Must Have #32 & NFR-15 • DOT Denied Boarding Compliance (Use Case 1.3)
                  </span>
                  <h2 className="text-xl font-bold text-slate-900 mt-0.5">
                    Gate D14 Overbooking & Involuntary Denied Boarding (IDB) Workflow
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Flight <span className="font-mono font-bold">SC-402</span> (MIA → ATL) • Capacity: 180 | Booked:{' '}
                    <span className="font-mono font-bold text-red-600">
                      {db.Flights.find((f) => f.flight_id === 'SC-402')?.booked}
                    </span>
                  </p>
                </div>

                <button
                  onClick={handleFlagOverbooked}
                  className="px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold shadow-sm"
                >
                  1. Flag Flight Overbooked & Rank DOT Priority
                </button>
              </div>

              {/* Sequence Diagram Error / Alternate Flow Toggles */}
              <div className="mt-4 p-3.5 rounded-xl bg-slate-50 border border-slate-200 grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                <label className="flex items-center gap-2 font-semibold text-slate-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={compEngineOutage}
                    onChange={(e) => {
                      setCompEngineOutage(e.target.checked);
                      if (e.target.checked) {
                        setNoAltFlights(false);
                        setPaxDisputeMode(false);
                      }
                    }}
                    className="rounded text-amber-600"
                  />
                  <span>Error #1: Compensation Engine Offline</span>
                </label>

                <label className="flex items-center gap-2 font-semibold text-slate-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={noAltFlights}
                    onChange={(e) => {
                      setNoAltFlights(e.target.checked);
                      if (e.target.checked) {
                        setCompEngineOutage(false);
                        setPaxDisputeMode(false);
                      }
                    }}
                    className="rounded text-amber-600"
                  />
                  <span>Error #2: No Alternate Flights Available</span>
                </label>

                <label className="flex items-center gap-2 font-semibold text-slate-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={paxDisputeMode}
                    onChange={(e) => {
                      setPaxDisputeMode(e.target.checked);
                      if (e.target.checked) {
                        setCompEngineOutage(false);
                        setNoAltFlights(false);
                      }
                    }}
                    className="rounded text-amber-600"
                  />
                  <span>Error #3: Passenger Disputes Selection</span>
                </label>
              </div>

              {/* DOT Priority Ranked Passenger Table */}
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase">
                      <th className="py-2.5 px-3">Select</th>
                      <th className="py-2.5 px-3">PNR</th>
                      <th className="py-2.5 px-3">Passenger</th>
                      <th className="py-2.5 px-3">Fare / Tier</th>
                      <th className="py-2.5 px-3">DOT Priority Score</th>
                      <th className="py-2.5 px-3">Current Status</th>
                      <th className="py-2.5 px-3">Compensation</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {[...db.Bookings]
                      .sort((a, b) => a.dot_idb_priority_score - b.dot_idb_priority_score)
                      .map((b) => (
                        <tr
                          key={b.booking_id}
                          onClick={() => setSelectedIdbBooking(b.booking_id)}
                          className={`cursor-pointer transition ${
                            selectedIdbBooking === b.booking_id
                              ? 'bg-sky-50'
                              : 'hover:bg-slate-50'
                          }`}
                        >
                          <td className="py-2.5 px-3">
                            <input
                              type="radio"
                              name="idbSelect"
                              checked={selectedIdbBooking === b.booking_id}
                              onChange={() => setSelectedIdbBooking(b.booking_id)}
                            />
                          </td>
                          <td className="py-2.5 px-3 font-mono font-bold">{b.booking_id}</td>
                          <td className="py-2.5 px-3 font-semibold text-slate-900">
                            {b.passenger_name}
                          </td>
                          <td className="py-2.5 px-3">
                            {b.fare_class} • <span className="font-semibold">{b.loyalty_tier}</span>
                          </td>
                          <td className="py-2.5 px-3">
                            <span
                              className={`px-2 py-0.5 rounded font-mono font-bold ${
                                b.dot_idb_priority_score < 30
                                  ? 'bg-red-100 text-red-800'
                                  : 'bg-slate-200 text-slate-800'
                              }`}
                            >
                              {b.dot_idb_priority_score} / 100
                            </span>
                          </td>
                          <td className="py-2.5 px-3">
                            <span className="px-2 py-0.5 rounded bg-slate-100 border border-slate-300 font-mono font-semibold">
                              {b.status}
                            </span>
                          </td>
                          <td className="py-2.5 px-3 font-mono">
                            {b.voucher_issued
                              ? `$${b.voucher_amount} (${b.compensation_status})`
                              : '—'}
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>

              {/* Action Bar for Compensation & Rebooking */}
              <div className="mt-5 p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-4">
                {compEngineOutage ? (
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="text-xs font-bold text-amber-800 flex items-center gap-1.5">
                        <AlertTriangle className="w-4 h-4 text-amber-600" /> Manual DOT Compensation ($100–$1,550):
                      </span>
                      <input
                        type="number"
                        value={manualCompAmount}
                        onChange={(e) => setManualCompAmount(e.target.value)}
                        className="w-28 px-2.5 py-1.5 rounded border border-amber-400 bg-white text-xs font-mono font-bold"
                      />
                    </div>
                    {compValidationError && (
                      <p className="text-xs font-semibold text-red-600">{compValidationError}</p>
                    )}
                  </div>
                ) : (
                  <div className="text-xs text-slate-700">
                    <strong>Automated DOT Compensation Engine:</strong> Calculates $800 compensation + confirmed rebooking on SC-709 for selected passenger{' '}
                    <span className="font-mono font-bold">({selectedIdbBooking})</span>.
                  </div>
                )}

                <button
                  onClick={handleProcessIdbCompensation}
                  className="px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold shadow"
                >
                  2. Execute IDB Workflow for {selectedIdbBooking}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ==================================================================
            WORKFLOW D: FLIGHT OPS CONTROLLER (Capt. Elena Rostova)
            ================================================================== */}
        {currentUser.role === 'OPS_CONTROLLER' && (
          <div className="space-y-6">
            {/* Integrated Operations Dashboard (FR-11, Use Case 2.1, 2.2, 2.3) */}
            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-sky-600">
                    Must Have #11, #14, #17, #18 • Use Cases 2.1, 2.2 & 2.3
                  </span>
                  <h2 className="text-xl font-bold text-slate-900 mt-0.5">
                    Integrated Operations Dashboard & ACARS Stream Processor
                  </h2>
                </div>
              </div>

              {/* Interactive ACARS Message & Error Simulator (Use Case 2.3) */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                    ACARS Telemetry Ingestion & Validation Simulator (Use Case 2.3)
                  </span>
                  <span className="text-[11px] font-mono text-slate-500">
                    Processed IDs: {processedAcarsIds.join(', ')}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <input
                    type="text"
                    value={acarsMsgInput}
                    onChange={(e) => setAcarsMsgInput(e.target.value)}
                    className="flex-1 min-w-[240px] px-3 py-2 rounded-lg border border-slate-300 bg-white font-mono text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => handleProcessAcarsStream('VALID')}
                    className="px-3.5 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-bold shadow-sm"
                  >
                    Publish Valid Critical Alert (&lt;5s)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleProcessAcarsStream('CORRUPTED')}
                    className="px-3.5 py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold shadow-sm"
                  >
                    Simulate Corrupted Frame (Error #1)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleProcessAcarsStream('DUPLICATE')}
                    className="px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold shadow-sm"
                  >
                    Simulate Duplicate ID (Error #3)
                  </button>
                </div>
              </div>

              {/* Consolidated Aircraft + Gate + Crew Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {db.Flights.map((fl) => {
                  const assignedCrew = db.Crew_Assignments.filter(
                    (c) => c.flight_id === fl.flight_id
                  );
                  return (
                    <div
                      key={fl.flight_id}
                      className={`p-4 rounded-xl border ${
                        fl.acars_health.includes('CRITICAL')
                          ? 'bg-red-50/70 border-red-300'
                          : fl.status === 'DELAYED'
                          ? 'bg-amber-50/60 border-amber-300'
                          : 'bg-slate-50 border-slate-200'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono font-bold text-base text-slate-900">
                          {fl.flight_id}
                        </span>
                        <span
                          className={`text-[11px] font-bold px-2 py-0.5 rounded ${
                            fl.status === 'DELAYED'
                              ? 'bg-amber-200 text-amber-900'
                              : 'bg-emerald-200 text-emerald-900'
                          }`}
                        >
                          {fl.status}
                        </span>
                      </div>
                      <p className="text-xs font-semibold text-slate-700 mt-1">
                        {fl.route} • Gate {fl.gate} • {fl.departure}
                      </p>
                      <div className="mt-3 pt-2.5 border-t border-slate-200/80 space-y-1.5 text-xs">
                        <div className="flex justify-between">
                          <span className="text-slate-500">ACARS Health:</span>
                          <span
                            className={`font-mono font-bold ${
                              fl.acars_health.includes('CRITICAL')
                                ? 'text-red-700'
                                : fl.acars_health === 'WARNING'
                                ? 'text-amber-700'
                                : 'text-emerald-700'
                            }`}
                          >
                            {fl.acars_health}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">Load Factor:</span>
                          <span className="font-mono font-semibold">
                            {fl.booked}/{fl.capacity} Pax
                          </span>
                        </div>
                        <div className="text-slate-600 pt-1">
                          <span className="text-slate-500 block">Assigned Crew:</span>
                          {assignedCrew.length > 0 ? (
                            assignedCrew.map((c) => (
                              <div key={c.assignment_id} className="font-medium text-slate-800">
                                • {c.crew_name} ({c.duty_hours_logged}h duty)
                              </div>
                            ))
                          ) : (
                            <span className="italic text-slate-400">Standby / Unassigned</span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Active Airworthiness Alerts Queue (Use Case 2.2) */}
              <div className="pt-2">
                <h3 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-red-600" /> Active Airworthiness & Safety Alerts (&lt;5s SLA — NFR-16)
                </h3>
                <div className="space-y-2.5">
                  {db.Alerts.map((al) => (
                    <div
                      key={al.alert_id}
                      className={`p-3.5 rounded-xl border flex flex-wrap items-center justify-between gap-3 ${
                        al.acknowledged
                          ? 'bg-slate-50 border-slate-200 opacity-75'
                          : al.severity === 'CRITICAL'
                          ? 'bg-red-50 border-red-300'
                          : 'bg-amber-50 border-amber-300'
                      }`}
                    >
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-slate-900 text-white">
                            {al.alert_id}
                          </span>
                          <span className="font-mono text-[11px] px-1.5 py-0.5 rounded bg-slate-200 text-slate-800">
                            {al.acars_msg_id}
                          </span>
                          <span className="text-xs font-bold text-slate-800">
                            Flight {al.flight_id} • {al.source}
                          </span>
                          <span className="text-[11px] text-slate-500">{al.timestamp}</span>
                        </div>
                        <p className="text-xs font-medium text-slate-800">{al.message}</p>
                      </div>

                      {al.acknowledged ? (
                        <span className="text-xs font-bold text-emerald-700 flex items-center gap-1">
                          <CheckCircle className="w-4 h-4" /> Ack by {al.acknowledged_by}
                        </span>
                      ) : (
                        <button
                          onClick={() => handleAcknowledgeAlert(al.alert_id)}
                          className="px-3.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold"
                        >
                          Acknowledge & Log Alert
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==================================================================
            WORKFLOW B: CREW SCHEDULER (David Kim - Use Cases 3.2 & 3.3)
            ================================================================== */}
        {currentUser.role === 'CREW_SCHEDULER' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Crew Roster & FAA Part 117 Compliance Monitor */}
            <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-sky-600">
                  Must Have #19 & #20 • FAA 14 CFR Part 117 Compliance (Use Case 3.2)
                </span>
                <h2 className="text-lg font-bold text-slate-900 mt-0.5">
                  Crew Roster, Rest & Duty-Time Compliance Monitor
                </h2>
              </div>

              <div className="space-y-3">
                {db.Crew_Assignments.map((c) => {
                  const restCompliant = c.rest_hours_prior >= 10.0;
                  return (
                    <div
                      key={c.assignment_id}
                      className={`p-4 rounded-xl border ${
                        !restCompliant
                          ? 'bg-red-50/70 border-red-300'
                          : c.override_id
                          ? 'bg-sky-50/70 border-sky-300'
                          : 'bg-slate-50 border-slate-200'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <span className="font-bold text-sm text-slate-900">{c.crew_name}</span>
                          <span className="ml-2 font-mono text-xs text-slate-500">
                            ({c.crew_id} • v{c.version})
                          </span>
                        </div>
                        <span
                          className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                            restCompliant
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {restCompliant
                            ? 'PART 117 COMPLIANT'
                            : 'REST VIOLATION (<10h MIN)'}
                        </span>
                      </div>

                      <div className="grid grid-cols-3 gap-2 mt-3 text-xs">
                        <div>
                          <span className="text-slate-500 block">Assigned Flight</span>
                          <span className="font-mono font-bold text-slate-900">{c.flight_id}</span>
                        </div>
                        <div>
                          <span className="text-slate-500 block">Duty Logged / Max</span>
                          <span className="font-mono font-bold text-slate-900">
                            {c.duty_hours_logged}h / {c.max_duty_limit}h
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-500 block">Prior Rest (Min 10h)</span>
                          <span
                            className={`font-mono font-bold ${
                              restCompliant ? 'text-emerald-700' : 'text-red-700'
                            }`}
                          >
                            {c.rest_hours_prior}h
                          </span>
                        </div>
                      </div>

                      {c.override_id && (
                        <div className="mt-2 pt-2 border-t border-sky-200 text-[11px] font-mono text-sky-800">
                          Audit Record: {c.override_id} • Status: {c.status}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Manual Crew Schedule Override Form (Use Case 3.3) */}
            <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                Must Have #23 • Use Case 3.3 Manual Override
              </span>
              <h3 className="text-lg font-bold text-slate-900 mt-0.5">
                Manual Schedule Override
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Enforces input validation, optimistic concurrency checks, and FAA Part 117 rest rules before database commit.
              </p>

              <form onSubmit={handleManualCrewOverride} className="mt-4 space-y-3.5">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    1. Select Replacement Crew Member
                  </label>
                  <select
                    value={overrideCrewId}
                    onChange={(e) => setOverrideCrewId(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs font-medium"
                  >
                    {db.Crew_Assignments.map((c) => (
                      <option key={c.crew_id} value={c.crew_id}>
                        {c.crew_name} — Rest: {c.rest_hours_prior}h | Duty: {c.duty_hours_logged}h
                        {c.rest_hours_prior < 10 ? ' [NON-COMPLIANT]' : ' [COMPLIANT]'}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    2. Target Flight Assignment (+2.5h Duty)
                  </label>
                  <select
                    value={overrideFlightId}
                    onChange={(e) => setOverrideFlightId(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs font-medium"
                  >
                    {db.Flights.map((f) => (
                      <option key={f.flight_id} value={f.flight_id}>
                        {f.flight_id} ({f.route} • {f.departure})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    3. Override Reason Category
                  </label>
                  <select
                    value={overrideReasonCode}
                    onChange={(e) => setOverrideReasonCode(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs font-medium"
                  >
                    <option value="WEATHER_DELAY_RECOVERY">WEATHER_DELAY_RECOVERY</option>
                    <option value="DUTY_TIMEOUT_PREVENTION">DUTY_TIMEOUT_PREVENTION</option>
                    <option value="AIRCRAFT_SWAP_QUALIFICATION">AIRCRAFT_SWAP_QUALIFICATION</option>
                  </select>
                  {overrideFieldErrors.reasonCode && (
                    <p className="text-[11px] text-red-600 font-semibold mt-1">
                      {overrideFieldErrors.reasonCode}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    4. Mandatory Justification Note (Min 15 Characters)
                  </label>
                  <textarea
                    rows={2}
                    value={overrideReason}
                    onChange={(e) => setOverrideReason(e.target.value)}
                    placeholder="e.g., Replacing FO H. Lin on SC-402 due to ATC weather delay duty projection."
                    className={`w-full px-3 py-2 rounded-lg border text-xs focus:outline-none ${
                      overrideFieldErrors.reason
                        ? 'border-red-500 bg-red-50/40'
                        : 'border-slate-300 focus:border-sky-500'
                    }`}
                  />
                  {overrideFieldErrors.reason && (
                    <p className="text-[11px] text-red-600 font-semibold mt-1">
                      {overrideFieldErrors.reason}
                    </p>
                  )}
                </div>

                {/* Error Flow #3 Toggle */}
                <label className="flex items-center gap-2 p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-[11px] font-semibold text-amber-900 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={simulateConcurrentConflict}
                    onChange={(e) => setSimulateConcurrentConflict(e.target.checked)}
                  />
                  <span>Simulate Concurrent Schedule Edit (Use Case 3.3 Error #3)</span>
                </label>

                <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-[11px] text-slate-600">
                  <strong>Demo Guide:</strong> Select <em>FO Liam O'Connor (7.5h rest)</em> to test FAA Part 117 violation blocking, or <em>Capt. Maya Lin (14.0h rest)</em> to commit a valid override.
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow"
                >
                  Validate FAA Part 117 & Commit Override
                </button>
              </form>
            </div>
          </div>
        )}
      </main>

      {/* Persistent Relational Database & Audit Log Inspector Drawer */}
      <DatabaseInspectorDrawer
        db={db}
        isOpen={dbDrawerOpen}
        setIsOpen={setDbDrawerOpen}
        activeTab={activeDbTab}
        setActiveTab={setActiveDbTab}
        onReset={resetDatabase}
      />
    </div>
  );
}

// ============================================================================
// SUB-COMPONENT: PASSENGER PRIVACY CARD (Use Case 1.2)
// ============================================================================
function PassengerPrivacyCard({
  prefs,
  t,
  simulateDbFailure,
  setSimulateDbFailure,
  onSave
}) {
  const [sabreShare, setSabreShare] = useState(prefs?.share_itinerary_sabre_amadeus ?? true);
  const [autoRebook, setAutoRebook] = useState(prefs?.automated_rebooking ?? true);
  const [analytics, setAnalytics] = useState(prefs?.personalization_analytics ?? false);
  const [marketing, setMarketing] = useState(prefs?.partner_marketing ?? false);

  useEffect(() => {
    if (prefs) {
      setSabreShare(prefs.share_itinerary_sabre_amadeus);
      setAutoRebook(prefs.automated_rebooking);
      setAnalytics(prefs.personalization_analytics);
      setMarketing(prefs.partner_marketing);
    }
  }, [prefs]);

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
      <div>
        <h3 className="font-bold text-slate-900 flex items-center gap-2">
          <Lock className="w-5 h-5 text-indigo-600" /> {t.privacyTitle}
        </h3>
        <p className="text-xs text-slate-500 mt-0.5">{t.privacySub}</p>
      </div>

      <div className="space-y-2.5 text-xs">
        <label className="flex items-center justify-between p-3 rounded-lg bg-slate-50 border border-slate-200 cursor-pointer">
          <span className="font-medium text-slate-800 pr-3">{t.opShare}</span>
          <input
            type="checkbox"
            checked={sabreShare}
            onChange={(e) => setSabreShare(e.target.checked)}
            className="w-4 h-4 text-sky-600 rounded"
          />
        </label>

        <label className="flex items-center justify-between p-3 rounded-lg bg-slate-50 border border-slate-200 cursor-pointer">
          <span className="font-medium text-slate-800 pr-3">{t.autoRebook}</span>
          <input
            type="checkbox"
            checked={autoRebook}
            onChange={(e) => setAutoRebook(e.target.checked)}
            className="w-4 h-4 text-sky-600 rounded"
          />
        </label>

        <label className="flex items-center justify-between p-3 rounded-lg bg-slate-50 border border-slate-200 cursor-pointer">
          <span className="font-medium text-slate-800 pr-3">{t.analytics}</span>
          <input
            type="checkbox"
            checked={analytics}
            onChange={(e) => setAnalytics(e.target.checked)}
            className="w-4 h-4 text-sky-600 rounded"
          />
        </label>

        <label className="flex items-center justify-between p-3 rounded-lg bg-slate-50 border border-slate-200 cursor-pointer">
          <span className="font-medium text-slate-800 pr-3">{t.marketing}</span>
          <input
            type="checkbox"
            checked={marketing}
            onChange={(e) => setMarketing(e.target.checked)}
            className="w-4 h-4 text-sky-600 rounded"
          />
        </label>
      </div>

      {/* Error Flow #2 Test Toggle */}
      <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
        <label className="flex items-center gap-2 text-[11px] font-semibold text-amber-800 bg-amber-50 px-2.5 py-1.5 rounded border border-amber-200 cursor-pointer">
          <input
            type="checkbox"
            checked={simulateDbFailure}
            onChange={(e) => setSimulateDbFailure(e.target.checked)}
          />
          <span>Simulate Data Store Write Failure (Use Case 1.2 Error #2)</span>
        </label>
        <span className="text-[11px] font-mono text-slate-400">
          Updated: {prefs?.last_updated}
        </span>
      </div>

      <button
        type="button"
        onClick={() =>
          onSave({
            share_itinerary_sabre_amadeus: sabreShare,
            automated_rebooking: autoRebook,
            personalization_analytics: analytics,
            partner_marketing: marketing
          })
        }
        className="w-full py-2.5 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow"
      >
        {t.savePrefs}
      </button>
    </div>
  );
}

// ============================================================================
// SUB-COMPONENT: LIVE RELATIONAL DATABASE & AUDIT LOG INSPECTOR
// ============================================================================
function DatabaseInspectorDrawer({
  db,
  isOpen,
  setIsOpen,
  activeTab,
  setActiveTab,
  onReset
}) {
  const tableNames = [
    'Audit_Logs',
    'Users',
    'Flights',
    'Bookings',
    'Crew_Assignments',
    'Privacy_Preferences',
    'Alerts'
  ];

  const rows = db[activeTab] || [];

  return (
    <section className="bg-[#07111F] text-slate-200 border-t-2 border-sky-600/80 shadow-2xl">
      {/* Drawer Header Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Database className="w-4 h-4 text-sky-400" />
          <span className="text-xs font-bold uppercase tracking-wider text-white">
            Live Relational Database & Security Audit Log Inspector (Section 5 ACID Store)
          </span>
          <span className="hidden sm:inline-block text-[11px] font-mono px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800">
            localStorage Synced • {db.Audit_Logs.length} Audit Events
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onReset}
            className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-xs text-amber-300 border border-slate-700 flex items-center gap-1"
          >
            <RotateCcw className="w-3 h-3" /> Reset Demo Database
          </button>
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="px-3 py-1 rounded bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold flex items-center gap-1"
          >
            {isOpen ? (
              <>
                Collapse <ChevronDown className="w-3.5 h-3.5" />
              </>
            ) : (
              <>
                Inspect Tables <ChevronUp className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </div>
      </div>

      {/* Expandable Table & Audit Feed Body */}
      {isOpen && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pb-5 pt-2 border-t border-slate-800 space-y-3">
          {/* Table Selector Tabs */}
          <div className="flex flex-wrap gap-1.5">
            {tableNames.map((tbl) => (
              <button
                key={tbl}
                onClick={() => setActiveTab(tbl)}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold transition ${
                  activeTab === tbl
                    ? 'bg-sky-600 text-white'
                    : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
                }`}
              >
                {tbl} ({(db[tbl] || []).length})
              </button>
            ))}
          </div>

          {/* Live SQL-Like Table Output */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-x-auto max-h-64">
            {rows.length === 0 ? (
              <div className="p-4 text-xs text-slate-500 font-mono">0 rows in {activeTab}</div>
            ) : (
              <table className="w-full text-left border-collapse text-[11px] font-mono">
                <thead className="bg-slate-900 text-slate-400 sticky top-0 border-b border-slate-800">
                  <tr>
                    {Object.keys(rows[0])
                      .filter((k) => k !== 'password' && k !== 'mfa_code' && k !== 'permissions')
                      .map((col) => (
                        <th key={col} className="py-2 px-3 uppercase whitespace-nowrap">
                          {col}
                        </th>
                      ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80">
                  {rows.map((row, idx) => (
                    <tr key={idx} className="hover:bg-slate-900/70">
                      {Object.entries(row)
                        .filter(([k]) => k !== 'password' && k !== 'mfa_code' && k !== 'permissions')
                        .map(([k, val]) => (
                          <td
                            key={k}
                            className="py-2 px-3 whitespace-nowrap max-w-md truncate text-slate-300"
                            title={String(val)}
                          >
                            {typeof val === 'boolean' ? (
                              <span
                                className={`px-1.5 py-0.5 rounded font-bold ${
                                  val
                                    ? 'bg-emerald-950 text-emerald-300'
                                    : 'bg-red-950 text-red-300'
                                }`}
                              >
                                {String(val)}
                              </span>
                            ) : k === 'outcome' ? (
                              <span
                                className={`px-1.5 py-0.5 rounded font-bold ${
                                  val === 'SUCCESS'
                                    ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                                    : val === 'VALIDATION_ERROR'
                                    ? 'bg-red-950 text-red-300 border border-red-800'
                                    : val === 'SYSTEM_ERROR_HANDLED'
                                    ? 'bg-amber-950 text-amber-300 border border-amber-800'
                                    : 'bg-purple-950 text-purple-300 border border-purple-800'
                                }`}
                              >
                                {String(val)}
                              </span>
                            ) : Array.isArray(val) ? (
                              val.join(', ')
                            ) : (
                              String(val ?? 'NULL')
                            )}
                          </td>
                        ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}
    </section>
  );
}