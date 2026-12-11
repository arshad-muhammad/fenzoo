import type { Article, Collection, Product, StaticPage } from "./types";

export const mockProducts: Product[] = [
  {
    id: "prod_vinyl_nfc",
    handle: "vinnys-fridge-magnet-vinyl-speaker",
    title: "Fridge Magnet Vinyl Speaker with 9 NFC Discs",
    vendor: "Vinnys Audio",
    description:
      "A magnetic mini vinyl player that sticks right to your fridge or sits on your desk. Drop any of the 9 included NFC music discs onto the turntable for automatic playback, rotating disc motion, warm ambient backlight, 64MB built-in storage, and USB-C rechargeable battery.",
    available: true,
    price: 349900,
    compareAtPrice: 699900,
    featuredMedia: {
      url: "/images/vinyl-speaker-primary.svg",
      altText: "Fridge Magnet Vinyl Speaker with 9 NFC Music Discs",
    },
    media: [
      {
        url: "/images/vinyl-speaker-primary.svg",
        altText: "Fridge Magnet Vinyl Speaker with 9 NFC Music Discs",
      },
      {
        url: "/images/vinyl-speaker-alt.svg",
        altText: "9 colorful interchangeable NFC vinyl mini discs",
      },
    ],
    options: [
      { name: "Edition", values: ["Player + 9 NFC Discs", "Deluxe + 18 NFC Discs"] },
      { name: "Frame Finish", values: ["Clear Acrylic", "Frosted Pearl"] },
    ],
    hasOnlyDefaultVariant: false,
    variants: [
      {
        id: "var_vinyl_9_clear",
        title: "Player + 9 NFC Discs / Clear Acrylic",
        available: true,
        price: 349900,
        compareAtPrice: 699900,
        options: ["Player + 9 NFC Discs", "Clear Acrylic"],
      },
      {
        id: "var_vinyl_9_frosted",
        title: "Player + 9 NFC Discs / Frosted Pearl",
        available: true,
        price: 349900,
        compareAtPrice: 699900,
        options: ["Player + 9 NFC Discs", "Frosted Pearl"],
      },
      {
        id: "var_vinyl_18_clear",
        title: "Deluxe + 18 NFC Discs / Clear Acrylic",
        available: true,
        price: 429900,
        compareAtPrice: 849900,
        options: ["Deluxe + 18 NFC Discs", "Clear Acrylic"],
      },
      {
        id: "var_vinyl_18_frosted",
        title: "Deluxe + 18 NFC Discs / Frosted Pearl",
        available: true,
        price: 429900,
        compareAtPrice: 849900,
        options: ["Deluxe + 18 NFC Discs", "Frosted Pearl"],
      },
    ],
    collections: ["all", "audio-tech", "collector-gift-sets"],
    bestsellerRank: 1,
    createdAt: "2026-12-01T10:00:00Z",
  },
  {
    id: "prod_tree_lamp",
    handle: "calandis-christmas-tree-projection-lamp",
    title: "Christmas Tree Projection Lamp (Warm LED + Discs)",
    vendor: "CALANDIS Lighting",
    description:
      "Flexible coiled USB goose-neck festive lamp shaped like a decorated evergreen tree with red berry ornaments and golden stars. Projects crisp warm LED snowflakes, stars, and holiday silhouettes onto walls and ceilings using swappable projection discs.",
    available: true,
    price: 214700,
    compareAtPrice: 343600,
    featuredMedia: {
      url: "/images/tree-lamp-primary.svg",
      altText: "Christmas Tree Projection Lamp with flexible USB stem",
    },
    media: [
      {
        url: "/images/tree-lamp-primary.svg",
        altText: "Christmas Tree Projection Lamp with flexible USB stem",
      },
      {
        url: "/images/tree-lamp-alt.svg",
        altText: "Warm LED starlight and snowflake wall projection",
      },
    ],
    options: [
      { name: "Pack", values: ["Lamp + 4 Projection Discs", "Lamp + 8 Holiday Discs"] },
    ],
    hasOnlyDefaultVariant: false,
    variants: [
      {
        id: "var_tree_4discs",
        title: "Lamp + 4 Projection Discs",
        available: true,
        price: 214700,
        compareAtPrice: 343600,
        options: ["Lamp + 4 Projection Discs"],
      },
      {
        id: "var_tree_8discs",
        title: "Lamp + 8 Holiday Discs",
        available: true,
        price: 259900,
        compareAtPrice: 419900,
        options: ["Lamp + 8 Holiday Discs"],
      },
    ],
    collections: ["all", "festive-lighting", "table-and-candlelight"],
    bestsellerRank: 2,
    createdAt: "2026-11-30T09:00:00Z",
  },
  {
    id: "prod_duo_bundle",
    handle: "complete-holiday-vibe-duo-bundle",
    title: "Vinyl Speaker + Tree Projection Lamp Duo",
    vendor: "FENZO Editions",
    description:
      "Both viral holiday favorites in one discounted gift set: the Fridge Magnet Rotating Vinyl Speaker (with 9 NFC discs) paired with the Warm LED Christmas Tree Projection Lamp.",
    available: true,
    price: 499900,
    compareAtPrice: 1043500,
    featuredMedia: {
      url: "/images/duo-bundle-primary.svg",
      altText: "Vinyl Speaker and Christmas Tree Projection Lamp Bundle",
    },
    media: [
      {
        url: "/images/duo-bundle-primary.svg",
        altText: "Vinyl Speaker and Christmas Tree Projection Lamp Bundle",
      },
      {
        url: "/images/vinyl-speaker-primary.svg",
        altText: "Rotating NFC Vinyl Speaker included in bundle",
      },
    ],
    options: [{ name: "Bundle Tier", values: ["Standard Duo", "Gift-Wrapped Duo"] }],
    hasOnlyDefaultVariant: false,
    variants: [
      {
        id: "var_duo_standard",
        title: "Standard Duo",
        available: true,
        price: 499900,
        compareAtPrice: 1043500,
        options: ["Standard Duo"],
      },
      {
        id: "var_duo_gift",
        title: "Gift-Wrapped Duo",
        available: true,
        price: 529900,
        compareAtPrice: 1099900,
        options: ["Gift-Wrapped Duo"],
      },
    ],
    collections: ["all", "collector-gift-sets"],
    bestsellerRank: 3,
    createdAt: "2026-11-28T12:00:00Z",
  },
  {
    id: "prod_nfc_9pack",
    handle: "extra-9-pack-nfc-music-discs",
    title: "Extra 9-Pack Custom NFC Vinyl Discs",
    vendor: "Vinnys Audio",
    description:
      "Nine extra color-coded miniature NFC vinyl discs compatible with the Fridge Magnet Vinyl Speaker. Load your favorite tracks onto the 64MB memory and trigger instant playback with a tap.",
    available: true,
    price: 89900,
    compareAtPrice: 149900,
    featuredMedia: {
      url: "/images/vinyl-speaker-alt.svg",
      altText: "9 colorful NFC vinyl music discs",
    },
    media: [
      {
        url: "/images/vinyl-speaker-alt.svg",
        altText: "9 colorful NFC vinyl music discs",
      },
    ],
    options: [{ name: "Title", values: ["Default Title"] }],
    hasOnlyDefaultVariant: true,
    variants: [
      {
        id: "var_nfc_9pack_default",
        title: "Default Title",
        available: true,
        price: 89900,
        compareAtPrice: 149900,
        options: ["Default Title"],
      },
    ],
    collections: ["all", "small-luxuries", "audio-tech"],
    bestsellerRank: 4,
    createdAt: "2026-11-25T08:00:00Z",
  },
  {
    id: "prod_proj_slides",
    handle: "holiday-projection-disc-expansion-pack",
    title: "Holiday Projection Disc Expansion (6 Slides)",
    vendor: "CALANDIS Lighting",
    description:
      "Six swappable optical projection slides featuring falling snowflakes, reindeer sleighs, starry winter skies, and festive motifs for the Christmas Tree Projection Lamp.",
    available: true,
    price: 64900,
    compareAtPrice: 99900,
    featuredMedia: {
      url: "/images/proj-discs-primary.svg",
      altText: "Holiday Projection Disc Expansion Pack",
    },
    media: [
      {
        url: "/images/proj-discs-primary.svg",
        altText: "Holiday Projection Disc Expansion Pack",
      },
      {
        url: "/images/tree-lamp-alt.svg",
        altText: "Warm LED starlight projection preview",
      },
    ],
    options: [{ name: "Title", values: ["Default Title"] }],
    hasOnlyDefaultVariant: true,
    variants: [
      {
        id: "var_proj_slides_default",
        title: "Default Title",
        available: true,
        price: 64900,
        compareAtPrice: 99900,
        options: ["Default Title"],
      },
    ],
    collections: ["all", "small-luxuries", "festive-lighting", "table-and-candlelight"],
    bestsellerRank: 5,
    createdAt: "2026-11-22T14:00:00Z",
  },
];

