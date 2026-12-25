'use strict';
// ---- Splash texts ----
// The yellow line next to the title. Lines that give something away wait until the player has got that far.
const SPLASH = [
  [() => true, [
    'Now with a sun!', 'Batteries not included!', 'Do not look into the sun!', 'Four pieces, no instructions!', 'Bring a lamp!', 'Also try Emberwing!', 'Also try Iron Circle!', 'Also try Lucky Lodge!', 'Also try Nebula Swarm!',
    '100% low poly!', 'The hills are angry!', 'Tuskers have feelings too!', 'Jump over the rings!', 'Red means move!', 'Have you upgraded your sword?', 'Pim has potions!', 'Buy a hat!', 'Wave 1000? Good luck!', 'Nobody beats wave 1100!',
    'Do not hit the farmers!', 'Whack responsibly!', 'Ads for coins!', 'The game could become lame!', 'I am getting out of ideas!', 'Splash text!', 'Type ULTRASWING!', 'Quack!', 'Tap me!', 'Made of triangles!', 'Hold the phone sideways!', 'Dodge now, think later!', 'Free the villagers!', 'Still cheaper than a real sun!', 'Ultra surprising!', 'Night shift again!',
  ]],
  [() => S.ended, ['Good morning!', 'Vesper says sorry!', 'What is humming at the fair?']],
  [() => S.ended2, ['Player Two has left the game!', 'Contains traces of another game!', 'Nova parked on the lawn!', 'Please do not feed the Hive Queen!']],
  [() => S.ended3, ['The narrator wrote this one!', 'This text can be trusted!', 'Several games in a coat!']],
  [() => S.gar > 1, ['Mind the tomatoes!', 'Wipe your feet!', 'Clang!']],
  [() => S.gar > 4, ['Brrr!', 'And there was soup!', 'Big Colin sends his regards!']],
  [() => S.ended4, ['You were the last boss!', 'It was for a good reason!', 'Let Mossback sleep!']],
  [() => S.ended5, ['Somebody left a light on!', 'Wren says hi!', 'Everybody came home!', 'The end! Or is it?']],
];
const DAYS = { '12-24': ['Merry Christmas!', 'Ho ho hold the lamp!'], '12-25': ['Merry Christmas!'], '12-26': ['Merry Christmas!'], '12-31': ['Happy almost new year!'], '1-1': ['Happy new year!'], '10-31': ['Boo! It is only a gloomling!'] };
let lastSplash = '';
// On a special day, every second splash is about it.
function splash() {
  const d = new Date(), day = DAYS[`${d.getMonth() + 1}-${d.getDate()}`], all = day && Math.random() < 0.5 && !day.includes(lastSplash) ? day : SPLASH.flatMap(([open, list]) => open() ? list : []);
  return lastSplash = pick(all.filter(t => t !== lastSplash));
}
