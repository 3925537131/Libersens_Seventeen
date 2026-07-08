/* ============================================================
   SEVENTEEN — data.js  (this is your mini "CMS")
   ------------------------------------------------------------
   Every project on the site lives in ONE place: the array below.
   Both the homepage grid AND each project detail page read from
   here, so you never write project HTML by hand.

   To add / edit / remove a project, just change an entry here.

   Fields explained:
     slug        → short id used in the URL (project.html?id=SLUG).
                   Keep it lowercase with dashes, and unique.
     color       → the block colour for this product on the homepage.
                   Any CSS colour (hex like "#e8477a").
     name        → the project title shown everywhere
     client      → the client/brand name
     tag         → the short label under the title (free text)
     categories  → used by the filter buttons on the homepage
     services    → the list shown on the project's own page
     year        → shown on the project page
     isNew       → true shows a small "New" badge on the card
     featured    → true makes the card span extra-wide on the grid
     poster      → the still image (used as the card + page hero)
     video       → OPTIONAL short muted clip that plays on hover.
                   Leave as "" for now; to add one, drop an mp4 in an
                   assets/ folder and set e.g. "assets/viasat.mp4".
     summary     → one-line intro on the project page
     body        → longer paragraph(s) on the project page
     gallery     → extra images shown down the project page
   ============================================================ */

