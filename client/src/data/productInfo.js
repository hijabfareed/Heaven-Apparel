// ---------------------------------------------------------------------------
// productInfo.js
// Static copy for the product page tabs: fabric and care notes (keyed by the
// fabric label stored on the product) and the shipping / returns policy.
// ---------------------------------------------------------------------------

export const fabricCare = {
  'Pure Raw Silk': { feel: 'Lustrous with a crisp structure and a subtle natural texture.', care: 'Dry clean only. Store in a breathable garment bag away from direct sunlight.' },
  'Self Jacquard': { feel: 'Woven-in pattern with a soft sheen. Holds shape beautifully.', care: 'Dry clean recommended. Steam or iron on low heat on the reverse side.' },
  'Cotton Lawn': { feel: 'Fine, airy cotton that stays cool in warm weather.', care: 'Gentle hand wash in cold water. Iron while slightly damp. Do not bleach.' },
  'Cotton Karandi': { feel: 'Slightly textured, medium-weight cotton that carries embroidery well.', care: 'Dry clean for embroidered pieces. Cold gentle wash for plain ones.' },
  Chiffon: { feel: 'Sheer, fluid and light with a graceful drape.', care: 'Dry clean only. Hang to store, never wring.' },
  Organza: { feel: 'Crisp, sheer and lightweight with a glass-like finish.', care: 'Dry clean only. Press with a cloth on low heat.' },
  Khaddar: { feel: 'Warm, soft and handwoven in feel. Ideal for cooler days.', care: 'Cold machine wash inside out. Dry in shade.' },
  'Slub Khaddar': { feel: 'Soft yarn with a natural uneven texture and a cosy handfeel.', care: 'Cold machine wash inside out. Dry in shade, iron on medium.' },
  Velvet: { feel: 'Dense, plush and rich. Warm with a deep colour.', care: 'Dry clean only. Steam to lift the pile, never press directly.' },
  'Wool Blend': { feel: 'Soft, warm and breathable with a light, cosy weight.', care: 'Dry clean or gentle hand wash with wool detergent. Dry flat.' },
  Linen: { feel: 'Breathable and structured. It softens with every wash.', care: 'Cold wash. Iron while slightly damp for a crisp finish.' },
};

export const defaultCare = {
  feel: 'A carefully chosen fabric, finished by hand in our studio.',
  care: 'Dry clean recommended. Store folded in a cool, dry place.',
};

export const shippingInfo = [
  'Free delivery across Pakistan on orders of Rs. 15,000 and above. A flat Rs. 250 applies below that.',
  'Orders are dispatched within 2 to 3 working days. Delivery takes 3 to 5 working days.',
  'Cash on Delivery is available nationwide.',
  'Made-to-order formals take 2 to 3 weeks. Our team will confirm the date on WhatsApp.',
];

export const returnsInfo = [
  'Unused and unwashed pieces with tags can be exchanged within 7 days of delivery.',
  'Unstitched fabric that has been cut or stitched cannot be returned.',
  'Made-to-order and altered pieces are final sale.',
  'For any issue, contact us within 48 hours of delivery with photos of the item.',
];
