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
    line: 'Kemi sent your contact from City Desk. Our evening commuters along Airport Road read the redacted summary — now the park drivers need someone outside the row to verify the shuttle manifest.',
    choices: [go('Review the evening manifest', 'verify')],
  },
  tobi: {
    contact: 'tobi',
    objective: 'Meet Tobi at Federal Housing Yard',
    line: 'Hannah forwarded your Asokoro record to our estate committee. Before we sign off the outer Lugbe shuttle permit, we need the actual stop roster verified at the gate.',
    choices: [go('Take the permit checklist', 'verify')],
  },
};

export const lugbeArc = [
  {
    id: 'outer-manifest',
    title: 'The Outer Manifest',
    pay: 4800,
    energy: 6,
    next: 'expressway-run',
    steps: {
      ...opener,
      verify: {
        contact: 'nadia',
        objective: 'Check the shuttle roster with Nadia at Lugbe Park',
        line: 'Look at the board: six late-shift departures are pencilled in, but only four plates match the fuel vouchers. Help me sign off the verified four so nobody gets stranded at closing.',
        choices: [go('Sign the verified manifest', null)],
      },
    },
  },
  {
    id: 'expressway-run',
    title: 'Expressway Signage Run',
    pay: 6800,
    energy: 9,
    next: 'corridor-accord',
    from: 'load',
    sender: 'bala',
    delivery: {seconds: 105, minimum: 50, retry: 'Logistics Bay'},
    steps: {
      load: {
        contact: 'bala',
        objective: 'Collect reflective route boards at Logistics Bay',
        line: 'We fabricated four reflective bay boards for the evening shuttle stops. They stack flat on the back seat — take the Airport Expressway turn gently before the park crew locks up.',
        choices: [go('Load the route boards', 'deliver')],
      },
      deliver: {
        contact: 'nadia',
        objective: 'Deliver the route boards to Lugbe Motor Park intact',
        line: 'Clean paint, zero bent corners. Give us five minutes and every evening commuter down Airport Road will know which bay stays lit after dark.',
        choices: [go('Unload the route boards', null)],
      },
    },
  },
  {
    id: 'corridor-accord',
    title: 'Corridor Accord',
    pay: 8800,
    energy: 7,
    next: null,
    from: 'audit',
    sender: 'sadiq',
    steps: {
      audit: {
        contact: 'sadiq',
        objective: 'Confirm the evening cutoff rule with Sadiq',
        line: 'One draft says last bus leaves at 18:30 regardless of queue. The signed addendum guarantees a 19:30 sweep shuttle whenever traders are still waiting. Which clause protects night workers?',
        choices: [
          {id: '1930', label: 'Clause B: guaranteed 19:30 sweep shuttle', next: 'accord'},
          {id: '1830', label: 'Clause A: strict 18:30 cutoff', feedback: 'Sadiq: If we sign 18:30, half the Wuse and Jabi late shift misses the bus home. Check the addendum again.'},
        ],
      },
      accord: {
        contact: 'tobi',
        objective: 'Choose how to formalize the Lugbe corridor schedule',
        line: 'Both the estate yard and the motor park will sign off tonight. Should we open a community-posted shared roster, or lock in a dedicated night-shuttle dispatch slot?',
        choices: [
          {id: 'shared', label: 'Open a shared community commuter roster', next: null, flag: 'lugbe-shared-roster', ending: true},
          {id: 'shuttle', label: 'Register a dedicated night-shuttle dispatch', next: null, flag: 'lugbe-night-shuttle', ending: true},
        ],
      },
    },
  },
];

export const lugbeWork = {
  id: 'corridor-run',
  title: 'Airport Corridor Dispatch',
  pay: 3400,
  energy: 5,
  from: 'pickup',
  sender: 'bala',
  delivery: {seconds: 105, minimum: 50, retry: 'Logistics Bay'},
  steps: {
    pickup: {
      contact: 'bala',
      objective: 'Collect evening parcels at Airport Road Logistics',
      line: 'Sealed manifest pouch for the community desk down the spine road. Keep it steady over the junctions.',
      choices: [go('Load the manifest pouch', 'deliver')],
    },
    deliver: {
      contact: 'sadiq',
      objective: 'Drop the manifest pouch at Lugbe Community Desk',
      line: 'Logged and signed. Always good having reliable wheels out on the Airport corridor.',
      choices: [go('Collect the signed receipt', null)],
    },
  },
};

export const lugbeEndings = {
  shared: {
    sender: 'sadiq',
    text: 'The shared Lugbe timetable is pinned at every bay. Evening workers can see the 19:30 sweep bus before leaving town.',
  },
  shuttle: {
    sender: 'tobi',
    text: 'The dedicated night-shuttle dispatch passed estate review. Two lit bays stay active on Airport Road after hours.',
  },
};
