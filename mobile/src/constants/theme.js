// ── Exact colors from SVG design files ───────────────────────────────────────
export const Colors = {
  // Backgrounds
  pageBg: '#F8FAFC',       // Screen background (from SVGs)
  surface: '#FAFAFA',      // Card/input surface
  surfaceWhite: '#FFFFFF', // Pure white cards

  // Brand
  primary: '#0F2139',      // Dark navy (dominant text/brand)
  primaryMid: '#113362',   // Header gradient dark navy
  accent: '#F07024',       // Orange CTA
  accentGradStart: '#F16817',
  accentGradEnd: '#F27E38',

  // Text
  textPrimary: '#0F2139',   // Main text (dark navy)
  textBody: '#191C1E',      // Body text
  textSecondary: '#434654', // Secondary text
  textMuted: '#737373',     // Muted / placeholder
  textLight: '#A3A3A3',     // Very light text
  textDisabled: '#E0E3E5',  // Disabled / inactive

  // Borders / Lines
  border: '#C5CBD3',       // Input border
  borderLight: '#EDF1F3',  // Subtle card border
  borderFaint: '#EFF0F6',  // Very subtle border

  // Status
  success: '#2E7D32',
  successBg: '#E8F5E9',
  warning: '#E65100',
  warningBg: '#FFF3E0',
  error: '#D93025',
  errorBg: '#FFEBEE',

  // Calendar
  calSelected: '#0F2139',
  calAvailable: '#0F2139',
  calAvailableBg: '#E8F0FE',
};

export const STATUS_COLORS = {
  confirmed: { bg: '#E8F5E9', text: '#2E7D32', border: '#0F2139' },
  pending:   { bg: '#FFF3E0', text: '#E65100', border: '#F07024' },
  cancelled: { bg: '#FFEBEE', text: '#C62828', border: '#D93025' },
  completed: { bg: '#E3F2FD', text: '#1565C0', border: '#1565C0' },
};

export const STATUS_LABELS = {
  confirmed: 'CONFIRMÉ',
  pending:   'EN ATTENTE',
  cancelled: 'ANNULÉ',
  completed: 'TERMINÉ',
};

export const TIME_SLOTS = [
  '09:00', '09:30',
  '10:00', '10:30',
  '12:00', '12:30',
  '14:00', '14:30',
  '16:00', '17:30',
];

export const MONTHS_FR = [
  'Janvier','Février','Mars','Avril','Mai','Juin',
  'Juillet','Août','Septembre','Octobre','Novembre','Décembre',
];
export const MONTHS_SHORT_FR = [
  'JAN','FÉV','MARS','AVR','MAI','JUIN',
  'JUIL','AOÛT','SEPT','OCT','NOV','DÉC',
];
export const DAYS_FR = ['LUN','MAR','MER','JEU','VEN','SAM','DIM'];
