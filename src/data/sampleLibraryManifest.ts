/**
 * Separate Commercial Sample-Library Architecture (Non-Procedural Foley).
 * Real-world recordings (human voices, animals, authentic acoustic foley)
 * are never faked with procedural noise; they belong to this verified
 * commercial-licence manifest system.
 */
export interface LicensedSampleAsset {
  id: string;
  name: string;
  description: string;
  tags: string[];
  duration: number;
  category: 'foley';
  source: string;
  sourceUrl: string;
  licenseType: 'CC0' | 'Commercial Royalty-Free' | 'CC-BY-4.0';
  attributionRequired: boolean;
  attributionText?: string;
  verifiedCommercialUse: boolean;
  localUrl: string;
}

const BASE = import.meta.env?.BASE_URL ?? '/';
const foleyPath = (file: string) => `${BASE.endsWith('/') ? BASE : `${BASE}/`}samples/foley/${file}`;

export const LICENSED_FOLEY_MANIFEST: LicensedSampleAsset[] = [
  {
    id: 'fs-104183',
    name: 'Punch Impact',
    description: 'Single heavy punch impact sound effect.',
    tags: ['boom', 'jab', 'punch', 'impact', 'foley'],
    duration: 1.19,
    category: 'foley',
    source: 'Lots of Sounds (CC0 Sample Collection)',
    sourceUrl: 'https://github.com/lotsofsounds/free-sound-effects-api',
    licenseType: 'CC0',
    attributionRequired: false,
    verifiedCommercialUse: true,
    localUrl: foleyPath('fs-104183.mp3'),
  },
  {
    id: 'fs-15419',
    name: 'Interior Door Opening',
    description: 'Large interior door with metal doorknob opening at normal pace.',
    tags: ['door', 'interior', 'open', 'foley'],
    duration: 1.79,
    category: 'foley',
    source: 'Lots of Sounds (CC0 Sample Collection)',
    sourceUrl: 'https://github.com/lotsofsounds/free-sound-effects-api',
    licenseType: 'CC0',
    attributionRequired: false,
    verifiedCommercialUse: true,
    localUrl: foleyPath('fs-15419.mp3'),
  },
  {
    id: 'fs-162493',
    name: 'Vinyl Rewind Stop',
    description: 'DJ vinyl rewind and stop effect building tension before a drop.',
    tags: ['disc', 'dj', 'rewind', 'vinyl', 'foley'],
    duration: 2.68,
    category: 'foley',
    source: 'Lots of Sounds (CC0 Sample Collection)',
    sourceUrl: 'https://github.com/lotsofsounds/free-sound-effects-api',
    licenseType: 'CC0',
    attributionRequired: false,
    verifiedCommercialUse: true,
    localUrl: foleyPath('fs-162493.mp3'),
  },
  {
    id: 'fs-378394',
    name: 'School Bell Ring',
    description: 'Acoustic metallic school bell ringing loudly.',
    tags: ['bell', 'ring', 'school', 'foley'],
    duration: 3.68,
    category: 'foley',
    source: 'Lots of Sounds (CC0 Sample Collection)',
    sourceUrl: 'https://github.com/lotsofsounds/free-sound-effects-api',
    licenseType: 'CC0',
    attributionRequired: false,
    verifiedCommercialUse: true,
    localUrl: foleyPath('fs-378394.mp3'),
  },
  {
    id: 'fs-387978',
    name: 'Birds Singing Spring',
    description: 'Real field recording of birds singing on a pleasant spring day.',
    tags: ['birds', 'singing', 'spring', 'nature', 'foley'],
    duration: 26.06,
    category: 'foley',
    source: 'Lots of Sounds (CC0 Sample Collection)',
    sourceUrl: 'https://github.com/lotsofsounds/free-sound-effects-api',
    licenseType: 'CC0',
    attributionRequired: false,
    verifiedCommercialUse: true,
    localUrl: foleyPath('fs-387978.mp3'),
  },
  {
    id: 'fs-70938',
    name: 'Short Police Siren',
    description: 'Brief police siren burst as if the manual button was pressed for a second.',
    tags: ['police', 'siren', 'city', 'foley'],
    duration: 4.32,
    category: 'foley',
    source: 'Lots of Sounds (CC0 Sample Collection)',
    sourceUrl: 'https://github.com/lotsofsounds/free-sound-effects-api',
    licenseType: 'CC0',
    attributionRequired: false,
    verifiedCommercialUse: true,
    localUrl: foleyPath('fs-70938.mp3'),
  },
];

export const FOLEY_LIBRARY_POLICY =
  'Realistic acoustic foley, human voice recordings, and animal sounds use verified CC0 1.0 commercial-use recordings stored separately from procedural presets. No synthetic noise is mislabelled as a real acoustic recording.';
