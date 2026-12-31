// A deck in a style that is not in the kit: name its file in extra, and its id as the style.
var DECK = {
  title: 'Jelly', style: 'jelly', extra: ['jelly.js'],
  slides: [
    { layout: 'title', hero: { text: 'JELLY' }, sub: 'A style of your own, in one short file' },
    { layout: 'left', head: 'Two flavours', list: ['Raspberry', 'Lime'], steps: 'list', hero: { icon: 'apple' } },
    { layout: 'top', head: 'Wobbles per second', hero: { bars: [['Mon', 3], ['Tue', 5], ['Wed', 8]] }, steps: true },
    { layout: 'top', head: 'From powder to plate', hero: { flow: [{ id: 'a', at: [0, 0], label: 'Pour', shape: 'disc', c: 'accent' }, { id: 'b', at: [1, 0], label: 'Stir' }, { id: 'c', at: [2, 0], label: 'Chill' }], links: [['a', 'b'], ['b', 'c']] } }
  ]
};
