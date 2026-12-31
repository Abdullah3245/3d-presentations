// A sample talk that uses almost everything the kit can do. The town and all the numbers are made up.
// Build it:  node ../../tools/build.mjs deck.js      Another style:  node ../../tools/build.mjs deck.js out --style paper
var DECK = {
  title: 'The night library',
  style: 'clay',
  about: 'A sample talk: a made-up town plans to keep its library open at night. An animated 3D deck that shows every kind of slide.',
  slides: [
    { id: 'open', layout: 'title', hero: { text: 'THE NIGHT LIBRARY' }, sub: 'A plan to keep the doors open until two in the morning',
      foot: ['Riverside Library', ['Talk by', 'Your name'], ['For', 'The town council']],
      notes: 'Wait until the letters have settled before you start.' },

    { id: 'problem', layout: 'left', big: '6 pm', head: 'is when we lock the doors', sub: 'Most people in town are still at work or on the bus.', hero: { icon: 'clock', time: '18:00' },
      notes: ['Say the time slowly.', 'Ask who in the room was free at six yesterday.'] },

    { id: 'who', layout: 'right', head: 'Who we miss', list: ['Shift workers from the hospital', 'Students with no quiet room', 'Parents, once the children sleep'], steps: 'list', hero: { icon: 'moon' } },

    { id: 'seven', layout: 'left', big: '7 in 10', head: 'would come after nine', sub: 'From a survey of 400 people at the bus station.', hero: { dots: [7, 10], icon: 'person', cols: 4 }, source: 'Sample survey, 2026' },

    { id: 'visits', layout: 'top', head: 'Visits on the four test nights', hero: { bars: [['Night 1', 38], ['Night 2', 61], ['Night 3', 97], ['Night 4', 142]] }, steps: true,
      notes: 'Each press brings up one more night.' },

    { id: 'trend', layout: 'top', head: 'And they stay longer', hero: { line: [['Jan', 21], ['Feb', 24], ['Mar', 32], ['Apr', 41], ['May', 47], ['Jun', 63]], unit: ' min' } },

    { id: 'how', layout: 'top', head: 'How a night works', steps: 3,
      hero: { flow: [
        { id: 'door', at: [0, 0], label: 'Card at the door', shape: 'disc', c: 'accent' },
        { id: 'hall', at: [1, 0], label: 'Reading hall' },
        { id: 'desk', at: [2, 0], label: 'Night desk', step: 1 },
        { id: 'books', at: [3, 0], label: 'Stacks', shape: 'stack', step: 1 },
        { id: 'guard', at: [1, 1], label: 'Guard', c: 'dark', step: 2 },
        { id: 'bus', at: [2, 1], label: 'Last bus, 02:10', c: 'accent', step: 3 }],
        links: [['door', 'hall'], ['hall', 'desk'], ['desk', 'books', 'both'], ['hall', 'guard', 'both'], ['guard', 'bus']] } },

    { id: 'money', layout: 'banner', hero: { text: 'What it costs' }, table: [['Each month', 'Now', 'With nights', 'Change'], ['Staff', '9,000', '11,400', '+2,400'], ['Power', '1,850', '2,300', '+450'], ['Guard', '0', '1,200', '+1,200'], ['<b>Total</b>', '<b>10,850</b>', '<b>14,900</b>', '<b>+4,050</b>']], source: 'Sample numbers' },

    { id: 'share', layout: 'left', head: 'Who pays the extra', sub: 'Nobody carries it alone.', hero: { ring: [['Town', 50], ['Hospital', 30], ['Friends', 20]], mid: '4,050' } },

    { id: 'ways', layout: 'banner', hero: { text: 'Three ways to start' }, columns: [{ head: 'Fridays', text: 'One night a week. Two staff, no new hires.' }, { head: 'Exam weeks', text: 'Six weeks a year, every night but Sunday.' }, { head: 'All year', text: 'Five nights a week from September.' }], steps: 'columns' },

    { id: 'steps', layout: 'top', head: 'We would grow into it', hero: { stairs: ['Fridays', 'Exam weeks', 'Three nights', 'Five nights'] } },

    { id: 'when', layout: 'top', head: 'The next half year', hero: { timeline: [['January', 'Council vote'], ['February', 'Hire the guard'], ['March', 'First Friday'], ['June', 'Exam weeks']] }, steps: true },

    { id: 'place', layout: 'right', head: 'The river side at dusk', sub: 'The reading hall looks this way.', hero: { picture: 'river.jpg' } },

    { id: 'kit', layout: 'bottom', head: 'All we need', hero: { row: ['key', 'bulb', 'cup', 'book'], labels: ['A key', 'A light', 'Something warm', 'The books'] } },

    { id: 'ask', layout: 'title', hero: { text: 'Leave the light on' }, sub: 'Vote on 14 January', notes: 'Stop here and take questions.' }
  ]
};
