export const CATALOG_COLUMNS = [
  'id',
  'sku_code',
  'collection',
  'category',
  'name',
  'unit',
  'unit_price_kes',
  'description',
  'image_url',
  'active',
  'created_at',
  'badge',
  'tags_json'
];

export const COLLECTION_ORDER = [
  'Hospitality & Commercial',
  'Wall Cladding & Ceilings',
  'Kitchens & Wardrobes',
  'Porcelain & Tiles',
  'Doors',
  'Stone & Slabs',
  'Sanitary Ware & Bathroom',
  'Furniture',
  'Decorative Lighting',
  'Artwork & Wall Decor'
];

export function collectionRank(name) {
  const idx = COLLECTION_ORDER.indexOf(name);
  return idx === -1 ? 999 : idx;
}

export function slugifyCollection(name) {
  return String(name || '')
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
