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
      url: "/images/card-vinyl-speaker-v2.jpg",
      altText: "Fridge Magnet Vinyl Speaker with 9 NFC Music Discs",
    },
    media: [
      {
        url: "/images/card-vinyl-speaker-v2.jpg",
        altText: "Fridge Magnet Vinyl Speaker with 9 NFC Music Discs",
      },
      {
        url: "/images/hero-vinyl-speaker-v2.jpg",
        altText: "Rotating magnetic turntable with NFC mini vinyl discs",
      },
      {
        url: "/images/card-nfc-discs-v2.jpg",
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
    collections: ["all", "audio-tech"],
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
      url: "/images/card-tree-lamp.jpg",
      altText: "Christmas Tree Projection Lamp with flexible USB stem",
    },
    media: [
      {
        url: "/images/card-tree-lamp.jpg",
        altText: "Christmas Tree Projection Lamp with flexible USB stem",
      },
      {
        url: "/images/spotlight-tree-lamp.jpg",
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
    collections: ["all", "audio-tech", "table-and-candlelight"],
    bestsellerRank: 2,
    createdAt: "2026-11-30T09:00:00Z",
  },
];

export const mockCollections: Collection[] = [
  {
    id: "col_all",
    handle: "all",
    title: "All Products",
    description:
      "Our two signature tactile objects: the Rotating NFC Vinyl Speaker and the Christmas Tree Projection Lamp.",
    featuredImage: {
      url: "/images/card-vinyl-speaker-v2.jpg",
      altText: "All FENZOO Products",
    },
    productHandles: mockProducts.map((p) => p.handle),
  },
  {
    id: "col_audio",
    handle: "audio-tech",
    title: "NFC Vinyl Audio",
    description:
      "Magnetic mini vinyl speaker with 9 swappable NFC music discs and 64MB onboard storage.",
    featuredImage: {
      url: "/images/card-vinyl-speaker-v2.jpg",
      altText: "NFC Vinyl Audio",
    },
    productHandles: ["vinnys-fridge-magnet-vinyl-speaker"],
  },
  {
    id: "col_candlelight",
    handle: "table-and-candlelight",
    title: "Festive Projection Lighting",
    description:
      "Flexible coiled USB Christmas Tree Projection Lamp with warm LED optical snowflake & star slides.",
    featuredImage: {
      url: "/images/card-tree-lamp.jpg",
      altText: "Festive Projection Lighting",
    },
    productHandles: ["calandis-christmas-tree-projection-lamp"],
  },
];

export const mockArticles: Article[] = [
  {
    id: "art_nfc_vinyl",
    slug: "how-nfc-mini-vinyl-discs-trigger-instant-playback",
    title: "How NFC Mini Vinyl Discs Trigger Instant Playback",
    publishedAt: "2026-12-04T09:00:00Z",
    excerpt:
      "Drop a miniature disc onto the magnetic turntable and hear your track spin up automatically with zero phone pairing required.",
    content: [
      "Streaming playlists are effortless, yet they rarely feel physical. The Fridge Magnet Vinyl Speaker brings back the tactile ceremony of choosing a record, shrunk down into a palm-sized clear acrylic cube.",
      "Each of the 9 color-coded vinyl discs houses a passive NFC tag. Place a disc onto the central spindle, and the player reads the disc instantly, spins the platter, illuminates its warm ambient border, and plays from 64MB of onboard storage.",
      "Stick it to your refrigerator, locker, or set it beside your keyboard. Its rechargeable battery keeps the music spinning anywhere.",
    ],
    image: {
      url: "/images/hero-vinyl-speaker-v2.jpg",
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
      url: "/images/spotlight-tree-lamp.jpg",
      altText: "Christmas Tree Projection Lamp",
    },
  },
];

export const mockPages: Record<string, StaticPage> = {
  about: {
    slug: "about",
    eyebrow: "About Us",
    title: "About FENZOO",
    paragraphs: [
      "FENZOO is an independent online storefront specializing in tactile desk audio and ambient lighting products, including magnetic NFC vinyl music players and warm LED projection lamps.",
      "Every product listed on our store is quality checked prior to dispatch and fulfilled through our verified logistics partners with end-to-end order tracking.",
      "We operate transparently with clear pricing, secure hosted checkout, and dedicated email customer support for every order.",
    ],
  },
  contact: {
    slug: "contact",
    eyebrow: "Customer Support",
    title: "Contact Us",
    paragraphs: [
      "For order inquiries, customization requests, shipping updates, returns, or general support, reach our team directly using the details below or the contact form.",
      "Support Email: support@fenzoo.store | Support Hours: Monday to Saturday, 10:00 AM to 6:00 PM IST.",
      "Business Name: FENZOO Store | Response Time: Within 24 business hours.",
    ],
    isContact: true,
  },
  "privacy-policy": {
    slug: "privacy-policy",
    eyebrow: "Legal",
    title: "Privacy Policy",
    paragraphs: [
      "FENZOO respects your privacy and is committed to protecting the personal information you share when browsing or placing an order on our website.",
      "Information We Collect: When you browse or place an order, we collect only the details necessary to process and deliver your purchase, such as your name, shipping address, email address, phone number, and order items. Session cookies are used strictly to maintain your shopping cart across visits.",
      "Payment Security: All checkout transactions and payment details are processed directly through encrypted, PCI-DSS compliant Shopify Checkout and authorized payment gateways (such as Razorpay, UPI, cards, and netbanking). FENZOO does not store your credit card, debit card, CVV, or bank credentials on its servers.",
      "Data Sharing & Retention: Your contact and shipping details are shared solely with payment processors and fulfillment/courier partners required to complete your order. We never sell or rent customer data to third parties.",
      "Your Rights: You may request access to, correction of, or deletion of your contact information at any time by writing to support@fenzoo.store.",
    ],
  },
  "terms-and-conditions": {
    slug: "terms-and-conditions",
    eyebrow: "Legal",
    title: "Terms & Conditions",
    paragraphs: [
      "By accessing or purchasing from FENZOO, you agree to comply with the following terms and conditions governing the use of our website and services.",
      "Products & Pricing: All products, variants, specifications, and prices displayed on our storefront are fetched directly from our store catalog. Prices are subject to applicable taxes and shipping charges, which are clearly displayed before you complete payment at checkout.",
      "Orders & Acceptance: Placing an order constitutes an offer to purchase. We reserve the right to verify order details, limit quantities, or cancel orders in the event of stock unavailability or pricing errors, with a full refund issued immediately if payment was captured.",
      "Custom Orders: For personalized or custom-loaded orders, production begins after order confirmation and any applicable design approval.",
      "Intellectual Property & Liability: All storefront branding, imagery, and copy belong to FENZOO or its licensors. To the fullest extent permitted by applicable law, our liability for any order is limited to the purchase amount paid for that order.",
    ],
  },
  "shipping-policy": {
    slug: "shipping-policy",
    eyebrow: "Delivery Information",
    title: "Shipping & Delivery Policy",
    paragraphs: [
      "Order Processing: Standard in-stock orders are processed and dispatched within 24 to 48 business hours (excluding Sundays and public holidays). Custom or personalized editions require 2 to 4 business days for preparation prior to dispatch.",
      "Estimated Delivery Timelines: Domestic orders typically arrive within 3 to 7 business days after dispatch. International deliveries generally arrive within 7 to 14 business days depending on customs clearance and local carrier transit.",
      "Shipping Charges & Tracking: Any applicable shipping fee is calculated and shown clearly during checkout before payment. Once shipped, you receive a tracking link via email to follow your parcel in real time.",
      "Damaged or Delayed Shipments: If your package arrives damaged or is delayed beyond the estimated window, contact support@fenzoo.store with your order number and photos so we can resolve it promptly.",
    ],
  },
  "refund-policy": {
    slug: "refund-policy",
    eyebrow: "Returns & Cancellations",
    title: "Cancellation, Return & Refund Policy",
    paragraphs: [
      "Order Cancellations: You may cancel an order free of charge within 12 hours of placing it, provided it has not yet been dispatched. Custom orders cannot be cancelled once production has started.",
      "Return & Replacement Eligibility: Items that arrive damaged, defective, or incorrect are eligible for a free replacement or full refund within 7 days of delivery. Returned products must be unused and in their original packaging with all accessories included.",
      "How to Request a Return: Email support@fenzoo.store within 7 days of delivery with your order ID, reason for return, and clear photos or a short video if the item is damaged or malfunctioning.",
      "Refund Timeline: Once your return or cancellation is approved and verified, refunds are initiated within 48 hours and credited back to your original payment method within 5 to 7 business days.",
    ],
  },
  "holiday-dispatch": {
    slug: "holiday-dispatch",
    eyebrow: "Shipping & Warranty",
    title: "24-Hour Express Dispatch & 30-Day Guarantee",
    paragraphs: [
      "Standard orders placed before 2:00 PM local time are processed for dispatch within 24 to 48 business hours with live shipment tracking.",
      "Every electronic item includes a 30-day replacement guarantee against manufacturing defects. For assistance, email support@fenzoo.store.",
    ],
  },
};
