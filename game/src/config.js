// The lake's catalogue: every species, spot, rod, line and lure, plus the
// palettes the sky and water wear at each hour. Pure data, no behaviour.

export const VIEW = { width: 1280, height: 720, waterline: 452 };

// Hours run 5 (first light) to 23 (deep night); one cast costs a slice.
export const PHASES = [
  { id: 'dawn',   name: 'Dawn',       from: 5,    sky: ['#f7c98b', '#f2e3c2', '#bcd8dd'], sun: '#ffdf9e', sunY: 392, water: ['#4d8a96', '#26586b'], hill: '#5d7d74', glow: 0.55 },
  { id: 'day',    name: 'Midday',     from: 9,    sky: ['#7ec3e8', '#c4e6f2', '#eef7ee'], sun: '#fff3c4', sunY: 120, water: ['#3f9db4', '#1d6a86'], hill: '#4e7d63', glow: 0.0 },
  { id: 'golden', name: 'Golden hour', from: 16.5, sky: ['#f6a45c', '#f8cf8e', '#cfe0d8'], sun: '#ffd27a', sunY: 372, water: ['#4a8b93', '#24586a'], hill: '#59755f', glow: 0.75 },
  { id: 'dusk',   name: 'Dusk',       from: 19,   sky: ['#5a4a7d', '#c96f5e', '#e8a06a'], sun: '#ff9d5c', sunY: 438, water: ['#33566e', '#17334a'], hill: '#3c4a58', glow: 1.0 },
  { id: 'night',  name: 'Night',      from: 21,   sky: ['#0d1830', '#1d2f4d', '#33506b'], sun: '#e8eef7', sunY: 110, water: ['#1d3d55', '#0d2438'], hill: '#22303e', glow: 1.0 },
];

export function phaseForHour(hour) {
  let current = PHASES[0];
  for (const phase of PHASES) if (hour >= phase.from) current = phase;
  return current;
}

// Fish art is parametric: body depth, snout, tail fork, fin placement,
// pattern and palette make each species read as itself in the water.
export const SPECIES = {
  dace:     { name: 'Copper Dace',      latin: 'leuciscus cuprum',  minKg: 0.08, maxKg: 0.45, price: 14,  fight: 0.25, depth: 0.30, snout: 0.35, tail: 0.45, pattern: 'scales', back: '#8a6a3f', belly: '#e8d9b0', fin: '#c98d4b', stripe: '#b57e3e', likes: ['worm', 'fly'] },
  perch:    { name: 'Sunperch',         latin: 'perca solaris',     minKg: 0.2,  maxKg: 1.1,  price: 22,  fight: 0.45, depth: 0.42, snout: 0.3,  tail: 0.4,  pattern: 'bars',   back: '#5d7a35', belly: '#f0df9e', fin: '#e07b39', stripe: '#33491e', likes: ['worm', 'spoon'] },
  goby:     { name: 'Pebble Goby',      latin: 'gobius saxum',      minKg: 0.05, maxKg: 0.3,  price: 11,  fight: 0.18, depth: 0.34, snout: 0.55, tail: 0.3,  pattern: 'spots',  back: '#6b6250', belly: '#cfc4a4', fin: '#8d8271', stripe: '#4a4234', likes: ['worm', 'jig'] },
  trout:    { name: 'Ember Trout',      latin: 'salmo favilla',     minKg: 0.4,  maxKg: 2.4,  price: 46,  fight: 0.8,  depth: 0.34, snout: 0.42, tail: 0.55, pattern: 'spots',  back: '#4e6e5e', belly: '#f2e3c8', fin: '#c96a4a', stripe: '#d97742', likes: ['fly', 'spoon'] },
  bass:     { name: 'Bramble Bass',     latin: 'micropterus rubus', minKg: 0.5,  maxKg: 3.2,  price: 52,  fight: 0.95, depth: 0.44, snout: 0.5,  tail: 0.5,  pattern: 'band',   back: '#47663c', belly: '#e6e3bd', fin: '#5d7a45', stripe: '#2e4a28', likes: ['spoon', 'jig'] },
  pike:     { name: 'Reed Pike',        latin: 'esox arundo',       minKg: 0.8,  maxKg: 5.5,  price: 68,  fight: 1.15, depth: 0.26, snout: 0.95, tail: 0.5,  pattern: 'spots',  back: '#55663a', belly: '#e9e4c0', fin: '#7a8a4d', stripe: '#d8dc9e', likes: ['spoon', 'jig'] },
  catfish:  { name: 'Mudwhisker',       latin: 'silurus limus',     minKg: 1.0,  maxKg: 7.0,  price: 74,  fight: 1.25, depth: 0.36, snout: 0.7,  tail: 0.35, pattern: 'plain',  back: '#4c4a52', belly: '#b9b3a4', fin: '#5d5a66', stripe: '#33313b', whiskers: true, likes: ['worm', 'jig'] },
  eel:      { name: 'Moonlit Eel',      latin: 'anguilla lunae',    minKg: 0.4,  maxKg: 2.0,  price: 88,  fight: 1.0,  depth: 0.16, snout: 0.6,  tail: 0.2,  pattern: 'plain',  back: '#3d5a63', belly: '#cfe0d8', fin: '#51707a', stripe: '#2a4048', eel: true, likes: ['glow', 'worm'] },
  koi:      { name: 'Lantern Koi',      latin: 'cyprinus lucerna',  minKg: 0.6,  maxKg: 3.0,  price: 160, fight: 0.7,  depth: 0.4,  snout: 0.45, tail: 0.7,  pattern: 'patches', back: '#f2ede0', belly: '#fbf7ea', fin: '#e8b04b', stripe: '#d96a35', likes: ['fly', 'glow'] },
  sturgeon: { name: 'Old Granite',      latin: 'acipenser saxum',   minKg: 4.0,  maxKg: 14.0, price: 320, fight: 1.7,  depth: 0.3,  snout: 1.0,  tail: 0.8,  pattern: 'plates', back: '#5a6068', belly: '#d5d8d2', fin: '#454b52', stripe: '#394047', likes: ['jig', 'glow'] },
};

