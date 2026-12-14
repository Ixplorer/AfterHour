// Fictional Airport Road and Lugbe corridor. Original compressed Abuja game geography.
export const lugbeNodes = {
  60: [-610, 489],
  61: [-610, 234],
  62: [-610, 725],
  63: [-211, 725],
};

export const lugbeRoads = [
  [15, 61, 10.2, 'Airport Link West'],
  [61, 60, 10.5, 'Airport Expressway North'],
  [20, 60, 10.2, 'Lugbe Gate Road'],
  [60, 62, 10.8, 'Airport Expressway South'],
  [62, 63, 9.4, 'Lugbe Housing Spine'],
  [21, 63, 9.4, 'Garki–Lugbe Bypass'],
];

export const lugbeStops = [
  {id: 'lugbe-park', name: 'Lugbe Motor Park & Gate', short: 'Lugbe Park', x: -610, z: 360, side: -1, axis: 'v', color: 0xf6c97e},
  {id: 'lugbe-depot', name: 'Airport Road Logistics Bay', short: 'Logistics Bay', x: -610, z: 605, side: 1, axis: 'v', color: 0x93d9c8},
  {id: 'lugbe-estate', name: 'Federal Housing Yard', short: 'Housing Yard', x: -440, z: 725, side: 1, axis: 'h', color: 0xc8b9ec},
  {id: 'lugbe-hub', name: 'Lugbe Community Desk', short: 'Lugbe Desk', x: -295, z: 725, side: -1, axis: 'h', color: 0xf2b591},
].map(x => ({...x, area: 'Airport Rd · ' + x.short, lugbe: true, landmark: true}));

export const lugbeContacts = {
  sadiq: {name: 'Sadiq · Lugbe Community Desk', site: 'lugbe-hub'},
  tobi: {name: 'Tobi · Federal Housing Yard', site: 'lugbe-estate'},
  bala: {name: 'Bala · Airport Road Logistics', site: 'lugbe-depot'},
  nadia: {name: 'Nadia · Lugbe Motor Park', site: 'lugbe-park'},
};

const go = (label, next) => ({id: 'continue', label, next});

const opener = {
  sadiq: {
    contact: 'sadiq',
    objective: 'Meet Sadiq at Lugbe Community Desk',
    line: 'Your name ran ahead of your tyres, boss. Everybody along Airport Road saw how Asokoro’s middlemen folded—now Lugbe’s night shuttles want somebody tough enough to purge ghost vouchers off the expressway.',
    choices: [go('Inspect the expressway manifest', 'verify')],
  },
  tobi: {
    contact: 'tobi',
    objective: 'Meet Tobi at Federal Housing Yard',
    line: 'Hannah told our board you solve Abuja knots cleanly. Before we sign over control of the Airport Road night bays, audit the ghost plates draining fuel vouchers at Lugbe Gate.',
    choices: [go('Take the corridor audit sheet', 'verify')],
  },
};

export const lugbeArc = [
  {
    id: 'outer-manifest',
    title: 'Ghost Plates on Airport Rd',
    pay: 4800,
    energy: 6,
    next: 'expressway-run',
    steps: {
      ...opener,
      verify: {
        contact: 'nadia',
        objective: 'Purge phantom drivers with Nadia at Lugbe Park',
        line: 'Six plates on the sheet claiming night fuel cash—only four cars actually touch tarmac after dusk. Sign off only the real four and cut the phantom bosses off tonight.',
        choices: [go('Sign the purged manifest', null)],
      },
    },
  },
  {
    id: 'expressway-run',
    title: 'Midnight Airport Convoy',
    pay: 6800,
    energy: 9,
    next: 'corridor-accord',
    from: 'load',
    sender: 'bala',
    delivery: {seconds: 105, minimum: 50, retry: 'Logistics Bay'},
    steps: {
      load: {
        contact: 'bala',
        objective: 'Load route command plates at Logistics Bay',
        line: 'Four reflective bay plates ready to lock down the Airport Road terminals under one code. Keep the back seat clean—cut the City Gate bend smooth before rivals shut the park.',
        choices: [go('Load the command plates', 'deliver')],
      },
      deliver: {
        contact: 'nadia',
        objective: 'Drop command plates at Lugbe Park intact',
        line: 'Zero scratches, ahead of midnight lock. In ten minutes every driver leaving Airport Road checks in under your corridor code.',
        choices: [go('Mount the corridor plates', null)],
      },
    },
  },
  {
    id: 'corridor-accord',
    title: 'Crown of Airport Road',
    pay: 8800,
    energy: 7,
    next: null,
    from: 'audit',
    sender: 'sadiq',
    steps: {
      audit: {
        contact: 'sadiq',
        objective: 'Break the cartel curfew rule with Sadiq',
        line: 'The old transport bosses slid a 18:30 hard lock clause so nobody runs independent cargo after dark. The signed addendum guarantees a 19:30 sweep line whenever Wuse and Jabi are moving. Which rule keeps the night city alive?',
        choices: [
          {id: '1930', label: 'Clause B: command the 19:30 night sweep', next: 'accord'},
          {id: '1830', label: 'Clause A: accept the 18:30 cartel lock', feedback: 'Sadiq: Locking the road at 18:30 hands Abuja back to the daylight touts. Check Clause B and break the choke.'},
        ],
      },
      accord: {
        contact: 'tobi',
        objective: 'Claim the Abuja After-Hours Summit',
        line: 'You took Jabi without noise, beat Asokoro’s paper trap, and cleared Airport Road. Now sign how Abuja runs at night: back a loyal citywide street coalition, or lock dedicated high-margin after-hours bays exclusively for your network.',
        choices: [
          {id: 'shared', label: 'Lead the Abuja Street Coalition (Shared loyalty)', next: null, flag: 'lugbe-shared-roster', ending: true},
          {id: 'shuttle', label: 'Command the Night Corridor Monopoly (Own the bays)', next: null, flag: 'lugbe-night-shuttle', ending: true},
        ],
      },
    },
  },
];

export const lugbeWork = {
  id: 'corridor-run',
  title: 'Syndicate Corridor Run',
  pay: 3400,
  energy: 5,
  from: 'pickup',
  sender: 'bala',
  delivery: {seconds: 105, minimum: 50, retry: 'Logistics Bay'},
  steps: {
    pickup: {
      contact: 'bala',
      objective: 'Collect expressway manifest pouch at Logistics Bay',
      line: 'Direct boss-level dispatch down the Lugbe spine—smooth steering over the junctions.',
      choices: [go('Stash the manifest pouch', 'deliver')],
    },
    deliver: {
      contact: 'sadiq',
      objective: 'Deliver manifest pouch to Lugbe Desk',
      line: 'Sealed and accounted. Every driver on Airport Road knows whose mark clears the bay.',
      choices: [go('Collect daily corridor payout', null)],
    },
  },
};

export const lugbeEndings = {
  shared: {
    sender: 'sadiq',
    text: 'Every bay from Jabi to Lugbe answers to the people’s syndicate you built. Clean cargo, loyal drivers, zero touts—Abuja after dark belongs to the street.',
  },
  shuttle: {
    sender: 'tobi',
    text: 'Your dedicated night-dispatch bays control Airport Road under one banner. Clean suits in Maitama, untouchable wheels from Wuse to Lugbe—you own Abuja after hours.',
  },
};
