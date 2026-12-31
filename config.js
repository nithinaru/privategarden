// everything you'd want to swap lives here
window.SITE = {
  // the big title on the main screen
  title: "Private Garden",

  // the quote beside the fountain
  quote: { text: "Good design is as little design as possible.", by: "Dieter Rams" },

  // the three lines on the right of the fountain. **double stars** make a word bold,
  // [square brackets](https://a.link) make a bold link. both get the colour sweep on hover.
  bio: [
    "[Global traveler](https://travel.nithinaruswamy.com) turned designer.",
    "Architected ad campaign for **CapCut Design Studio**.",
    "Tending **Private Garden**.",
  ],
  // where the About button goes
  about: "https://nithinaruswamy.com",
  // where the name in "A Collective by Nithin Aruswamy" goes
  by: "https://cosmos.so/nithinaru",

  // bottom-right link
  x: "nithinaru",

  // the intro film. it opens with its sound on; a click switches it off and on.
  // three copies of each, because the film has grain all over it: av1 keeps the grain and
  // stays small, hevc is for safari, h264 is for anything older. the page plays the first
  // one the browser can. on a narrow screen the smaller set plays.
  // (raise the ?v= when the film is replaced, so browsers fetch the new one.)
  video: { av1: "assets/intro-av1.mp4?v=3", hevc: "assets/intro-hevc.mp4?v=3", h264: "assets/intro.mp4?v=3" },
  videoSmall: { av1: "assets/intro-sm-av1.mp4?v=3", hevc: "assets/intro-sm-hevc.mp4?v=3", h264: "assets/intro-sm.mp4?v=3" },
  // the second its picture ends (25s). the page moves on to the title
  // there, and the rest of the soundtrack keeps playing under it.
  cut: 25,

  // the work section below the fountain, one row per project.
  // slug: its page on the main site. kind: the small label on the right.
  // wide and detail: the two pictures, from assets/projects. a name on its own is a clip
  // (name.mp4, with name.webp as its still); one ending in .webp is a picture.
  // on: "laptop" or "card" sets it over a picture, and back is that picture. without them it
  // fills the tile. the backs are all public domain:
  //   ark-back: paramount theatre, oakland, by carol m. highsmith (library of congress)
  //   ordinary-days-back: still life of pears and apples, by lucas luce
  //   in-gods-country-back: o'leary peak, arizona, by coconino national forest (cc0)
  work: {
    base: "https://nithinaruswamy.com/projects",
    items: [
      { name: "Ark", slug: "animation-archive", kind: "Interface", line: "An interface for 100+ years of hand-made animations",
        wide: { src: "ark-screen", on: "laptop", back: "ark-back.webp" }, detail: { src: "ark-films.webp" } },
      { name: "Ordinary Days", slug: "ordinary-days", kind: "Launch film", line: "Claude's launch video style, cloned 1:1 by Opus 5.6",
        wide: { src: "ordinary-days" }, detail: { src: "ordinary-days-card", on: "card", back: "ordinary-days-back.webp" } },
      { name: "In God's Country", slug: "in-gods-country", kind: "Film", line: "Re-edited & rendered an unreleased 2.5 hour Ye film",
        wide: { src: "in-gods-country" }, detail: { src: "in-gods-country-card.webp", on: "card", back: "in-gods-country-back.webp" } },
    ],
  },
};
