
const rarities = ['consumer', 'industrial', 'mil-spec', 'restricted', 'classified', 'covert'];
const tags = ['knife', 'blade', 'tactical', 'collector', 'limited', 'custom', 'premium'];

export const generateProducts = (count = 100) => {
  const products = [];
  
  for (let i = 0; i < count; i++) {
    const id = `knife_${String(i + 1).padStart(3, '0')}`;
    const name = generateRandomName();
    const price = parseFloat((Math.random() * 500 + 10).toFixed(2));
    const rarity = rarities[Math.floor(Math.random() * rarities.length)];
    const inStock = Math.random() > 0.2; 
    const tagCount = Math.floor(Math.random() * 3) + 1; 
    const selectedTags = [];
    
    for (let j = 0; j < tagCount; j++) {
      const randomTag = tags[Math.floor(Math.random() * tags.length)];
      if (!selectedTags.includes(randomTag)) {
        selectedTags.push(randomTag);
      }
    }
    
    const updatedAt = new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(); 
    
    products.push({
      id,
      name,
      price,
      rarity,
      inStock,
      tags: selectedTags,
      image: `/images/${id}.png`, 
      updatedAt
    });
  }
  
  return products;
};


const generateRandomName = () => {
  const prefixes = ['Crimson', 'Shadow', 'Titanium', 'Dragon', 'Phoenix', 'Eagle', 'Wolf', 'Frost', 'Flame', 'Thunder'];
  const middles = ['Edge', 'Blade', 'Strike', 'Fang', 'Claw', 'Razor', 'Slicer', 'Cutter', 'Slayer', 'Guardian'];
  const suffixes = ['Pro', 'Elite', 'Ultra', 'Max', 'Special', 'Force', 'Power', 'Master', 'Legend', 'Viper'];
  
  const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
  const middle = middles[Math.floor(Math.random() * middles.length)];
  const suffix = Math.random() > 0.5 ? ` ${suffixes[Math.floor(Math.random() * suffixes.length)]}` : '';
  
  return `${prefix} ${middle}${suffix}`;
};