export const mockCollections: Collection[] = [
  {
    id: "col_all",
    handle: "all",
    title: "All Holiday Drops",
    description:
      "Our complete collection featuring the Rotating NFC Vinyl Speaker, Christmas Tree Projection Lamp, and expansion packs.",
    featuredImage: {
      url: "/images/vinyl-speaker-primary.svg",
      altText: "All Holiday Drops",
    },
    productHandles: mockProducts.map((p) => p.handle),
  },
  {
    id: "col_collector",
    handle: "collector-gift-sets",
    title: "Vinyl & Cozy Bundles",
    description:
      "Save up to 52% when pairing the Fridge Magnet Vinyl Speaker with the Christmas Tree Projection Lamp.",
    featuredImage: {
      url: "/images/duo-bundle-primary.svg",
      altText: "Vinyl & Cozy Bundles",
    },
    productHandles: [
      "vinnys-fridge-magnet-vinyl-speaker",
      "complete-holiday-vibe-duo-bundle",
    ],
  },
  {
    id: "col_candlelight",
    handle: "table-and-candlelight",
    title: "Festive Projection Lighting",
    description:
      "Warm LED Christmas Tree Projection Lamps and optical projection discs for living rooms and desks.",
    featuredImage: {
      url: "/images/tree-lamp-primary.svg",
      altText: "Festive Projection Lighting",
    },
    productHandles: [
      "calandis-christmas-tree-projection-lamp",
      "holiday-projection-disc-expansion-pack",
    ],
  },
  {
    id: "col_small_luxuries",
    handle: "small-luxuries",
    title: "Disc & Slide Add-Ons",
    description:
      "Extra 9-pack NFC mini vinyl discs and swappable festive projection slides under ₹999.",
    featuredImage: {
      url: "/images/vinyl-speaker-alt.svg",
      altText: "Disc & Slide Add-Ons",
    },
    productHandles: [
      "extra-9-pack-nfc-music-discs",
      "holiday-projection-disc-expansion-pack",
    ],
  },
];

