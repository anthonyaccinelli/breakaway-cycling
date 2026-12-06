// Every word of the in-ride tips (tips.js) and the instruction manual (manual.js). One file,
// so the tips and the manual never disagree. Tip markup: *cyan* and _yellow_.

// Each tip shows once per save, the first time its moment happens in a ride.
export const TIPS = Object.freeze({
  watts: {
    title: 'WATTS ARE DAMAGE',
    color: 'gold',
    lines: [
      'Your watts are your damage. *Pedal harder to hit harder.*',
      'Every rider deals the same damage at the same share of their FTP, so a big engine has no head start.'
    ]
  },
  crit: {
    title: 'CRITICAL HIT!',
    color: 'gold',
    lines: [
      'You are riding above your FTP. *Every 1% over FTP adds 1% more damage.*',
      '110% of FTP is a +10% crit. 150% is +50%. It costs stamina fast, though.'
    ]
  },
  stamina: {
    title: 'STAMINA',
    color: 'cyan',
    lines: [
      'Hard riding drains stamina, and above FTP it drains much faster. *Easy pedaling, 70% of FTP or less, refills it.*',
      'Below 25% you are exhausted and your hits get weaker. Ease off before you run dry.'
    ]
  },
  hp: {
    title: 'ENEMIES HIT BACK',
    color: 'red',
    lines: [
      'That hurt. The green bar is your *HP*. If it runs out, you fall, lose some coins and limp on at half HP.',
      'Finish fights fast to take less damage. HP slowly comes back while you ride between battles.'
    ]
  },
  reward: {
    title: 'VICTORY! PICK A BONUS',
    color: 'gold',
    lines: [
      'You already earned the XP and coins. Now take *HEAL* (HP back now) or _BONUS COINS_ (half the coins again) for the shop.',
      'Click *−* heals, Click _+_ takes coins. Or just keep pedaling: it heals you when you are low and takes coins when you are not.'
    ]
  },
  chapterboss: {
    title: 'CHAPTER BOSS',
    color: 'gold',
    lines: [
      'Every chapter boss has its own trick. *The prompt under the battlefield tells you what to do, and when.*',
      'Take too long and it enrages. Ride smart, then finish it.'
    ]
  },
  phases: {
    title: 'SUMMIT BOSS',
    color: 'gold',
    lines: [
      'Summit bosses fight in phases that last minutes, like intervals in a workout.',
      'Watch the boss: *a red flashing outline means BRACE*, _a yellow outline means COUNTER_. The prompt under the battlefield tells you what to do.'
    ]
  },
  windup: {
    title: 'WIND-UP',
    color: 'gold',
    lines: [
      'The boss is winding up a big hit. *In a few seconds, you will need to brace.*',
      'Get ready to ease off.'
    ]
  },
  brace: {
    title: 'BRACE!',
    color: 'red',
    lines: [
      'A big hit is coming. *Ease off to 75% of FTP or less* and hold it.',
      'A good brace blocks most of the hit and heals you. You deal no damage while bracing, so hit back hard in the _counter_.'
    ]
  },
  counter: {
    title: 'COUNTER!',
    color: 'yellow',
    lines: [
      'The boss is staggered. *Your hits do double damage* and it hits back at half strength.',
      'This is the moment to go hard. It lasts 40 seconds.'
    ]
  },
  enrage: {
    title: 'ENRAGED!',
    color: 'red',
    lines: [
      'The fight has gone on too long. *It flashes orange and its attacks grow 1.6 times stronger.*',
      'The faster it flashes, the closer the end. Empty the tank. Finish it.'
    ]
  }
});

