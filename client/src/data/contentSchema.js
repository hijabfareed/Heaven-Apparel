// ---------------------------------------------------------------------------
// contentSchema.js
// Describes, section by section, the form the admin sees in Admin > Site
// content. The ORIGINAL values are in data/contentDefaults.js (same keys).
//
// Field types:
//   text      one line          textarea  several lines       link   a page address (/category/sale or https://...)
//   image     a photo (upload or link)       select  a choice (options: [{ value, label }])
//   boolean   an on/off switch  lines     a list of single lines (bullet points)
//   list      repeating groups of fields (fields: [...]); options on the list:
//               itemLabel  name of one item ("Slide")   itemTitle(item) heading of an item card
//               min / max  how many items are allowed   fixed  true = items cannot be added or removed
// A field may be `hidden` (kept as it is, not shown), `readOnly` (shown, not editable) or
// `required` (it cannot be saved empty).
// `default` is the starting value of that field in a newly added list item.
// ---------------------------------------------------------------------------

export const contentGroups = [
  {
    id: 'home',
    title: 'Home page',
    intro: 'Every block of the home page, from the top slideshow to the newsletter card.',
    sections: ['hero', 'features', 'newArrivals', 'categories', 'sale', 'promo', 'spotted', 'bestSellers', 'instagram', 'newsletter', 'popup'],
  },
  {
    id: 'site',
    title: 'Brand, header, footer and menu',
    intro: 'Shown on every page: the brand name, contact details, the menu and the collection names.',
    sections: ['site', 'menu', 'collections'],
  },
  {
    id: 'info',
    title: 'Information pages',
    intro: 'The shipping, returns, size guide and contact pages, and the notes on every product page.',
    sections: ['shipping', 'returns', 'sizeGuide', 'contactPage', 'fabricCare'],
  },
];

const text = (name, label, extra = {}) => ({ name, type: 'text', label, ...extra });
const area = (name, label, extra = {}) => ({ name, type: 'textarea', label, ...extra });
const link = (name, label, extra = {}) => ({ name, type: 'link', label, ...extra });
const image = (name, label, extra = {}) => ({ name, type: 'image', label, ...extra });

