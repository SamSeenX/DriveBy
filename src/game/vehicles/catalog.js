import { createTrailCubMesh } from './trailcub.js';
import { createHighlandMesh } from './highland.js';
import { createNomadMesh } from './nomad.js';

/**
 * Vehicle catalog with trademark-safe imaginary names and tuned 4x4 geometry.
 */
export const VEHICLES = [
  {
    id: 'trailcub',
    name: 'TrailCub 2D',
    subtitle: 'Short-Wheelbase Rock Crawler',
    badge: '2-Door · Agile',
    chassisHalf: [0.95, 0.38, 2.05],
    trackX: 0.98,
    frontZ: -1.38,
    rearZ: 1.32,
    wheelRadius: 0.46,
    wheelWidth: 0.35,
    rimColor: '#cbd5e1',
    suspensionRest: 0.54,
    stiffness: 28,
    createMesh: createTrailCubMesh
  },
  {
    id: 'highland',
    name: 'Highland 110',
    subtitle: 'British Expedition 4x4',
    badge: '4-Door · Long Travel',
    chassisHalf: [0.96, 0.38, 2.3],
    trackX: 0.98,
    frontZ: -1.62,
    rearZ: 1.62,
    wheelRadius: 0.46,
    wheelWidth: 0.34,
    rimColor: '#f8fafc',
    suspensionRest: 0.56,
    stiffness: 30,
    createMesh: createHighlandMesh
  },
  {
    id: 'nomad',
    name: 'Nomad 250',
    subtitle: 'Heritage Desert Trail SUV',
    badge: '4-Door · Balanced',
    chassisHalf: [0.97, 0.38, 2.28],
    trackX: 1.0,
    frontZ: -1.6,
    rearZ: 1.6,
    wheelRadius: 0.46,
    wheelWidth: 0.36,
    rimColor: '#94a3b8',
    suspensionRest: 0.55,
    stiffness: 29,
    createMesh: createNomadMesh
  }
];
