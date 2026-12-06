/**
 * Wisdom library source material — verbatim, public-domain quotes from primary
 * texts (Carter's Enchiridion, Hicks's Letter to Menoeceus, Long's
 * Meditations), kept in their original English translation rather than
 * re-translated per locale, since these are the exact attributed words of a
 * historical source. Only the short modern framing paragraph shown alongside
 * each quote is localized (see `wisdomContent.<topic>.framing` in each
 * locale file). Topic ids match the `wisdom.topics.*` i18n keys.
 */

export type WisdomQuote = {
  text: string;
  author: "Epictetus" | "Epicurus" | "Marcus Aurelius";
  source: string;
};

export type WisdomTopic = {
  id: string;
  quotes: WisdomQuote[];
};

export const WISDOM_TOPICS: WisdomTopic[] = [
  {
    id: "control",
    quotes: [
      {
        text: "Some things are in our control and others not. Things in our control are opinion, pursuit, desire, aversion, and, in a word, whatever are our own actions.",
        author: "Epictetus",
        source: "Enchiridion, I",
      },
      {
        text: "Take away thy opinion, and then there is taken away the complaint, 'I have been harmed.'",
        author: "Marcus Aurelius",
        source: "Meditations, IV",
      },
    ],
  },
  {
    id: "fear",
    quotes: [
      {
        text: "Men are disturbed, not by things, but by the principles and notions which they form concerning things.",
        author: "Epictetus",
        source: "Enchiridion, V",
      },
      {
        text: "Whatever causes no annoyance when it is present, causes only a groundless pain in the expectation.",
        author: "Epicurus",
        source: "Letter to Menoeceus",
      },
    ],
  },
  {
    id: "desire",
    quotes: [
      {
        text: "Of desires some are natural, others are groundless; and of the natural some are necessary as well as natural, and some natural only.",
        author: "Epicurus",
        source: "Letter to Menoeceus",
      },
      {
        text: "Wipe out imagination: check desire: extinguish appetite: keep the ruling faculty in its own power.",
        author: "Marcus Aurelius",
        source: "Meditations, IX",
      },
    ],
  },
  {
    id: "pleasure",
    quotes: [
      {
        text: "By pleasure we mean the absence of pain in the body and of trouble in the soul.",
        author: "Epicurus",
        source: "Letter to Menoeceus",
      },
      {
        text: "For the end of all our actions is to be free from pain and fear.",
        author: "Epicurus",
        source: "Letter to Menoeceus",
      },
    ],
  },
  {
    id: "friendship",
    quotes: [
      {
        text: "Men exist for the sake of one another. Teach them then or bear with them.",
        author: "Marcus Aurelius",
        source: "Meditations, VIII",
      },
    ],
  },
  {
    id: "anger",
    quotes: [
      {
        text: "When, therefore, anyone provokes you, be assured that it is your own opinion which provokes you.",
        author: "Epictetus",
        source: "Enchiridion, XX",
      },
      {
        text: "The best way of avenging thyself is not to become like the wrong doer.",
        author: "Marcus Aurelius",
        source: "Meditations, VI",
      },
    ],
  },
  {
    id: "opinions",
    quotes: [
      {
        text: "Don't regard what anyone says of you, for this, after all, is no concern of yours.",
        author: "Epictetus",
        source: "Enchiridion, L",
      },
      {
        text: "The praise which comes from the many is a clapping of tongues.",
        author: "Marcus Aurelius",
        source: "Meditations, VI",
      },
    ],
  },
  {
    id: "death",
    quotes: [
      {
        text: "Accustom yourself to believe that death is nothing to us... when we are, death is not come, and, when death is come, we are not.",
        author: "Epicurus",
        source: "Letter to Menoeceus",
      },
      {
        text: "Do not act as if thou wert going to live ten thousand years. Death hangs over thee.",
        author: "Marcus Aurelius",
        source: "Meditations, IV",
      },
    ],
  },
  {
    id: "money",
    quotes: [
      {
        text: "Provide things relating to the body no further than mere use; as meat, drink, clothing, house, family.",
        author: "Epictetus",
        source: "Enchiridion, XXXIII",
      },
      {
        text: "Receive wealth or prosperity without arrogance; and be ready to let it go.",
        author: "Marcus Aurelius",
        source: "Meditations, VIII",
      },
    ],
  },
  {
    id: "work",
    quotes: [
      {
        text: "For this is your business, to act well the character assigned you; to choose it is another's.",
        author: "Epictetus",
        source: "Enchiridion, XVII",
      },
      {
        text: "I do my duty: other things trouble me not.",
        author: "Marcus Aurelius",
        source: "Meditations, VI",
      },
    ],
  },
  {
    id: "relationships",
    quotes: [
      {
        text: "Men exist for the sake of one another. Teach them then or bear with them.",
        author: "Marcus Aurelius",
        source: "Meditations, VIII",
      },
      {
        text: "Love them, but do it truly, sincerely.",
        author: "Marcus Aurelius",
        source: "Meditations, VI",
      },
    ],
  },
  {
    id: "contentment",
    quotes: [
      {
        text: "But, if you wish to have your desires undisappointed, this is in your own control.",
        author: "Epictetus",
        source: "Enchiridion, XIV",
      },
      {
        text: "To be contented with little if we have not much... whatever is natural is easily procured and only the vain and worthless hard to win.",
        author: "Epicurus",
        source: "Letter to Menoeceus",
      },
    ],
  },
  {
    id: "presence",
    quotes: [
      {
        text: "This instant, then, think yourself worthy of living as a man grown up, and a proficient.",
        author: "Epictetus",
        source: "Enchiridion, L",
      },
      {
        text: "See that thou secure this present time to thyself.",
        author: "Marcus Aurelius",
        source: "Meditations, VIII",
      },
    ],
  },
];

export function getWisdomTopic(id: string): WisdomTopic | undefined {
  return WISDOM_TOPICS.find((topic) => topic.id === id);
}
