import {
  Armchair,
  Lightbulb,
  Package,
  PartyPopper,
  Snowflake,
  Speaker,
  Table,
  Tent,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import type { CategoryCode } from './types';

export interface CategoryMeta {
  code: CategoryCode;
  label: string;
  plural: string;
  description: string;
  icon: LucideIcon;
  /** Typical daily price per unit in RWF, used by the Event Check estimate only. */
  typicalPrice: number;
}

export const CATEGORIES: CategoryMeta[] = [
  {
    code: 'CHAIRS',
    label: 'Chairs',
    plural: 'Chairs & seating',
    description: 'Plastic, banquet, chiavari and VIP seating',
    icon: Armchair,
    typicalPrice: 300,
  },
  {
    code: 'TABLES',
    label: 'Tables',
    plural: 'Tables',
    description: 'Round, buffet and cocktail tables',
    icon: Table,
    typicalPrice: 2500,
  },
  {
    code: 'TENTS',
    label: 'Tents',
    plural: 'Tents & canopies',
    description: 'Pagoda, marquee and gazebo tents',
    icon: Tent,
    typicalPrice: 60000,
  },
  {
    code: 'SPEAKERS',
    label: 'Sound',
    plural: 'Sound & audio',
    description: 'PA systems, microphones and DJ gear',
    icon: Speaker,
    typicalPrice: 40000,
  },
  {
    code: 'LIGHTS',
    label: 'Lighting',
    plural: 'Lighting & stage',
    description: 'Wash lights, fairy lights and effects',
    icon: Lightbulb,
    typicalPrice: 15000,
  },
  {
    code: 'COOLERS',
    label: 'Catering',
    plural: 'Coolers & catering',
    description: 'Chafing dishes, coolers and warmers',
    icon: Snowflake,
    typicalPrice: 8000,
  },
  {
    code: 'GENERATORS',
    label: 'Power',
    plural: 'Power & generators',
    description: 'Silent generators and extension reels',
    icon: Zap,
    typicalPrice: 35000,
  },
  {
    code: 'DECORATIONS',
    label: 'Decor',
    plural: 'Decor & backdrops',
    description: 'Backdrops, arches, carpets and centrepieces',
    icon: PartyPopper,
    typicalPrice: 20000,
  },
  {
    code: 'OTHER',
    label: 'Other',
    plural: 'Other supplies',
    description: 'Everything else an event needs',
    icon: Package,
    typicalPrice: 5000,
  },
];

const byCode = Object.fromEntries(CATEGORIES.map((c) => [c.code, c])) as Record<CategoryCode, CategoryMeta>;

export function category(code?: string | null): CategoryMeta {
  return byCode[(code ?? 'OTHER') as CategoryCode] ?? byCode.OTHER;
}