window.SITE = {
  /* The filter bar shows these, in this order. "All" is added
     automatically, so don't list it here. */
  categories: [
    "Campaign", "Branding", "Strategy",
    "Design", "Motion", "Live Action", "Experience",
  ],

  projects: [
    {
      slug: "viasat-kino",
      color: "#e8477a",
      name: "Viasat — Kino",
      client: "Viasat",
      tag: "Brand · Motion",
      categories: ["Branding", "Motion"],
      services: ["Branding", "Motion", "Art Direction"],
      year: "2025",
      isNew: true,
      featured: true,
      poster: "https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=1800&q=80",
      video: "",
      summary: "A cinematic identity system for a premium film service.",
      body: "We rebuilt Viasat Kino from the title card up — a bold motion language, a restrained type system, and a set of on-air idents designed to feel like the opening seconds of a great film. The result is an identity that behaves like cinema rather than television.",
      gallery: [
        "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=1600&q=80",
        "https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?w=1600&q=80",
      ],
    },
    {
      slug: "tissot-nba",
      color: "#c0392b",
      name: "Tissot × NBA",
      client: "Tissot",
      tag: "Campaign · Live Action",
      categories: ["Campaign", "Live Action"],
      services: ["Campaign", "Live Action", "Post Production"],
      year: "2025",
      isNew: true,
      poster: "https://images.unsplash.com/photo-1546519638-68e109498ffc?w=1200&q=80",
      video: "",
      summary: "Precision timing meets the fastest game on the planet.",
      body: "A global campaign built around a single idea: every possession is decided in the final seconds. We shot on-court at speed and cut to the beat of the shot clock, pairing Tissot's engineering with the drama of the buzzer.",
      gallery: [
        "https://images.unsplash.com/photo-1504450758481-7338eba7524a?w=1600&q=80",
        "https://images.unsplash.com/photo-1608245449230-4ac19066d2d0?w=1600&q=80",
      ],
    },
    {
      slug: "michael-kors",
      color: "#2e6fd6",
      name: "Michael Kors",
      client: "Michael Kors",
      tag: "Live Action",
      categories: ["Live Action", "Motion"],
      services: ["Live Action", "Direction", "Grade"],
      year: "2024",
      isNew: false,
      poster: "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=1200&q=80",
      video: "",
      summary: "A fashion film with the pace of a city that never stops.",
      body: "Shot across a single night, this film follows a cast through a city rendered in gold and shadow. The edit favours movement and glance over dialogue — a mood piece that lets the collection lead.",
      gallery: [
        "https://images.unsplash.com/photo-1445205170230-053b83016050?w=1600&q=80",
        "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1600&q=80",
      ],
    },
    {
      slug: "coca-cola-dreamworld",
      color: "#e01b22",
      name: "Coca-Cola — Dreamworld",
      client: "Coca-Cola",
      tag: "Experience · Campaign",
      categories: ["Experience", "Campaign"],
      services: ["Experience", "Campaign", "CGI"],
      year: "2024",
      isNew: false,
      poster: "https://images.unsplash.com/photo-1554866585-cd94860890b7?w=1200&q=80",
      video: "",
      summary: "A flavour you can only taste in your dreams, made real.",
      body: "We translated an abstract flavour into a surreal, buildable world — part film, part physical activation. Audiences moved through a dreamscape of impossible architecture and soft, shifting colour.",
      gallery: [
        "https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?w=1600&q=80",
        "https://images.unsplash.com/photo-1550684848-fac1c5b4e853?w=1600&q=80",
      ],
    },
    {
      slug: "elemis",
      color: "#4fd1c5",
      name: "Elemis",
      client: "Elemis",
      tag: "Design · Strategy",
      categories: ["Design", "Strategy"],
      services: ["Design", "Strategy", "Packaging"],
      year: "2024",
      isNew: false,
      poster: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=1200&q=80",
      video: "",
      summary: "A quiet, confident redesign for a skincare icon.",
      body: "We stripped Elemis back to its essentials — generous space, a calm palette, and a typographic system that lets the science speak. The work spans identity, packaging, and a refreshed art-direction language.",
      gallery: [
        "https://images.unsplash.com/photo-1556228578-8c89e6adf883?w=1600&q=80",
        "https://images.unsplash.com/photo-1571781926291-c477ebfd024b?w=1600&q=80",
      ],
    },
    {
      slug: "bbc-nordic",
      color: "#6b4f3b",
      name: "BBC Nordic",
      client: "BBC",
      tag: "Branding · Motion",
      categories: ["Branding", "Motion"],
      services: ["Branding", "Motion", "Sonic Identity"],
      year: "2023",
      isNew: false,
      poster: "https://images.unsplash.com/photo-1478720568477-152d9b164e26?w=1200&q=80",
      video: "",
      summary: "A launch identity for a new streaming home in the North.",
      body: "A flexible identity built for screens of every size, from phone to broadcast. We designed a motion toolkit and a sonic logo that carry across a whole region without ever losing the BBC's voice.",
      gallery: [
        "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=1600&q=80",
        "https://images.unsplash.com/photo-1550439062-609e1531270e?w=1600&q=80",
      ],
    },
    {
      slug: "samsung-unfold",
      color: "#c9b6f2",
      name: "Samsung — Unfold",
      client: "Samsung",
      tag: "Design · Experience",
      categories: ["Design", "Experience"],
      services: ["Design", "Experience", "Motion"],
      year: "2023",
      isNew: false,
      poster: "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=1200&q=80",
      video: "",
      summary: "A launch experience built around a single gesture.",
      body: "Everything in this launch flows from one motion: the unfold. We designed a digital experience and a set of retail moments that all borrow that gesture, turning a hardware feature into a feeling.",
      gallery: [
        "https://images.unsplash.com/photo-1512499617640-c74ae3a79d37?w=1600&q=80",
        "https://images.unsplash.com/photo-1531297484001-80022131f5a1?w=1600&q=80",
      ],
    },
    {
      slug: "nike-air-motion",
      color: "#a3e048",
      name: "Nike — Air Motion",
      client: "Nike",
      tag: "Motion · Campaign",
      categories: ["Motion", "Campaign"],
      services: ["Motion", "Campaign", "CGI"],
      year: "2023",
      isNew: false,
      poster: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=1200&q=80",
      video: "",
      summary: "Air, made visible — a motion study in weightlessness.",
      body: "A CGI-led film that treats cushioning as choreography. Slow, deliberate hero shots give way to a burst of speed, letting the product's engineering carry the story with almost no copy.",
      gallery: [
        "https://images.unsplash.com/photo-1552346154-21d32810aba3?w=1600&q=80",
        "https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?w=1600&q=80",
      ],
    },
  ],
};
