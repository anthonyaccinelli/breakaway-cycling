// Every word of the in-ride tips (tips.js) and the instruction manual (manual.js). One file,
// so the tips and the manual never disagree. Tip markup: *cyan* and _yellow_.

// Each tip shows once per save, the first time its moment happens in a ride.
export const TIPS = Object.freeze({
  watts: {
    title: 'WATTS ARE DAMAGE',
    color: 'gold',
    lines: [
      'Your watts are your damage. *200 watts hits for 200 a second.* Pedal harder to hit harder.',
      'Enemy health is set for your FTP, so every rider fights the same fight at the same effort.'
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
  heavy: {
    title: 'HEAVY HIT!',
    color: 'gold',
    lines: [
      'Big monsters wind up a *heavy hit*. Their outline flashes white and the countdown starts.',
      '*Surge over 110% FTP* for a second to knock it back. It cancels the hit and smashes its stagger bar.'
    ]
  },
  stagger: {
    title: 'STAGGERED!',
    color: 'gold',
    lines: [
      'Riding over FTP drains the *yellow stagger bar* under an enemy. Empty it and the enemy is _STAGGERED_.',
      'For 8 seconds it cannot attack and takes *double damage*. Each stagger in a fight takes a bit more.'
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
      'That hurt. The green bar is your *HP*. If it runs out, you fall and limp on at half HP.',
      'Every level adds HP. Wins heal a little, level-ups heal fully, and HP slowly returns as you ride.'
    ]
  },
  workout: {
    title: 'WORKOUT MODE',
    color: 'cyan',
    lines: [
      'No monsters on this road. *Ride each interval at its target* and watch the chart in the corner.',
      'STRUCTURED lets your trainer hold the watts (*Click + and −* nudge them 5%); GUIDED leaves them to you. Pedaling still earns XP.'
    ]
  },
  reward: {
    title: 'VICTORY!',
    color: 'gold',
    lines: [
      'Every win pays *XP*, then you choose: Click − to _heal the party 20%_, or Click + for _coins_.',
      'With a Zwift Click, − and + pick. Without one, ride under 60 rpm to heal or over 60 rpm for coins.'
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
    lede: 'Pedalborn is a role-playing game you play by riding. Your pedaling powers everything: the road, the fights and the story.',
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
        text: 'Big climbs end in a summit boss. Chapters 3 and 4 have a mini-boss halfway. Each chapter ends with a boss you must beat to move on.'
      }
    ]
  },
  {
    title: 'WORKOUTS',
    lede: 'Ride structured workouts without leaving the world. No monsters, no chapter miles: just intervals, XP, levels and coins.',
    cards: [
      {
        title: 'PICK A WORKOUT',
        text: 'Pick WORKOUT on 01 SETUP. Workouts you build in Classic sit on top. Your FTP sets the targets; change it right there.'
      },
      {
        title: 'STRUCTURED OR GUIDED',
        text: 'Structured: your trainer holds each target (ERG); Click + and − make every target 5% harder or easier. Guided: you match the target.'
      },
      {
        title: 'ON THE ROAD',
        text: 'The card on the road shows the interval, time left, the target and what comes next. The chart replaces the route profile.'
      },
      {
        title: 'XP AND LEVELS',
        text: 'Every second pedaled earns XP, like any ride. Levels earned here count everywhere. Chapter progress waits in Adventure.'
      },
      {
        title: 'COINS',
        text: 'Each interval pays coins when it ends: more for longer, harder intervals held in range. Finishing adds a 20% bonus.',
        tag: 'EVERY INTERVAL'
      }
    ]
  },
  {
    title: 'COMBAT',
    lede: 'There are no buttons to press in a fight. You fight by pedaling.',
    cards: [
      {
        title: 'STAGGER',
        text: 'From level 12. Over FTP, the yellow bar under an enemy drains (120% FTP empties it in 10 s). Empty it: 8 s of double damage and no attacks.',
        tag: 'LEVEL 12'
      },
      {
        title: 'HEAVY HITS',
        text: 'From level 25, big monsters wind up a heavy hit (white flashing outline, 3 s). Surge over 110% FTP to knock it back, or take a big hit at once.',
        tag: 'LEVEL 25'
      },
      {
        title: 'WATTS ARE DAMAGE',
        art: 'rider',
        text: 'Your watts are your damage: 200 W hits for 200 a second. Enemy HP is set for your FTP.'
      },
      {
        title: 'CRITICAL HITS',
        text: 'From level 3. Above FTP, every 1% extra adds 1% damage. 120% of FTP is a +20% crit.',
        tag: 'LEVEL 3'
      },
      {
        title: 'STAMINA',
        text: 'Hard riding drains it, above FTP much faster. 70% of FTP or less refills it. Under 25% your hits weaken.',
        tag: 'BLUE BAR'
      },
      {
        title: 'HP',
        text: 'Enemies hit back. Fall in Adventure and you wake at the last inn, rested, with those miles to ride again. In Freeroam you ride on at half HP.',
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
        text: 'No braces: each has its own trick, from a chase to a long climb. The prompt explains it. After 20 minutes they enrage.'
      },
      {
        title: 'MINI-BOSSES',
        text: 'Gorrath (walls of fire) and Skarr the Ice Devil (ice shards) wait halfway through Chapters 3 and 4. Lose, and they wait 2 miles on.'
      }
    ]
  },
  {
    title: 'XP AND LEVELS',
    lede: 'Pedaling earns XP. Every win also pays a choice: heal the party, or coins for the market.',
    cards: [
      {
        title: 'EARNING XP',
        text: '1.5 XP every second you pedal, plus XP for every win. Bosses pay the most.',
        tag: 'ALWAYS'
      },
      {
        title: 'LEVEL UP',
        art: 'rider',
        text: 'Every level adds 6% HP and 2% stamina, and heals you fully.',
        tag: '+HP · +STAMINA'
      },
      {
        title: 'HEAL OR COINS',
        text: 'After a win, − heals the party 20%, + takes the coins. No Zwift Click? Under 60 rpm heals, over 60 rpm takes coins.'
      },
      {
        title: 'GRINDING',
        text: 'Chapter enemies and bosses have fixed levels. Stuck on a boss? Ride Freeroam, level up and come back tougher.'
      }
    ]
  },
  {
    title: 'YOUR RIDER',
    lede: 'You, your trainer, a raven, and a bike you can upgrade.',
    cards: [
      {
        title: 'YOUR FTP',
        art: 'rider',
        text: 'Your FTP is yours: the game never changes it. Enemies are built around it.'
      },
      {
        title: 'SPINDLE',
        text: 'From chapter 2 a raven rides with you. It dives at enemies and brings small potions and shiny XP.'
      },
      {
        title: 'SAVE AND QUIT',
        text: 'Progress saves as you ride. Stop pedaling, end the ride, and pick up where you left off.'
      }
    ]
  },
  {
    title: 'TECHS, PARTY AND INNS',
    lede: 'Levels teach you techs. Friends join the road. Inns keep your place.',
    cards: [
      {
        title: 'TECHS',
        text: 'New levels unlock techs you set off by how you ride: a surge, a fast spin, a steady hold or an easy spin.',
        tag: 'LEVELS 3–30'
      },
      {
        title: 'MAREN',
        text: 'Joins in chapter 2 with her own HP. Under 40% HP she heals you, and she hands out potions.',
        tag: 'HEALER'
      },
      {
        title: 'DAME TAMSIN',
        text: 'Joins in chapter 4. She stands in front and takes a fifth of every hit into her own HP.',
        tag: 'KNIGHT'
      },
      {
        title: 'INNS',
        text: 'An inn every 10–15 miles, and one a mile before each boss. Riding past one heals you and saves your place.',
        tag: 'CHECKPOINTS'
      },
      {
        title: 'RUMORS',
        text: 'Notes, signposts and tavern talk hint at secrets found by how you ride. Find one for bonus XP.',
        tag: 'SECRETS'
      }
    ]
  },
  {
    title: 'MARKET AND BAG',
    lede: 'Shop before or after a ride, or at any inn on the road. Hold Click + for 3 s.',
    cards: [
      {
        title: 'BIKE UPGRADES',
        text: 'Frames add HP, saddles slow stamina drain, wheels add damage, tires cut damage taken. Maren and Tamsin can have frames and tires.',
        tag: 'BRONZE → DRAGONBONE'
      },
      {
        title: 'FIVE TIERS',
        text: 'Bronze, silver, gold, mithral and carbon dragonbone. All for sale from the start; silver and up cost about a chapter of coins.'
      },
      {
        title: 'ITEMS',
        text: 'Potions, tonics and revives are used by the party when anyone drops under 30%. No carrying limit.',
        tag: 'AUTO'
      },
      {
        title: 'THE BAG',
        text: 'Hold Click + for 3 s (or press B) to open it mid-ride. − moves, + picks. Whetstone, smoke bomb, repel bell, tent, elixir.',
        tag: 'HOLD +'
      },
      {
        title: 'FALLING',
        text: 'If you fall, the fight is lost, even with your party standing. An Auto Revive gets everyone up at 50% instead.'
      }
    ]
  },
  {
    title: 'ENDLESS PLAY',
    lede: 'No story needed: Freeroam has every monster and the Spire is open from level 1. Clear Chapter 5 for the World Tiers.',
    cards: [
      {
        title: 'WORLD TIERS',
        text: 'After Chapter 5, pick a tier in Freeroam. Each tier adds 3 enemy levels, +15% XP and +20% coins. Ride 10 miles at your highest tier and its guardian finds you; beat it to open the next.',
        tag: 'ENDLESS'
      },
      {
        title: 'THE SPIRE',
        text: '4 fights and a floor guardian in 20 minutes. Each floor adds 7% enemy HP. Clear it with 5+ minutes left to climb 2 floors, 8+ minutes for 3.',
        tag: 'CHARACTER → THE SPIRE'
      },
      {
        title: 'WHAT GETS YOU HIGHER',
        text: 'Tiers raise enemy attack, so levels carry you. Spire floors raise enemy HP, so watts and wheels carry you: your best floor is a fitness number.'
      },
      {
        title: 'MASTERWORK',
        text: 'Spire floors pay Dragonbone Shards. Take a Carbon Dragonbone part to +12 in the market; ranks 4, 8 and 12 are bigger steps.',
        tag: 'SHARDS'
      },
      {
        title: 'RENOWN',
        text: 'A point every level past 40: Vigor, Second Wind, Fortune or Alchemy. Never damage. Reset free any time.',
        tag: 'LV 40+'
      }
    ]
  },
  {
    title: 'THE STORY',
    lede: 'A dying woman pressed a vial of silver into your hand: "Deliver this to the Healer... and no one else."',
    cards: [
      {
        title: 'FIVE CHAPTERS',
        text: 'From the salt coast to Dragonmire, each chapter a longer road. Two have a mini-boss halfway.'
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
        text: '+ and − shift gears. On a tip or victory screen, + carries on. On a Click v2, connect each side; B also works as −.'
      },
      { title: 'KEYBOARD', text: '↑ ↓ shift gears. − and + pick a reward. Enter or Escape closes a tip.' },
      {
        title: 'MENU',
        text: 'Opens setup without ending the ride: music, tips, the manual and your character.'
      },
      { title: 'SAVE & QUIT', text: 'Ends the ride, saves your courier and opens the ride summary.' }
    ]
  }
]);
