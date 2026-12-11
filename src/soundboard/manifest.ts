/**
 * SoundKit soundboard manifest.
 * Every clip is from the Lots of Sounds curated CC0 sample collection
 * (https://github.com/lotsofsounds/free-sound-effects-api) and is stored
 * locally under public/sounds/. CC0 = free for personal and commercial use,
 * no attribution required.
 */
export type BoardCategory =
  | 'horn'
  | 'meme'
  | 'transition'
  | 'mela'
  | 'paisa'
  | 'ui'
  | 'ghar';

export interface BoardCategoryInfo {
  id: BoardCategory;
  title: string;
  hindi: string;
  color: string;
  ink: string;
}

export const BOARD_CATEGORIES: BoardCategoryInfo[] = [
  { id: 'horn', title: 'Horn OK Please', hindi: 'हॉर्न', color: '#E8262B', ink: '#7A0D10' },
  { id: 'meme', title: 'Meme Masala', hindi: 'मीम', color: '#E6007E', ink: '#6B0040' },
  { id: 'transition', title: 'Reel Transitions', hindi: 'स्वूश', color: '#2B3FBF', ink: '#121C5E' },
  { id: 'mela', title: 'Mandir & Mela', hindi: 'मेला', color: '#FF8A00', ink: '#7A3E00' },
  { id: 'paisa', title: 'Paisa & Games', hindi: 'पैसा', color: '#0E9F6E', ink: '#064B34' },
  { id: 'ui', title: 'Ding & Notifications', hindi: 'टिंग', color: '#7B3FE4', ink: '#3A1677' },
  { id: 'ghar', title: 'Ghar Bahar', hindi: 'घर', color: '#00A3B4', ink: '#004D55' },
];

export interface BoardSound {
  id: string;
  name: string;
  desi: string;
  category: BoardCategory;
  file: string;
}

type Row = [id: string, name: string, desi: string];

