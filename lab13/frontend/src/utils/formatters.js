export const MAX_CART_QTY = 99;

export function formatMoney(value) {
  return 'Rs. ' + Number(value || 0).toLocaleString('en-PK');
}

export function renderStars(rating) {
  const clamped = Math.max(1, Math.min(5, Number(rating) || 5));
  return '★'.repeat(clamped) + '☆'.repeat(5 - clamped);
}

// Matches Lab 10 PostgreSQL seed data for seamless offline React state fallback
export const SEED_PRODUCTS = [
  {
    id: 1,
    name: 'Wireless Headphones',
    price: 4500,
    icon: '🎧',
    description: 'Comfortable headphones for music and calls.',
  },
  {
    id: 2,
    name: 'Smart Watch',
    price: 6500,
    icon: '⌚',
    description: 'Track your daily activity in style.',
  },
  {
    id: 3,
    name: 'Everyday Backpack',
    price: 2800,
    icon: '🎒',
    description: 'A spacious backpack for work and university.',
  },
  {
    id: 4,
    name: 'Running Shoes',
    price: 5200,
    icon: '👟',
    description: 'Lightweight shoes for everyday comfort.',
  },
  {
    id: 5,
    name: 'Travel Mug',
    price: 1500,
    icon: '☕',
    description: 'Keep your favorite drink close on busy days.',
  },
  {
    id: 6,
    name: 'Wireless Mouse',
    price: 2200,
    icon: '🖱️',
    description: 'Smooth navigation for study and work.',
  },
];

export const SEED_REVIEWS = [
  {
    id: 'seed-1',
    author: 'Ali Khan',
    rating: 5,
    comment: 'The headphones are comfortable and sound excellent.',
    createdAt: '2026-12-09T10:00:00.000Z',
  },
  {
    id: 'seed-2',
    author: 'Sara Ahmed',
    rating: 5,
    comment: 'A simple shopping experience. Loved the backpack!',
    createdAt: '2026-12-09T09:30:00.000Z',
  },
  {
    id: 'seed-3',
    author: 'Hamza Malik',
    rating: 4,
    comment: 'The watch looks great and is easy to use.',
    createdAt: '2026-12-09T09:00:00.000Z',
  },
];
