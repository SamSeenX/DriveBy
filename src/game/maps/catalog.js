import { createProvingGround } from './proving-ground.js';
import { createForestPeaks } from './forest-peaks.js';
import { createMetroCity } from './metro-city.js';

export const MAPS = [
  {
    id: 'proving',
    name: 'Proving Ground',
    badge: 'Flat · Obstacles',
    comingSoon: false,
    skyColor: '#cde7ff',
    build: createProvingGround
  },
  {
    id: 'forest',
    name: 'PinePeak Forest',
    badge: 'Hills & Trees',
    comingSoon: false,
    skyColor: '#d4ecff',
    build: createForestPeaks
  },
  {
    id: 'city',
    name: 'Metro Grid',
    badge: 'Coming Soon',
    comingSoon: true,
    skyColor: '#dbeafe',
    build: createMetroCity
  }
];
