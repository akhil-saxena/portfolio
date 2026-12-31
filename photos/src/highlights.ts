import manifest from '@data/portfolio_images.json';

export const ROWS: readonly (readonly string[])[] = [
  ['architecture-intothemist', 'architecture-hawamahaldaytime'],
  ['wildlife-kingfisher', 'wildlife-deerinsight'],
  ['architecture-tunnelvision', 'architecture-eiffeljpg'],
  ['landscape-acrossthetrees', 'landscape-hillsandgreens', 'landscape-shipsunset'],
  ['landscape-watertexture'],
  ['portraits-portraitpatrikagate1', 'portraits-whitedresshalf', 'architecture-citypalacegate'],
  ['architecture-singapore', 'architecture-redbuilding'],
  ['still-life-lightscameraart', 'still-life-davidjpg'],
  ['architecture-pigeonatumaidbhawan', 'landscape-fairwayreflections'],
  ['wildlife-gentlegiants'],
  ['wildlife-starfish', 'landscape-naturewaterfall'],
  ['landscape-lonetree', 'landscape-plane'],
];

export type Photo = (typeof manifest)[number] & { place?: string };

const PLACES: Record<string, string> = {
  'architecture-hawamahaldaytime': 'Jaipur, India',
  'architecture-citypalacegate': 'Jaipur, India',
  'architecture-citypalacewide': 'Jaipur, India',
  'portraits-portraitpatrikagate1': 'Jaipur, India',
  'architecture-pigeonatumaidbhawan': 'Jodhpur, India',
  'architecture-templemahabalipuram': 'Mahabalipuram, India',
  'architecture-singapore': 'Singapore',
  'architecture-singaporesentosa': 'Singapore',
  'architecture-singaporeflyer': 'Singapore',
  'architecture-eiffeljpg': 'Paris, France',
  'architecture-parismuseum': 'Paris, France',
  'architecture-hauntedmansionjpg': 'Paris, France',
  'still-life-disneylandwalle': 'Paris, France',
  'still-life-davidjpg': 'Florence, Italy',
  'architecture-europepalacejpg': 'Munich, Germany',
  'landscape-naturewaterfall': 'Schaffhausen, Switzerland',
  'wildlife-gentlegiants': 'Yala, Sri Lanka',
  'architecture-intothemist': 'Engelberg, Switzerland',
  'landscape-watertexture': 'Indian Ocean',
  'landscape-hillsandgreens': 'Jaipur, India',
  'landscape-acrossthetrees': 'Jaipur, India',
  'landscape-naturehills': 'Jaipur, India',
  'landscape-shipsunset': 'Singapore',
  'wildlife-deerinsight': 'Bharatpur, India',
  'wildlife-kingfisher': 'Bharatpur, India',
  'portraits-whitedresshalf': 'Chennai, India',
  'wildlife-starfish': 'Pondicherry, India',
};

const withPlaces: Photo[] = (manifest as Photo[]).map((photo) => (PLACES[photo.id] ? ({ ...photo, place: PLACES[photo.id] } as Photo) : photo));
const byId = new Map<string, Photo>(withPlaces.map((photo) => [photo.id, photo]));

function need(id: string): Photo {
  const photo = byId.get(id);
  if (!photo) throw new Error(`highlights: ${JSON.stringify(id)} is not in the manifest.`);
  return photo;
}

export const rows: readonly (readonly Photo[])[] = ROWS.map((row) => row.map(need));
export const sequence: readonly Photo[] = rows.flat();

export function slugOf(photo: Photo): string {
  return photo.id.slice(photo.category.length + 1);
}

export function hrefOf(photo: Photo): string {
  return `/${slugOf(photo)}`;
}

export const ratioOf = (photo: Photo): number => photo.dimensions.width / photo.dimensions.height;

export const all: readonly Photo[] = [...withPlaces].sort((a, b) => a.order - b.order);

export const COVER_IDS: readonly string[] = [
  'wildlife-gentlegiants',
  'landscape-watertexture',
  'wildlife-deerinsight',
  'architecture-eiffeljpg',
  'landscape-acrossthetrees',
];
export const covers: readonly Photo[] = COVER_IDS.map(need);

export const captionOf = (photo: Photo): string =>
  photo.place ? `${photo.title} · ${photo.place}` : photo.title;

export const ordered: readonly Photo[] = [
  ...sequence,
  ...all.filter((photo) => !sequence.includes(photo)),
];

export const SETS = [
  {
    slug: 'up',
    title: 'Looking up',
    lede: 'Buildings, statues and sky, from underneath.',
    ids: [
      'architecture-hawamahaldaytime',
      'architecture-citypalacegate',
      'architecture-singapore',
      'architecture-pigeonatumaidbhawan',
      'still-life-davidjpg',
      'architecture-intothemist',
      'architecture-eiffeljpg',
    ],
  },
  {
    slug: 'out',
    title: 'Looking out',
    lede: 'Hills, water and long views.',
    ids: [
      'landscape-watertexture',
      'landscape-hillsandgreens',
      'landscape-acrossthetrees',
      'landscape-naturehills',
      'landscape-shipsunset',
    ],
  },
  {
    slug: 'closely',
    title: 'Looking closely',
    lede: 'Animals, people and small things.',
    ids: [
      'wildlife-gentlegiants',
      'wildlife-deerinsight',
      'wildlife-kingfisher',
      'portraits-portraitpatrikagate1',
      'portraits-whitedresshalf',
      'wildlife-starfish',
    ],
  },
] as const;

export const sets = SETS.map((set) => ({ ...set, photos: set.ids.map(need) }));

export const pad = (n: number): string => String(n).padStart(2, '0');

export function rowsFor(photos: readonly Photo[]): Photo[][] {
  const out: Photo[][] = [];
  let row: Photo[] = [];
  let sum = 0;
  for (const photo of photos) {
    row.push(photo);
    sum += ratioOf(photo);
    if (sum >= 2.1) {
      out.push(row);
      row = [];
      sum = 0;
    }
  }
  if (row.length > 0) out.push(row);
  return out;
}

export const PORTRAIT_COVER_IDS: readonly string[] = [
  'architecture-hawamahaldaytime',
  'portraits-portraitpatrikagate1',
  'architecture-pigeonatumaidbhawan',
  'architecture-citypalacegate',
  'portraits-whitedresshalf',
];
export const portraitCovers: readonly Photo[] = PORTRAIT_COVER_IDS.map(need);
