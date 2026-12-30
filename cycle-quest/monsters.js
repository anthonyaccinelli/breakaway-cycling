// Names/types adapted from SRD 5.1; numerical bases are authored Pedalborn stats.
// tier is a content-placement hint, never a rider level or a combat multiplier.
// art (optional): a pixel PNG listed in assets.js, drawn at its native width × height and
// shown at 2× in battle (up to 128 px tall; 136 px wide fits three across in any layout).
// size (optional): [width, height] the monster is drawn at for the 3/4 battle view (320×180
// screen). Monsters come in three sizes (Dec 2026): small 32 × 32 and medium 48 × 48 fight in
// groups of up to three, large 64 × 64 alone or in pairs. maxGroup() works from the size: up to
// 64 × 48 in threes, up to 96 × 64 in pairs, anything bigger alone. Art drawn at an older size
// keeps its own size until it is redrawn. Chapter and summit bosses are drawn up to 160 × 112
// and always fight alone.
// flies (optional): bobs over a shadow in the 3/4 battle view.
export const MONSTERS = Object.freeze([
  {
    id: 'headwind',
    name: 'Headwind',
    type: 'elemental',
    tier: 1,
    baseHP: 9000,
    baseAttack: 0.25
  },
  {
    id: 'bat',
    name: 'Batface',
    type: 'beast',
    tier: 1,
    baseHP: 7400,
    baseAttack: 0.16,
    size: [32, 32],
    flies: true,
    art: { file: 'monster-bat.png', width: 32, height: 32 }
  },
  {
    id: 'frog',
    name: 'Frog',
    type: 'beast',
    tier: 1,
    baseHP: 7400,
    baseAttack: 0.16
  },
  {
    id: 'rat',
    name: 'Rat',
    type: 'beast',
    tier: 1,
    baseHP: 7500,
    baseAttack: 0.2
  },
  {
    id: 'sea-horse',
    name: 'Sea Horse',
    type: 'beast',
    tier: 1,
    baseHP: 7400,
    baseAttack: 0.16
  },
  {
    id: 'scorpion',
    name: 'Stingaling',
    type: 'beast',
    tier: 1,
    baseHP: 7400,
    baseAttack: 0.18,
    // The owner's 48 × 48 original (monster-scorpion.png, not served) at 32 × 32 (Dec 30).
    size: [32, 32],
    art: { file: 'monster-scorpion-32.png', width: 32, height: 32 }
  },
  {
    id: 'owl',
    name: 'Owl',
    type: 'beast',
    tier: 1,
    baseHP: 7400,
    baseAttack: 0.2
  },
  {
    id: 'raven',
    name: 'Gravenbeak',
    type: 'beast',
    tier: 1,
    baseHP: 7400,
    baseAttack: 0.21,
    size: [32, 32],
    art: { file: 'monster-raven.png', width: 32, height: 32 }
  },
  {
    id: 'spider',
    name: 'Spider',
    type: 'beast',
    tier: 1,
    baseHP: 7400,
    baseAttack: 0.21
  },
  {
    id: 'hawk',
    name: 'Galehawk',
    type: 'beast',
    tier: 1,
    baseHP: 7400,
    baseAttack: 0.22,
    size: [32, 32],
    flies: true,
    art: { file: 'monster-hawk.png', width: 32, height: 32 }
  },
  {
    id: 'quipper',
    name: 'Quipper',
    type: 'beast',
    tier: 1,
    baseHP: 7400,
    baseAttack: 0.22
  },
  {
    id: 'weasel',
    name: 'Weasel',
    type: 'beast',
    tier: 1,
    baseHP: 7400,
    baseAttack: 0.22
  },
  {
    id: 'cat',
    name: 'Cat',
    type: 'beast',
    tier: 1,
    baseHP: 7900,
    baseAttack: 0.16,
    size: [32, 24]
  },
  {
    id: 'crab',
    name: 'Crabcakes',
    type: 'beast',
    tier: 1,
    baseHP: 7900,
    baseAttack: 0.16,
    size: [32, 32],
    art: { file: 'monster-crab.png', width: 32, height: 32 }
  },
  {
    id: 'lizard',
    name: 'Lizard',
    type: 'beast',
    tier: 1,
    baseHP: 7900,
    baseAttack: 0.16
  },
  {
    id: 'baboon',
    name: 'Baboon',
    type: 'beast',
    tier: 1,
    baseHP: 8700,
    baseAttack: 0.19
  },
  {
    id: 'jackal',
    name: 'Jackal',
    type: 'beast',
    tier: 1,
    baseHP: 8700,
    baseAttack: 0.19,
    size: [48, 48]
  },
  {
    id: 'badger',
    name: 'Badger',
    type: 'beast',
    tier: 1,
    baseHP: 8700,
    baseAttack: 0.18
  },
  {
    id: 'eagle',
    name: 'Eagle',
    type: 'beast',
    tier: 1,
    baseHP: 8700,
    baseAttack: 0.23
  },
  {
    id: 'octopus',
    name: 'Octoslash',
    type: 'beast',
    tier: 1,
    baseHP: 8700,
    baseAttack: 0.21,
    size: [32, 32],
    art: { file: 'monster-octopus.png', width: 32, height: 32 }
  },
  {
    id: 'giant-fire-beetle',
    name: 'Giant Fire Beetle',
    type: 'beast',
    tier: 1,
    baseHP: 9300,
    baseAttack: 0.2
  },
  {
    id: 'commoner',
    name: 'Commoner',
    type: 'humanoid',
    tier: 1,
    baseHP: 9300,
    baseAttack: 0.21
  },
  {
    id: 'deer',
    name: 'Deer',
    type: 'beast',
    tier: 1,
    baseHP: 9300,
    baseAttack: 0.21
  },
  {
    id: 'goat',
    name: 'Ramalam',
    type: 'beast',
    tier: 1,
    baseHP: 9300,
    baseAttack: 0.23,
    size: [32, 32],
    art: { file: 'monster-goat.png', width: 32, height: 32 }
  },
  {
    id: 'hyena',
    name: 'Hyena',
    type: 'beast',
    tier: 1,
    baseHP: 9800,
    baseAttack: 0.22
  },
  {
    id: 'vulture',
    name: 'Vulture',
    type: 'beast',
    tier: 1,
    baseHP: 9800,
    baseAttack: 0.21
  },
  {
    id: 'homunculus',
    name: 'Homunculus',
    type: 'construct',
    tier: 1,
    baseHP: 9800,
    baseAttack: 0.21
  },
  {
    id: 'awakened-shrub',
    name: 'Awakened Shrub',
    type: 'plant',
    tier: 1,
    baseHP: 10600,
    baseAttack: 0.19
  },
  {
    id: 'shrieker',
    name: 'Shrieker',
    type: 'plant',
    tier: 1,
    baseHP: 10600,
    baseAttack: 0.16
  },
  {
    id: 'lemure',
    name: 'Lemure',
    type: 'fiend',
    tier: 1,
    baseHP: 10600,
    baseAttack: 0.22
  },
  {
    id: 'poisonous-snake',
    name: 'Poisonous Snake',
    type: 'beast',
    tier: 2,
    baseHP: 7400,
    baseAttack: 0.19
  },
  {
    id: 'mastiff',
    name: 'Mastiff',
    type: 'beast',
    tier: 2,
    baseHP: 7900,
    baseAttack: 0.2,
    size: [48, 48]
  },
  {
    id: 'snake',
    name: 'Snake',
    type: 'beast',
    tier: 2,
    baseHP: 7900,
    baseAttack: 0.2
  },
  {
    id: 'flying-snake',
    name: 'Flying Snake',
    type: 'beast',
    tier: 2,
    baseHP: 7900,
    baseAttack: 0.22,
    size: [40, 24],
    flies: true
  },
  {
    id: 'blood-hawk',
    name: 'Blood Hawk',
    type: 'beast',
    tier: 2,
    baseHP: 8600,
    baseAttack: 0.2
  },
  {
    id: 'cultist',
    name: 'Cultist',
    type: 'humanoid',
    tier: 2,
    baseHP: 9100,
    baseAttack: 0.2
  },
  {
    id: 'noble',
    name: 'Noble',
    type: 'humanoid',
    tier: 2,
    baseHP: 9100,
    baseAttack: 0.2
  },
  {
    id: 'giant-weasel',
    name: 'Giant Weasel',
    type: 'beast',
    tier: 2,
    baseHP: 9100,
    baseAttack: 0.21
  },
  {
    id: 'merfolk',
    name: 'Merhawk',
    type: 'humanoid',
    tier: 2,
    baseHP: 9500,
    baseAttack: 0.16,
    size: [48, 48],
    art: { file: 'monster-merfolk.png', width: 48, height: 48 }
  },
  {
    id: 'mule',
    name: 'Mule',
    type: 'beast',
    tier: 2,
    baseHP: 9500,
    baseAttack: 0.19
  },
  {
    id: 'bandit',
    name: 'Bandit',
    type: 'humanoid',
    tier: 2,
    baseHP: 9500,
    baseAttack: 0.2,
    // Redd the Bandit, the chapter 1 boss.
    art: { file: 'monster-bandit.png', width: 131, height: 99 }
  },
  {
    id: 'guard',
    name: 'Guard',
    type: 'humanoid',
    tier: 2,
    baseHP: 9500,
    baseAttack: 0.17
  },
  {
    id: 'tribal-warrior',
    name: 'Tribal Warrior',
    type: 'humanoid',
    tier: 2,
    baseHP: 9500,
    baseAttack: 0.17
  },
  {
    id: 'pony',
    name: 'Pony',
    type: 'beast',
    tier: 2,
    baseHP: 9500,
    baseAttack: 0.21
  },
  {
    id: 'giant-crab',
    name: 'Giant Crab',
    type: 'beast',
    tier: 2,
    baseHP: 9900,
    baseAttack: 0.2,
    size: [56, 40]
  },
  {
    id: 'camel',
    name: 'Camel',
    type: 'beast',
    tier: 2,
    baseHP: 10200,
    baseAttack: 0.2
  },
  {
    id: 'sprite',
    name: 'Sprite',
    type: 'fey',
    tier: 3,
    baseHP: 7400,
    baseAttack: 0.18
  },
  {
    id: 'giant-centipede',
    name: 'Giant Centipede',
    type: 'beast',
    tier: 3,
    baseHP: 7400,
    baseAttack: 0.2
  },
  {
    id: 'goblin',
    name: 'Goblin',
    type: 'humanoid',
    tier: 3,
    baseHP: 7400,
    baseAttack: 0.2
  },
  {
    id: 'pseudodragon',
    name: 'Pseudodragon',
    type: 'dragon',
    tier: 3,
    baseHP: 7400,
    baseAttack: 0.2
  },
  {
    id: 'acolyte',
    name: 'Acolyte',
    type: 'humanoid',
    tier: 3,
    baseHP: 7900,
    baseAttack: 0.17
  },
  {
    id: 'boar',
    name: 'Oinker',
    type: 'beast',
    tier: 3,
    baseHP: 8400,
    baseAttack: 0.19,
    size: [48, 48],
    art: { file: 'monster-boar.png', width: 48, height: 48 }
  },
  {
    id: 'giant-wolf-spider',
    name: 'Giant Wolf Spider',
    type: 'beast',
    tier: 3,
    baseHP: 8400,
    baseAttack: 0.19,
    size: [48, 48]
  },
  {
    id: 'wolf',
    name: 'Howlfang',
    type: 'beast',
    tier: 3,
    baseHP: 8400,
    baseAttack: 0.21,
    size: [48, 48],
    art: { file: 'monster-wolf.png', width: 48, height: 48 }
  },
  {
    id: 'grimlock',
    name: 'Grimlock',
    type: 'humanoid',
    tier: 3,
    baseHP: 8400,
    baseAttack: 0.21
  },
  {
    id: 'giant-poisonous-snake',
    name: 'Anacobra',
    type: 'beast',
    tier: 3,
    baseHP: 8400,
    baseAttack: 0.21,
    // Chapter 3's canyon rattler, in red rock colours (owner, Dec 29; the green original is
    // monster-giant-poisonous-snake.png, not served): drawn rearing, up to two.
    size: [64, 64],
    art: { file: 'monster-giant-poisonous-snake-red-rock.png', width: 64, height: 64 }
  },
  {
    id: 'murder-bear',
    name: 'Murder Bear',
    type: 'beast',
    tier: 3,
    baseHP: 8400,
    baseAttack: 0.21,
    // Owner's art, Dec 29 (took the snake's place in Chapter 2): 64 px original, drawn at 32.
    size: [32, 32],
    art: { file: 'monster-murder-bear.png', width: 32, height: 32 }
  },
  {
    id: 'giant-badger',
    name: 'Giant Badger',
    type: 'beast',
    tier: 3,
    baseHP: 8700,
    baseAttack: 0.2,
    size: [48, 48]
  },
  {
    id: 'constrictor-snake',
    name: 'Constrictor Snake',
    type: 'beast',
    tier: 3,
    baseHP: 8700,
    baseAttack: 0.2,
    size: [64, 24]
  },
  {
    id: 'drow',
    name: 'Drow',
    type: 'humanoid',
    tier: 3,
    baseHP: 8700,
    baseAttack: 0.2,
    size: [48, 48]
  },
  {
    id: 'panther',
    name: 'Panther',
    type: 'beast',
    tier: 3,
    baseHP: 8700,
    baseAttack: 0.2
  },
  {
    id: 'skeleton',
    name: 'Skeleton',
    type: 'undead',
    tier: 3,
    baseHP: 8700,
    baseAttack: 0.2
  },
  {
    id: 'elk',
    name: 'Elk',
    type: 'beast',
    tier: 3,
    baseHP: 8700,
    baseAttack: 0.21,
    size: [64, 64]
  },
  {
    id: 'riding-horse',
    name: 'Riding Horse',
    type: 'beast',
    tier: 3,
    baseHP: 8700,
    baseAttack: 0.21,
    size: [64, 64]
  },
  {
    id: 'flying-sword',
    name: 'Flying Sword',
    type: 'construct',
    tier: 3,
    baseHP: 9300,
    baseAttack: 0.2
  },
  {
    id: 'dretch',
    name: 'Dretch',
    type: 'fiend',
    tier: 3,
    baseHP: 9400,
    baseAttack: 0.19
  },
  {
    id: 'violet-fungus',
    name: 'Violet Fungus',
    type: 'plant',
    tier: 3,
    baseHP: 9400,
    baseAttack: 0.19,
    size: [48, 48]
  },
  {
    id: 'giant-frog',
    name: 'Giant Frog',
    type: 'beast',
    tier: 3,
    baseHP: 9400,
    baseAttack: 0.19,
    size: [48, 36]
  },
  {
    id: 'giant-owl',
    name: 'Giant Owl',
    type: 'beast',
    tier: 3,
    baseHP: 9500,
    baseAttack: 0.21,
    size: [48, 48],
    flies: true
  },
  {
    id: 'axe-beak',
    name: 'Axe Beak',
    type: 'beast',
    tier: 3,
    baseHP: 9500,
    baseAttack: 0.2
  },
  {
    id: 'giant-lizard',
    name: 'Giant Lizard',
    type: 'beast',
    tier: 3,
    baseHP: 9500,
    baseAttack: 0.2
  },
  {
    // Ironhoof (Chapter 2's boss): a captive centaur, chained to the King's prison wagon.
    // His own sprite (monster-ironhoof.png), apart from the roster's Centaur.
    id: 'ironhoof',
    name: 'Ironhoof',
    type: 'monstrosity',
    tier: 3,
    baseHP: 9500,
    baseAttack: 0.22,
    size: [106, 98],
    art: { file: 'monster-ironhoof.png', width: 106, height: 98 }
  },
  {
    id: 'steam-mephit',
    name: 'Steam Mephit',
    type: 'elemental',
    tier: 3,
    baseHP: 9700,
    baseAttack: 0.19
  },
  {
    id: 'blink-dog',
    name: 'Blink Dog',
    type: 'fey',
    tier: 3,
    baseHP: 9800,
    baseAttack: 0.19
  },
  {
    id: 'zombie',
    name: 'Brainrotter',
    type: 'undead',
    tier: 3,
    baseHP: 9800,
    baseAttack: 0.19,
    size: [48, 48],
    art: { file: 'monster-zombie.png', width: 48, height: 48 }
  },
  {
    id: 'giant-bat',
    name: 'Giant Bat',
    type: 'beast',
    tier: 3,
    baseHP: 9800,
    baseAttack: 0.2
  },
  {
    id: 'swarm-of-bats',
    name: 'Swarm of Bats',
    type: 'swarm of Tiny beasts',
    tier: 3,
    baseHP: 9800,
    baseAttack: 0.2
  },
  {
    id: 'swarm-of-rats',
    name: 'Swarm of Rats',
    type: 'swarm of Tiny beasts',
    tier: 3,
    baseHP: 10000,
    baseAttack: 0.2
  },
  {
    id: 'swarm-of-ravens',
    name: 'Swarm of Ravens',
    type: 'swarm of Tiny beasts',
    tier: 3,
    baseHP: 10000,
    baseAttack: 0.21,
    size: [64, 64],
    flies: true
  },
  {
    id: 'magmin',
    name: 'Magmin',
    type: 'elemental',
    tier: 4,
    baseHP: 7400,
    baseAttack: 0.2
  },
  {
    id: 'hobgoblin',
    name: 'Hobgoblin',
    type: 'humanoid',
    tier: 4,
    baseHP: 7700,
    baseAttack: 0.19
  },
  {
    id: 'giant-wasp',
    name: 'Giant Wasp',
    type: 'beast',
    tier: 4,
    baseHP: 8100,
    baseAttack: 0.19,
    size: [40, 32],
    flies: true
  },
  {
    id: 'orc',
    name: 'Orc',
    type: 'humanoid',
    tier: 4,
    baseHP: 8400,
    baseAttack: 0.21
  },
  {
    id: 'giant-sea-horse',
    name: 'Giant Sea Horse',
    type: 'beast',
    tier: 4,
    baseHP: 8500,
    baseAttack: 0.19,
    size: [32, 48]
  },
  {
    id: 'deep-gnome-svirfneblin',
    name: 'Deep Gnome (Svirfneblin)',
    type: 'humanoid',
    tier: 4,
    baseHP: 8500,
    baseAttack: 0.2,
    size: [32, 32]
  },
  {
    id: 'scout',
    name: 'Scout',
    type: 'humanoid',
    tier: 4,
    baseHP: 8500,
    baseAttack: 0.2
  },
  {
    id: 'shadow',
    name: 'Shadow',
    type: 'undead',
    tier: 4,
    baseHP: 8500,
    baseAttack: 0.21,
    size: [48, 48]
  },
  {
    id: 'dust-mephit',
    name: 'Dust Mephit',
    type: 'elemental',
    tier: 4,
    baseHP: 8600,
    baseAttack: 0.19,
    size: [32, 32],
    flies: true
  },
  {
    id: 'black-bear',
    name: 'Black Bear',
    type: 'beast',
    tier: 4,
    baseHP: 8800,
    baseAttack: 0.2
  },
  {
    id: 'crocodile',
    name: 'Crocodile',
    type: 'beast',
    tier: 4,
    baseHP: 8800,
    baseAttack: 0.2,
    size: [160, 64]
  },
  {
    id: 'ape',
    name: 'Ape',
    type: 'beast',
    tier: 4,
    baseHP: 8800,
    baseAttack: 0.2
  },
  {
    id: 'giant-goat',
    name: 'Giant Goat',
    type: 'beast',
    tier: 4,
    baseHP: 8800,
    baseAttack: 0.21
  },
  {
    id: 'warhorse',
    name: 'Warhorse',
    type: 'beast',
    tier: 4,
    baseHP: 8800,
    baseAttack: 0.21
  },
  {
    id: 'ice-mephit',
    name: 'Ice Mephit',
    type: 'elemental',
    tier: 4,
    baseHP: 9100,
    baseAttack: 0.19,
    size: [24, 32]
  },
  {
    id: 'gray-ooze',
    name: 'Gray Ooze',
    type: 'ooze',
    tier: 4,
    baseHP: 9200,
    baseAttack: 0.21
  },
  {
    id: 'magma-mephit',
    name: 'Magma Mephit',
    type: 'elemental',
    tier: 4,
    baseHP: 9200,
    baseAttack: 0.19
  },
  {
    id: 'sahuagin',
    name: 'Sahuagin',
    type: 'humanoid',
    tier: 4,
    baseHP: 9200,
    baseAttack: 0.18
  },
  {
    id: 'swarm-of-beetles',
    name: 'Swarm of Beetles',
    type: 'swarm of Tiny beasts',
    tier: 4,
    baseHP: 9200,
    baseAttack: 0.21,
    size: [64, 64]
  },
  {
    id: 'swarm-of-centipedes',
    name: 'Swarm of Centipedes',
    type: 'swarm of Tiny beasts',
    tier: 4,
    baseHP: 9200,
    baseAttack: 0.21
  },
  {
    id: 'swarm-of-insects',
    name: 'Swarm of Insects',
    type: 'swarm of Tiny beasts',
    tier: 4,
    baseHP: 9200,
    baseAttack: 0.21
  },
  {
    id: 'swarm-of-spiders',
    name: 'Swarm of Spiders',
    type: 'swarm of Tiny beasts',
    tier: 4,
    baseHP: 9200,
    baseAttack: 0.21
  },
  {
    id: 'swarm-of-wasps',
    name: 'Swarm of Wasps',
    type: 'swarm of Tiny beasts',
    tier: 4,
    baseHP: 9200,
    baseAttack: 0.21,
    size: [48, 48],
    flies: true
  },
  {
    id: 'gnoll',
    name: 'Gnoll',
    type: 'humanoid',
    tier: 4,
    baseHP: 9200,
    baseAttack: 0.19
  },
  {
    id: 'lizardfolk',
    name: 'Lizardfolk',
    type: 'humanoid',
    tier: 4,
    baseHP: 9200,
    baseAttack: 0.19
  },
  {
    id: 'reef-shark',
    name: 'Reef Shark',
    type: 'beast',
    tier: 4,
    baseHP: 9200,
    baseAttack: 0.2
  },
  {
    id: 'darkmantle',
    name: 'Darkmantle',
    type: 'monstrosity',
    tier: 4,
    baseHP: 9200,
    baseAttack: 0.2
  },
  {
    id: 'warhorse-skeleton',
    name: 'Warhorse Skeleton',
    type: 'undead',
    tier: 4,
    baseHP: 9200,
    baseAttack: 0.21
  },
  {
    id: 'worg',
    name: 'Worg',
    type: 'monstrosity',
    tier: 4,
    baseHP: 9500,
    baseAttack: 0.21,
    size: [64, 64]
  },
  {
    id: 'cockatrice',
    name: 'Cockatrice',
    type: 'monstrosity',
    tier: 4,
    baseHP: 9600,
    baseAttack: 0.18
  },
  {
    id: 'rust-monster',
    name: 'Rust Monster',
    type: 'monstrosity',
    tier: 4,
    baseHP: 9600,
    baseAttack: 0.19,
    size: [64, 64]
  },
  {
    id: 'satyr',
    name: 'Satyr',
    type: 'fey',
    tier: 4,
    baseHP: 9900,
    baseAttack: 0.2,
    size: [48, 48]
  },
  {
    id: 'thug',
    name: 'Thug',
    type: 'humanoid',
    tier: 4,
    baseHP: 9900,
    baseAttack: 0.19
  },
  {
    id: 'quasit',
    name: 'Quasit',
    type: 'fiend',
    tier: 5,
    baseHP: 7400,
    baseAttack: 0.19
  },
  {
    id: 'imp',
    name: 'Imp',
    type: 'fiend',
    tier: 5,
    baseHP: 7400,
    baseAttack: 0.19
  },
  {
    id: 'brass-dragon-wyrmling',
    name: 'Brass Dragon Wyrmling',
    type: 'dragon',
    tier: 5,
    baseHP: 7800,
    baseAttack: 0.2
  },
  {
    id: 'hippogriff',
    name: 'Neighbeak',
    type: 'monstrosity',
    tier: 5,
    baseHP: 8200,
    baseAttack: 0.21,
    size: [64, 64],
    flies: true,
    art: { file: 'monster-hippogriff.png', width: 64, height: 64 }
  },
  {
    id: 'dryad',
    name: 'Dryad',
    type: 'fey',
    tier: 5,
    baseHP: 8500,
    baseAttack: 0.16
  },
  {
    id: 'copper-dragon-wyrmling',
    name: 'Copper Dragon Wyrmling',
    type: 'dragon',
    tier: 5,
    baseHP: 8500,
    baseAttack: 0.2
  },
  {
    id: 'ghoul',
    name: 'Ghoul',
    type: 'undead',
    tier: 5,
    baseHP: 8500,
    baseAttack: 0.2
  },
  {
    id: 'giant-vulture',
    name: 'Giant Vulture',
    type: 'beast',
    tier: 5,
    baseHP: 8500,
    baseAttack: 0.2,
    size: [48, 48],
    flies: true
  },
  {
    id: 'specter',
    name: 'Specter',
    type: 'undead',
    tier: 5,
    baseHP: 8500,
    baseAttack: 0.2
  },
  {
    id: 'duergar',
    name: 'Duergar',
    type: 'humanoid',
    tier: 5,
    baseHP: 8800,
    baseAttack: 0.19
  },
  {
    id: 'giant-eagle',
    name: 'Talonbeak',
    type: 'beast',
    tier: 5,
    baseHP: 8800,
    baseAttack: 0.21,
    size: [48, 48],
    art: { file: 'monster-giant-eagle.png', width: 48, height: 48 }
  },
  {
    id: 'giant-spider',
    name: 'Giant Spider',
    type: 'beast',
    tier: 5,
    baseHP: 8800,
    baseAttack: 0.2
  },
  {
    id: 'lion',
    name: 'Lion',
    type: 'beast',
    tier: 5,
    baseHP: 8800,
    baseAttack: 0.2,
    size: [72, 48]
  },
  {
    // Not in SRD 5.1: the mountain lion of Serpent Canyon, built on the Lion's stats.
    id: 'cougar',
    name: 'Clawgar',
    type: 'beast',
    tier: 5,
    baseHP: 8800,
    baseAttack: 0.2,
    size: [32, 32],
    art: { file: 'monster-cougar.png', width: 32, height: 32 }
  },
  {
    id: 'bugbear',
    name: 'Bugbear',
    type: 'humanoid',
    tier: 5,
    baseHP: 8900,
    baseAttack: 0.21
  },
  {
    id: 'spy',
    name: 'Spy',
    type: 'humanoid',
    tier: 5,
    baseHP: 8900,
    baseAttack: 0.19
  },
  {
    id: 'swarm-of-quippers',
    name: 'Swarm of Quippers',
    type: 'swarm of Tiny beasts',
    tier: 5,
    baseHP: 9000,
    baseAttack: 0.21,
    size: [64, 64]
  },
  {
    id: 'animated-armor',
    name: 'Animated Armor',
    type: 'construct',
    tier: 5,
    baseHP: 9300,
    baseAttack: 0.19,
    size: [153, 99],
    art: { file: 'monster-animated-armor.png', width: 153, height: 99 }
  },
  {
    id: 'brown-bear',
    name: 'Brown Bear',
    type: 'beast',
    tier: 5,
    baseHP: 9400,
    baseAttack: 0.21,
    size: [80, 64]
  },
  {
    id: 'dire-wolf',
    name: 'Dire Wolf',
    type: 'beast',
    tier: 5,
    baseHP: 9600,
    baseAttack: 0.21
  },
  {
    id: 'tiger',
    name: 'Tiger',
    type: 'beast',
    tier: 5,
    baseHP: 9600,
    baseAttack: 0.2,
    size: [80, 48]
  },
  {
    id: 'harpy',
    name: 'Harpshriek',
    type: 'monstrosity',
    tier: 5,
    baseHP: 9600,
    baseAttack: 0.19,
    size: [64, 64],
    flies: true,
    art: { file: 'monster-harpy.png', width: 64, height: 64 }
  },
  {
    id: 'death-dog',
    name: 'Death Dog',
    type: 'monstrosity',
    tier: 5,
    baseHP: 9700,
    baseAttack: 0.19
  },
  {
    id: 'giant-toad',
    name: 'Giant Toad',
    type: 'beast',
    tier: 5,
    baseHP: 9700,
    baseAttack: 0.21
  },
  {
    id: 'giant-hyena',
    name: 'Giant Hyena',
    type: 'beast',
    tier: 5,
    baseHP: 10000,
    baseAttack: 0.21
  },
  {
    id: 'giant-octopus',
    name: 'Giant Octopus',
    type: 'beast',
    tier: 5,
    baseHP: 10300,
    baseAttack: 0.21
  },
  {
    id: 'cult-fanatic',
    name: 'Cult Fanatic',
    type: 'humanoid',
    tier: 8,
    baseHP: 7400,
    baseAttack: 0.18
  },
  {
    id: 'will-o-wisp',
    name: "Will-o'-Wisp",
    type: 'undead',
    tier: 8,
    baseHP: 7400,
    baseAttack: 0.19,
    size: [32, 32],
    flies: true
  },
  {
    id: 'druid',
    name: 'Druid',
    type: 'humanoid',
    tier: 8,
    baseHP: 7800,
    baseAttack: 0.16
  },
  {
    id: 'priest',
    name: 'Priest',
    type: 'humanoid',
    tier: 8,
    baseHP: 7800,
    baseAttack: 0.16
  },
  {
    id: 'grick',
    name: 'Grick',
    type: 'monstrosity',
    tier: 8,
    baseHP: 7800,
    baseAttack: 0.19,
    size: [48, 48]
  },
  {
    id: 'white-dragon-wyrmling',
    name: 'White Dragon Wyrmling',
    type: 'dragon',
    tier: 8,
    baseHP: 8200,
    baseAttack: 0.2
  },
  {
    id: 'bronze-dragon-wyrmling',
    name: 'Bronze Dragon Wyrmling',
    type: 'dragon',
    tier: 8,
    baseHP: 8200,
    baseAttack: 0.19
  },
  {
    id: 'black-dragon-wyrmling',
    name: 'Black Dragon Wyrmling',
    type: 'dragon',
    tier: 8,
    baseHP: 8200,
    baseAttack: 0.2
  },
  {
    id: 'rug-of-smothering',
    name: 'Rug of Smothering',
    type: 'construct',
    tier: 8,
    baseHP: 8200,
    baseAttack: 0.16
  },
  {
    id: 'ghast',
    name: 'Ghastung',
    type: 'undead',
    tier: 8,
    baseHP: 8400,
    baseAttack: 0.2,
    size: [64, 64],
    art: { file: 'monster-ghast.png', width: 64, height: 64 }
  },
  {
    id: 'swarm-of-poisonous-snakes',
    name: 'Swarm of Poisonous Snakes',
    type: 'swarm of Tiny beasts',
    tier: 8,
    baseHP: 8400,
    baseAttack: 0.19,
    size: [64, 64]
  },
  {
    id: 'green-dragon-wyrmling',
    name: 'Green Drakelet',
    type: 'dragon',
    tier: 8,
    baseHP: 8500,
    baseAttack: 0.2,
    size: [64, 64],
    flies: true
  },
  {
    id: 'ankheg',
    name: 'Ankheg',
    type: 'monstrosity',
    tier: 8,
    baseHP: 8600,
    baseAttack: 0.21,
    size: [64, 64]
  },
  {
    id: 'azer',
    name: 'Azer',
    type: 'elemental',
    tier: 8,
    baseHP: 8600,
    baseAttack: 0.2
  },
  {
    id: 'giant-boar',
    name: 'Giant Boar',
    type: 'beast',
    tier: 8,
    baseHP: 8700,
    baseAttack: 0.2,
    size: [64, 64]
  },
  {
    id: 'giant-elk',
    name: 'Giant Elk',
    type: 'beast',
    tier: 8,
    baseHP: 8700,
    baseAttack: 0.22,
    size: [64, 64]
  },
  {
    id: 'polar-bear',
    name: 'Polar Bear',
    type: 'beast',
    tier: 8,
    baseHP: 8700,
    baseAttack: 0.21
  },
  {
    id: 'ettercap',
    name: 'Ettercap',
    type: 'monstrosity',
    tier: 8,
    baseHP: 8800,
    baseAttack: 0.2
  },
  {
    id: 'ochre-jelly',
    name: 'Ochre Jelly',
    type: 'ooze',
    tier: 8,
    baseHP: 8900,
    baseAttack: 0.2
  },
  {
    id: 'centaur',
    name: 'Centaur',
    type: 'monstrosity',
    tier: 8,
    baseHP: 8900,
    baseAttack: 0.2
  },
  {
    id: 'hunter-shark',
    name: 'Hunter Shark',
    type: 'beast',
    tier: 8,
    baseHP: 8900,
    baseAttack: 0.21
  },
  {
    id: 'merrow',
    name: 'Merrow',
    type: 'monstrosity',
    tier: 8,
    baseHP: 8900,
    baseAttack: 0.2
  },
  {
    id: 'silver-dragon-wyrmling',
    name: 'Silver Dragon Wyrmling',
    type: 'dragon',
    tier: 8,
    baseHP: 8900,
    baseAttack: 0.2,
    size: [96, 72],
    flies: true
  },
  {
    id: 'rhinoceros',
    name: 'Rhinoceros',
    type: 'beast',
    tier: 8,
    baseHP: 8900,
    baseAttack: 0.21,
    size: [96, 64]
  },
  {
    id: 'gargoyle',
    name: 'Gargrowl',
    type: 'elemental',
    tier: 8,
    baseHP: 9200,
    baseAttack: 0.18,
    size: [48, 48]
  },
  {
    id: 'sea-hag',
    name: 'Sea Hag',
    type: 'fey',
    tier: 8,
    baseHP: 9200,
    baseAttack: 0.2,
    size: [40, 56]
  },
  {
    id: 'saber-toothed-tiger',
    name: 'Fangycat',
    type: 'beast',
    tier: 8,
    baseHP: 9200,
    baseAttack: 0.2,
    size: [64, 64],
    art: { file: 'monster-saber-toothed-tiger.png', width: 64, height: 64 }
  },
  {
    id: 'mimic',
    name: 'Mimic',
    type: 'monstrosity',
    tier: 8,
    baseHP: 9400,
    baseAttack: 0.2
  },
  {
    id: 'awakened-tree',
    name: 'Awakened Tree',
    type: 'plant',
    tier: 8,
    baseHP: 9500,
    baseAttack: 0.21
  },
  {
    id: 'griffon',
    name: 'Griffmane',
    type: 'monstrosity',
    tier: 8,
    baseHP: 9500,
    baseAttack: 0.2,
    size: [64, 64],
    // Drawn standing on all fours, so it doesn't bob.
    art: { file: 'monster-griffon.png', width: 64, height: 64 }
  },
  {
    id: 'ogre',
    name: 'Ogre',
    type: 'giant',
    tier: 8,
    baseHP: 9500,
    baseAttack: 0.21
  },
  {
    id: 'pegasus',
    name: 'Pegasus',
    type: 'celestial',
    tier: 8,
    baseHP: 9500,
    baseAttack: 0.2
  },
  {
    id: 'giant-constrictor-snake',
    name: 'Giant Constrictor Snake',
    type: 'beast',
    tier: 8,
    baseHP: 9500,
    baseAttack: 0.21
  },
  {
    id: 'bandit-captain',
    name: 'Bandit Captain',
    type: 'humanoid',
    tier: 8,
    baseHP: 9700,
    baseAttack: 0.19,
    size: [131, 99]
  },
  {
    id: 'gibbering-mouther',
    name: 'Gibbering Mouther',
    type: 'aberration',
    tier: 8,
    baseHP: 9700,
    baseAttack: 0.21
  },
  {
    id: 'berserker',
    name: 'Berserker',
    type: 'humanoid',
    tier: 8,
    baseHP: 9700,
    baseAttack: 0.2
  },
  {
    id: 'minotaur-skeleton',
    name: 'Minotaur Skeleton',
    type: 'undead',
    tier: 8,
    baseHP: 9700,
    baseAttack: 0.21
  },
  {
    id: 'plesiosaurus',
    name: 'Plesiosaurus',
    type: 'beast',
    tier: 8,
    baseHP: 9700,
    baseAttack: 0.21
  },
  {
    id: 'gelatinous-cube',
    name: 'Gelatinous Cube',
    type: 'ooze',
    tier: 8,
    baseHP: 10200,
    baseAttack: 0.2
  },
  {
    id: 'heatgrouch',
    name: 'Heatgrouch',
    type: 'undead',
    tier: 8,
    baseHP: 10200,
    baseAttack: 0.21,
    size: [64, 64]
  },
  {
    id: 'phase-spider',
    name: 'Phase Spider',
    type: 'monstrosity',
    tier: 11,
    baseHP: 7700,
    baseAttack: 0.19,
    size: [64, 64]
  },
  {
    id: 'wight',
    name: 'Wight',
    type: 'undead',
    tier: 11,
    baseHP: 8400,
    baseAttack: 0.18,
    size: [48, 48]
  },
  {
    id: 'hell-hound',
    name: 'Hell Hound',
    type: 'fiend',
    tier: 11,
    baseHP: 8400,
    baseAttack: 0.2
  },
  {
    id: 'giant-scorpion',
    name: 'Giant Stingaling',
    type: 'beast',
    tier: 11,
    baseHP: 8700,
    baseAttack: 0.19,
    // The Stingaling's 48 × 48 original enlarged to 64 × 64 in rust red (owner, Dec 30): up to two.
    size: [64, 64],
    art: { file: 'monster-giant-scorpion.png', width: 64, height: 64 }
  },
  {
    id: 'basilisk',
    name: 'Basilick',
    type: 'monstrosity',
    tier: 11,
    baseHP: 8700,
    baseAttack: 0.21,
    size: [48, 48],
    art: { file: 'monster-basilisk.png', width: 48, height: 48 }
  },
  {
    id: 'bearded-devil',
    name: 'Bearded Devil',
    type: 'fiend',
    tier: 11,
    baseHP: 8700,
    baseAttack: 0.19,
    size: [72, 104]
  },
  {
    id: 'blue-dragon-wyrmling',
    name: 'Blue Dragon Wyrmling',
    type: 'dragon',
    tier: 11,
    baseHP: 8700,
    baseAttack: 0.2
  },
  {
    id: 'knight',
    name: 'Knight',
    type: 'humanoid',
    tier: 11,
    baseHP: 8700,
    baseAttack: 0.19,
    size: [48, 48]
  },
  {
    id: 'doppelganger',
    name: 'Doppelganger',
    type: 'monstrosity',
    tier: 11,
    baseHP: 8700,
    baseAttack: 0.19,
    size: [40, 80]
  },
  {
    id: 'mummy',
    name: 'Mummy',
    type: 'undead',
    tier: 11,
    baseHP: 9000,
    baseAttack: 0.21,
    size: [32, 56]
  },
  {
    id: 'veteran',
    name: 'Veteran',
    type: 'humanoid',
    tier: 11,
    baseHP: 9000,
    baseAttack: 0.19
  },
  {
    id: 'owlbear',
    name: 'Grizzlehoot',
    type: 'monstrosity',
    tier: 11,
    baseHP: 9000,
    baseAttack: 0.21,
    size: [64, 64],
    art: { file: 'monster-owlbear.png', width: 64, height: 64 }
  },
  {
    id: 'gold-dragon-wyrmling',
    name: 'Gold Dragon Wyrmling',
    type: 'dragon',
    tier: 11,
    baseHP: 9000,
    baseAttack: 0.2
  },
  {
    id: 'manticore',
    name: 'Manticore',
    type: 'monstrosity',
    tier: 11,
    baseHP: 9300,
    baseAttack: 0.19
  },
  {
    id: 'nightmare',
    name: 'Nightmare',
    type: 'fiend',
    tier: 11,
    baseHP: 9300,
    baseAttack: 0.21
  },
  {
    id: 'winter-wolf',
    name: 'Howlfrost',
    type: 'monstrosity',
    tier: 11,
    baseHP: 9500,
    baseAttack: 0.2,
    size: [64, 64]
  },
  {
    id: 'minotaur',
    name: 'Minotaur',
    type: 'monstrosity',
    tier: 11,
    baseHP: 9500,
    baseAttack: 0.21
  },
  {
    id: 'green-hag',
    name: 'Green Hag',
    type: 'fey',
    tier: 11,
    baseHP: 9700,
    baseAttack: 0.2,
    size: [48, 48]
  },
  {
    id: 'killer-whale',
    name: 'Killer Whale',
    type: 'beast',
    tier: 11,
    baseHP: 9900,
    baseAttack: 0.22,
    size: [128, 64]
  },
  {
    id: 'ghost',
    name: 'Ghost',
    type: 'undead',
    tier: 14,
    baseHP: 7800,
    baseAttack: 0.2
  },
  {
    id: 'red-dragon-wyrmling',
    name: 'Red Dragon Wyrmling',
    type: 'dragon',
    tier: 14,
    baseHP: 8800,
    baseAttack: 0.19
  },
  {
    id: 'elephant',
    name: 'Elephant',
    type: 'beast',
    tier: 14,
    baseHP: 8900,
    baseAttack: 0.21,
    size: [112, 88]
  },
  {
    id: 'black-pudding',
    name: 'Black Pudding',
    type: 'ooze',
    tier: 14,
    baseHP: 9100,
    baseAttack: 0.21
  },
  {
    id: 'ettin',
    name: 'Ettin',
    type: 'giant',
    tier: 14,
    baseHP: 9100,
    baseAttack: 0.2
  },
  {
    id: 'chuul',
    name: 'Chuul',
    type: 'aberration',
    tier: 14,
    baseHP: 9300,
    baseAttack: 0.19
  },
  {
    id: 'lamia',
    name: 'Lamia',
    type: 'monstrosity',
    tier: 14,
    baseHP: 9400,
    baseAttack: 0.19
  },
  {
    id: 'couatl',
    name: 'Couatl',
    type: 'celestial',
    tier: 14,
    baseHP: 9400,
    baseAttack: 0.19
  },
  {
    id: 'half-red-dragon-veteran',
    name: 'Half-Red Dragon Veteran',
    type: 'humanoid',
    tier: 17,
    baseHP: 8100,
    baseAttack: 0.18
  },
  {
    id: 'wraith',
    name: 'Wraithful',
    type: 'undead',
    tier: 17,
    baseHP: 8200,
    baseAttack: 0.21,
    size: [64, 64],
    flies: true,
    art: { file: 'monster-wraith.png', width: 64, height: 64 }
  },
  {
    id: 'unicorn',
    name: 'Unicorn',
    type: 'celestial',
    tier: 17,
    baseHP: 8200,
    baseAttack: 0.19,
    size: [64, 64]
  },
  {
    id: 'xorn',
    name: 'Xorn',
    type: 'elemental',
    tier: 17,
    baseHP: 8400,
    baseAttack: 0.19,
    size: [48, 48]
  },
  {
    id: 'vampire-spawn',
    name: 'Vampire Spawn',
    type: 'undead',
    tier: 17,
    baseHP: 8600,
    baseAttack: 0.19
  },
  {
    id: 'troll',
    name: 'Gruntroll',
    type: 'giant',
    tier: 17,
    baseHP: 8700,
    baseAttack: 0.19,
    size: [64, 64],
    art: { file: 'monster-troll.png', width: 64, height: 64 }
  },
  {
    id: 'giant-crocodile',
    name: 'Giant Crocodile',
    type: 'beast',
    tier: 17,
    baseHP: 8700,
    baseAttack: 0.21
  },
  {
    id: 'salamander',
    name: 'Salamander',
    type: 'elemental',
    tier: 17,
    baseHP: 8800,
    baseAttack: 0.2
  },
  {
    id: 'air-elemental',
    name: 'Air Elemental',
    type: 'elemental',
    tier: 17,
    baseHP: 8800,
    baseAttack: 0.2,
    size: [64, 64],
    flies: true
  },
  {
    id: 'flesh-golem',
    name: 'Flesh Golem',
    type: 'construct',
    tier: 17,
    baseHP: 8900,
    baseAttack: 0.2
  },
  {
    id: 'roper',
    name: 'Roper',
    type: 'monstrosity',
    tier: 17,
    baseHP: 8900,
    baseAttack: 0.21
  },
  {
    id: 'bulette',
    name: 'Bulette',
    type: 'monstrosity',
    tier: 17,
    baseHP: 8900,
    baseAttack: 0.22
  },
  {
    id: 'triceratops',
    name: 'Triceratops',
    type: 'beast',
    tier: 17,
    baseHP: 8900,
    baseAttack: 0.21
  },
  {
    id: 'fire-elemental',
    name: 'Fire Elemental',
    type: 'elemental',
    tier: 17,
    baseHP: 9100,
    baseAttack: 0.19,
    size: [56, 80]
  },
  {
    id: 'hill-giant',
    name: 'Clubber',
    type: 'giant',
    tier: 17,
    baseHP: 9100,
    baseAttack: 0.21,
    size: [64, 64],
    art: { file: 'monster-hill-giant.png', width: 64, height: 64 }
  },
  {
    id: 'barbed-devil',
    name: 'Barbed Devil',
    type: 'fiend',
    tier: 17,
    baseHP: 9200,
    baseAttack: 0.19,
    size: [80, 112]
  },
  {
    id: 'gladiator',
    name: 'Gladiator',
    type: 'humanoid',
    tier: 17,
    baseHP: 9300,
    baseAttack: 0.19
  },
  {
    id: 'night-hag',
    name: 'Night Hag',
    type: 'fiend',
    tier: 17,
    baseHP: 9300,
    baseAttack: 0.2
  },
  {
    id: 'otyugh',
    name: 'Otyugh',
    type: 'aberration',
    tier: 17,
    baseHP: 9300,
    baseAttack: 0.19
  },
  {
    id: 'water-elemental',
    name: 'Water Elemental',
    type: 'elemental',
    tier: 17,
    baseHP: 9300,
    baseAttack: 0.2
  },
  {
    id: 'gorgon',
    name: 'Gorgon',
    type: 'monstrosity',
    tier: 17,
    baseHP: 9300,
    baseAttack: 0.2
  },
  {
    id: 'earth-elemental',
    name: 'Earth Elemental',
    type: 'elemental',
    tier: 17,
    baseHP: 9500,
    baseAttack: 0.2
  },
  {
    id: 'giant-shark',
    name: 'Gigantofin',
    type: 'beast',
    tier: 17,
    baseHP: 9500,
    baseAttack: 0.21,
    size: [64, 32],
    art: { file: 'monster-giant-shark.png', width: 64, height: 32 }
  },
  {
    id: 'shambling-mound',
    name: 'Shambling Mound',
    type: 'plant',
    tier: 17,
    baseHP: 9700,
    baseAttack: 0.2
  },
  {
    id: 'mage',
    name: 'Mage',
    type: 'humanoid',
    tier: 20,
    baseHP: 7400,
    baseAttack: 0.17,
    size: [48, 48]
  },
  {
    id: 'invisible-stalker',
    name: 'Invisible Stalker',
    type: 'elemental',
    tier: 20,
    baseHP: 8900,
    baseAttack: 0.19
  },
  {
    id: 'vrock',
    name: 'Vrock',
    type: 'fiend',
    tier: 20,
    baseHP: 8900,
    baseAttack: 0.2
  },
  {
    id: 'wyvern',
    name: 'Wyvern',
    type: 'dragon',
    tier: 20,
    baseHP: 9000,
    baseAttack: 0.2,
    size: [144, 104],
    flies: true
  },
  {
    id: 'young-brass-dragon',
    name: 'Young Brass Dragon',
    type: 'dragon',
    tier: 20,
    baseHP: 9000,
    baseAttack: 0.2
  },
  {
    id: 'chimera',
    name: 'Chimera',
    type: 'monstrosity',
    tier: 20,
    baseHP: 9100,
    baseAttack: 0.19,
    size: [64, 64]
  },
  {
    id: 'drider',
    name: 'Drider',
    type: 'monstrosity',
    tier: 20,
    baseHP: 9200,
    baseAttack: 0.19
  },
  {
    id: 'mammoth',
    name: 'Wooltusk',
    type: 'beast',
    tier: 20,
    baseHP: 9300,
    baseAttack: 0.22,
    size: [64, 64],
    art: { file: 'monster-mammoth.png', width: 64, height: 64 }
  },
  {
    id: 'medusa',
    name: 'Medusa',
    type: 'monstrosity',
    tier: 20,
    baseHP: 9300,
    baseAttack: 0.2
  },
  {
    id: 'young-white-dragon',
    name: 'Young White Dragon',
    type: 'dragon',
    tier: 20,
    baseHP: 9400,
    baseAttack: 0.21
  },
  {
    id: 'oni',
    name: 'Oni',
    type: 'giant',
    tier: 23,
    baseHP: 8700,
    baseAttack: 0.19,
    size: [72, 112]
  },
  {
    id: 'young-copper-dragon',
    name: 'Young Copper Dragon',
    type: 'dragon',
    tier: 23,
    baseHP: 8800,
    baseAttack: 0.19
  },
  {
    id: 'stone-giant',
    name: 'Stone Giant',
    type: 'giant',
    tier: 23,
    baseHP: 8900,
    baseAttack: 0.21,
    size: [144, 101],
    art: { file: 'monster-stone-giant.png', width: 144, height: 101 }
  },
  {
    id: 'young-black-dragon',
    name: 'Young Black Dragon',
    type: 'dragon',
    tier: 23,
    baseHP: 8900,
    baseAttack: 0.2
  },
  {
    id: 'shield-guardian',
    name: 'Shield Guardian',
    type: 'construct',
    tier: 23,
    baseHP: 9200,
    baseAttack: 0.19,
    size: [64, 64]
  },
  {
    id: 'giant-ape',
    name: 'Giant Ape',
    type: 'beast',
    tier: 23,
    baseHP: 9400,
    baseAttack: 0.21
  },
  {
    id: 'spirit-naga',
    name: 'Spirit Naga',
    type: 'monstrosity',
    tier: 26,
    baseHP: 8100,
    baseAttack: 0.18
  },
  {
    id: 'assassin',
    name: 'Assassin',
    type: 'humanoid',
    tier: 26,
    baseHP: 8100,
    baseAttack: 0.21,
    size: [48, 48]
  },
  {
    id: 'cloaker',
    name: 'Cloaker',
    type: 'aberration',
    tier: 26,
    baseHP: 8100,
    baseAttack: 0.18
  },
  {
    id: 'chain-devil',
    name: 'Chain Devil',
    type: 'fiend',
    tier: 26,
    baseHP: 8300,
    baseAttack: 0.19
  },
  {
    id: 'hezrou',
    name: 'Hezrou',
    type: 'fiend',
    tier: 26,
    baseHP: 9300,
    baseAttack: 0.19,
    size: [64, 64]
  },
  {
    id: 'young-green-dragon',
    name: 'Young Green Dragon',
    type: 'dragon',
    tier: 26,
    baseHP: 9300,
    baseAttack: 0.2
  },
  {
    id: 'tyrannosaurus-rex',
    name: 'Tyrannosaurus Rex',
    type: 'beast',
    tier: 26,
    baseHP: 9300,
    baseAttack: 0.22,
    size: [64, 64]
  },
  {
    id: 'frost-giant',
    name: 'Brrrute',
    type: 'giant',
    tier: 26,
    baseHP: 9300,
    baseAttack: 0.21,
    size: [64, 64]
  },
  {
    id: 'young-bronze-dragon',
    name: 'Young Bronze Dragon',
    type: 'dragon',
    tier: 26,
    baseHP: 9400,
    baseAttack: 0.2,
    size: [128, 88],
    flies: true
  },
  {
    id: 'hydra',
    name: 'Thrycedra',
    type: 'monstrosity',
    tier: 26,
    baseHP: 9800,
    baseAttack: 0.19,
    size: [64, 64]
  },
  {
    id: 'clay-golem',
    name: 'Clay Golem',
    type: 'construct',
    tier: 29,
    baseHP: 8700,
    baseAttack: 0.19
  },
  {
    id: 'treant',
    name: 'Treant',
    type: 'plant',
    tier: 29,
    baseHP: 8700,
    baseAttack: 0.2
  },
  {
    id: 'bone-devil',
    name: 'Bonerdemon',
    type: 'fiend',
    tier: 29,
    baseHP: 8800,
    baseAttack: 0.21,
    size: [64, 64]
  },
  {
    id: 'young-blue-dragon',
    name: 'Young Blue Dragon',
    type: 'dragon',
    tier: 29,
    baseHP: 8900,
    baseAttack: 0.2
  },
  {
    id: 'glabrezu',
    name: 'Glabrezu',
    type: 'fiend',
    tier: 29,
    baseHP: 9000,
    baseAttack: 0.19
  },
  {
    id: 'fire-giant',
    name: 'Fire Giant',
    type: 'giant',
    tier: 29,
    baseHP: 9100,
    baseAttack: 0.21
  },
  {
    id: 'young-silver-dragon',
    name: 'Young Silver Dragon',
    type: 'dragon',
    tier: 29,
    baseHP: 9100,
    baseAttack: 0.19
  },
  {
    id: 'cloud-giant',
    name: 'Cloud Giant',
    type: 'giant',
    tier: 29,
    baseHP: 9500,
    baseAttack: 0.21
  },
  {
    id: 'guardian-naga',
    name: 'Guardian Naga',
    type: 'monstrosity',
    tier: 32,
    baseHP: 8600,
    baseAttack: 0.18
  },
  {
    id: 'aboleth',
    name: 'Aboleth',
    type: 'aberration',
    tier: 32,
    baseHP: 8700,
    baseAttack: 0.2,
    size: [64, 64]
  },
  {
    id: 'deva',
    name: 'Deva',
    type: 'celestial',
    tier: 32,
    baseHP: 8700,
    baseAttack: 0.21
  },
  {
    id: 'stone-golem',
    name: 'Stone Golem',
    type: 'construct',
    tier: 32,
    baseHP: 9300,
    baseAttack: 0.2
  },
  {
    id: 'young-gold-dragon',
    name: 'Young Gold Dragon',
    type: 'dragon',
    tier: 32,
    baseHP: 9300,
    baseAttack: 0.2
  },
  {
    id: 'young-red-dragon',
    name: 'Young Red Dragon',
    type: 'dragon',
    tier: 32,
    baseHP: 9300,
    baseAttack: 0.2
  },
  {
    id: 'gynosphinx',
    name: 'Gynosphinx',
    type: 'monstrosity',
    tier: 35,
    baseHP: 8400,
    baseAttack: 0.18,
    size: [64, 64]
  },
  {
    id: 'djinni',
    name: 'Djinni',
    type: 'elemental',
    tier: 35,
    baseHP: 8700,
    baseAttack: 0.18
  },
  {
    id: 'behir',
    name: 'Behir',
    type: 'monstrosity',
    tier: 35,
    baseHP: 8800,
    baseAttack: 0.21,
    size: [160, 80]
  },
  {
    id: 'horned-devil',
    name: 'Horned Devil',
    type: 'fiend',
    tier: 35,
    baseHP: 8900,
    baseAttack: 0.19
  },
  {
    id: 'remorhaz',
    name: 'Remorhaz',
    type: 'monstrosity',
    tier: 35,
    baseHP: 9100,
    baseAttack: 0.22,
    size: [160, 72]
  },
  {
    id: 'efreeti',
    name: 'Efreeti',
    type: 'elemental',
    tier: 35,
    baseHP: 9200,
    baseAttack: 0.19
  },
  {
    id: 'roc',
    name: 'Roc',
    type: 'monstrosity',
    tier: 35,
    baseHP: 9600,
    baseAttack: 0.2,
    size: [160, 112],
    flies: true
  },
  {
    id: 'archmage',
    name: 'Archmage',
    type: 'humanoid',
    tier: 38,
    baseHP: 8500,
    baseAttack: 0.18,
    size: [48, 48]
  },
  {
    id: 'erinyes',
    name: 'Erinyes',
    type: 'fiend',
    tier: 38,
    baseHP: 9400,
    baseAttack: 0.21
  },
  {
    id: 'rakshasa',
    name: 'Rakshasa',
    type: 'fiend',
    tier: 41,
    baseHP: 8000,
    baseAttack: 0.17,
    size: [64, 64]
  },
  {
    id: 'adult-brass-dragon',
    name: 'Brasswing',
    type: 'dragon',
    tier: 41,
    baseHP: 8900,
    baseAttack: 0.19,
    size: [64, 64]
  },
  {
    id: 'nalfeshnee',
    name: 'Nalfeshnee',
    type: 'fiend',
    tier: 41,
    baseHP: 9100,
    baseAttack: 0.21,
    size: [128, 112]
  },
  {
    id: 'adult-white-dragon',
    name: 'Adult White Dragon',
    type: 'dragon',
    tier: 41,
    baseHP: 9200,
    baseAttack: 0.2
  },
  {
    id: 'storm-giant',
    name: 'Storm Giant',
    type: 'giant',
    tier: 41,
    baseHP: 9500,
    baseAttack: 0.21,
    size: [80, 112]
  },
  {
    id: 'ice-devil',
    name: 'Ice Devil',
    type: 'fiend',
    tier: 44,
    baseHP: 8900,
    baseAttack: 0.2
  },
  {
    id: 'adult-copper-dragon',
    name: 'Adult Copper Dragon',
    type: 'dragon',
    tier: 44,
    baseHP: 9000,
    baseAttack: 0.2
  },
  {
    id: 'adult-black-dragon',
    name: 'Adult Black Dragon',
    type: 'dragon',
    tier: 44,
    baseHP: 9100,
    baseAttack: 0.2
  },
  {
    id: 'mummy-lord',
    name: 'Mummy Lord',
    type: 'undead',
    tier: 47,
    baseHP: 7600,
    baseAttack: 0.21
  },
  {
    id: 'adult-green-dragon',
    name: 'Adult Green Dragon',
    type: 'dragon',
    tier: 47,
    baseHP: 9200,
    baseAttack: 0.2
  },
  {
    id: 'adult-bronze-dragon',
    name: 'Adult Bronze Dragon',
    type: 'dragon',
    tier: 47,
    baseHP: 9200,
    baseAttack: 0.19,
    size: [64, 64]
  },
  {
    id: 'purple-worm',
    name: 'Purple Worm',
    type: 'monstrosity',
    tier: 47,
    baseHP: 9500,
    baseAttack: 0.2,
    size: [64, 64]
  },
  {
    id: 'marilith',
    name: 'Marilith',
    type: 'fiend',
    tier: 50,
    baseHP: 8700,
    baseAttack: 0.19
  },
  {
    id: 'planetar',
    name: 'Planetar',
    type: 'celestial',
    tier: 50,
    baseHP: 8900,
    baseAttack: 0.21
  },
  {
    id: 'iron-golem',
    name: 'Iron Golem',
    type: 'construct',
    tier: 50,
    baseHP: 9000,
    baseAttack: 0.2
  },
  {
    id: 'adult-blue-dragon',
    name: 'Adult Blue Dragon',
    type: 'dragon',
    tier: 50,
    baseHP: 9100,
    baseAttack: 0.2
  },
  {
    id: 'adult-silver-dragon',
    name: 'Silverwing',
    type: 'dragon',
    tier: 50,
    baseHP: 9300,
    baseAttack: 0.2,
    size: [64, 64]
  },
  {
    id: 'androsphinx',
    name: 'Androsphinx',
    type: 'monstrosity',
    tier: 53,
    baseHP: 8400,
    baseAttack: 0.19
  },
  {
    id: 'adult-gold-dragon',
    name: 'Goldwing',
    type: 'dragon',
    tier: 53,
    baseHP: 8900,
    baseAttack: 0.2,
    size: [64, 64]
  },
  {
    id: 'adult-red-dragon',
    name: 'Adult Red Dragon',
    type: 'dragon',
    tier: 53,
    baseHP: 8900,
    baseAttack: 0.2
  },
  {
    id: 'dragon-turtle',
    name: 'Dragon Turtle',
    type: 'dragon',
    tier: 53,
    baseHP: 9500,
    baseAttack: 0.2
  },
  {
    id: 'balor',
    name: 'Balor',
    type: 'fiend',
    tier: 59,
    baseHP: 9000,
    baseAttack: 0.2,
    size: [64, 64]
  },
  {
    id: 'ancient-brass-dragon',
    name: 'Ancient Brass Dragon',
    type: 'dragon',
    tier: 62,
    baseHP: 8900,
    baseAttack: 0.2
  },
  {
    id: 'pit-fiend',
    name: 'Pit Fiend',
    type: 'fiend',
    tier: 62,
    baseHP: 8900,
    baseAttack: 0.2,
    size: [64, 64]
  },
  {
    id: 'ancient-white-dragon',
    name: 'Ancient White Dragon',
    type: 'dragon',
    tier: 62,
    baseHP: 9100,
    baseAttack: 0.2
  },
  {
    id: 'lich',
    name: 'Lich',
    type: 'undead',
    tier: 65,
    baseHP: 7500,
    baseAttack: 0.18
  },
  {
    id: 'solar',
    name: 'Solar',
    type: 'celestial',
    tier: 65,
    baseHP: 8800,
    baseAttack: 0.22
  },
  {
    id: 'ancient-copper-dragon',
    name: 'Ancient Copper Dragon',
    type: 'dragon',
    tier: 65,
    baseHP: 9500,
    baseAttack: 0.19,
    size: [64, 64]
  },
  {
    id: 'ancient-black-dragon',
    name: 'Ancient Black Dragon',
    type: 'dragon',
    tier: 65,
    baseHP: 9600,
    baseAttack: 0.2
  },
  {
    id: 'ancient-green-dragon',
    name: 'Ancient Green Dragon',
    type: 'dragon',
    tier: 68,
    baseHP: 8800,
    baseAttack: 0.2,
    size: [160, 112]
  },
  {
    id: 'ancient-bronze-dragon',
    name: 'Ancient Bronze Dragon',
    type: 'dragon',
    tier: 68,
    baseHP: 9100,
    baseAttack: 0.2
  },
  {
    id: 'kraken',
    name: 'Kraken',
    type: 'monstrosity',
    tier: 71,
    baseHP: 9000,
    baseAttack: 0.19,
    size: [160, 112]
  },
  {
    id: 'ancient-blue-dragon',
    name: 'Ancient Blue Dragon',
    type: 'dragon',
    tier: 71,
    baseHP: 9000,
    baseAttack: 0.21,
    size: [160, 112]
  },
  {
    id: 'ancient-silver-dragon',
    name: 'Ancient Silver Dragon',
    type: 'dragon',
    tier: 71,
    baseHP: 9000,
    baseAttack: 0.2
  },
  {
    id: 'ancient-gold-dragon',
    name: 'Ancient Gold Dragon',
    type: 'dragon',
    tier: 74,
    baseHP: 9000,
    baseAttack: 0.19
  },
  {
    id: 'ancient-red-dragon',
    name: 'Ancient Red Dragon',
    type: 'dragon',
    tier: 74,
    baseHP: 9000,
    baseAttack: 0.21
  },
  {
    id: 'tarrasque',
    name: 'Tarrasque',
    type: 'monstrosity',
    tier: 92,
    baseHP: 9000,
    baseAttack: 0.2
  },
  // Five-chapter monsters with no SRD entry of their own.
  {
    id: 'ice-troll',
    name: 'Frostgrunt',
    type: 'giant',
    tier: 18,
    baseHP: 8800,
    baseAttack: 0.19,
    size: [64, 64]
  },
  {
    id: 'snow-tiger',
    name: 'Purrrmafrost',
    type: 'beast',
    tier: 9,
    baseHP: 9200,
    baseAttack: 0.2,
    size: [64, 64]
  },
  {
    id: 'obsidian-gargoyle',
    name: 'Glassgrowl',
    type: 'elemental',
    tier: 10,
    baseHP: 9300,
    baseAttack: 0.19,
    size: [48, 48]
  }
]);