const ROWS: Record<BoardCategory, Row[]> = {
  horn: [
    ['434878', 'Car Horn', 'Hatt jao!'],
    ['170243', 'Quick Honk', 'Peep peep'],
    ['182474', 'Traffic Honk', 'Jam mein honk'],
    ['196139', 'Car Lock Honk', 'Gaadi lock'],
    ['414208', 'Air Horn Blast', 'Pressure horn'],
    ['68999', 'Echo Air Horn', 'Truck wala horn'],
    ['415298', 'Bicycle Bell', 'Cycle ki ghanti'],
    ['194812', 'Epic Foghorn', 'Dhamakedaar horn'],
    ['204310', 'Trailer Horn', 'BRRRRM'],
    ['198043', 'Siren', 'Nee-naa'],
    ['331610', 'Cartoon Siren Whistle', 'Police aa gayi'],
    ['218318', 'Referee Whistle', 'Seeti'],
  ],
  meme: [
    ['175409', 'Sad Trombone', 'Ho gaya kaand'],
    ['331912', 'Wrong Buzzer', 'Galat jawab'],
    ['164089', 'Game Show Buzzer', 'Bzzzt'],
    ['243701', 'Correct Chime', 'Sahi jawab'],
    ['324894', 'Crowd Laugh', 'Sab hans pade'],
    ['19260', 'Giggle', 'Khi khi'],
    ['124996', 'Crowd Aww', 'Awww'],
    ['207779', 'Crowd Gasp', 'Haww!'],
    ['180005', 'Shocked Gasp', 'Hain?!'],
    ['323438', 'Wow', 'Wow'],
    ['397317', 'Kids Woah', 'Woahhh'],
    ['241000', 'Short Fart', 'Oops'],
    ['685269', 'Wet Fart', 'Bada oops'],
    ['263708', 'Creepy Laugh', 'Bhootiya hasi'],
    ['235592', 'Scream', 'Cheekh'],
    ['43404', 'Record Scratch', 'Ruko zara'],
    ['162493', 'Vinyl Rewind', 'Rewind'],
    ['326133', 'Comical Fall', 'Dhadaam'],
    ['395443', 'Slide Whistle Fall', 'Neeche gire'],
    ['161122', 'Cartoon Boing', 'Boing'],
    ['383240', 'Bounce', 'Tappa'],
    ['540788', 'Awkward Boing', 'Awkward'],
    ['235845', 'Dizzy Spin', 'Chakkar'],
    ['277019', 'Applause', 'Taaliyan'],
    ['113698', 'Stadium Goal', 'Goal!'],
    ['397353', 'Ta-da', 'Ta-daa'],
  ],
  transition: [
    ['127196', 'Whoosh Hit', 'Swish'],
    ['184325', 'Slide In', 'Slide in'],
    ['169867', 'Transition Swoosh', 'Transition'],
    ['171255', 'Trailer Woosh', 'Slide'],
    ['220191', 'Space Swoosh', 'Space swoosh'],
    ['234538', 'Long Swoosh', 'Swoosh'],
    ['19312', 'Sword Swoosh', 'Talwar'],
    ['150950', 'Teleport', 'Gayab'],
    ['104183', 'Punch Impact', 'Dhishoom'],
    ['750720', 'Cinematic Impact', 'Dhamaka'],
    ['751346', 'Heavy Impact', 'Impact'],
    ['149966', 'Distant Boom', 'Door dhamaka'],
    ['155790', 'Railgun Boom', 'Railgun'],
    ['251462', 'Bass Hit', 'Bass hit'],
    ['336213', 'Drop', 'Drop'],
    ['881760', 'VHS Glitch', 'VHS glitch'],
    ['574065', 'UI Glitch', 'Glitch'],
  ],
  mela: [
    ['131348', 'Temple Bell', 'Mandir ki ghanti'],
    ['121800', 'Gong', 'Gong'],
    ['537206', 'Big Gong', 'Bada gong'],
    ['581403', 'Firecracker', 'Patakha'],
    ['870713', 'Cracker Blast', 'Sutli bomb'],
    ['209304', 'Fireworks Boom', 'Anaar boom'],
    ['117616', 'Fireworks', 'Diwali night'],
    ['256128', 'Brass Fanfare', 'Baraat band'],
    ['456966', 'Trumpet Fanfare', 'Swagat hai'],
    ['148873', 'Elephant Trumpet', 'Haathi'],
    ['43382', 'Rooster', 'Murga baang'],
    ['116779', 'Desk Bell', 'Counter ghanti'],
    ['152759', 'School Bell', 'Chhutti!'],
  ],
  paisa: [
    ['209578', 'Cha-Ching', 'Paisa hi paisa'],
    ['184438', 'Cash Register', 'Galla'],
    ['242857', 'Retro Coin', 'Sikka'],
    ['167564', 'Coin Drop', 'Sikka gira'],
    ['878595', 'Level Up', 'Level up'],
    ['258142', 'Level Complete', 'Jeet gaye'],
    ['242501', 'Power Up', 'Power up'],
    ['133280', 'Item Pickup', 'Utha liya'],
    ['382310', 'Arcade Game Over', 'Game over'],
    ['133283', 'Game Over Jingle', 'Khel khatam'],
    ['136542', 'Electric Zap', 'Current laga'],
    ['30935', 'Laser Gun', 'Laser'],
  ],
  ui: [
    ['235911', 'Chat Notification', 'Naya message'],
    ['328243', 'Message Tone', 'Notification'],
    ['264828', 'Blip', 'Blip'],
    ['171697', 'Tap', 'Tap'],
    ['161628', 'Pop', 'Pop'],
    ['11587', 'Microwave Ding', 'Ding'],
    ['170229', 'Camera Click', 'Click'],
    ['249193', 'Camera Flash', 'Flash'],
    ['138049', 'Typewriter', 'Typing'],
    ['199066', 'Tick Tock', 'Tik tik'],
    ['361143', 'Heartbeat', 'Dhak dhak'],
    ['114254', 'Door Knock', 'Khat khat'],
  ],
  ghar: [
    ['163459', 'Dog Bark', 'Bhow bhow'],
    ['333916', 'Cat Meow', 'Meow'],
    ['141563', 'Glass Break', 'Kaanch toota'],
    ['164596', 'Splash', 'Chhapaak'],
    ['174718', 'Water Drop', 'Tapak'],
    ['118513', 'Punch', 'Ghoonsa'],
    ['209764', 'Slap', 'Chaanta'],
    ['208111', 'Smoke Poof', 'Poof'],
    ['241809', 'Magic Spell', 'Jaadu'],
    ['389789', 'Fairy Chimes', 'Pari chimes'],
  ],
};

const BASE = import.meta.env?.BASE_URL ?? '/';
const soundPath = (id: string) =>
  `${BASE.endsWith('/') ? BASE : `${BASE}/`}sounds/fs-${id}.mp3`;

export const BOARD_SOUNDS: BoardSound[] = (
  Object.entries(ROWS) as [BoardCategory, Row[]][]
).flatMap(([category, rows]) =>
  rows.map(([id, name, desi]) => ({
    id: `fs-${id}`,
    name,
    desi,
    category,
    file: soundPath(id),
  }))
);

export const categoryInfo = (id: BoardCategory) =>
  BOARD_CATEGORIES.find((c) => c.id === id)!;