export const contentSchema = {
  // ------------------------------ Home page ------------------------------
  hero: {
    title: 'Top slideshow',
    path: '/',
    help: 'The big photos at the very top of the home page. Each slide has a photo, a handwritten title, a small line and a link.',
    fields: [
      {
        name: 'slides', type: 'list', label: 'Slides', itemLabel: 'Slide', min: 1, max: 8,
        itemTitle: (s) => s.script,
        fields: [
          image('image', 'Photo', { required: true, hint: 'A wide or tall photo; the model should stay near the middle.' }),
          text('script', 'Big handwritten title', { required: true, default: 'New Collection' }),
          text('caption', 'Small line under the title', { default: "New Season '26" }),
          link('to', 'Where the slide leads', { default: '/category/new-arrivals', hint: 'For example /category/formals or /collection/winter-warmth-26' }),
          {
            name: 'align', type: 'select', label: 'Where the words sit', default: 'center',
            options: [{ value: 'left', label: 'Left' }, { value: 'center', label: 'Centre' }, { value: 'right', label: 'Right' }],
          },
          { name: 'position', type: 'text', hidden: true, default: '50% 30%' },
          { name: 'id', type: 'text', hidden: true },
        ],
      },
      text('buttonLabel', 'Button words (under the title of each slide)'),
    ],
  },

  features: {
    title: 'Promise strip',
    path: '/',
    help: 'The four short promises under the slideshow (delivery, cash on delivery, exchange, WhatsApp).',
    fields: [
      {
        name: 'items', type: 'list', label: 'Promises', itemLabel: 'Promise', min: 1, max: 4,
        itemTitle: (s) => s.title,
        fields: [
          {
            name: 'icon', type: 'select', label: 'Icon', default: 'truck',
            options: [
              { value: 'truck', label: 'Delivery truck' }, { value: 'cash', label: 'Cash' },
              { value: 'exchange', label: 'Exchange arrows' }, { value: 'whatsapp', label: 'WhatsApp' },
            ],
          },
          text('title', 'Title', { required: true, default: 'New promise' }),
          text('text', 'Short text', { default: 'A few words' }),
        ],
      },
    ],
  },

  newArrivals: {
    title: 'New Arrivals heading',
    path: '/',
    help: 'The heading above the three collection tabs. The tab names are changed in "Collection names".',
    fields: [text('eyebrow', 'Small handwritten line'), text('title', 'Heading')],
  },

  categories: {
    title: 'Shop by Category heading',
    path: '/',
    help: 'The words above the round-topped category tiles. The photo and name of each tile are changed in Categories.',
    fields: [text('eyebrow', 'Small handwritten line'), text('title', 'Heading'), text('subtitle', 'Line under the heading')],
  },

  sale: {
    title: 'Sale banner',
    path: '/',
    help: 'The maroon arch next to the sale products. The biggest discount ("Up to 26% off") is worked out by the shop itself.',
    fields: [
      text('script', 'Small handwritten line'), text('title', 'Big word'),
      area('text', 'Short description', { rows: 3 }), text('buttonLabel', 'Button words'),
      text('emptyText', 'Message when nothing is on sale'),
    ],
  },

  promo: {
    title: 'Bridal feature (The Bridal Edit)',
    path: '/',
    help: 'The large block with the bridal photo in an arch, three promises and the two buttons.',
    fields: [
      image('image', 'Photo', { required: true, hint: 'A tall photo works best.' }), text('imageAlt', 'Short description of the photo (for screen readers)'),
      text('script', 'Small handwritten line'), text('label', 'Label next to the line'), text('title', 'Heading', { required: true }),
      area('text', 'Description', { rows: 4 }),
      { name: 'points', type: 'lines', label: 'Promises (one per line)', max: 6, hint: 'Each one gets a small gold diamond.' },
      text('shopLabel', 'Shop button words'), text('consultLabel', 'WhatsApp button words'),
      text('consultMessage', 'Message that WhatsApp starts with'),
    ],
  },

  spotted: {
    title: 'Spotted (featured products) heading',
    path: '/',
    help: 'The heading above the featured products. Which products appear is chosen by ticking "Featured" on a product.',
    fields: [text('eyebrow', 'Small handwritten line'), text('title', 'Heading'), text('subtitle', 'Line under the heading'), link('linkTo', 'Where "View All" leads')],
  },

  bestSellers: {
    title: 'Best Sellers heading',
    path: '/',
    help: 'The heading above the best sellers. Which products appear is chosen by ticking "Best seller" on a product.',
    fields: [text('eyebrow', 'Small handwritten line'), text('title', 'Heading')],
  },

  instagram: {
    title: 'Instagram (Follow Us)',
    path: '/',
    help: 'The words and the six photos of the Follow Us block. The Instagram handle and link are under "Brand, contact and footer".',
    fields: [
      text('eyebrow', 'Small handwritten line'), text('title', 'Heading'),
      area('text', 'Description', { rows: 3 }), text('buttonLabel', 'Button words'),
      {
        name: 'photos', type: 'list', label: 'Photos', itemLabel: 'Photo', min: 2, max: 6,
        itemTitle: (p) => p.alt,
        fields: [
          image('src', 'Photo', { required: true }),
          text('alt', 'Short description of the photo', { default: 'Heaven Apparel on Instagram' }),
          { name: 'position', type: 'text', hidden: true, default: '50% 30%' },
        ],
      },
    ],
  },

  newsletter: {
    title: 'Newsletter card',
    path: '/',
    help: 'The maroon card above the footer where visitors leave their email.',
    fields: [
      image('image', 'Photo (shown in an arch on large screens)', { required: true }),
      text('script', 'Small handwritten line'), text('title', 'Heading'), area('text', 'Description', { rows: 3 }),
      text('placeholder', 'Hint inside the email box'), text('buttonLabel', 'Button words'),
      text('note', 'Small print under the form'), text('thanks', 'Message after subscribing'),
    ],
  },

  popup: {
    title: 'Welcome pop-up',
    path: '/',
    help: 'The small offer window that opens once when someone arrives.',
    fields: [
      { name: 'enabled', type: 'boolean', label: 'Show the pop-up' },
      text('eyebrow', 'Small handwritten line'), text('title', 'Heading'), area('text', 'Message', { rows: 3 }),
      text('linkLabel', 'Button words'), link('linkTo', 'Where the button leads'),
    ],
  },

  // --------------------------- Brand, header, footer, menu ----------------------
  site: {
    title: 'Brand, contact and footer',
    path: '/',
    help: 'The brand name in the header and footer, the footer text and the contact details that appear on every page and on the Contact page.',
    fields: [
      text('brandName', 'Brand name', { required: true }), text('tagline', 'Tagline'), area('footerText', 'Footer sentence', { rows: 2 }), area('footerDetail', 'Footer description (below the sentence)', { rows: 3 }),
      text('phone', 'Phone'), text('email', 'Email'), text('address', 'Address'), text('hours', 'Opening hours'),
      text('whatsapp', 'WhatsApp number', { hint: 'Country code first, no + or spaces. Example: 923001234567' }),
      link('instagramUrl', 'Instagram link'), text('instagramHandle', 'Instagram handle', { hint: 'Example: @hf.stack' }),
    ],
  },

  menu: {
    title: 'Menu photos and shortcuts',
    path: '/',
    help: 'Open the menu (top left) to see them. A photo is shown beside each category; shortcuts open a category already narrowed to one kind of product.',
    fields: [
      {
        name: 'thumbnails', type: 'list', label: 'Photo beside a category', itemLabel: 'Category photo', max: 20,
        itemTitle: (t) => t.slug,
        fields: [
          text('slug', 'Category web address', { required: true, hint: 'The last part of its address, for example new-arrivals or winter-wear', default: '' }),
          image('image', 'Photo', { required: true }),
        ],
      },
      {
        name: 'quickLinks', type: 'list', label: 'Shortcuts under a category', itemLabel: 'Shortcut', max: 20,
        itemTitle: (t) => t.label,
        fields: [
          text('under', 'Shown under this category', { required: true, hint: 'The category web address, for example winter-essentials', default: '' }),
          text('label', 'Words', { required: true, default: 'New shortcut' }),
          link('to', 'Where it leads', { required: true, hint: 'For example /category/winter-essentials?type=cap', default: '/' }),
          image('image', 'Photo', { required: true }),
        ],
      },
    ],
  },

  collections: {
    title: 'Collection names',
    path: '/',
    help: 'The names and one-line descriptions of the three seasonal collections (home page tabs, menu and collection pages).',
    fields: [
      {
        name: 'items', type: 'list', label: 'Collections', itemLabel: 'Collection', fixed: true,
        itemTitle: (c) => c.name,
        fields: [{ name: 'slug', type: 'text', label: 'Web address (cannot be changed)', readOnly: true }, text('name', 'Name', { required: true }), text('tagline', 'One-line description')],
      },
    ],
  },

  // ------------------------------ Information pages ----------------------
  shipping: {
    title: 'Shipping and delivery',
    path: '/info/shipping',
    help: 'The Shipping and Delivery page. The same points also appear in the "Shipping and Returns" tab of every product.',
    fields: [text('title', 'Page title'), { name: 'lines', type: 'lines', label: 'Points (one per line)', max: 20 }],
  },
  returns: {
    title: 'Returns and exchange',
    path: '/info/returns',
    help: 'The Returns and Exchange page. The same points also appear in the "Shipping and Returns" tab of every product.',
    fields: [text('title', 'Page title'), { name: 'lines', type: 'lines', label: 'Points (one per line)', max: 20 }],
  },
  sizeGuide: {
    title: 'Size guide',
    path: '/info/size-guide',
    help: 'The measurement table of the Size Guide page.',
    fields: [
      text('title', 'Page title'),
      {
        name: 'rows', type: 'list', label: 'Sizes', itemLabel: 'Size', max: 12, itemTitle: (r) => r.size,
        fields: [text('size', 'Size', { required: true, default: '' }), text('bust', 'Bust (in)', { default: '' }), text('waist', 'Waist (in)', { default: '' }), text('hip', 'Hip (in)', { default: '' })],
      },
    ],
  },
  contactPage: {
    title: 'Contact page',
    path: '/info/contact',
    help: 'The Contact Us page. The phone, email, address and hours come from "Brand, contact and footer".',
    fields: [text('title', 'Page title'), area('intro', 'Introduction (optional)', { rows: 3 })],
  },
  fabricCare: {
    title: 'Fabric and care notes',
    path: '/category/new-arrivals',
    help: 'The "Fabric and Care" tab of every product page. A note is chosen by the fabric name written on the product.',
    fields: [
      {
        name: 'items', type: 'list', label: 'Notes by fabric', itemLabel: 'Fabric', max: 40, itemTitle: (f) => f.fabric,
        fields: [text('fabric', 'Fabric name', { required: true, hint: 'Exactly as written on the product, for example Cotton Lawn', default: '' }), area('feel', 'How it feels', { rows: 2, default: '' }), area('care', 'How to care for it', { rows: 2, default: '' })],
      },
      area('defaultFeel', 'How it feels (any other fabric)', { rows: 2 }), area('defaultCare', 'How to care for it (any other fabric)', { rows: 2 }),
    ],
  },
};