// The URL of a Pedalborn asset, next to this module: through the beta endpoint
// (/api/cycle-quest?asset=…) in the app, or a plain file in the autoplay demo.
export function questAssetUrl(file) {
  try {
    const here = new URL(import.meta.url);
    if (here.searchParams.has('asset')) {
      here.searchParams.set('asset', file);
      return here.href;
    }
    if (here.protocol === 'http:' || here.protocol === 'https:') return new URL(file, here).href;
  } catch {
    /* no usable module URL (tests): fall through */
  }
  return '/api/cycle-quest?asset=' + encodeURIComponent(file);
}

const byId = new Map(MONSTERS.map(m => [m.id, m]));

// Recolors (FF6-style palette swaps): a monster drawn once could be shown again in new colours
// as another monster, until that one gets art of its own. `of` is the monster whose art (and size)
// it borrows; the colour change is any of:
//   palette  { '#rrggbb': '#rrggbb' }  exact swaps, applied first (tune per sprite once drawn);
//   colorize { hue, sat, light? }       every pixel takes this hue and saturation, keeping its
//                                       shading (light adds −1…1);
//   shift    { hue?, sat?, light? }     hue turns by degrees, sat multiplies, light adds.
// game.js (recoloredArt) makes the swapped image once and reuses it.
export const RECOLORS = Object.freeze({
  // Only close cousins: everything else, and every boss and mini-boss, is drawn on its own.
  'giant-scorpion': { of: 'scorpion', colorize: { hue: 8, sat: 0.55, light: -0.08 } },
  // Frostgrunt: the green skin turns icy blue; the torch, trousers, eyes and outline stay as drawn.
  'ice-troll': {
    of: 'troll',
    palette: {
      '#324c1e': '#24506e',
      '#314b1e': '#24506e',
      '#669a3c': '#4a90b8',
      '#65983b': '#4a90b8',
      '#8cb665': '#9fd4ea'
    }
  },
  // Howlfrost in snow white (owner, Dec 30): only the greys change, so the black outline, the
  // red eyes and the mouth stay as drawn.
  'winter-wolf': {
    of: 'wolf',
    palette: {
      '#505050': '#7d93ad',
      '#9f9f9f': '#cddbe8',
      '#a0a0a0': '#cddbe8',
      '#a3a3a3': '#cddbe8',
      '#b2b2b2': '#cddbe8',
      '#c5c5c5': '#ffffff'
    }
  },
  // Purrrmafrost: white fur with slate stripes; the eyes, fangs and outline stay as drawn.
  'snow-tiger': {
    of: 'saber-toothed-tiger',
    palette: {
      '#a5562d': '#93a9c0',
      '#a3552c': '#93a9c0',
      '#dd733c': '#dfe9f2',
      '#dc733c': '#dfe9f2',
      '#ea9f6e': '#ffffff',
      '#e99e6e': '#ffffff',
      '#e49b6b': '#ffffff',
      '#a5352d': '#465c78',
      '#dd473c': '#7088a4',
      '#ea796e': '#9db1c6'
    }
  },
  'obsidian-gargoyle': { of: 'gargoyle', colorize: { hue: 260, sat: 0.2, light: -0.25 } },
  'adult-brass-dragon': { of: 'adult-gold-dragon', shift: { hue: -8, sat: 0.7, light: -0.08 } },
  'adult-silver-dragon': { of: 'adult-gold-dragon', colorize: { hue: 210, sat: 0.1, light: 0.15 } }
});
// The recolor a monster is shown with now: only while it has no art of its own and the monster
// it borrows from does.
function activeRecolor(id) {
  const r = RECOLORS[id];
  return r && !byId.get(id)?.art && byId.get(r.of)?.art ? r : null;
}
// Battle art for a monster id: { url, width, height } in native pixels, or null. A recolor
// also carries `recolor` (the colour change) and `key` (its id) for game.js to apply.
export function monsterArt(id) {
  const art = byId.get(id)?.art;
  if (art) return { url: questAssetUrl(art.file), width: art.width, height: art.height };
  const r = activeRecolor(id);
  if (!r) return null;
  const base = byId.get(r.of).art;
  return { url: questAssetUrl(base.file), width: base.width, height: base.height, recolor: r, key: id };
}
// A recolor takes the size of the monster it borrows from.
function sizeOf(id) {
  const r = activeRecolor(id);
  return (r ? byId.get(r.of) : byId.get(id))?.size;
}

// Encounter group limits for the 3/4 battle view (320 × 180 screen, enemies on the right).
export const GROUP_LIMITS = Object.freeze([
  { most: 3, width: 64, height: 48 },
  { most: 2, width: 96, height: 64 }
]);
// How many of this monster can share one encounter: 3, 2 or 1. Monsters without a size: 3.
export function maxGroup(id) {
  const size = sizeOf(id);
  if (!size) return 3;
  const [width, height] = size;
  return GROUP_LIMITS.find(g => width <= g.width && height <= g.height)?.most ?? 1;
}

// Size in the 3/4 battle view: [width, height] native pixels. Bosses without one get 128 × 96;
// everything else 48 × 48.
export function monsterSize(id, boss = false) {
  const size = sizeOf(id);
  return size ? [size[0], size[1]] : boss ? [128, 96] : [48, 48];
}
export const monsterFlies = id => !!byId.get(id)?.flies;
