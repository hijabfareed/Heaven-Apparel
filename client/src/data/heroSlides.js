// ---------------------------------------------------------------------------
// heroSlides.js
// The slides of the home-page hero, shown one after another. Each slide has a
// handwritten title (`script`), a small caption, the page it links to and
// where its text should sit (`align`) so it never covers the model.
//   align: 'left' | 'right' | 'center'  (on phones all text sits at the bottom)
// Images live in client/public/assets/hero.
// ---------------------------------------------------------------------------
export const heroSlides = [
  {
    id: 'wedding-edit',
    script: 'Wedding Edit',
    caption: "Formals '26",
    to: '/collection/wedding-formals-26',
    image: '/assets/hero/bridal-luxury.jpg',
    position: '50% 30%',
    align: 'center',
  },
  {
    id: 'winter-warmth',
    script: 'Winter Warmth',
    caption: "Winter Collection '26",
    to: '/collection/winter-warmth-26',
    image: '/assets/hero/festive-luxury.jpg',
    position: '58% 25%',
    align: 'left',
  },
  {
    id: 'bridal',
    script: 'Bridal Couture',
    caption: 'Bridal & Formals',
    to: '/category/formals',
    image: '/assets/hero/bridal-couture.jpg',
    position: '80% 30%',
    align: 'left',
  },
  {
    id: 'festive-edit',
    script: 'Festive Edit',
    caption: "Luxury Pret '26",
    to: '/category/luxury-pret',
    image: '/assets/hero/pret-luxury.jpg',
    position: '38% 30%',
    align: 'right',
  },
];