// Each spot has its own water: depth changes how a lure sinks and how far
// a fish can run, snags punish slack line, and the species table is what
// actually lives there at each hour.
export const SPOTS = [
  {
    id: 'pier', name: 'Kestrel Pier', cost: 0, depthM: 3, snag: 0.05,
    blurb: 'Old planks, kind water. Perch at first light.',
    table: { dawn: [['perch', 5], ['dace', 4], ['goby', 2]], day: [['dace', 5], ['perch', 3], ['goby', 3]], golden: [['perch', 5], ['trout', 2], ['dace', 3]], dusk: [['perch', 3], ['catfish', 2], ['dace', 2]], night: [['catfish', 3], ['eel', 1], ['goby', 2]] },
  },
  {
    id: 'marsh', name: 'Reedmarsh Bend', cost: 120, depthM: 2, snag: 0.16,
    blurb: 'Shallow and weedy. Pike haunt the reed edge.',
    table: { dawn: [['pike', 3], ['perch', 4], ['dace', 3]], day: [['bass', 3], ['perch', 3], ['goby', 2]], golden: [['pike', 4], ['bass', 3], ['trout', 1]], dusk: [['pike', 3], ['catfish', 3], ['bass', 2]], night: [['catfish', 4], ['eel', 2], ['pike', 1]] },
  },
  {
    id: 'rocks', name: 'Lantern Rocks', cost: 300, depthM: 6, snag: 0.1,
    blurb: 'Cold, clear and deep. Trout rise at golden hour.',
    table: { dawn: [['trout', 5], ['dace', 2], ['perch', 2]], day: [['trout', 3], ['bass', 2], ['dace', 3]], golden: [['trout', 6], ['koi', 1], ['bass', 2]], dusk: [['koi', 2], ['trout', 3], ['eel', 1]], night: [['eel', 3], ['koi', 2], ['catfish', 2]] },
  },
  {
    id: 'buoy', name: 'Deepwater Buoy', cost: 650, depthM: 11, snag: 0.03,
    blurb: 'A long cast into dark water. Something old lives here.',
    table: { dawn: [['bass', 3], ['trout', 2], ['sturgeon', 1]], day: [['bass', 4], ['pike', 2], ['catfish', 2]], golden: [['pike', 3], ['sturgeon', 1], ['koi', 1]], dusk: [['sturgeon', 2], ['catfish', 3], ['eel', 2]], night: [['sturgeon', 2], ['eel', 3], ['koi', 1]] },
  },
];

export const RODS = [
  { id: 'willow', name: 'Willow Wand', cost: 0,   cast: 0.72, control: 0.8,  blurb: 'Bends like a promise. Short casts.' },
  { id: 'ash',    name: 'Ash Pier Rod', cost: 140, cast: 0.9,  control: 1.0,  blurb: 'Honest backbone, reaches the drop-off.' },
  { id: 'carbon', name: 'Kestrel Carbon', cost: 420, cast: 1.12, control: 1.25, blurb: 'Feather-light, telepathic tip.' },
];

export const LINES = [
  { id: 'twine', name: 'Hemp Twine', cost: 0,   strength: 0.75, blurb: 'Snaps if you bully a big fish.' },
  { id: 'silk',  name: 'Silk Line',  cost: 110, strength: 1.0,  blurb: 'Smooth through the guides.' },
  { id: 'braid', name: 'Granite Braid', cost: 380, strength: 1.45, blurb: 'Nearly unbreakable. Nearly.' },
];

// Lures change the cast itself: sink speed, how far they fly, which fish
// care, and whether the night shift can even see them.
export const LURES = [
  { id: 'worm',  name: 'Garden Worm', cost: 0,   sink: 0.35, fly: 0.85, bite: 1.0,  blurb: 'Everything eats a worm. Slowly.' },
  { id: 'spoon', name: 'Copper Spoon', cost: 60,  sink: 0.8,  fly: 1.1,  bite: 0.9,  blurb: 'Flashes on the fall. Predators approve.' },
  { id: 'fly',   name: 'Dusk Moth Fly', cost: 90, sink: 0.08, fly: 0.7,  bite: 0.85, blurb: 'Floats on the film. Trout cannot resist.' },
  { id: 'jig',   name: 'Pebble Jig',   cost: 130, sink: 1.3,  fly: 1.0,  bite: 0.95, blurb: 'Drops straight to the deep fish.' },
  { id: 'glow',  name: 'Glow Grub',    cost: 200, sink: 0.55, fly: 0.9,  bite: 0.8,  nightBite: 1.9, blurb: 'A small green lantern. Night fish swarm it.' },
];

export const DAY_QUOTA = 350; // coins of sold fish that make a day a good day
