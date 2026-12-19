// Every page on the site. Paths are relative to the base URL (no leading slash).
export const designedPages = [
  { path: '', ref: 'BrandStones' },
  { path: 'relationship-lab/', ref: 'RelationshipLab' },
  { path: 'relationship-lab/partnership/', ref: 'LabPartnership' },
  { path: 'relationship-lab/reconnection/', ref: 'LabReconnection' },
  { path: 'relationship-lab/family/', ref: 'LabFamily' },
  { path: 'relationship-lab/parenting/', ref: 'LabParenting' },
  { path: 'relationship-lab/leadership/', ref: 'LabLeadership' },
  { path: 'relationship-lab/connection/', ref: 'LabConnection' },
  { path: 'reset-suites/', ref: 'ResetSuites' },
  { path: 'reset-suites/energy/', ref: 'SuiteEnergy' },
  { path: 'reset-suites/grounding/', ref: 'SuiteGrounding' },
  { path: 'reset-suites/vagus/', ref: 'SuiteVagus' },
  { path: 'reset-suites/sound/', ref: 'SuiteSound' },
  { path: 'team/virginia-corbett/', ref: 'TeamVirginiaCorbett' },
  { path: 'team/anna-edwards/', ref: 'TeamAnnaEdwards' },
  { path: 'team/ginneene-barone/', ref: 'TeamGinneeneBarone' },
  { path: 'team/lindsay-deiley/', ref: 'TeamLindsayDeiley' },
  { path: 'team/victoria-kunselman/', ref: 'TeamVictoriaKunselman' },
  { path: 'team/jamie-schlier/', ref: 'TeamJamieSchlier' },
];

export const otherPages: string[] = [
  'therapy/anxiety/',
  'therapy/depression/',
  'therapy/trauma/',
  'therapy/grief/',
  'therapy/adhd/',
  'styleguide/',
  '404.html',
];

export const allPages = [...designedPages.map((p) => p.path), ...otherPages];
