import type { CountryLocale, NavLink } from "./types";

export const themeSettings = {
  brandName: "FENZOO",
  colorBackground: "#4A1141",
  colorSurface: "#3A0E34",
  colorSurfaceAlt: "#42103A",
  colorText: "#FBF8FB",
  colorTextMuted: "#E2C5DC",
  colorPrimary: "#6E1C5B",
  colorAccent: "#E4B8E8",
  colorGold: "#FAEBF7",
  colorBorder: "rgba(255, 255, 255, 0.18)",
  headingScale: 100,
  bodyScale: 100,
  pageWidth: 1220,
  buttonRadius: 9999,
  cardRadius: 18,
  enableAnimations: true,
  enableScrollProgress: true,
  enableCartDrawer: true,
  freeShippingThreshold: 1999,
  showGiftNote: true,
} as const;

export const mainNavigation: NavLink[] = [
  { title: "Catalog", url: "/collections/all" },
  { title: "Collections", url: "/collections" },
  { title: "Search", url: "/search" },
  { title: "Journal", url: "/blogs/journal" },
];

export const footerShopLinks: NavLink[] = [
  { title: "All Products", url: "/collections/all" },
  { title: "Collections", url: "/collections" },
  { title: "Search", url: "/search" },
];

export const footerCareLinks: NavLink[] = [
  { title: "About Us", url: "/pages/about" },
  { title: "Contact Us", url: "/pages/contact" },
  { title: "Shipping Policy", url: "/pages/shipping-policy" },
  { title: "Refund & Cancellation", url: "/pages/refund-policy" },
];

export const footerLegalLinks: NavLink[] = [
  { title: "Privacy Policy", url: "/pages/privacy-policy" },
  { title: "Terms & Conditions", url: "/pages/terms-and-conditions" },
  { title: "Express Dispatch", url: "/pages/holiday-dispatch" },
  { title: "Journal", url: "/blogs/journal" },
];

export const businessInfo = {
  legalName: "FENZOO",
  supportEmail: "support@fenzoo.store",
  supportHours: "Mon to Sat, 10:00 AM to 6:00 PM IST",
} as const;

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
    seriesTag: "Magnetic NFC Audio",
    titleTop: "Vinyl Speaker",
    titleBottom: "with 9 NFC Discs",
    clarityLine:
      "A magnetic mini turntable that sticks to your fridge or sits on your desk. Drop a disc to play.",
    ctaLabel: "Add to bag",
    perkOne: "9 NFC Discs",
    perkTwo: "Magnetic Back",
    perkThree: "USB-C Rechargeable",
  },
  collectionBand: {
    heading: "The collection",
    metaLines: ["Two everyday objects for sound and warm light."],
    tagLines: [],
    filterLabel: "View all",
    spotlightName: "Tree Lamp",
    spotlightCta: "Add to bag",
  },
  manifesto: {
    leftCopy: [],
    protocolTag: "",
    rightCopy: [],
    headlineLines: [],
    copyrightLine: "© 2026 FENZOO",
    rightsLine: "All rights reserved",
  },
  featuredCollection: {
    eyebrow: "Collection",
    heading: "Featured objects",
    subheading: "Tactile audio and warm ambient light, ready to ship in 24 hours.",
    viewAll: "View all",
  },
  showcase: {
    eyebrow: "Collection",
    heading: "Sound and warm light",
    subheading: "Explore our rotating NFC vinyl speaker and tree projection lamp.",
  },
  giftCategories: {
    eyebrow: "Collections",
    heading: "Shop by category",
  },
  crimsonBanner: {
    eyebrow: "Newsletter",
    heading: "Stay in the loop",
    subheading: "Occasional updates on restocks and new editions.",
    kineticText: "",
    emailPlaceholder: "you@example.com",
    submit: "Subscribe",
    success: "Thanks, you are on the list.",
  },
  cart: {
    title: "Your bag",
    emptyTitle: "Your bag is empty",
    emptySubtitle:
      "Add the Vinyl Speaker or Tree Projection Lamp to get started.",
    continueShopping: "Browse catalog",
    subtotal: "Subtotal",
    taxesAndShipping: "Taxes calculated at checkout · Free express shipping included",
    checkout: "Checkout",
    viewCart: "View bag",
    remove: "Remove",
    quantity: "Quantity",
    decreaseQuantity: "Decrease quantity",
    increaseQuantity: "Increase quantity",
    noteLabel: "Gift note",
    notePlaceholder: "Write a note for the recipient...",
    freeShippingUnlocked: "Free express shipping unlocked",
    freeShippingRemaining: "Add __AMOUNT__ more for free express shipping",
  },
  product: {
    addToCart: "Add to bag",
    adding: "Adding...",
    added: "Added to bag",
    soldOut: "Sold out",
    quickAdd: "Add",
    sale: "Sale",
    quantity: "Quantity",
    shippingTitle: "Shipping & Warranty",
    shippingBody:
      "Every speaker and lamp is tested before dispatch and ships within 24 hours with 30-day easy replacements.",
    careTitle: "In the box",
    careBody:
      "Includes gift box, USB-C cable, and your full set of swappable NFC vinyl or projection discs.",
  },
  footer: {
    brandSummary: "Thoughtful objects for sound and warm light.",
    menuOneTitle: "Shop",
    menuTwoTitle: "Support",
    menuThreeTitle: "Policies",
    countryLabel: "Currency",
    updateLocalization: "Update",
    copyright: "All rights reserved.",
  },
} as const;