export const mockArticles: Article[] = [
  {
    id: "art_nfc_vinyl",
    slug: "how-nfc-mini-vinyl-discs-trigger-instant-playback",
    title: "How NFC Mini Vinyl Discs Trigger Instant Playback",
    publishedAt: "2026-12-04T09:00:00Z",
    excerpt:
      "Drop a miniature disc onto the magnetic turntable and hear your track spin up automatically—no phone pairing required.",
    content: [
      "Streaming playlists are effortless, yet they rarely feel physical. The Fridge Magnet Vinyl Speaker brings back the tactile ceremony of choosing a record—shrunk down into a palm-sized clear acrylic cube.",
      "Each of the 9 color-coded vinyl discs houses a passive NFC tag. Place a disc onto the central spindle, and the player reads the disc instantly, spins the platter, illuminates its warm ambient border, and plays from 64MB of onboard storage.",
      "Stick it to your refrigerator, locker, or set it beside your keyboard—its rechargeable battery keeps the music spinning anywhere.",
    ],
    image: {
      url: "/images/vinyl-speaker-primary.svg",
      altText: "Fridge Magnet Vinyl Speaker with NFC Discs",
    },
  },
  {
    id: "art_tree_projection",
    slug: "styling-your-room-with-the-christmas-tree-projection-lamp",
    title: "Styling Your Room with the Christmas Tree Projection Lamp",
    publishedAt: "2026-11-28T09:00:00Z",
    excerpt:
      "Flexible USB gooseneck placement ideas for casting warm golden snowflakes across bedrooms, bookshelves, and dinner tables.",
    content: [
      "Because the Christmas Tree Projection Lamp features a coiled flexible stem, you can wrap or angle it toward a ceiling, matte wall, or cozy corner shelf.",
      "Plug into any USB charger, power bank, or laptop port, drop in your favorite holiday projection slide, and transform any space with warm festive light in seconds.",
    ],
    image: {
      url: "/images/tree-lamp-primary.svg",
      altText: "Christmas Tree Projection Lamp",
    },
  },
];

export const mockPages: Record<string, StaticPage> = {
  about: {
    slug: "about",
    eyebrow: "FENZO Drops",
    title: "Tactile audio & warm festive lighting.",
    paragraphs: [
      "FENZO curates viral, gift-ready desk and home gadgets designed to feel playful, physical, and memorable.",
      "Our two signature winter releases—the Rotating NFC Fridge Magnet Vinyl Speaker and the Flexible Christmas Tree Projection Lamp—ship worldwide with 24-hour dispatch.",
    ],
  },
  "holiday-dispatch": {
    slug: "holiday-dispatch",
    eyebrow: "Shipping & Warranty",
    title: "24-Hour Express Dispatch & 30-Day Guarantee",
    paragraphs: [
      "Orders placed before 2:00 PM IST ship the same business day with live tracking.",
      "Orders above ₹1,999 automatically unlock complimentary express shipping, and every electronic item includes a 30-day replacement warranty.",
    ],
  },
  contact: {
    slug: "contact",
    eyebrow: "Support",
    title: "Order Support & Bulk Gifting",
    paragraphs: [
      "Questions about loading songs onto the 64MB vinyl speaker memory, projection disc compatibility, or tracking your parcel? Send us a message below.",
    ],
    isContact: true,
  },
};
