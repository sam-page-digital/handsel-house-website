/**
 * Site copy ported from the prototype. Page-level copy lives here for now;
 * product stories, makers and team come from Sanity.
 */

export const THEMES: Record<string, string> = {
  "rescued": "Rescued materials",
  "social": "Social enterprise",
  "home": "For the home",
  "to-wear": "To wear",
  "everyday": "Used every day",
  "craft": "Made by one pair of hands",
  "heritage": "Heritage making",
  "gives-back": "Gives back",
  "to-share": "To share"
};

/** Themes offered as filter chips on the collection page, in order. */
export const FILTER_THEMES = ["rescued", "social", "home", "to-wear", "everyday"];

/** The home page letter and the opening of Our story. */
export const INTRO_LETTER: string[] = [
  "In a world where most of us already have what we need, finding the right gift can be surprisingly hard.",
  "Handsel House exists to make gifting feel magical again – without the guilt. We curate sustainable, beautifully crafted pieces that come with a story, so every gift treads softly on the planet and honours the people behind it.",
  "Whether you’re celebrating someone who has “everything” or simply want your gifts to align with your values, we make it easy to choose something meaningful, beautifully wrapped and ready to give."
];

export const PRINCIPLES: Array<[string, string]> = [
  ["Meaning over consumption", "The value of a gift comes from its meaning, not its price or its size."],
  ["Built to last, built to love", "Things made to be used and treasured for years, not a season."],
  ["Every gift has a story", "Who made it, where and why is part of what you are giving."],
  ["Tread softly", "Every object has a footprint. Our job is to understand it and keep it small."],
  ["People matter", "The people who make, pack, sell and receive are at the centre of this."],
  ["Make good choices easier", "Nobody should need to become an expert to give well."],
  ["Beauty and responsibility belong together", "We will not ask you to choose between them."],
];

/** Sam's founder line, used on the note that travels with every gift. */
export const FOUNDER_NOTE =
  "I'm Sam, a dad of two and chair of Kingston Giving, our local giving charity. I've always believed the more you give, the more you gain. Most of us already have what we need, so I started Handsel House to find gifts made well, by people who care, that tread softly on the planet.";

export const FOUNDER = {
  name: "Sam Page",
  role: "Founder",
  initials: "SP",
  bio: [
    "I started Handsel House because most of us already have what we need, and I wanted an easier way to give something that matters: made well, by people who care, and kind to the planet.",
    "By day I co-founded and run 7DOTS, a digital consultancy. I co-founded The Dyslexia Shop, which grew out of Being Dyslexic, the online community I started because technology got me through school. I chair Kingston Giving, which raises local money for local need. I'm a dad of two, and when I can I'm in the garden with the roses.",
    "I've always believed the more you give, the more you gain. Handsel House is that belief, one gift at a time.",
  ],
};

/** Gift wrap product handle in Shopify (unlisted add-on). */
export const GIFT_WRAP_HANDLE = "gift-wrap";