// The manual: one page per section. Each page has a lede and cards (title, text, optional
// tag and art: 'rider', 'boss', 'boss-brace', 'boss-counter' or 'boss-enrage').
export const MANUAL = Object.freeze([
  {
    title: 'GETTING STARTED',
    lede: 'Cycle Quest is a role-playing game you play by riding. Your pedaling powers everything: the road, the fights and the story.',
    cards: [
      {
        title: 'WHAT YOU NEED',
        text: 'A smart trainer or a power meter. A heart rate strap and a Zwift Click are optional.'
      },
      {
        title: 'NEW GAME',
        text: 'Pick a save slot on the title screen. Each slot is its own courier, with its own story and tips.'
      },
      {
        title: 'SET UP A RIDE',
        text: 'On 01 SETUP, connect your trainer, set your FTP and weight, and pick a route: the chapter, a workout length or a GPX file.'
      },
      {
        title: 'START PEDALING',
        text: 'The ride starts when you pedal. A new game opens with the prologue, then the road east.'
      }
    ]
  },
  {
    title: 'HOW A RIDE WORKS',
    lede: 'Each chapter is a real route with real climbs. Your trainer follows the road while you explore, and the story plays out mile by mile.',
    cards: [
      {
        title: 'EXPLORING',
        text: 'Ride the route. The grade, gear, power and heart rate sit around the road scene. Story scenes appear at set miles.'
      },
      {
        title: 'ENCOUNTERS',
        text: 'Monsters attack along the way, alone or in groups of up to three. Steep descents never start a fight.'
      },
      {
        title: 'THE ROUTE WAITS',
        text: 'During a fight the route stops, like any Final Fantasy battle. Your ride odometer keeps counting for your stats.'
      },
      {
        title: 'SUMMITS AND BOSSES',
        text: 'Big climbs end in a summit boss. Each chapter ends with a chapter boss you must beat to move on.'
      }
    ]
  },
  {
    title: 'COMBAT',
    lede: 'There are no buttons to press in a fight. You fight by pedaling.',
    cards: [
      {
        title: 'WATTS ARE DAMAGE',
        art: 'rider',
        text: 'Pedal harder, hit harder. Damage is a share of your FTP, so every rider is equal.'
      },
      {
        title: 'CRITICAL HITS',
        text: 'Above FTP, every 1% extra adds 1% damage. 120% of FTP is a +20% crit.',
        tag: 'OVER FTP'
      },
      {
        title: 'STAMINA',
        text: 'Hard riding drains it, above FTP much faster. 70% of FTP or less refills it. Under 25% your hits weaken.',
        tag: 'BLUE BAR'
      },
      {
        title: 'HP',
        text: 'Enemies hit back. If HP runs out you fall: you keep riding at half HP and drop 10% of your coins.',
        tag: 'GREEN BAR'
      }
    ]
  },
  {
    title: 'BOSS FIGHTS',
    lede: "Summit bosses fight in phases that last minutes, like intervals in a workout. Watch the boss's outline and the prompt under the battlefield.",
    cards: [
      {
        title: 'ATTACK',
        art: 'boss',
        text: 'Ride however you like. Your watts are your damage.',
        tag: '2.5 MIN'
      },
      {
        title: 'WIND-UP',
        art: 'boss',
        text: 'A warning: a big hit is coming. Get ready to ease off.',
        tag: 'LAST 15 SEC'
      },
      {
        title: 'BRACE',
        art: 'boss-brace',
        color: 'red',
        text: 'Ease off to 75% of FTP or less. Block most of the hit and heal a little.',
        tag: '45–75 SEC · RED'
      },
      {
        title: 'COUNTER',
        art: 'boss-counter',
        color: 'yellow',
        text: 'Staggered! Your hits do double damage. It hits back at half.',
        tag: '40 SEC · YELLOW'
      },
      {
        title: 'ENRAGE',
        art: 'boss-enrage',
        color: 'orange',
        text: 'Chapter bosses only, after 20 minutes. It flashes orange, faster near the end, and hits 1.6× harder.',
        tag: 'FLASHING ORANGE'
      }
    ],
    notes: [
      {
        title: 'SUMMIT BOSSES',
        text: "Repeat attack, brace and counter until they fall. Sometimes it's a horde, or a glowing alpha."
      },
      {
        title: 'CHAPTER BOSSES',
        text: 'No braces: each has its own trick, from a chase to walls of fire. The prompt explains it. After 20 minutes they enrage.'
      }
    ]
  },
  {
    title: 'AFTER A BATTLE',
    lede: 'Every win pays XP and coins right away. Then you pick one bonus.',
    cards: [
      { title: 'HEAL', text: 'Get HP back now: 35% of your max HP for each enemy you beat.', tag: 'CLICK −' },
      {
        title: 'BONUS COINS',
        text: 'Take half the coins again, to spend in the bike shop.',
        tag: 'CLICK +'
      },
      {
        title: 'OR JUST PEDAL',
        text: 'Keep pedaling and the game picks for you: heal when you are under 60% HP, coins when you are not.'
      },
      { title: 'LEVEL UP', text: 'XP raises your level, and every level adds HP and attack.' }
    ]
  },
  {
    title: 'YOUR RIDER AND BIKE',
    lede: 'Your rider grows with XP. Your bike grows with coins.',
    cards: [
      {
        title: 'LEVELS',
        art: 'rider',
        text: 'Each level adds max HP and attack. Your FTP is yours: the game never changes it.'
      },
      { title: 'THE BIKE SHOP', text: 'Spend coins on parts: frames, seats, pedals, wheels and tires.' },
      { title: 'TIRES', text: 'Better tires make stamina last longer and refill faster.' },
      {
        title: 'SPINDLE',
        text: 'From chapter 2 a raven rides with you. It dives at enemies and brings back potions and trinkets.'
      }
    ]
  },
  {
    title: 'THE STORY',
    lede: 'A dying woman pressed a vial of silver into your hand: "Deliver this to the Healer... and no one else."',
    cards: [
      {
        title: 'TEN CHAPTERS',
        text: 'From the salt coast to the far mountains, each chapter a longer road.'
      },
      {
        title: 'SCENES',
        text: 'Story scenes appear at set miles. Some ask you to choose, with Click − or +.'
      },
      { title: 'THE JOURNAL', text: 'A journal you find on the road slowly reveals what the vial is for.' },
      {
        title: 'FREEROAM',
        text: 'Ride without the story. Enemies match your level, or pick any chapter you have reached.'
      }
    ]
  },
  {
    title: 'CONTROLS',
    lede: 'Everything works by pedaling. The buttons are there when you need them.',
    cards: [
      {
        title: 'ZWIFT CLICK',
        text: '+ and − shift gears. On a tip, + closes it. On a choice, − and + pick.'
      },
      { title: 'KEYBOARD', text: '↑ ↓ shift gears. − and + pick choices. Enter or Escape closes a tip.' },
      {
        title: 'MENU',
        text: 'Opens setup without ending the ride: music, tips, the shop and your character.'
      },
      { title: 'SAVE & QUIT', text: 'Ends the ride, saves your courier and opens the ride summary.' }
    ]
  }
]);
