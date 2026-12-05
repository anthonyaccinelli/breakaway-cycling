// Cycle Quest story text: scenes, quiet-stretch lines, downhill lines and Spindle's lines.
// Generated from the story outline (Cycle-Quest-Story-Outline.docx); edit the words freely.
// A scene plays at `share` of the chapter (0, 0.25, 0.5, 0.75), at a fixed `mile`, or `at`
// the boss ('boss', during the warmup), after the boss ('after') or at the very end ('end').
// Quiet lines come in four bands, one per quarter of the chapter; Spindle's lines likewise.
// The opening crawl (intro.js): plays once, when a new game's first ride starts.
export const STORY_INTRO = Object.freeze({
  title: 'CYCLE QUEST',
  lines: [
    'There was a time when the roads were safe.',
    "Couriers on bicycles carried the kingdom's letters from the salt coast to the far mountains, and the Order of the Silver Drop kept the old dark things of the wilds asleep.",
    'That time is ending.',
    'Wolves walk the coast road in daylight. Bandits wait at every pass. In the capital, the bells ring for a new decree from the King, and no one will say what it is.',
    "Beyond the farthest mountains, the Healer's tower has gone dark.",
    'No courier has crossed the wilds in a year. Most have stopped trying.',
    'You have never ridden farther than the next village.',
    'This morning, on the coast road, you find a royal courier beside an overturned wagon. She is dying.',
    'She presses a glass vial of silver into your hand. "Deliver it to the Healer," she whispers. "Only the Healer."',
    'Far behind you, the bells begin to toll.'
  ],
  chapter: ['CHAPTER 1', 'COASTAL BEGINNINGS']
});
export const STORY_SCENES = Object.freeze([
  {
    id: '1-fallen-courier',
    chapter: 1,
    share: 0,
    title: 'THE FALLEN COURIER',
    overlay: [
      'A dying courier pressed a vial into your hand.',
      '"Deliver it to the Healer." Then she was gone.'
    ],
    text: [
      'A dying royal courier has pressed a vial of silver into your hand. "Deliver it to the Healer," she whispered. Then her hand fell still.',
      'Salt hangs heavy in the morning air, and the coastal road bends inland into fog.',
      "The vial is cold, and heavier than glass should be. The torn courier insignia on her coat bears the King's seal.",
      'Somewhere beyond the fog, the bells keep tolling. Whoever did this is still on the road.'
    ],
    choices: [
      {
        id: 'examine',
        label: 'EXAMINE THE VIAL',
        result: 'The silver liquid moves as though it can hear your heartbeat.'
      },
      {
        id: 'conceal',
        label: 'HIDE THE VIAL',
        result: 'You tuck the vial beneath your coat, where no passing guard will see it.'
      }
    ]
  },
  {
    id: '1-fog-bells',
    chapter: 1,
    mile: 2,
    title: 'BELLS IN THE FOG',
    overlay: ['The royal bells are tolling behind you.', 'Hooves strike the stones somewhere in the mist.'],
    text: [
      'The bells have not stopped. Each toll carries farther across the empty coastal road.',
      'You hear riders behind you, but the fog conceals their number. A royal search has begun. You pedal toward the inland road.'
    ]
  },
  {
    id: '1-king-road',
    chapter: 1,
    mile: 5,
    title: "THE KING'S ROAD",
    overlay: ['A royal proclamation hangs from a gate.', 'A courier is wanted for theft of a silver vial.'],
    text: [
      'A torn proclamation flaps against the post of an abandoned toll gate.',
      'BY ORDER OF THE KING: ALL COURIERS ARE TO BE SEARCHED. THEFT OF ROYAL PROPERTY IS PUNISHABLE BY DEATH.',
      'Your description has already reached the King. Whatever is inside the vial, he fears someone else will possess it.'
    ]
  },
  {
    id: '1-wilds-edge',
    chapter: 1,
    mile: 8,
    title: 'THE EDGE OF THE WILDS',
    overlay: ['Something rustles through the undergrowth.', 'The road ahead is no longer safe.'],
    text: [
      'The coastal road narrows into a forest track. Claw marks score the bark of the trees.',
      'A low growl answers from the brush. You reach for your handlebars and ride on.'
    ]
  },
  {
    id: '1-chapter-one-ten',
    chapter: 1,
    mile: 10,
    title: 'TEN MILES FROM HOME',
    overlay: ['The sea has vanished behind the pines.', 'Only the road and the Healer lie ahead.'],
    text: [
      'The air loses its salt. Tall pines surround the trail, swallowing the sound of the sea.',
      "For the first time, you understand that returning home is no longer an option. You have become the King's enemy."
    ]
  },
  {
    id: '1-the-courier-s-satchel',
    chapter: 1,
    share: 0.25,
    title: "THE COURIER'S BACKPACK",
    overlay: ['A leather backpack waits at the stream.', 'Someone packed it for a long ride.'],
    text: [
      'At a stream crossing you find a worn leather backpack hung on a branch, packed for a long ride. You sling it on.',
      'Inside are a folded map, a key of black iron and a note in small, careful handwriting. "If you are reading this, I did not make it. Ride east. Do not stop at the King\'s inns. — S. Wren."'
    ],
    choices: [
      {
        id: 'read-the-map',
        label: 'READ THE MAP',
        result: 'A line runs east across ten regions, ending at a tower marked with a drop of silver.'
      },
      {
        id: 'keep-the-key-close',
        label: 'KEEP THE KEY CLOSE',
        result: 'The iron key is warm, as if someone just let go of it.'
      }
    ]
  },
  {
    id: '1-the-price-on-your-head',
    chapter: 1,
    share: 0.5,
    title: 'THE PRICE ON YOUR HEAD',
    overlay: ['A fisherman stares at your bicycle.', '"Two hundred crowns," he says. "For you."'],
    text: [
      'A fishing village sits at the river mouth. The posters have gotten here before you, and the bounty has doubled.',
      'An old fisherman fills your bottle without asking any questions. "There\'s a man named Redd asking about you up the road," he says. "He doesn\'t ask twice."'
    ]
  },
  {
    id: '1-campfire-smoke',
    chapter: 1,
    share: 0.75,
    title: 'CAMPFIRE SMOKE',
    overlay: ['Smoke rises from the bluff ahead.', 'Someone is waiting on the only road east.'],
    text: [
      'The road leaves the coast and climbs toward the first ridge. A thin line of smoke rises from the bluff above it.',
      'Whoever lit that fire wants to be seen, and wants you to know they got here first.'
    ]
  },
  {
    id: '1-rook-the-bandit',
    chapter: 1,
    at: 'boss',
    title: 'REDD THE BANDIT',
    overlay: ['A man in a red scarf blocks the road.', '"The vial, or your wheels. Choose."'],
    text: [
      'Redd leans on a broken cart across the road, flipping a crown. "Nothing personal. The King pays well, and you ride slowly."',
      'He draws a hooked blade. Behind you, the bells have finally gone quiet.'
    ]
  },
  {
    id: '1-what-rook-knew',
    chapter: 1,
    at: 'after',
    title: 'WHAT REDD KNEW',
    overlay: ['Redd flees into the trees.', 'He drops a letter bearing the royal seal.'],
    text: [
      "Redd limps into the forest, swearing he'll see you again. In the mud lies the letter he dropped.",
      "It's an order in the King's own hand: The vial must never reach the Healer. Burn it, bury it, drown it. My friends below grow impatient. You wonder who the King's friends below could be."
    ]
  },
  {
    id: '2-the-first-pass',
    chapter: 2,
    share: 0,
    title: 'THE FIRST PASS',
    overlay: ['Snow clings to the high road.', 'Behind you, hounds are baying.'],
    text: [
      'The coast is gone. The road switchbacks up into the Cascades, and the air turns sharp and thin.',
      "Far below, torches move along the road you just rode. The King's mastiffs have your scent."
    ]
  },
  {
    id: '2-eyes-in-the-dark',
    chapter: 2,
    share: 0.25,
    title: 'EYES IN THE DARK',
    overlay: ['Pale figures watch from a cave mouth.', 'They do not serve the King.'],
    text: [
      'A drow scout steps out from under the rocks and studies the vial at your belt. "The surface folk are fools," she says. "They think the shaking comes from the mountains."',
      "She doesn't explain. Before you can ask, she's gone."
    ],
    choices: [
      { id: 'call-after-her', label: 'CALL AFTER HER', result: 'Only your echo answers.' },
      { id: 'ride-on', label: 'RIDE ON', result: "You don't look back. Neither does she." }
    ]
  },
  {
    id: '2-spindle',
    chapter: 2,
    mile: 12,
    title: 'SPINDLE',
    overlay: ['A raven lands on your handlebars.', 'A silver drop is painted on its leg band.'],
    text: [
      'A big black raven drops out of the falling snow and lands on your handlebars as if it owns them. It tilts its head at the vial in your coat.',
      'A tiny tube is tied to its leg, stamped with the Order\'s silver drop. Inside is a note in Wren\'s handwriting: "Spindle, find whoever carries the vial. Help them."',
      'Spindle clacks its beak, drops a silver coin in your palm, and settles on your shoulder. You have a friend in the sky.'
    ],
    choices: [
      {
        id: 'thank-it',
        label: 'THANK IT',
        result: 'Spindle bobs its head and steals a crumb from your pocket.'
      },
      {
        id: 'show-it-the-vial',
        label: 'SHOW IT THE VIAL',
        result: 'Spindle stares at the silver for a long time, then croaks softly, like a promise.'
      }
    ]
  },
  {
    id: '2-the-iron-cage',
    chapter: 2,
    share: 0.5,
    title: 'THE IRON CAGE',
    overlay: ['A wagon of black iron climbs the pass.', 'It is built to hold one prisoner.'],
    text: [
      "You watch from the treeline as a huge wagon grinds uphill. It's a cage on wheels, empty and waiting.",
      "It's pulled by one horse, bigger than any you've ever seen, wearing iron plates and shoes that spark on the stone. The soldiers call it Ironhoof."
    ]
  },
  {
    id: '2-the-summit',
    chapter: 2,
    share: 0.75,
    title: 'THE SUMMIT',
    overlay: ['The pass tops out above the clouds.', 'You can see the desert for the first time.'],
    text: [
      'At the summit the clouds break. To the east, the land goes brown and flat, all the way to the horizon.',
      "Behind you, hooves pound the road. The cage is coming down the mountain, and it isn't slowing down."
    ]
  },
  {
    id: '2-ironhoof',
    chapter: 2,
    at: 'boss',
    title: 'IRONHOOF',
    overlay: ['The iron wagon thunders down the pass.', 'Ironhoof will not stop.'],
    text: [
      'The soldiers have jumped clear. Ironhoof runs on alone, dragging the empty cage, eyes wild and nostrils steaming.',
      'Spindle dives at its eyes from above. Outride it or be run down.'
    ]
  },
  {
    id: '2-the-broken-cage',
    chapter: 2,
    at: 'after',
    title: 'THE BROKEN CAGE',
    overlay: ['The cage lies smashed at the switchback.', 'Ironhoof stands, finally calm.'],
    text: [
      'The wagon has jumped the road and split open on the rocks. Ironhoof shakes off its harness and wanders into the pines, free.',
      'The search party is a day behind you now. The desert is ahead.'
    ]
  },
  {
    id: '3-sage-and-stone',
    chapter: 3,
    share: 0,
    title: 'SAGE AND STONE',
    overlay: ['Juniper and sage line the road.', 'The ground is warm beneath your tires.'],
    text: [
      'The high desert smells like sage and rain that never falls. Old lava fields run black on both sides of the road.',
      'The ground is warm, even in the shade. Something deep below is awake enough to keep it warm.'
    ]
  },
  {
    id: '3-the-waystation',
    chapter: 3,
    share: 0.25,
    title: 'THE WAYSTATION',
    overlay: ['A stone hut bears a drop of silver.', 'The iron key fits the lock.'],
    text: [
      "A small stone hut stands by the road with a silver drop carved over its door. Wren's iron key turns easily.",
      'Inside are a cot, a shelf of empty vials and a journal. The last entry is a month old: The Storm turns in his sleep. The dose will not last the winter. I leave for the coast tomorrow.'
    ],
    choices: [
      {
        id: 'take-the-journal',
        label: 'TAKE THE JOURNAL',
        result: 'Her handwriting fills every page. You have a lot of reading ahead.'
      },
      {
        id: 'leave-it-for-the-next-courier',
        label: 'LEAVE IT FOR THE NEXT COURIER',
        result: 'You wonder if there will be a next courier.'
      }
    ]
  },
  {
    id: '3-the-dead-walk',
    chapter: 3,
    share: 0.5,
    title: 'THE DEAD WALK',
    overlay: ['Shapes shuffle across the lava field.', 'They walk east, the same way you ride.'],
    text: [
      "The dead are walking: farmers, miners, a soldier in old armor. They don't chase you. They all just walk east.",
      'The journal has a word for this: dreaming. When the Storm dreams, the dead hear him and come.'
    ]
  },
  {
    id: '3-the-boiling-spring',
    chapter: 3,
    share: 0.75,
    title: 'THE BOILING SPRING',
    overlay: ['A hot spring boils in an old lava crater.', 'The bridge across it is the only way east.'],
    text: [
      'The road crosses a crater spring on a long wooden bridge. The water bubbles and steams, even though the air is cool.',
      'Halfway across, the bridge shudders. Something huge is moving under the surface.'
    ]
  },
  {
    id: '3-old-mother',
    chapter: 3,
    at: 'boss',
    title: 'OLD MOTHER',
    overlay: ['A crocodile rises beside the bridge.', "She is older than the King's grandfather."],
    text: [
      'The crocodile climbs out onto the planks, and the bridge sags under her weight. Moss grows along her back.',
      "She was born in water this warm, and it's getting warmer. She's not going to let you pass."
    ]
  },
  {
    id: '3-the-first-tremor',
    chapter: 3,
    at: 'after',
    title: 'THE FIRST TREMOR',
    overlay: ['The ground shakes. The spring churns.', 'Far to the east, something sighs.'],
    text: [
      'Old Mother sinks back into the steam. Then the whole desert shakes, a long slow roll that rattles the bridge pins.',
      'For a second you hear something under it, like breathing, hundreds of miles away. The vial in your coat goes cold.'
    ]
  },
  {
    id: '4-the-long-drop',
    chapter: 4,
    share: 0,
    title: 'THE LONG DROP',
    overlay: ['The road falls away into a red canyon.', 'Shadows here move on their own.'],
    text: [
      'The desert breaks into canyons of red rock. The road follows them down, mile after mile.',
      "In the canyon walls your shadow stretches, and some of the other shadows don't match anything that casts them."
    ]
  },
  {
    id: '4-the-satyr-s-song',
    chapter: 4,
    share: 0.25,
    title: "THE SATYR'S SONG",
    overlay: ['Pipes play somewhere in the rocks.', 'A satyr grins down from a ledge.'],
    text: [
      'A satyr sits with his legs dangling over a ledge, playing a tune that makes your legs feel lighter.',
      '"The devils are buying up the canyon," he says. "Every bear, every wolf, every worg. Paying them to watch the road for a rider with silver." He tips his head. "I don\'t sell."'
    ],
    choices: [
      {
        id: 'ask-who-pays-them',
        label: 'ASK WHO PAYS THEM',
        result: '"Something that smells like a hot coal," he says, and plays louder.'
      },
      {
        id: 'thank-him-and-ride',
        label: 'THANK HIM AND RIDE',
        result: 'His song follows you around three bends.'
      }
    ]
  },
  {
    id: '4-wren-s-warning',
    chapter: 4,
    share: 0.5,
    title: "WREN'S WARNING",
    overlay: ["A page in Wren's journal is marked.", '"Beware the Warden\'s Rest."'],
    text: [
      'You stop to drink and reread the journal. One page has its corner folded down.',
      "Sir Callum, last Warden of the Order, lies at the canyon's foot in his armor. The King's mages have asked for his bones twice. Do not stop there."
    ]
  },
  {
    id: '4-the-warden-s-rest',
    chapter: 4,
    share: 0.75,
    title: "THE WARDEN'S REST",
    overlay: ['A stone tomb stands open by the road.', 'The armor inside it is gone.'],
    text: [
      'The road passes a tomb cut into the canyon wall. Its door has been pried open. The stone slab inside is empty.',
      'Footprints lead out to the road, heavy and evenly spaced. Each one is pressed into rock.'
    ]
  },
  {
    id: '4-sir-callum',
    chapter: 4,
    at: 'boss',
    title: 'SIR CALLUM',
    overlay: ['Empty armor raises a silver sword.', "The Order's drop is still on its shield."],
    text: [
      "The armor is empty. No face, no breath, only a dull red light where eyes should be. The King's mages have filled it with their will.",
      'Its shield still carries the silver drop. It was made to protect couriers like you.'
    ]
  },
  {
    id: '4-rest-warden',
    chapter: 4,
    at: 'after',
    title: 'REST, WARDEN',
    overlay: ['The armor falls in pieces.', 'The red light fades from its helm.'],
    text: [
      'The armor falls apart on the road. In its last second, the red light flickers and turns silver.',
      "You carry the pieces back into the tomb and close the door. Whatever the King promised his friends, he's willing to rob graves to deliver it."
    ]
  },
  {
    id: '5-green-country',
    chapter: 5,
    share: 0,
    title: 'GREEN COUNTRY',
    overlay: ['The canyon opens onto a wide river.', 'Farms and orchards line the road.'],
    text: [
      'After the desert, the Snake River lowlands look unreal: green fields, orchards and a slow brown river.',
      "The farmers wave as you ride past. None of them have heard of you yet. That won't last."
    ]
  },
  {
    id: '5-wings-over-the-river',
    chapter: 5,
    share: 0.25,
    title: 'WINGS OVER THE RIVER',
    overlay: ['Hippogriffs circle the river.', 'Harpies sing from the willows.'],
    text: [
      'The sky over the river is full of wings. Hippogriffs dive for fish, and harpies sing from the willows in sweet, wrong voices.',
      'A farm boy keeps pace with you on the levee. "They came down from the mountains last month," he says. "Ma says the mountains are too hot for them now."'
    ]
  },
  {
    id: '5-a-new-proclamation',
    chapter: 5,
    share: 0.5,
    title: 'A NEW PROCLAMATION',
    overlay: ['The posters have new ink.', 'Captain Redd, by royal commission.'],
    text: [
      "Every post along the road has the same new poster: Captain Redd of the King's Road. All travelers east answer to him.",
      'Below it, someone has drawn your bicycle. They got the wheels wrong.'
    ],
    choices: [
      { id: 'tear-it-down', label: 'TEAR IT DOWN', result: 'It rips cleanly. There are a hundred more.' },
      { id: 'leave-it', label: 'LEAVE IT', result: "Let him think you didn't see it." }
    ]
  },
  {
    id: '5-the-ferry',
    chapter: 5,
    share: 0.75,
    title: 'THE FERRY',
    overlay: ['The only bridge is burned.', "A ferry waits, flying the King's flag."],
    text: [
      "The bridge across the Snake is a row of black stumps. Downstream, a wide ferry is tied up with the King's flag on its mast.",
      'On the deck, a man in a red scarf and a new captain\'s coat raises one hand. "Courier! I told you we\'d meet again."'
    ]
  },
  {
    id: '5-captain-rook',
    chapter: 5,
    at: 'boss',
    title: 'CAPTAIN REDD',
    overlay: ['Redd has an army now.', 'He also has a grudge.'],
    text: [
      "Redd's crew lines the riverbank: twenty bandits in borrowed royal colors. Redd draws a longer blade this time.",
      '"The King made me a captain for chasing you," he says. "Imagine what he\'ll make me for catching you."'
    ]
  },
  {
    id: '5-the-captain-s-confession',
    chapter: 5,
    at: 'after',
    title: "THE CAPTAIN'S CONFESSION",
    overlay: ['Redd sits in the mud, beaten.', '"They\'re not men," he says. "The King\'s friends."'],
    text: [
      "Redd's crew scatters. He sits in the shallows holding his ribs and laughs a little.",
      '"You know who\'s really paying? I\'ve seen them in the palace. Red skin. Beards like wire. They smell like burning hair." He tosses you the ferry rope. "Go. I\'d rather be beaten by you than meet them again."'
    ]
  },
  {
    id: '6-smoke-on-the-hills',
    chapter: 6,
    share: 0,
    title: 'SMOKE ON THE HILLS',
    overlay: ['The foothills are burning in places.', 'Nothing natural lit those fires.'],
    text: [
      'The road climbs into rolling foothills. Small fires burn on the ridges, in perfect circles, and none of them spread.',
      "Wren's journal calls them summoning rings. Someone has been opening doors."
    ]
  },
  {
    id: '6-the-wyrmling',
    chapter: 6,
    share: 0.25,
    title: 'THE WYRMLING',
    overlay: ['A small green dragon blocks a gate.', 'It is no bigger than a pony.'],
    text: [
      "A green dragon the size of a pony is curled on a farm gate, hissing at the sheep. It's very young and very confused.",
      'An old shepherd watches from his porch. "Hatched in March. Eggs that sat in the hills for a hundred years, all hatching at once. Something\'s calling them."'
    ],
    choices: [
      { id: 'ask-what-calls-them', label: 'ASK WHAT CALLS THEM', result: 'He points east and says nothing.' },
      {
        id: 'leave-the-gate-alone',
        label: 'LEAVE THE GATE ALONE',
        result: 'The wyrmling watches you go, one gold eye half shut.'
      }
    ]
  },
  {
    id: '6-lights-in-the-marsh',
    chapter: 6,
    share: 0.5,
    title: 'LIGHTS IN THE MARSH',
    overlay: ['Blue lights drift over the marsh.', 'Do not follow them.'],
    text: [
      "Will-o'-wisps float over a reedy marsh, flickering in a slow, friendly rhythm.",
      'One drifts close enough to light your handlebars, and for a second it sounds like Wren saying this way. You keep your eyes on the road.'
    ]
  },
  {
    id: '6-the-toll',
    chapter: 6,
    share: 0.75,
    title: 'THE TOLL',
    overlay: ['A red figure waits at a burning toll gate.', 'It is holding a contract.'],
    text: [
      'At the top of the last hill, a toll gate burns without being consumed. A figure with red skin and a wiry beard leans against it, reading from a long scroll.',
      '"Courier," it says, without looking up. "Your name isn\'t in here, which is a shame. Everyone else\'s is."'
    ]
  },
  {
    id: '6-gorrath',
    chapter: 6,
    at: 'boss',
    title: 'GORRATH',
    overlay: ['The bearded devil rolls up its scroll.', '"The vial. It\'s in the terms."'],
    text: [
      'Gorrath tucks the scroll into its belt and lifts a saw-toothed glaive. "Your King signed for the dragon\'s storm. We deliver when it wakes. The vial is a breach of contract."',
      'Its beard writhes like a nest of wire. It smells exactly like Redd said it would.'
    ]
  },
  {
    id: '6-the-terms',
    chapter: 6,
    at: 'after',
    title: 'THE TERMS',
    overlay: ['Gorrath dissolves into smoke.', 'Its scroll falls at your feet.'],
    text: [
      "The devil burns away, but the scroll remains. It's the pact, signed in the King's hand and sealed in something darker than wax.",
      'The terms are simple. When Vharrok wakes, the Pit will chain him and give his lightning to Aldric Vane. The price is "the coast and all who live there." The King has sold his own kingdom.'
    ]
  },
  {
    id: '7-cold-country',
    chapter: 7,
    share: 0,
    title: 'COLD COUNTRY',
    overlay: ['Frost on the high meadows.', 'Wolves the color of snow watch from the ridges.'],
    text: [
      'The highlands are cold even in the afternoon. Winter wolves pace along the ridgelines, white against the dark pines.',
      "They follow you for an hour without coming closer. They're waiting to see who else is hunting you."
    ]
  },
  {
    id: '7-the-king-s-knights',
    chapter: 7,
    share: 0.25,
    title: "THE KING'S KNIGHTS",
    overlay: ['Armored riders crest the hill behind you.', 'They fly the royal banner.'],
    text: [
      "Six knights in full plate ride over the hill behind you. They don't shout or ask you to stop. They just lower their lances and come on.",
      "The King has given up on bandits. He's sending his best now."
    ]
  },
  {
    id: '7-the-last-pages',
    chapter: 7,
    share: 0.5,
    title: 'THE LAST PAGES',
    overlay: ["A note is sewn into the journal's cover.", '"Read this if you reach the highlands."'],
    text: [
      "A thread has come loose on the journal cover. Inside is a folded letter in Wren's handwriting, addressed to whoever carries this.",
      'If the tower is empty when you arrive, do not despair. Read the last page of this journal then, and not before. You flip to the back. The last page is sealed with wax.'
    ],
    choices: [
      {
        id: 'break-the-seal',
        label: 'BREAK THE SEAL',
        result:
          'The wax cracks. The last page is short. You read it twice, then ride on in silence, knowing what waits at the tower.'
      },
      {
        id: 'wait-as-she-asked',
        label: 'WAIT, AS SHE ASKED',
        result: 'You close the journal. The wax holds.'
      }
    ]
  },
  {
    id: '7-the-burning-camp',
    chapter: 7,
    share: 0.75,
    title: 'THE BURNING CAMP',
    overlay: ["The knights' camp is on fire.", 'Something with barbs is walking through it.'],
    text: [
      "That night you see a glow ahead. The knights' camp is burning, and the knights are fleeing on foot.",
      "A tall figure covered in barbs walks through the flames, throwing fire from its hands. It isn't attacking you. It's clearing the road so it can have you to itself."
    ]
  },
  {
    id: '7-skarr',
    chapter: 7,
    at: 'boss',
    title: 'SKARR',
    overlay: ['The barbed devil steps out of the fire.', '"Gorrath was sloppy. I am not."'],
    text: [
      "Skarr is twice Gorrath's size, covered in spines as long as your forearm. Flames drip from its fingers onto the road.",
      '"The knights were too slow," it says. "The King\'s terms have a deadline, courier, and you are making us late."'
    ]
  },
  {
    id: '7-a-knight-s-thanks',
    chapter: 7,
    at: 'after',
    title: "A KNIGHT'S THANKS",
    overlay: ['Skarr falls. The fires go out.', 'One knight stays behind.'],
    text: [
      "The devil collapses into ash. The camp's fires go out with it.",
      'One young knight, her armor scorched, takes off her helmet. "We were told you were a thief," she says. "Devils don\'t hunt thieves." She turns her horse west, toward the coast and the King.'
    ]
  },
  {
    id: '8-the-wall-of-the-world',
    chapter: 8,
    share: 0,
    title: 'THE WALL OF THE WORLD',
    overlay: ['The Rockies rise ahead like a wall.', 'One road climbs through them.'],
    text: [
      "The mountains fill the whole sky. There's only one pass through, and the old stories say it has a keeper.",
      'The journal confirms it: Brannoc lets no one through who has not earned it. Not even us.'
    ]
  },
  {
    id: '8-the-unicorn',
    chapter: 8,
    share: 0.25,
    title: 'THE UNICORN',
    overlay: ['A white shape stands in the meadow.', 'It bows its horn to the vial.'],
    text: [
      'In a high meadow, a unicorn steps out of the mist and lowers its horn, not toward you, but toward the vial in your coat.',
      'For a moment the silver inside glows. Your legs stop aching. Then the unicorn is gone, and the mist closes behind it.'
    ]
  },
  {
    id: '8-the-assassin-s-note',
    chapter: 8,
    share: 0.5,
    title: "THE ASSASSIN'S NOTE",
    overlay: ['A dagger is pinned to a trail marker.', 'A note is wrapped around it.'],
    text: [
      "A black dagger pins a note to a trail marker. The King's patience is ended. So is yours. — a friend of the Pit.",
      "You ride the next ten miles watching every shadow. The King has started paying people who don't miss."
    ],
    choices: [
      { id: 'take-the-dagger', label: 'TAKE THE DAGGER', result: "It's lighter than it looks, and colder." },
      { id: 'leave-it', label: 'LEAVE IT', result: 'Let them wonder if you read it.' }
    ]
  },
  {
    id: '8-the-keeper-s-gate',
    chapter: 8,
    share: 0.75,
    title: "THE KEEPER'S GATE",
    overlay: ['The pass is blocked by a wall of stone.', 'The wall opens its eyes.'],
    text: [
      'The road ends at a sheer wall of grey rock. Then the rock moves. Brannoc unfolds himself from the mountainside, taller than a church.',
      '"Many have come this year," he rumbles. "Mages. Assassins. Devils. I sent them all back down. Now you."'
    ]
  },
  {
    id: '8-brannoc',
    chapter: 8,
    at: 'boss',
    title: 'BRANNOC',
    overlay: ['The stone giant lifts a boulder.', '"Show me you can carry it."'],
    text: [
      "Brannoc doesn't care about kings or devils. He only cares whether you're strong enough for what waits on the other side.",
      '"The Storm is waking," he says. "If you cannot pass me, you cannot face him."'
    ]
  },
  {
    id: '8-the-keeper-steps-aside',
    chapter: 8,
    at: 'after',
    title: 'THE KEEPER STEPS ASIDE',
    overlay: ['Brannoc sets down the boulder.', '"Go. You\'ve earned the road."'],
    text: [
      'The giant kneels, breathing hard, and laughs like a rockslide. He steps aside, and the pass opens behind him.',
      '"I knew the last Healer," he says. "She rode like you. Stubborn." Before you can ask what he means by last, he\'s already turned back into stone.'
    ]
  },
  {
    id: '9-the-boiling-land',
    chapter: 9,
    share: 0,
    title: 'THE BOILING LAND',
    overlay: ['Steam rises from every crack in the earth.', 'The ground is too hot to touch.'],
    text: [
      'You ride onto the Dragonmire plateau. Steam pours from vents on both sides of the road, and the mud bubbles in shades of orange and green.',
      'Every few minutes the ground shudders. Each shudder is stronger than the last.'
    ]
  },
  {
    id: '9-dreams-made-flesh',
    chapter: 9,
    share: 0.25,
    title: 'DREAMS MADE FLESH',
    overlay: ['The monsters here look half-finished.', 'Like something imagined them in a hurry.'],
    text: [
      "The creatures here are wrong. A sphinx with no face. A dragon of brass that flickers like a candle. These are the Storm's dreams, leaking out and taking shape.",
      "Something is helping them. Something is feeding on the dreams before they're done."
    ]
  },
  {
    id: '9-the-king-arrives',
    chapter: 9,
    share: 0.5,
    title: 'THE KING ARRIVES',
    overlay: ['A golden carriage blocks the road.', 'King Aldric Vane steps down to meet you.'],
    text: [
      'King Aldric is smaller than his portraits and much more tired. His hands shake. Black lines run under his skin, like ink.',
      '"Give me the vial," he says quietly, "and I will tear up the pact. You have my word." Behind him, the pact\'s seal glows in his coat pocket, and you know it can\'t be torn up.'
    ],
    choices: [
      { id: 'refuse-him', label: 'REFUSE HIM', result: '"Then you have doomed us both," he whispers.' },
      {
        id: 'ask-why-he-did-it',
        label: 'ASK WHY HE DID IT',
        result: '"The coast was dying anyway," he says. "I wanted to save something."'
      }
    ]
  },
  {
    id: '9-the-king-s-guardian',
    chapter: 9,
    share: 0.75,
    title: "THE KING'S GUARDIAN",
    overlay: ["The King's shadow grows wings.", 'It was never his shadow.'],
    text: [
      "The King's shadow peels off the ground and keeps growing: a bloated shape with tiny wings and a pig's snout, fat with stolen dreams.",
      'The King falls to his knees. "It goes where I go," he says. "I thought it was protecting me."'
    ]
  },
  {
    id: '9-murrow-of-dreams',
    chapter: 9,
    at: 'boss',
    title: 'MURROW-OF-DREAMS',
    overlay: ['The nalfeshnee spreads its wings.', 'It has eaten nine centuries of dreams.'],
    text: [
      "The demon has been feeding on Vharrok's sleep for years, and every dream it ate made the dragon sleep worse.",
      'It howls, and for a second you see your own worst dreams in its eyes. Then you start pedaling.'
    ]
  },
  {
    id: '9-the-king-s-choice',
    chapter: 9,
    at: 'after',
    title: "THE KING'S CHOICE",
    overlay: ['The demon bursts into a cloud of moths.', 'The King is still kneeling.'],
    text: [
      "The nalfeshnee falls apart into grey moths that blow away in the steam. The black lines fade from Aldric's hands.",
      'He doesn\'t try to stop you. "The Healer\'s tower is in the caldera," he says. "Go. And if anything is left of my kingdom when you\'re done, tell them I\'m sorry."'
    ]
  },
  {
    id: '10-into-the-caldera',
    chapter: 10,
    share: 0,
    title: 'INTO THE CALDERA',
    overlay: ["The road drops into the volcano's heart.", 'Lightning flickers under the ground.'],
    text: [
      "The last road winds down into the caldera, an old volcano so big you can't see the far rim. Blue light flickers under the rocks.",
      'The Pit has come for its prize. Devils and demons pour out of the vents, all of them heading for the center.'
    ]
  },
  {
    id: '10-the-pit-opens',
    chapter: 10,
    share: 0.25,
    title: 'THE PIT OPENS',
    overlay: ['A balor stands over a burning crack.', "It's holding chains as thick as trees."],
    text: [
      'On a ridge above the road, a balor and a pit fiend stand over a crack full of fire, unrolling chains made for something enormous.',
      "They aren't waiting for the King anymore. With or without his pact, they mean to take the Storm."
    ]
  },
  {
    id: '10-the-empty-tower',
    chapter: 10,
    share: 0.5,
    title: 'THE EMPTY TOWER',
    overlay: ["The Healer's tower stands by a blue spring.", 'Its door is open. No one is home.'],
    text: [
      "The tower is just like Wren's map: white stone, a silver drop over the door, beside a spring the color of the sky.",
      "It's empty. Dust on the table. A cold hearth. A bed that hasn't been slept in for years. The Healer is gone. Spindle flies straight to a perch by the window. It has been here before."
    ]
  },
  {
    id: '10-the-last-page',
    chapter: 10,
    share: 0.75,
    title: 'THE LAST PAGE',
    overlay: ['You break the wax seal at last.', "Wren's handwriting, steady to the end."],
    text: [
      '"The Healer died three winters ago. I was her last student, and I was not ready. If you are reading this, I wasn\'t ready to finish either."',
      '"The vial was never meant for the Healer. It was meant for whoever arrived. Pour it into the spring with your own hands. Then you are the Healer, and the Order lives as long as you do. — Sera Wren"'
    ]
  },
  {
    id: '10-vharrok-the-storm-beneath',
    chapter: 10,
    at: 'boss',
    title: 'VHARROK, THE STORM BENEATH',
    overlay: ['The spring explodes upward.', 'The Storm is awake.'],
    text: [
      "The ground splits open and Vharrok rises out of it: blue scales, a horn like a lightning rod, eyes as wide as wagon wheels. The devils' chains snap like thread.",
      "He isn't evil. He's half asleep, furious and in pain from nine centuries of stolen dreams. He'll level everything until he's exhausted enough to rest. Ride until he tires."
    ]
  },
  {
    id: '10-stillwater',
    chapter: 10,
    at: 'after',
    title: 'STILLWATER',
    overlay: ['The dragon sinks into the spring.', 'You pour the vial.'],
    text: [
      'Vharrok slumps into the spring, eyes half closed. You uncork the vial and pour. The silver spreads through the blue water like moonlight.',
      'The dragon sighs, a long, deep breath that blows out every devil fire in the caldera, and sinks into sleep. The ground goes still.'
    ]
  },
  {
    id: '10-the-healer',
    chapter: 10,
    at: 'end',
    title: 'THE HEALER',
    overlay: ['You are the Healer now.', "The road home is long. You'll ride it."],
    text: [
      "The Pit's chains lie rusting on the rocks. Without the dragon, the King's pact is worthless, and the devils go back to wherever devils go.",
      "You clean the tower, light the hearth and hang Wren's iron key by the door. In a generation, the Stillwater will wear thin again, and someone will have to ride to the coast to brew more. That someone is you. Spindle drops one last coin on the table and settles in by the window."
    ]
  }
]);
export const STORY_LINES = Object.freeze({
  1: {
    quiet: [
      [
        "The bells are fainter now. You ride until you can't hear them at all.",
        'Fog beads on your sleeves. The coast road curls inland.',
        'The vial sits heavy in your coat. You keep a hand near it.',
        'A fishing boat drifts offshore with no one at the oars.',
        "You think of the courier's face. You never learned her name.",
        'Gulls wheel overhead. None of them seem afraid of you.',
        "A milestone reads COAST ROAD. Someone has scratched out the King's crest.",
        'Hooves, far behind. Then nothing. Then hooves again.',
        "You whisper the word to yourself: Healer. It's all you have."
      ],
      [
        'You unfold the map again. The silver drop sits at the edge of the world.',
        'S. Wren. The courier had a name, and now you have her map.',
        'The iron key is warm. It stays warm, even in the sea wind.',
        'Fresh hoofprints in the mud, heading east like you.',
        'A shepherd waves, then sees your face and looks away.',
        'Wanted posters flap on every post. The ink is still wet.',
        'The vial feels warmer when you ride hard.',
        "A torn courier's ribbon flutters on a fence post.",
        '"Do not stop at the King\'s inns." You pass three. You don\'t stop.'
      ],
      [
        "The fisherman's words ride with you: a man named Redd.",
        'A red thread is snagged on a bramble. Someone passed this way in a hurry.',
        'Two hundred crowns. You wonder what the vial is worth to the King.',
        'Fog rolls in off the water, then lifts as fast as it came.',
        'A gull drops a crab on the road ahead and watches you swerve.',
        'A stranger at a well fills his flask and studies your bicycle too long.',
        "The bells have stopped for good. Somehow that's worse.",
        "You catch yourself talking to the vial. It doesn't answer. Probably.",
        'The sea is behind you now. You smell pine for the first time.'
      ],
      [
        'Smoke on the bluff. Thin, steady, patient.',
        "Someone has laid a coin on a fence post, face up. The King's face.",
        "The road narrows to a single cart's width. Good for an ambush.",
        'Your legs are tired, but the vial seems to hum louder.',
        'A crow flies ahead of you, landing, waiting, landing again.',
        'You hear someone whistling a tavern song up the hill.',
        'Crown after crown, flipped and caught. You can almost hear it.',
        'The first ridge rises ahead. The smoke rises from the top.'
      ]
    ],
    downhill: [
      'The road drops toward the sea. Salt wind fills your lungs.',
      'Coasting, you hear only the surf and your freewheel.',
      'Below, the bay opens up: grey water, white foam, no ships.',
      "You lean through the bend. For a moment, you forget you're hunted.",
      'The vial hums against your ribs, as if it likes the speed.',
      'At the bottom, a bridge of old timbers creaks under your wheels.',
      'Mist pours over the cliff edge like slow water.',
      'You pass a tide pool so still it holds the whole sky.'
    ],
    spindle: []
  },
  2: {
    quiet: [
      [
        'Snow squeaks under your tires. Your breath hangs in the air.',
        "Redd's letter is folded in your pocket. My friends below grow impatient.",
        'A mastiff howls somewhere below. Another answers.',
        'The air thins. Every pedal stroke counts double.',
        'Pine branches sag under fresh snow, then drop it all at once.',
        "You pass a cairn topped with a carved silver drop. Wren's people were here.",
        'The vial frosts over, then clears in your hand.',
        "A soldier's lost glove lies in the road. Still warm.",
        'You count torches below. Twelve. Then fifteen.'
      ],
      [
        'Pale handprints mark a rock face. Someone climbed out of the mountain.',
        "The drow's words stick with you: they think the shaking comes from the mountains.",
        'Ice cracks on a frozen tarn beside the road.',
        'Something small skitters into a cave mouth as you pass.',
        'Old mine carts lie tipped by the road, filled with snow.',
        'The ground shivers. Snow slides off a ledge above you.',
        'A drow arrow is lodged in a tree, wrapped in a strip of black silk.',
        'You feel watched from below, not behind.',
        'Far down the slope, iron wheels grind on stone.'
      ],
      [
        'The cage on wheels haunts you. It was built for one rider. You.',
        "Ironhoof's shoes spark on every stone. You can hear them miles away.",
        'A soldier\'s song drifts up the mountain: "Catch the thief, earn the gold."',
        'Your fingers are numb. You flex them on the bars.',
        "Ravens follow the iron wagon like it's a feast on wheels.",
        'The boar tracks in the snow are larger than your wheels.',
        'You find an iron horseshoe, warped by heat, lying in the road.',
        'Snow starts to fall. Good. It will hide your tracks.',
        'The summit sign is buried to its last letter: S.'
      ],
      [
        'You can see the desert now, brown and flat to the end of the world.',
        'Somewhere behind you, the hoofbeats speed up.',
        'The air smells of hot iron and horse.',
        'A rockfall has half-blocked the road. You squeeze through.',
        "The soldiers' shouts have stopped. Only the hooves remain.",
        'Your heart pounds. So does the mountain.',
        'You check the vial. It is calm. It has more faith than you do.',
        'The switchback below you shakes with every hoofbeat.'
      ]
    ],
    downhill: [
      'The switchbacks unwind below you like a dropped ribbon.',
      'Cold wind roars past your ears. Your eyes water.',
      'You can see the brown desert far below, shimmering.',
      'A hawk keeps pace with you down the mountain.',
      'Ice on the shoulder. You hold your line and breathe.',
      'The snow thins to slush, then to mud, then to dust.',
      'You fly past a frozen waterfall, blue inside like a gem.',
      'The air warms with every bend. Your fingers come back to life.'
    ],
    spindle: [
      [],
      [],
      [
        'Spindle rides on your shoulder, glaring at the soldiers below.',
        'Spindle drops a frozen coin into your glove. Where does it find these?'
      ],
      [
        'Spindle caws once, sharp. Hooves on the switchback.',
        'Spindle circles above the pass, watching the iron wagon.'
      ]
    ]
  },
  3: {
    quiet: [
      [
        'Heat rises off the black rock in waves.',
        'The ground hums. You feel it through the pedals.',
        'Sage crushes under your tires and fills the air.',
        'Old wagon ruts run beside the road, older than the King.',
        'A lizard watches you from a lava stone, perfectly still.',
        'There is no shade. There is only the road and the sun.',
        "The vial's silver swirls faster here, restless.",
        'A dry wind carries the smell of sulfur from the east.',
        "The key in your pocket grows warmer. You're close to something."
      ],
      [
        'Wren\'s journal, page one: "Mistress Ondine says I have steady hands. I hope she is right."',
        'Wren writes about brewing Stillwater: salt from seven tides, stirred by moonlight.',
        '"The Storm has slept nine hundred years. We keep him sleeping. That is all we do."',
        'A crow lands on a fence post and follows you for a mile.',
        'Wren\'s journal: "Ondine\'s letters come less often now. The tower is very far."',
        '"Every courier carries the vial once. I am the only courier left."',
        'Wren drew the dragon in the margin. Huge. Curled. Asleep. Smiling, almost.',
        "Wren's journal says the desert used to be cold every night.",
        '"If the Storm wakes, the sky over the whole kingdom breaks."'
      ],
      [
        "The dead don't chase you. But they don't stop walking either.",
        'A dead miner shuffles past, lamp still lit, walking east.',
        'Wren\'s journal: "When the Storm dreams, the dead hear him."',
        'A pale figure watches from a ridge: the drow scout. She raises a hand.',
        'The dead hum as they walk. It sounds like a lullaby.',
        "A child's shoe lies in the road, pointing east.",
        'Wren\'s journal: "Do not stop them. Do not follow them. Ride."',
        'The ground is warm enough to feel through your soles.',
        'The lullaby the dead were humming is stuck in your head.'
      ],
      [
        'Steam ahead. The boiling spring breathes like a sleeping animal.',
        'Wren\'s journal: "Old Mother guards the crossing. She was here before the bridge."',
        'The bridge planks are dark with water. Something has been climbing them.',
        "A fisherman's boat lies overturned on the shore, cracked in half.",
        'Bubbles rise in a long line across the lake, heading toward the bridge.',
        'Wren\'s journal: "Old Mother is not evil. She is old, and warm, and hungry."',
        "The water steams harder as you get close. It knows you're here.",
        'You hear something huge breathing under the steam.'
      ]
    ],
    downhill: [
      'The road falls into a dry wash. Gravel hisses under you.',
      'You coast past a lava tube, black and breathing warm air.',
      'Juniper shadows flick across the road like fingers.',
      'The horizon stretches so far it bends.',
      'Dust devils spin on the plain below.',
      'The road levels. The heat waits for you at the bottom.',
      'A dead shepherd walks beside you for a few strides, then falls behind.',
      "Wren's journal flutters open in the wind to a drawing of a dragon."
    ],
    spindle: [
      [
        'Spindle flies with its beak open in the heat. Ravens do that.',
        "Spindle brings you a shiny pebble. It's not a coin. Spindle insists it is."
      ],
      [
        "Spindle perches on Wren's journal and croaks at her handwriting.",
        "Spindle finds a drawing of itself in the journal's margin and preens."
      ],
      [
        "Spindle won't land anywhere near the walking dead.",
        "Spindle drops a small red potion at your feet, taken from a dead miner's belt."
      ],
      [
        'Spindle circles the crater lake, calling warnings.',
        'Spindle lands on the bridge rail and refuses to cross first.'
      ]
    ]
  },
  4: {
    quiet: [
      [
        'Red cliffs rise on both sides. Your echo rides with you.',
        'A shadow crosses the road. Nothing above you casts it.',
        'Wren\'s journal: "The canyons remember. Ride through them quickly."',
        'Bones in the sand: a worg, picked clean.',
        'Heat shimmer makes the road ahead look like water.',
        'A carving on a boulder shows a silver drop and a dragon.',
        'Your shadow stretches long, then short, then wrong.',
        "Wind sings through a stone arch. It sounds like the dead's lullaby.",
        'Wren\'s journal: "Sir Callum walked this road ten times. He never lost a vial."'
      ],
      [
        "The satyr's tune drifts after you, faint and cheerful.",
        "A vulture watches from a ledge. It doesn't follow. Yet.",
        'Something that smells like a hot coal is paying the animals. You think about that.',
        'Wren\'s journal: "Ondine says devils cannot cross running water. I hope that is true."',
        'A worg tracks you along the canyon rim, keeping its distance.',
        'Your water bottle is as warm as tea.',
        'A coyote laughs somewhere. Then a second coyote laughs back.',
        'Wren\'s journal: "The Warden taught me to ride. He laughed at my wobbles."',
        "You ride over a coin on the road. It's still hot."
      ],
      [
        "Wren's warning plays in your head: do not stop at the Warden's Rest.",
        "Wren's journal: \"The King's mages asked for Callum's bones. We said no. Twice.\"",
        'Somewhere behind you, armor clanks. Or you imagine it.',
        "A mage's sigil is burned into a canyon wall, still smoking.",
        'Wren\'s journal: "Callum wore the silver drop on his shield. So did the Order before him."',
        'The air goes cold for a moment, in the middle of the desert.',
        'Heavy footsteps, evenly spaced, somewhere ahead of you.',
        "A vulture circles the canyon floor. It's waiting for something.",
        'Wren\'s journal: "If they ever wake him, Callum will hate it."'
      ],
      [
        'The footprints in the rock lead east. Heavy. Patient.',
        'You find a gauntlet on the road. Empty. Cold.',
        'A red glow flickers between the canyon walls ahead.',
        'Wren\'s journal: "Callum used to say: steady blows win long fights."',
        'Wren\'s journal, underlined twice: "Steady blows."',
        "The canyon narrows. The armor's footsteps grow louder.",
        "You ride past the open tomb. You don't look inside.",
        'Metal scrapes on stone, just around the next bend.'
      ]
    ],
    downhill: [
      'The canyon swallows the road. You fly down into red shade.',
      'Your tires sing on smooth sandstone.',
      'The walls close in, then open on a long, falling valley.',
      'Cool air rises from the canyon floor.',
      'You pass a waterfall of sand pouring off a ledge.',
      'The descent goes on and on. The desert is giving way.',
      'Your echo races you down the canyon and wins.',
      'A hawk drops past you into the gorge, then rises again.'
    ],
    spindle: [
      [
        'Spindle chases a hawk away from your head.',
        'Spindle returns from the canyon rim with a gold coin and a smug look.'
      ],
      [
        "Spindle caws along with the satyr's tune. It's not an improvement.",
        "Spindle steals a worg's bone and drops it into a gorge."
      ],
      [
        "Spindle won't go near the tomb. It knows this place.",
        "Spindle brings you a tarnished silver drop pin, the Order's, very old."
      ],
      [
        'Spindle lands on your shoulder and stays very still.',
        'Spindle clacks its beak at the sound of armor. It knew Callum, once.'
      ]
    ]
  },
  5: {
    quiet: [
      [
        'Orchards in bloom. Petals stick to your tires.',
        'A farm dog runs beside you, tail up, barking happily.',
        'The river slides past, brown and patient.',
        'Wren\'s journal: "The lowlands are kind. Do not stay."',
        'A child holds out an apple as you pass. You take it.',
        'The fields smell of cut hay and coming rain.',
        'A windmill turns slowly, creaking a greeting.',
        "You realize you haven't been afraid for almost an hour.",
        'Wren\'s journal: "Ondine grew up here. She said the river taught her patience."'
      ],
      [
        "Harpies sing from the willows. You don't listen too closely.",
        'Hippogriff feathers drift down from the sky.',
        'A farmer shouts across the field: "Watch the willows, traveler!"',
        'Wren\'s journal: "Harpies sing what you most want to hear. Ride faster."',
        "A harpy sings your name. You've never told anyone your name here.",
        "The farm boy's words ride with you: the mountains are too hot now.",
        'Wren\'s journal: "Ondine\'s last letter was short. Her hand shook."',
        'Swallows skim the river. The harpies leave them alone.',
        'You pass a scarecrow wearing a royal tunic. Someone has a sense of humor.'
      ],
      [
        "Redd's posters are everywhere. The drawing of your bicycle is improving.",
        'Captain Redd. You wonder what the King promised him.',
        'Wren\'s journal: "Bandits are just hungry men who found a sword."',
        "A bridge-keeper's hut stands empty, door swinging.",
        "Two of Redd's men ride past the other way. They don't look twice. Good.",
        'A royal banner hangs from a farmhouse. The farmer looks ashamed of it.',
        'Wren\'s journal: "Rivers are older than kingdoms. Trust the river."',
        "A ferryman's horn sounds far downstream.",
        "Someone has drawn a mustache on Redd's poster. You approve."
      ],
      [
        'Smoke rises from where the bridge used to be.',
        'Twenty horses graze by the river. Redd brought friends.',
        'Wren\'s journal: "If you must fight, fight where the footing is good."',
        'You hear Redd laughing somewhere ahead. He sounds nervous.',
        "A red scarf flutters from the ferry's mast like a flag.",
        'The river is wide and fast here. No way around.',
        'Wren\'s journal: "Courage is just stubbornness with a better reason."',
        "The ferry rocks at its rope. Someone's waiting on deck."
      ]
    ],
    downhill: [
      'The road rolls down to the riverbank. Mist on the water.',
      'You coast between rows of apple trees, branches heavy.',
      'A heron lifts off the shallows as you pass.',
      'The river widens below you, silver in the sun.',
      'Cows watch you fly by, unimpressed.',
      'At the bottom, the frogs fall silent all at once.',
      'An orchard boy cheers as you fly past. You wave without looking.',
      'The wind smells of apples and river mud.'
    ],
    spindle: [
      [
        'Spindle steals an apple from an orchard and drops it in your lap.',
        'Spindle rides on a hay cart for a mile, then catches up.'
      ],
      [
        'Spindle dives at the harpies until they scatter.',
        'Spindle brings a healing potion from a farmhouse windowsill. You leave a coin.'
      ],
      [
        "Spindle tears down one of Redd's posters and drops it in the river.",
        "Spindle lands on a bandit's hat as he rides past. He doesn't notice."
      ],
      [
        'Spindle scouts the ferry and comes back cawing: twenty men.',
        'Spindle drops three coins in your hand. A bribe for the ferryman, maybe.'
      ]
    ]
  },
  6: {
    quiet: [
      [
        'A fire ring smolders on a ridge. Nothing grows inside it.',
        'The grass is golden and dry. It whispers like a crowd.',
        "Redd's words ride with you: red skin, beards like wire.",
        'Wren\'s journal: "Devils cannot enter where they are not invited. Someone has invited them."',
        'Scorch marks run along the road in a perfect line.',
        'The smoke smells of burning hair. You know what that means now.',
        'A burned wagon sits by the road, its owners long gone.',
        'The hills roll on. Every crest shows another fire.',
        "The vial is hot now, not warm. It doesn't like this place."
      ],
      [
        "A wyrmling's roar echoes, high and squeaky.",
        "The shepherd's words stay with you: something's calling them.",
        'Wren\'s journal: "Dragon eggs sleep until the Storm stirs. Then they all wake."',
        'A cracked eggshell, big as a barrel, lies in a ditch.',
        'You hear a voice under the road, slow and far away: "So... tired..."',
        'Wren\'s journal: "The Storm talks in his sleep. Couriers hear it. Do not answer."',
        'Two wyrmlings squabble over a dead sheep. They ignore you.',
        'The ground rumbles. The wyrmlings all look east at once.',
        '"So tired," says the voice again. You pedal harder.'
      ],
      [
        "Will-o'-wisps flicker on the horizon, even in daylight.",
        "A wisp sounds like Wren. You know it isn't. It still hurts.",
        'Wren\'s journal: "The wisps feed on hope. Give them nothing."',
        "You find a coin in the dust. It's hot to the touch.",
        'Marsh water bubbles. Something under it is breathing fire.',
        'Wren\'s journal: "My mother was a courier. She never came home."',
        'Wren\'s journal: "I am not afraid of the road. I am afraid of arriving too late."',
        "The voice under the road hums the dead's lullaby.",
        'A wisp floats close, glowing the exact color of the vial.'
      ],
      [
        'A toll gate burns on the last hill. It does not burn down.',
        'Paper ash drifts on the wind. Names, written in red.',
        'The smell of brimstone is so strong your eyes water.',
        'Wren\'s journal: "Devils keep their word. That is what makes them dangerous."',
        'A scroll flaps in the wind ahead, longer than the road.',
        'You hear a pen scratching. Somehow, over the wind, you hear a pen.',
        'The hills fall silent. Even the fires stop crackling.',
        'Someone at the gate is reading names aloud. Thousands of them.'
      ]
    ],
    downhill: [
      'Down through golden grass, the wind tugging at you.',
      'Smoke drifts across the road and you plunge through it.',
      'A fire ring flares as you pass, then dies.',
      "The valley below is green. The fires haven't reached it.",
      'You hear bells again, faint. Imagination, surely.',
      'At the bottom, a creek. You fill your bottle gratefully.',
      'A wyrmling glides beside you, wings wobbling, then lands in a heap.',
      "Ash swirls behind your wheels like a comet's tail."
    ],
    spindle: [
      [
        'Spindle flies high above the smoke and calls down what it sees.',
        'Spindle coughs. Even ravens hate brimstone.'
      ],
      [
        'Spindle chases a wyrmling across a field. The wyrmling runs.',
        "Spindle brings a green dragon scale, still warm. It's worth a lot."
      ],
      [
        "Spindle ignores the wisps. Ravens can't be fooled by lights.",
        'Spindle finds a potion in a burned wagon. Still sealed.'
      ],
      [
        'Spindle lands on the burning toll gate and screams at it.',
        "Spindle won't fly near the scroll. It knows a contract when it sees one."
      ]
    ]
  },
  7: {
    quiet: [
      [
        'Frost on your handlebars. Your fingers ache.',
        "The pact's terms ride with you: the coast and all who live there.",
        'Winter wolves pace the ridge, white against the pines.',
        'The King sold everyone you passed. The fisherman. The farm boy. Everyone.',
        'A frozen waterfall hangs like glass.',
        'Wren\'s journal: "The highlands are honest. They want to kill you, and they say so."',
        'Your breath freezes into tiny crystals.',
        'An owl calls once, then silence.',
        'The stars come out early here, sharp and cold.'
      ],
      [
        'Lance tips glint far behind you. The knights are coming.',
        'Hoofprints in the frost, shod with royal iron.',
        'Wren\'s journal: "Knights follow orders. Devils write them."',
        "Six riders. Then the wind shifts, and you can't hear them.",
        "The knights' banners hang limp. Even the wind won't help them.",
        'Wren\'s journal: "Ondine once healed a knight who had been sent to kill her."',
        "A winter wolf howls, and the knights' horses scream.",
        "You pass a knight's camp from last night. They left in a hurry.",
        'Somewhere ahead, a fire burns that should not.'
      ],
      [
        "Wren's letter crackles in your coat. The wax seal holds.",
        '"If the tower is empty when you arrive, do not despair." Empty? Why would it be empty?',
        'Wren\'s journal: "I have been practicing the brewing. My hands still shake."',
        "You think about the sealed page more than you'd like to admit.",
        'Wren\'s journal: "Ondine never writes anymore. I tell myself she is busy."',
        'The wolves on the ridge stop and watch something to the east.',
        'A burning smell, wrong for the cold. Something is cooking the snow.',
        'Wren\'s journal: "Whoever reads this: I\'m sorry. It should have been me."',
        'The sealed page is warm under your thumb. You leave it alone.'
      ],
      [
        'Fire glows on the snow ahead. Too orange, too high.',
        'A knight runs past you on foot, helmet gone, eyes wide.',
        'Melted snow runs down the road in steaming streams.',
        'Spines, long as spears, stick out of a tree trunk.',
        'Wren\'s journal: "Barbed devils hunt for sport. Do not run in a straight line."',
        "The knights' horses gallop past, riderless.",
        'Something laughs in the fire. It sounds pleased to see you.',
        'Flames drip from the trees ahead like burning sap.'
      ]
    ],
    downhill: [
      'Down through frozen pines, the cold biting your face.',
      'Your brakes squeal on the icy grade. You ease off and trust the road.',
      'The valley floor glows with frost under the moon.',
      'Snow blows sideways. You ride through it, blind and fast.',
      'A winter wolf runs alongside, then veers into the trees.',
      'The cold lifts as you drop. You can feel your hands again.',
      'Northern lights ripple overhead, green and violet.',
      'Your tires crunch through a crust of ice, then find bare road.'
    ],
    spindle: [
      [
        'Spindle fluffs its feathers against the cold, twice its usual size.',
        "Spindle drops a frozen coin. It's colder than the air."
      ],
      ['Spindle caws a warning: lances behind.', "Spindle steals a knight's ribbon and wears it proudly."],
      [
        "Spindle perches on your knuckles while you hold Wren's letter.",
        'Spindle taps the wax seal with its beak, then looks at you. Not yet.'
      ],
      [
        'Spindle flies ahead toward the fire and comes back singed.',
        "Spindle finds a potion in an abandoned knight's pack."
      ]
    ]
  },
  8: {
    quiet: [
      [
        'The peaks are so tall the clouds snag on them.',
        'Wren\'s journal: "Brannoc lets no one through who has not earned it. Not even us."',
        'Rockfall rattles somewhere above. You ride a little faster.',
        'A mountain goat stares at you from an impossible ledge.',
        'Thin air. Bright sun. Every breath is a fight.',
        "The young knight's words ride with you: devils don't hunt thieves.",
        'Wren\'s journal: "The mountains were here before the dragon. They do not fear him."',
        'Snowmelt rushes in a hundred tiny streams.',
        'Wind screams through the pass ahead.'
      ],
      [
        "The unicorn's silver light still tingles in your legs.",
        'Wren\'s journal: "Unicorns bow only to the Healer\'s work."',
        'A ring of white flowers grows where the unicorn stood.',
        'You feel lighter. Not stronger. Lighter.',
        'Wren\'s journal: "Ondine met a unicorn once. She never told me what it said."',
        'Clouds part on a valley of wildflowers, impossibly bright.',
        "Your bike seems quieter, smoother, as if it's been tuned.",
        'A deer and a wolf drink side by side at a stream. Neither looks at you.',
        'Wren\'s journal: "Some things on this road will help you. Let them."'
      ],
      [
        'Black daggers have been thrown into tree trunks along the road.',
        "A mage's campfire, still smoking. No one in sight.",
        'Wren\'s journal: "Assassins never strike where you are looking."',
        'You stop looking at the trees. You start looking at shadows.',
        'A tripwire glints across the road. You hop it.',
        'A raven drops a black feather on your handlebars.',
        'Wren\'s journal: "The King pays the Pit. The Pit pays assassins. Everyone is in debt."',
        'You hear a bowstring creak. Then a rockfall. Then nothing.',
        "Somewhere above you, someone curses. Brannoc's rocks are not friendly to anyone."
      ],
      [
        'Faces seem carved into the cliffs. Did one just blink?',
        'The road ends in a wall of stone. The wall is breathing.',
        'Wren\'s journal: "Brannoc asks one question with his fists: can you carry it?"',
        "Boulders lie stacked by the road like a giant's toy blocks.",
        'The ground thumps once. Like a heartbeat. Or a footstep.',
        'Wren\'s journal: "I was not strong enough the first time. He sent me back down."',
        'A pile of broken swords lies at the foot of the wall.',
        'The mountain clears its throat.'
      ]
    ],
    downhill: [
      'The road plunges between granite walls. Your speed climbs.',
      'A marmot whistles a warning as you fly past.',
      'Snowmelt streams across the road. Spray hits your shins.',
      'Far below, a lake sits like a dropped mirror.',
      'You lean into a hairpin and feel the mountain lean with you.',
      'Pine, warm stone, and nothing but the hiss of your tires.',
      "Brannoc's laugh echoes down the pass after you.",
      'The air thickens. Each breath is a gift again.'
    ],
    spindle: [
      [
        'Spindle rides the mountain wind without flapping once.',
        "Spindle lands on a goat's horn. The goat allows it."
      ],
      [
        'Spindle bows its head where the unicorn stood.',
        'Spindle brings a white flower and tucks it into your handlebars.'
      ],
      [
        'Spindle pulls a black dagger from a tree and drops it at your feet.',
        'Spindle screams at a shadow in the rocks. Someone runs.'
      ],
      [
        "Spindle lands on Brannoc's wall. The wall does not mind.",
        'Spindle brings a coin from the pile of broken swords. Old, heavy, gold.'
      ]
    ]
  },
  9: {
    quiet: [
      [
        'Mud pools bubble orange and green beside the road.',
        'Steam vents roar, then fall silent.',
        'The ground shudders. Each shudder is stronger.',
        'The air tastes of iron and old eggs.',
        "Wren's journal: \"Dragonmire is the Storm's bed. Walk softly in another's bed.\"",
        'A geyser erupts in the distance, a white column to the sky.',
        "Brannoc's words ride with you: I knew the last Healer.",
        'Last. He said last.',
        'The vial burns cold against your chest.'
      ],
      [
        'A brass dragon flickers in the steam, then fades.',
        'A sphinx with no face sits by the road, asking riddles in a voice like wind.',
        'Wren\'s journal: "The Storm\'s dreams are lonely. That is what makes them dangerous."',
        'You dream for a second while riding, and wake with a start.',
        'The voice under the road: "Who... rides... my road?"',
        'Grey moths gather on your handlebars. Many of them.',
        'Wren\'s journal: "Something has been eating the dragon\'s dreams. Ondine was afraid of it."',
        'A half-made wolf trots beside you, then dissolves into steam.',
        'The voice under the road: "Little rider. Silver rider."'
      ],
      [
        'Golden carriage tracks lead east, ahead of you.',
        'The King is here. He came himself. That must mean something.',
        'Wren\'s journal: "Aldric was a good prince once. Ondine said so."',
        'Broken royal guards sit by the road, staring at nothing.',
        'A golden crown-shaped dent marks a rock where someone fell.',
        "The King's shadow is the wrong shape, a guard mutters as you pass.",
        'Wren\'s journal: "A pact is a door. Once open, anything can walk through."',
        'The moths fly east. You follow them.',
        'A golden carriage blocks the road ahead. Its door is open.'
      ],
      [
        'The air is thick with moths. They taste of old dreams.',
        "The King's words ride with you: I wanted to save something.",
        'Wren\'s journal: "The nalfeshnee eats what you are most afraid of. Do not feed it."',
        'You remember every dream you ever had. Then forget them all at once.',
        'The voice under the road, closer: "Help... me... sleep."',
        'A shadow with tiny wings and a huge belly fills the road.',
        'Wren\'s journal: "Ride your own pace. Fear has no pace at all."',
        'The King kneels in the mud, and the shadow behind him grows.'
      ]
    ],
    downhill: [
      'You coast past boiling springs, steam curling over the road.',
      'The road dips into a misty hollow. You ride by sound.',
      'Mud bubbles pop around you like slow applause.',
      "A hot wind pushes you downhill, faster than you'd like.",
      'The ground beside the road glows faintly orange.',
      'At the bottom, the air clears. Dragonmire rises ahead.',
      'A geyser fires beside you and soaks you in warm rain.',
      'The voice under the road sighs as you pass over it.'
    ],
    spindle: [
      ['Spindle coughs at the steam and flies above it.', 'Spindle refuses to land on the warm ground.'],
      [
        'Spindle snaps grey moths out of the air.',
        'Spindle stares down at the voice under the road, feathers raised.'
      ],
      [
        "Spindle steals a gold button from the King's carriage.",
        'Spindle brings a royal healing potion from a fallen guard.'
      ],
      [
        'Spindle dives at the shadow and comes back shaking.',
        'Spindle lands on your shoulder and presses close.'
      ]
    ]
  },
  10: {
    quiet: [
      [
        'The caldera rim is gone behind you. There is only forward.',
        'Lightning flickers under the rocks. The ground is humming.',
        'Devils march toward the center, ignoring you completely.',
        "The King's last words ride with you: tell them I'm sorry.",
        'Chains rattle somewhere ahead, heavy as bridges.',
        'The silver in the vial glows on its own now.',
        'Thunder rolls up from below, not above.',
        "Wren's key is warm in your pocket.",
        'You hear breathing, huge and slow, under the world.'
      ],
      [
        "A pit fiend's shadow passes over the road.",
        "A balor's whip cracks, and the ground splits open beside you.",
        "The devils haul chains toward the center. They don't care about you. Yet.",
        "Knights' horns sound on the rim behind you. The young knight brought help.",
        'Arrows rain on the chain-gangs from the rim. The devils turn to fight.',
        'The vial pulses in time with the breathing below.',
        'The voice under the road: "They... chain... me."',
        'You ride between the fighting, unseen, small, fast.',
        "The knights' banners fly on the rim. You wave. Someone waves back."
      ],
      [
        'A white tower stands by a blue spring. It looks exactly like the map.',
        'No smoke from the chimney. No light in the window.',
        'The door is open. The wind moves it gently.',
        'Dust on the step. Dust on the table. Dust on everything.',
        'A teacup sits on the windowsill, long dry.',
        'A cot, a hearth, a shelf of empty vials. Just like the waystation.',
        "Ondine's name is carved over the hearth.",
        'The tower is empty. Wren knew. She tried to tell you.',
        "Your thumb finds the wax seal. It's time."
      ],
      [
        "Wren's handwriting, steady to the end.",
        'You read the last page twice. Then a third time.',
        'The vial was never meant for the Healer. It was meant for you.',
        'You understand now why the key was always warm.',
        'The spring glows brighter. Something beneath it opens its eyes.',
        'Your legs burn. Your heart is steady. Almost there.',
        'The voice under the road, wide awake: "WHO... OPENS... MY... DOOR?"',
        'The ground lifts. The spring rises. The Storm is here.'
      ]
    ],
    downhill: [
      'The road spirals down into the caldera. Your brakes smell hot.',
      'Blue light pulses below, brighter with every turn.',
      'The wind drags you down, as if the Storm is pulling you in.',
      'Rocks tumble beside you, racing you to the bottom.',
      'You drop through a cloud of steam and come out soaked.',
      'The tower appears below: white stone, a silver drop. Waiting.',
      'Lightning arcs between the cliff walls overhead.',
      'The final turn. The spring glows the color of the sky.'
    ],
    spindle: [
      ['Spindle flies low under the thunder.', 'Spindle drops a coin that sparks with blue light.'],
      [
        "Spindle dives at a devil's eyes and gets away clean.",
        'Spindle caws at the knights on the rim. They raise their banners in reply.'
      ],
      [
        "Spindle won't leave its perch by the tower window.",
        'Spindle pulls an old feather from the windowsill. One of its own, from long ago.'
      ],
      [
        'Spindle lands on the sealed page and croaks softly.',
        'Spindle takes off toward the rising spring, screaming defiance.'
      ]
    ]
  }
});
