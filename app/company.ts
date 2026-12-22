export const company = {
  name: 'IJENGE',
  description: 'Building and finishing materials for ceilings, walls, paint and outdoor turf.',
  phone: '+254 711 338 518',
  email: 'Ijengekenya@gmail.com',
  whatsapp: '254711338518',
  locationNote: 'Pickup location shared on request',
};

export function productWhatsAppHref(productName: string, whatsapp: string) {
  const message = `Hello IJENGE, I’m enquiring about ${productName}. Please share the current price and availability. Quantity needed: ____. Delivery or pickup location: ____.`;
  return `https://wa.me/${whatsapp}?text=${encodeURIComponent(message)}`;
}

export function productQuoteHref(productName: string) {
  return `/?material=${encodeURIComponent(productName)}#contact`;
}

export function bookCallHref(productName: string) {
  return `/book-a-call?product=${encodeURIComponent(productName)}`;
}
