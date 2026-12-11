import type { CountryLocale, NavLink } from "./types";

export const themeSettings = {
  brandName: "FENZO",
  colorBackground: "#FCFBF9",
  colorSurface: "#FFFFFF",
  colorSurfaceAlt: "#F6EFEF",
  colorText: "#19090C",
  colorTextMuted: "#6E565A",
  colorPrimary: "#6D0D1D",
  colorAccent: "#9A1628",
  colorGold: "#B32336",
  colorBorder: "#EBDCDD",
  headingScale: 100,
  bodyScale: 100,
  pageWidth: 1380,
  buttonRadius: 40,
  cardRadius: 20,
  enableAnimations: true,
  enableScrollProgress: true,
  enableCartDrawer: true,
  freeShippingThreshold: 1999,
  showGiftNote: true,
} as const;

export const mainNavigation: NavLink[] = [
  { title: "Shop All", url: "/collections/all" },
  { title: "Vinyl Speaker", url: "/products/vinnys-fridge-magnet-vinyl-speaker" },
  { title: "Tree Lamp", url: "/products/calandis-christmas-tree-projection-lamp" },
  { title: "Bundles", url: "/collections/collector-gift-sets" },
  { title: "Journal", url: "/blogs/journal" },
];

export const footerShopLinks: NavLink[] = [
  { title: "Shop All Drops", url: "/collections/all" },
  { title: "Fridge Magnet Vinyl Speaker", url: "/products/vinnys-fridge-magnet-vinyl-speaker" },
  { title: "Christmas Tree Projection Lamp", url: "/products/calandis-christmas-tree-projection-lamp" },
  { title: "Cozy Desk Bundles", url: "/collections/collector-gift-sets" },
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
  { isoCode: "IN", name: "India", currencyCode: "INR", symbol: "₹", rateFromBase: 1 },
  { isoCode: "US", name: "United States", currencyCode: "USD", symbol: "$", rateFromBase: 0.012 },
  { isoCode: "GB", name: "United Kingdom", currencyCode: "GBP", symbol: "£", rateFromBase: 0.0095 },
  { isoCode: "FR", name: "Europe", currencyCode: "EUR", symbol: "€", rateFromBase: 0.011 },
  { isoCode: "CA", name: "Canada", currencyCode: "CAD", symbol: "CA$", rateFromBase: 0.016 },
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
    proofText: "5.0 ★ Rated · Viral NFC Vinyl & Festive Projection",
    headingLead: "Spin the disc.",
    headingAccent: "Light the room.",
    subheading:
      "Tap an NFC vinyl disc onto the magnetic player for instant rotating playback—or bend the glowing Christmas Tree Projection Lamp onto any desk.",
    primaryLabel: "Shop Vinyl Speaker",
    secondaryLabel: "Explore Tree Lamp",
    perkOne: "9 NFC Discs Included",
    perkTwo: "Warm Ambient LED",
    perkThree: "Free Express Shipping",
    dropBadge: "Interactive 3D Stage",
    leadKicker: "Now Spinning",
  },
  showcase: {
    eyebrow: "Viral Drops",
    heading: "Two viral gifts. Five ways to style them.",
    subheading:
      "Drag or scroll through our rotating NFC vinyl speaker, festive tree projector, and expansion disc packs.",
  },
  featuredCollection: {
    eyebrow: "Trending Right Now",
    heading: "Featured holiday tech & decor",
    subheading: "Up to 50% off launch drops—ships within 24 hours.",
    viewAll: "View all products",
  },
  giftCategories: {
    eyebrow: "Curated Edits",
    heading: "Shop by vibe",
  },
  crimsonBanner: {
    eyebrow: "VIP Drop Alerts",
    heading: "Unlock early restocks & extra NFC disc packs.",
    subheading:
      "Join our dispatch list for priority holiday shipping alerts and exclusive bundle codes.",
    kineticText: "FENZO · VINYL · PROJECTION ·",
    emailPlaceholder: "Enter your email address",
    submit: "Join the list",
    success: "You're on the list! Watch your inbox for exclusive bundle drops.",
  },
  cart: {
    title: "Your gift bag",
    emptyTitle: "Your gift bag is empty",
    emptySubtitle: "Add our Rotating NFC Vinyl Speaker or Christmas Tree Projection Lamp to get started.",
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
    sale: "Save up to 50%",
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
      "Viral tactile audio and warm ambient lighting gifts—engineered to spin, glow, and delight.",
    menuOneTitle: "Shop",
    menuTwoTitle: "Support",
    countryLabel: "Country / currency",
    updateLocalization: "Update",
    copyright: "All rights reserved.",
  },
} as const;
