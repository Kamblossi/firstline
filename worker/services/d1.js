import { collectionRank } from '../config/collections.js';

export async function getActiveCatalogSkus(db) {
  const { results } = await db.prepare(
    `SELECT sku_code, collection, category, name, unit, unit_price_kes, description,
      image_url, badge, tags_json
     FROM catalog_skus
     WHERE active = 1
     ORDER BY collection, category, name`
  ).all();

  results.sort((a, b) => {
    const ra = collectionRank(a.collection);
    const rb = collectionRank(b.collection);
    if (ra !== rb) return ra - rb;
    const ca = String(a.category || '').localeCompare(String(b.category || ''));
    if (ca !== 0) return ca;
    return String(a.name || '').localeCompare(String(b.name || ''));
  });

  const collMap = new Map();
  for (const row of results) {
    const c = row.collection || 'General';
    collMap.set(c, (collMap.get(c) || 0) + 1);
  }
  const collections = Array.from(collMap.entries())
    .sort((a, b) => collectionRank(a[0]) - collectionRank(b[0]) || a[0].localeCompare(b[0]))
    .map(([name, count]) => ({ name, count }));

  return { collections, catalog: results };
}

export async function insertInquiry(db, id, lead) {
  await db.prepare(
    `INSERT INTO inquiries (
      id, ref, name, phone, email, location, scope, selected_brief_items,
      estimator_summary, notes, attachment_name, attachment_url, submitted_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  )
    .bind(
      id,
      lead.ref,
      lead.name,
      lead.phone,
      lead.email,
      lead.location,
      lead.scope,
      lead.selected_brief_items,
      lead.estimator_summary,
      lead.notes,
      lead.attachment_name,
      lead.attachment_url,
      lead.submitted_at
    )
    .run();
}
