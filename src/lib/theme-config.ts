import type { CountryLocale, NavLink } from "./types";

export const themeSettings = {
  brandName: "FENZO",
  colorBackground: "#516476",
  colorSurface: "#425466",
  colorSurfaceAlt: "#485A6C",
  colorText: "#F5F8FB",
  colorTextMuted: "#C5D3E0",
  colorPrimary: "#1B2A38",
  colorAccent: "#9CC2E6",
  colorGold: "#E2EDF7",
  colorBorder: "rgba(255, 255, 255, 0.18)",
  headingScale: 100,
  bodyScale: 100,
  pageWidth: 1380,
  buttonRadius: 10,
  cardRadius: 4,
  enableAnimations: true,
  enableScrollProgress: true,
  enableCartDrawer: true,
  freeShippingThreshold: 1999,
  showGiftNote: true,
} as const;

export const mainNavigation: NavLink[] = [
  { title: "Catalog", url: "/collections/all" },
  { title: "Vinyl Speaker", url: "/products/vinnys-fridge-magnet-vinyl-speaker" },
  { title: "Tree Lamp", url: "/products/calandis-christmas-tree-projection-lamp" },
  { title: "Journal", url: "/blogs/journal" },
];

export const footerShopLinks: NavLink[] = [
  { title: "All Products", url: "/collections/all" },
  { title: "Fridge Magnet Vinyl Speaker", url: "/products/vinnys-fridge-magnet-vinyl-speaker" },
  { title: "Christmas Tree Projection Lamp", url: "/products/calandis-christmas-tree-projection-lamp" },
  { title: "All Collections", url: "/collections" },
];

export const footerCareLinks: NavLink[] = [
  { title: "24h Express Dispatch", url: "/pages/holiday-dispatch" },
  { title: "About FENZO", url: "/pages/about" },
  { title: "Order Support", url: "/pages/contact" },
  { title: "Gifting Journal", url: "/blogs/journal" },
  { title: "Store Preview", url: "/password" },
];

export const availableCountries: CountryLocale[] = [
  { isoCode: "FR", name: "Europe", currencyCode: "EUR", symbol: "€", rateFromBase: 0.011 },
  { isoCode: "GB", name: "United Kingdom", currencyCode: "GBP", symbol: "£", rateFromBase: 0.0095 },
  { isoCode: "US", name: "United States", currencyCode: "USD", symbol: "$", rateFromBase: 0.012 },
  { isoCode: "CA", name: "Canada", currencyCode: "CAD", symbol: "CA$", rateFromBase: 0.016 },
  { isoCode: "IN", name: "India", currencyCode: "INR", symbol: "₹", rateFromBase: 1 },
];

export const messages = {
  accessibility: {
    skipToContent: "Skip to content",
    close: "Close",
    menu: "Menu",
  },
  header: {
    search: "Search",
    account: "Support",
    cart: "Bag",
    menu: "Menu",
  },
  hero: {
    seriesTag: "[ SERIES: EDITION 01 // TACTILE NFC AUDIO ]",
    titleTop: "VINYL SPEAKER",
    titleBottom: "SERIES 01™",
    clarityLine:
      "Magnetic mini vinyl player. Drop any of 9 NFC discs to spin, glow & play instantly.",
    ctaLabel: "ADD TO BAG",
    perkOne: "9 NFC Discs Included",
    perkTwo: "Magnetic Fridge & Desk Mount",
    perkThree: "64MB Storage · USB-C",
  },
  collectionBand: {
    heading: "THE COLLECTION",
    metaLines: ["[ 02 SIGNATURE OBJECTS ]", "[ SERIES_01 ]", "[ AUDIO & PROJECTION ]"],
    tagLines: [
      "01 / MAGNETIC NFC VINYL SPEAKER",
      "02 / CHRISTMAS TREE PROJECTION LAMP",
    ],
    filterLabel: "EXPLORE ALL",
    spotlightName: "TREE LAMP™",
    spotlightCta: "ADD TO BAG",
  },
  manifesto: {
    leftCopy: [
      "FENZO WAS BORN FOR",
      "TACTILE RITUALS, NOT",
      "JUST BACKGROUND NOISE",
    ],
    protocolTag: "[ PROTOCOL: EDITION_01 ]",
    rightCopy: ["FOR THOSE WHO", "CURATE THEIR SPACE"],
    headlineLines: ["BUILT FOR SOUND", "MADE TO GLOW", "CRAFTED TO GIFT"],
    copyrightLine: "©2026 FENZO ATELIER",
    rightsLine: "ALL RIGHTS RESERVED",
  },
  featuredCollection: {
    eyebrow: "SERIES 01",
    heading: "NEW COLLECTION",
    subheading: "Tactile NFC vinyl audio & warm LED projection gifts—ships within 24 hours.",
    viewAll: "View all products",
  },
  showcase: {
    eyebrow: "Series 01",
    heading: "Two signature objects. Five ways to style them.",
    subheading:
      "Explore our rotating NFC vinyl speaker, festive tree projector, and expansion disc packs.",
  },
  giftCategories: {
    eyebrow: "CURATED EDITS",
    heading: "SHOP BY EDITION",
  },
  crimsonBanner: {
    eyebrow: "VIP DROP ALERTS",
    heading: "UNLOCK EARLY RESTOCKS & EXTRA NFC DISCS.",
    subheading:
      "Join our dispatch list for priority shipping alerts and exclusive bundle drops.",
    kineticText: "FENZO · VINYL · PROJECTION ·",
    emailPlaceholder: "Enter your email address",
    submit: "JOIN LIST",
    success: "You're on the list! Watch your inbox for exclusive bundle drops.",
  },
  cart: {
    title: "Your gift bag",
    emptyTitle: "Your gift bag is empty",
    emptySubtitle:
      "Add our Rotating NFC Vinyl Speaker or Christmas Tree Projection Lamp to get started.",
    continueShopping: "Browse products",
    subtotal: "Subtotal",
    taxesAndShipping: "Taxes calculated at checkout · Free express shipping included",
    checkout: "Proceed to checkout",
    viewCart: "View full bag",
    remove: "Remove",
    quantity: "Quantity",
    decreaseQuantity: "Decrease quantity",
    increaseQuantity: "Increase quantity",
    noteLabel: "Complimentary gift note",
    notePlaceholder: "Write a holiday message for the recipient...",
    freeShippingUnlocked: "Complimentary express holiday shipping unlocked",
    freeShippingRemaining: "Add __AMOUNT__ more for complimentary express shipping",
  },
  product: {
    addToCart: "Add to bag",
    adding: "Adding...",
    added: "Added to bag",
    soldOut: "Sold out",
    quickAdd: "Quick add",
    sale: "DROP SAVINGS",
    quantity: "Quantity",
    shippingTitle: "24h Express Dispatch & Warranty",
    shippingBody:
      "Every speaker and projection lamp is bench-tested before dispatch and ships within 24 hours with 30-day easy replacements.",
    careTitle: "What's in the box",
    careBody:
      "Includes protective gift box, USB charging/power cable, and your full set of swappable NFC vinyl or holiday projection discs.",
  },
  footer: {
    brandSummary:
      "Tactile NFC audio and warm ambient lighting objects—engineered to spin, glow, and delight.",
    menuOneTitle: "Shop",
    menuTwoTitle: "Support",
    countryLabel: "Country / currency",
    updateLocalization: "Update",
    copyright: "All rights reserved.",
  },
} as const;
