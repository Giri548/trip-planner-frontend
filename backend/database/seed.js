import { getPool } from '../src/config/db.js';
import { hashPassword } from '../src/utils/password.js';

const seedDestinations = [
  { slug: 'santorini-greece', name: 'Santorini', country: 'Greece', region: 'Europe', category: 'Beach', rating: 4.9, review_count: 1284, price_per_day: 17500, best_time: 'May – October', duration: '5 Days', image_url: 'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?auto=format&fit=crop&w=1200&q=80', description: 'Iconic whitewashed cliffside villages overlooking the deep blue Aegean Sea.', highlights: ['Oia sunset viewpoint', 'Caldera catamaran tour', 'Red Beach & Kamari', 'Local wine tasting'], weather: '24°C Sunny', is_popular: 1 },
  { slug: 'kyoto-japan', name: 'Kyoto', country: 'Japan', region: 'Asia', category: 'Culture', rating: 4.8, review_count: 976, price_per_day: 15500, best_time: 'March – May, Oct – Nov', duration: '6 Days', image_url: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1200&q=80', description: 'Japan’s cultural heart with bamboo groves, temples, and tea houses.', highlights: ['Fushimi Inari torii gates', 'Arashiyama Bamboo Grove', 'Kinkaku-ji', 'Gion tea ceremony'], weather: '19°C Clear', is_popular: 1 },
  { slug: 'swiss-alps', name: 'Swiss Alps', country: 'Switzerland', region: 'Europe', category: 'Mountain', rating: 4.9, review_count: 1120, price_per_day: 24500, best_time: 'June – Sept, Dec – March', duration: '7 Days', image_url: 'https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?auto=format&fit=crop&w=1200&q=80', description: 'Snow-dusted peaks, emerald glacial lakes, and panoramic alpine railways.', highlights: ['Jungfraujoch railway', 'Lake Brienz cruise', 'Zermatt & Matterhorn', 'Alpine hiking'], weather: '12°C Crisp', is_popular: 1 },
  { slug: 'bali-indonesia', name: 'Bali', country: 'Indonesia', region: 'Asia', category: 'Beach', rating: 4.7, review_count: 1540, price_per_day: 10000, best_time: 'April – October', duration: '6 Days', image_url: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1200&q=80', description: 'Tropical island paradise with rice terraces, cliffside temples, and surf.', highlights: ['Ubud Rice Terraces', 'Uluwatu Temple', 'Nusa Penida excursion', 'Balinese spa'], weather: '29°C Tropical', is_popular: 1 },
  { slug: 'paris-france', name: 'Paris', country: 'France', region: 'Europe', category: 'City', rating: 4.8, review_count: 2105, price_per_day: 20000, best_time: 'April – June, Sept – Nov', duration: '5 Days', image_url: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=1200&q=80', description: 'Timeless architecture, world-renowned museums, and riverside café culture.', highlights: ['Eiffel Tower & Seine cruise', 'Louvre Museum', 'Montmartre', 'Bakery tasting'], weather: '18°C Breezy', is_popular: 1 },
  { slug: 'maldives', name: 'Maldives', country: 'Maldives', region: 'Asia', category: 'Luxury', rating: 4.9, review_count: 842, price_per_day: 30000, best_time: 'November – April', duration: '5 Days', image_url: 'https://images.unsplash.com/photo-1514282401047-d79a71a590e8?auto=format&fit=crop&w=1200&q=80', description: 'Turquoise lagoons, overwater villas, and secluded white-sand atolls.', highlights: ['Overwater villa stay', 'Manta ray snorkeling', 'Sunset dhoni cruise', 'Beach dining'], weather: '30°C Sunny', is_popular: 1 },
];

const seedPackages = [
  { slug: 'aegean-island-escape', destSlug: 'santorini-greece', title: 'Aegean Island Escape', destination_label: 'Santorini, Greece', duration: '5 Days / 4 Nights', price: 108999, rating: 4.9, category: 'Beach', image_url: 'https://images.unsplash.com/photo-1613395877344-13d4a8e0d49e?auto=format&fit=crop&w=1200&q=80', includes: ['Boutique Hotel', 'Daily Breakfast', 'Caldera Cruise', 'Airport Transfers'], description: 'Curated romantic getaway through Santorini with cliffside stays and sailing.', is_featured: 1 },
  { slug: 'classic-japan-heritage', destSlug: 'kyoto-japan', title: 'Classic Japan Heritage', destination_label: 'Kyoto, Japan', duration: '6 Days / 5 Nights', price: 134999, rating: 4.8, category: 'Culture', image_url: 'https://images.unsplash.com/photo-1528360983277-13d401cdc186?auto=format&fit=crop&w=1200&q=80', includes: ['4-Star Ryokan & Hotel', 'Rail Pass', 'Temple Passes', 'Tea Ceremony'], description: 'Timeless shrines, bamboo forests, and authentic culinary experiences.', is_featured: 1 },
  { slug: 'alpine-peaks-rail', destSlug: 'swiss-alps', title: 'Alpine Peaks & Scenic Rail', destination_label: 'Swiss Alps, Switzerland', duration: '7 Days / 6 Nights', price: 179999, rating: 4.9, category: 'Mountain', image_url: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=80', includes: ['Alpine Chalet Stay', 'Swiss Travel Pass', 'Jungfrau Excursion', 'Breakfast'], description: 'Journey through Switzerland’s valleys, lakes, and peaks on panoramic trains.', is_featured: 1 },
  { slug: 'bali-wellness-retreat', destSlug: 'bali-indonesia', title: 'Bali Wellness & Island Retreat', destination_label: 'Bali, Indonesia', duration: '6 Days / 5 Nights', price: 74999, rating: 4.8, category: 'Beach', image_url: 'https://images.unsplash.com/photo-1555400038-63f5ba517a47?auto=format&fit=crop&w=1200&q=80', includes: ['Private Pool Villa', 'Spa Session', 'Island Tour', 'Airport Pickup'], description: 'Recharge amidst Ubud jungles and serene Balinese beaches.', is_featured: 0 },
];

async function runSeed() {
  const adminPassword = process.env.SEED_ADMIN_PASSWORD;
  const userPassword = process.env.SEED_USER_PASSWORD;
  if (!adminPassword || !userPassword) {
    throw new Error('Set SEED_ADMIN_PASSWORD and SEED_USER_PASSWORD in backend/.env before seeding.');
  }

  const pool = getPool();
  try {
    const adminHash = await hashPassword(adminPassword);
    const userHash = await hashPassword(userPassword);

    await pool.execute(
      `INSERT IGNORE INTO users (name, email, password_hash, role, status) VALUES (?, ?, ?, 'ADMIN', 'Active')`,
      ['Rahul Nair', 'rahul@tripora.com', adminHash]
    );
    await pool.execute(
      `INSERT IGNORE INTO users (name, email, password_hash, role, status) VALUES (?, ?, ?, 'USER', 'Active')`,
      ['Aarav Sharma', 'aarav@tripora.com', userHash]
    );

    const [users] = await pool.query('SELECT id, email FROM users');
    for (const user of users) {
      await pool.execute(
        'INSERT IGNORE INTO user_profiles (user_id, location, bio) VALUES (?, ?, ?)',
        [user.id, 'Bengaluru, India', 'Tripora traveler exploring the world.']
      );
    }

    for (const d of seedDestinations) {
      await pool.execute(
        `INSERT IGNORE INTO destinations
         (slug, name, country, region, category, rating, review_count, price_per_day, best_time, duration, image_url, description, highlights_json, weather, is_popular)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [d.slug, d.name, d.country, d.region, d.category, d.rating, d.review_count, d.price_per_day, d.best_time, d.duration, d.image_url, d.description, JSON.stringify(d.highlights), d.weather, d.is_popular]
      );
    }

    const [destRows] = await pool.query('SELECT id, slug FROM destinations');
    const destMap = new Map(destRows.map((r) => [r.slug, r.id]));

    for (const p of seedPackages) {
      await pool.execute(
        `INSERT IGNORE INTO travel_packages
         (slug, destination_id, title, destination_label, duration, price, rating, category, image_url, includes_json, description, is_featured)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [p.slug, destMap.get(p.destSlug) || null, p.title, p.destination_label, p.duration, p.price, p.rating, p.category, p.image_url, JSON.stringify(p.includes), p.description, p.is_featured]
      );
    }

    console.log('Development seed completed successfully.');
  } finally {
    await pool.end();
  }
}

runSeed().catch((err) => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});
