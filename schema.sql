-- Phase 2B schema and idempotent starter catalog seed.
-- Seed catalog prices of 0 mean not yet priced; BOQ benchmark rates are indicative and editable.
-- Indicative benchmarks reviewed 2026-12-04:
-- Gypsum: https://www.silmetgypsum.com/blog/gypsum-ceiling-cost-kenya
-- Kitchen/wardrobe joinery: https://interiors.hauzisha.co.ke/kitchen-cabinet-cost-kenya/
-- Wardrobes: https://interiorfinishes.co.ke/fitted-wardrobe-designs-prices-kenya/
-- Flooring: https://interiordesigners.co.ke/spc-flooring-prices-kenya/ and https://dlg.co.ke/floor-tiles-prices-in-kenya/
-- Acoustic wall panels: https://interiorfinishes.co.ke/wall-cladding-cost-kenya-price-guide/
-- Lighting: https://www.lighting.co.ke/led-strip-lights-kenya/ and https://www.lighting.co.ke/gypsum-lighting-kenya/
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS catalog_skus (
  id TEXT PRIMARY KEY NOT NULL,
  sku_code TEXT NOT NULL,
  collection TEXT NOT NULL DEFAULT 'General',
  category TEXT NOT NULL,
  name TEXT NOT NULL,
  unit TEXT NOT NULL DEFAULT 'item',
  unit_price_kes INTEGER NOT NULL DEFAULT 0 CHECK (unit_price_kes >= 0),
  description TEXT NOT NULL DEFAULT '',
  image_url TEXT,
  active INTEGER NOT NULL DEFAULT 1 CHECK (active IN (0, 1)),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  badge TEXT NOT NULL DEFAULT '',
  tags_json TEXT NOT NULL DEFAULT '[]' CHECK (json_valid(tags_json))
);

CREATE INDEX IF NOT EXISTS idx_catalog_skus_active_collection_category ON catalog_skus(active, collection, category);
CREATE INDEX IF NOT EXISTS idx_catalog_skus_active_category ON catalog_skus(active, category);
CREATE INDEX IF NOT EXISTS idx_catalog_skus_sku_code ON catalog_skus(sku_code);

CREATE TABLE IF NOT EXISTS inquiries (
  id TEXT PRIMARY KEY NOT NULL,
  ref TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT NOT NULL,
  location TEXT NOT NULL,
  scope TEXT NOT NULL DEFAULT '',
  selected_brief_items TEXT NOT NULL DEFAULT '',
  estimator_summary TEXT NOT NULL DEFAULT '',
  notes TEXT NOT NULL DEFAULT '',
  attachment_name TEXT NOT NULL DEFAULT '',
  attachment_url TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'New' CHECK (status IN ('New', 'Quoted', 'Won')),
  admin_notes TEXT NOT NULL DEFAULT '',
  submitted_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_inquiries_status_submitted ON inquiries(status, submitted_at DESC);

-- Existing hardcoded product catalogue. Unknown rates are explicitly unpriced (0 KES).
INSERT OR IGNORE INTO catalog_skus (id, sku_code, category, name, unit, unit_price_kes, description, image_url, active, created_at, badge, tags_json)
VALUES
  ('seed-001', 'WPC-1220-8MM', 'Wall Panels & Ceilings', 'Flat WPC Architectural Wall Panels', 'item', 0, '1220×3000×8mm hot-glue wrapped WPC boards (13 kg/pc). Heated & bendable, E0 eco-certified, B1 flame retardant, waterproof & termite-proof in 100+ wood grains and matte solids.', 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=900&q=80', 1, CURRENT_TIMESTAMP, 'Flat WPC Series', '["1220×3000×8mm","E0 / B1 Fire-Rated","Waterproof · 13kg","100+ Finishes"]'),
  ('seed-002', 'T78785 · TJ6723 · TJ6810', 'Wall Panels & Ceilings', 'PET-G High-Gloss Marble Panels', 'item', 0, 'High-gloss crystal PET-G surface over textured marble film and 8mm WPC core (1220×3000mm). Delivers continuous stone elegance at a fraction of natural slab weight.', 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80', 1, CURRENT_TIMESTAMP, 'PET-G Marble Series', '["T78785","TJ6723","TJ6810","Wet-Area Ready"]'),
  ('seed-003', '3651–3658 · 355–359', 'Wall Panels & Ceilings', 'Oxide & Super Metal Wall Panels', 'item', 0, 'Wire-drawn & aluminizing oxide metallic PET finish on lightweight 8mm WPC substrate (1220×3000mm). Built for executive lobbies, lift surrounds & commercial features.', 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=900&q=80', 1, CURRENT_TIMESTAMP, 'Metal Finish Series', '["Super Metal 3651–3658","Oxide 355–359","13kg/Sheet","Low Breakage"]'),
  ('seed-004', '159 · 95 · 1126 · 139 · 166 · 195-12 · 1039', 'Wall Panels & Ceilings', 'Fluted Moulding & Great Wall Grilles', 'item', 0, 'Interlocking 2800mm fluted WPC acoustic profiles spanning round, square & stepped geometries: 159 Small Round, 95 Gold, 1126 Classic, 139, 166 Solid, 195-12 Great Wall & 1039 Premium.', 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=900&q=80', 1, CURRENT_TIMESTAMP, 'Fluted Moulding Grilles', '["159 / 95 / 1126","139 / 166 Solid","195-12 Great Wall","1039 Premium"]'),
  ('seed-005', 'D3223 · H6340 · JL-2173 · JL-3012 · Y7118', 'Wall Panels & Ceilings', 'Imitation Marble Color Card Panels', 'item', 0, 'Multi-layer 1200×3000×8mm bamboo-charcoal core panels with scratch-resistant PET coating and continuous book-match vein patterns including D3223, H6340, JL-2173, JL-3012 & Y7118.', 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=900&q=80', 1, CURRENT_TIMESTAMP, 'Imitation Marble', '["D3223 / H6340","JL-2173 / JL-3012","Y7118 Black Gold","Book-Match Continuous"]'),
  ('seed-006', '25×50 · 40×80 · 40×25', 'Wall Panels & Ceilings', 'Ceiling Strips & Timber Partition Tubes', 'item', 0, 'Architectural WPC ceiling baffles (25×50, 40×80mm) and freestanding timber-tube room dividers (40×25, 50×25, 60×25mm) in 3m–4m lengths with adjustable hanger hardware.', 'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=900&q=80', 1, CURRENT_TIMESTAMP, 'Ceiling & Partition', '["25×50 / 40×80 Ceiling","40×25 Partition Tubes","3m–4m Lengths","Commercial & Clinical"]'),
  ('seed-007', 'DE-02 to DE-07 · ALU-3M', 'Wall Panels & Ceilings', 'Anodized Aluminum Profiles & Decorative Trims', 'item', 0, 'Precision 3-meter aluminum corner, H-joiner & shadowline edge profiles in Matte Gold, Matte Black & Rose Gold paired with DE-02 through DE-07 decorative crown and baseboard trims.', 'https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=900&q=80', 1, CURRENT_TIMESTAMP, 'Aluminum Trims', '["DE-02 to DE-07","Matte Gold / Black / Rose","3m Anodized Alloy","Snap-Fit Bases"]'),
  ('seed-008', 'TXD6001 · TXD8000 · TXTD1575001', 'Porcelain Tiles & Slabs 2025', 'Super Travertino Porcelain Series', 'item', 0, 'Classic Italian-inspired travertine porcelain in Glossy and Matt across 600×600, 800×800, 600×1200 & 750×1500mm (TXD6001 Bianco, TXD8000 Beige, TXTD1575001).', 'https://images.unsplash.com/photo-1600566752355-35792bedcfea?auto=format&fit=crop&w=900&q=80', 1, CURRENT_TIMESTAMP, 'Super Travertino', '["TXD6001 / TXD8000","TXTD1575001","Glossy & Matt","ISO / EN Certified"]'),
  ('seed-009', 'YTP1260011M · YTPD1575322M', 'Porcelain Tiles & Slabs 2025', 'Vein-Cut & Cross-Cut Book-Match Travertino', 'item', 0, 'Tactile natural-pore (Holes) and Flat honed travertine slabs (10mm/13mm) in 600×1200, 750×1500 & 900×1800mm including Moon Vein Cut YTP1260011M & Iwan Book Match YTPD1575322M.', 'https://images.unsplash.com/photo-1600585152915-d208bec867a1?auto=format&fit=crop&w=900&q=80', 1, CURRENT_TIMESTAMP, 'Vein & Cross-Cut Travertino', '["YTP1260011M","YTPD1575322M","Book-Match Vein Cut","10mm / 13mm"]'),
  ('seed-010', '121201–121229 · S1–S15 · ML1201S–1240', 'Porcelain Tiles & Slabs 2025', 'Large-Format Polished, Shearling & Digital Slabs', 'item', 0, 'Grand 1200×1200mm & 1200×1800mm (9.5mm) slabs: Polished Glazed (121201–121229, 121811–121842), Shearling Soft-Matt (S1–S15), and Digital Glazed (ML1201S–ML1240).', 'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=900&q=80', 1, CURRENT_TIMESTAMP, '1200×1200 & 1200×1800 Slabs', '["1200×1200 / 1200×1800","S1–S15 Shearling","ML1201S–ML1240","121811–121842"]'),
  ('seed-011', 'T1212P080 · T1212P001', 'Porcelain Tiles & Slabs 2025', 'Fish Maw White & Fish Maw Gold Slabs', 'item', 0, 'Iconic 1200×1200mm white-body 4-face marble slabs available in Full Polished Glazed and Silk Matt (T1212P080 Fish Maw White & T1212P001 Fish Maw Gold).', 'https://images.unsplash.com/photo-1600585152220-90363fe7e115?auto=format&fit=crop&w=900&q=80', 1, CURRENT_TIMESTAMP, 'Signature White Body', '["T1212P080 White","T1212P001 Gold","1200×1200mm","4-Face Random"]'),
  ('seed-012', 'FCT612101L · BLA01R · PPT121201M', 'Porcelain Tiles & Slabs 2025', 'Fashion, Paris & Bologa Anti-Slip Terrazzo', 'item', 0, 'Full-body speckled & white-body terrazzo across 600×600, 600×1200 & 1200×1200mm: Fashion FCT612101L, Bologa Anti-Slip R11 BLA01R & Paris PPT121201M for hospitals, terraces & retail.', 'https://images.unsplash.com/photo-1600573472591-ee6b68d14c68?auto=format&fit=crop&w=900&q=80', 1, CURRENT_TIMESTAMP, 'Terrazzo & Anti-Slip R11', '["FCT612101L","BLA01R Anti-Slip R11","PPT121201M","Hospital & Commercial"]'),
  ('seed-013', '8135P001 · 12R590H · KS61201R', 'Porcelain Tiles & Slabs 2025', '800×1350 Golden Ratio, Velvet & Rock Stone', 'item', 0, 'Architectural 800×1350mm 0.618 golden-ratio slabs (8135P001), soft-touch Velvet porcelain (12R590H), and structured granular Rock Stone (KS61201R).', 'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=900&q=80', 1, CURRENT_TIMESTAMP, 'Golden Ratio & Velvet Stone', '["8135P001 (800×1350)","12R590H Velvet","KS61201R Rock Stone","High Wear Rating"]'),
  ('seed-014', 'F7772 · F7785 · NW-3019 · AM-01–6836 · G-1001–1068', 'Whole-Line Sanitary Ware', 'Smart LED Bathroom Vanities & Mirrors', 'item', 0, 'Floating walnut, oak & aluminum vanities (600–2400mm) with seamless sintered-stone basins (F7772, F7785, NW-3019, AM-01–AM-6836, G-1001–G-1068) paired with anti-fog LED mirrors (M-632, DB01).', 'https://static.asianpaints.com/content/dam/asianpaintsbeautifulhomes/gallery/bathroom/modern-bathroom-with-light-grey-ceramic-wall-tiles-and-floating-wood-vanity/modern-bathroom-with-led-mirror.jpg', 1, CURRENT_TIMESTAMP, 'Vanities & Smart Mirrors', '["F7772 / F7785 / NW-3019","AM-01–AM-6836","G-1001–G-1068","M-632 / DB01 Mirrors"]'),
  ('seed-015', 'J3330 · G207–G218 · SG-020 · F-001–901 · E6A-7C', 'Whole-Line Sanitary Ware', 'SUS 304 Showers, Steam & Cedar Sauna Rooms', 'item', 0, '8mm/10mm tempered shower glass enclosures in Matte Black, Gun Grey & Brushed Gold (SG-020, F-001–F-901, E6A-7C), computerized steam cabins (J3330) & Cedar dry saunas (G207–G218).', 'https://images.unsplash.com/photo-1620626011761-996317b8d101?auto=format&fit=crop&w=900&q=80', 1, CURRENT_TIMESTAMP, 'Showers, Steam & Sauna', '["SG-020 / F-001–901","E6A-7C Custom Glass","J3330 Steam","G207–G218 Cedar Sauna"]'),
  ('seed-016', 'G5 · G7pro · T4 · M203 · M205 · 032A · T06', 'Whole-Line Sanitary Ware', 'Smart Bidet & Wall-Hung Toilets + HDPE Tanks', 'item', 0, 'Automated smart bidet toilets (G5, G7pro, T4), sleek matte-colored wall-hung bowls (M203, M205), and heavy-duty concealed HDPE cisterns (032A, T06) with stainless & glass flush plates.', 'https://media.archiweb.pl/site_media/uploads/2025/06/Nowoczesny-luksus-pracownia14-fot.-Dominika-Wilk-41.jpg', 1, CURRENT_TIMESTAMP, 'Toilets & Concealed Tanks', '["G5 / G7pro / T4","M203 / M205 Wall-Hung","032A / T06 HDPE Tanks","P-Trap & S-Trap"]'),
  ('seed-017', 'N-8001–N-8030 · CF-1022–2033Q · CS-8035', 'Whole-Line Sanitary Ware', 'Touchless Sensor Taps & Concealed Mixers', 'item', 0, 'Automatic infrared touchless clinical & commercial sensor faucets (N-8001–N-8030), wall-mounted concealed brass mixers (CF-1022–CF-2033Q), and thermostatic rain showers (CS-8035).', 'https://images.unsplash.com/photo-1600566752734-2a0cd66c42f3?auto=format&fit=crop&w=900&q=80', 1, CURRENT_TIMESTAMP, 'Faucets & Hospital Sensor Taps', '["Hospital Sensor N-8001–8030","CF-1022–2033Q","CS-8035 Showers","Solid Brass Core"]'),
  ('seed-018', 'JSJ-7074 · JSJ-9921 · Linear Drains', 'Whole-Line Sanitary Ware', 'SUS 304 Hospital Grab Bars, Accessories & Drains', 'item', 0, 'Hospital-grade SUS 304 safety grab bars & foldable bathroom seats (JSJ-7074, JSJ-A6080, JSJ-A4234), brushed-gold hotel accessory suites (JSJ-9921), recessed niches & 300–1000mm linear drains.', 'https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=900&q=80', 1, CURRENT_TIMESTAMP, 'SUS 304 Clinical & Bath Hardware', '["Hospital Grab Bars JSJ-7074","JSJ-9921 Bath Sets","300–1000mm Linear Drains","SUS 304 Stainless"]'),
  ('seed-019', 'A-001 · E-001 · AI-8002 · DG801 · GM832', 'Whole-Line Sanitary Ware', 'Nano Kitchen Sinks & Stone / Acrylic Bathtubs', 'item', 0, 'SUS 304 black nano double-groove sinks (A-001) & quartz stone sinks (E-001) alongside freestanding acrylic bathtubs (AI-8002), hydro-massage Jacuzzis & artificial stone tubs (DG801, GM832).', 'https://images.unsplash.com/photo-1507652313519-d4e9174996dd?auto=format&fit=crop&w=900&q=80', 1, CURRENT_TIMESTAMP, 'Workstation Sinks & Luxury Tubs', '["A-001 Nano Sink","E-001 Quartz Sink","AI-8002 Acrylic Tub","DG801 / GM832 Stone Tub"]'),
  ('seed-020', 'FL-KW-MEL', 'Kitchens & Wardrobes', 'Modern Melamine Kitchens', 'item', 0, 'Scratch-resistant architectural matte & synchronized wood-grain E0 moisture-resistant carcasses with handleless aluminum Gola rails and German soft-close runners.', 'https://s3.poliform.it/2025/10/poliform-cucine-phoenix-lifestyle-01-1.jpg', 1, CURRENT_TIMESTAMP, 'Modern Division', '["E0 Moisture-Resistant","Handleless Gola","Quartz / Sintered Top"]'),
  ('seed-021', 'FL-KW-UV', 'Kitchens & Wardrobes', 'UV Lacquer & Skin-Touch Kitchens', 'item', 0, 'Ultra-durable UV-cured satin and anti-fingerprint cabinetry engineered for Nairobi & Mombasa coastal humidity with recessed 3000K task lighting.', 'https://static.asianpaints.com/content/dam/asianpaintsbeautifulhomes/gallery/modular-kitchen/modern-kitchen-with-matte-black-cabinets-and-marble-island/contemporary-black-kitchen-with-marble-island.jpg', 1, CURRENT_TIMESTAMP, 'Modern Division', '["Anti-Fingerprint UV","3000K Task LED","Custom Island Layouts"]'),
  ('seed-022', 'FL-KW-HG', 'Kitchens & Wardrobes', 'High-Gloss Lacquer & Acrylic Kitchens', 'item', 0, 'Mirror-sheen piano lacquer and seamless laser-edged acrylic doors paired with concealed pocket appliance towers and waterfall stone counters.', 'https://s3.poliform.it/2025/10/poliform-cucine-phoenix-lifestyle-01-1.jpg', 1, CURRENT_TIMESTAMP, 'High-Gloss Division', '["Piano Gloss Lacquer","Laser-Edged Acrylic","Appliance Garages"]'),
  ('seed-023', 'FL-KW-CL', 'Kitchens & Wardrobes', 'Classical PVC & Solid Wood Kitchens', 'item', 0, 'Bespoke shaker and carved solid oak, cherry & vacuum-pressed PVC estate kitchens featuring fluted pilasters, cornices & brushed brass pulls.', 'https://static.asianpaints.com/content/dam/asianpaintsbeautifulhomes/gallery/modular-kitchen/modern-kitchen-with-matte-black-cabinets-and-marble-island/contemporary-black-kitchen-with-marble-island.jpg', 1, CURRENT_TIMESTAMP, 'Classical Division', '["Solid Oak & Cherry","Shaker & Raised Panel","Villa Estates"]'),
  ('seed-024', 'FL-WIC-LED', 'Kitchens & Wardrobes', 'LED Glass Walk-In Closets', 'item', 0, 'Floor-to-ceiling boutique dressing rooms with bronze-tinted aluminum glass doors, leatherette jewelry islands, pull-down rails & vertical motion-sensor lighting.', 'https://images.unsplash.com/photo-1558997519-83ea9252edf8?auto=format&fit=crop&w=900&q=80', 1, CURRENT_TIMESTAMP, 'Bespoke Closets', '["Bronze Glass Doors","Leatherette Islands","Sensor Strip LED"]'),
  ('seed-025', 'FL-WRD-SYS', 'Kitchens & Wardrobes', 'Swing & Sliding Door Wardrobes', 'item', 0, 'Full-height 2.8m minimalist hinged and soft-close aluminum sliding wardrobes built for master suites, multi-unit apartments & serviced residences.', 'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=900&q=80', 1, CURRENT_TIMESTAMP, 'Wardrobe Systems', '["Full-Height 2.8m","Soft-Close Tracks","Multi-Unit Projects"]'),
  ('seed-026', 'EA-0001–0120', 'Wooden & Metal Doors', 'Exterior Solid Timber Doors', 'item', 0, '120 architectural solid-core wooden entrance designs (EA-0001 to EA-0120) including glazed sidelights, arched double estates & pivot entries.', 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=900&q=80', 1, CURRENT_TIMESTAMP, 'Series 01 · Exterior', '["120 SKUs","Weather-Sealed Core","Pivot & Double Leaf"]'),
  ('seed-027', 'SA-0001–0077', 'Wooden & Metal Doors', 'Armored Security Steel Doors', 'item', 0, '77 heavy-gauge galvanized armored steel security doors (SA-0001 to SA-0077) with multi-point deadbolts, biometric smart locks & thermal insulation.', 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80', 1, CURRENT_TIMESTAMP, 'Series 02 · Security Steel', '["77 SKUs","Multi-Point Armored","Biometric Smart Lock"]'),
  ('seed-028', 'HA-0001–0016', 'Wooden & Metal Doors', 'Frameless Flush Hidden Doors', 'item', 0, '16 zero-architrave invisible doors (HA-0001 to HA-0016) with 3D concealed hinges and magnetic silent locks, seamlessly blending into WPC fluted walls or plaster.', 'https://images.unsplash.com/photo-1600607687644-c7171b42498f?auto=format&fit=crop&w=900&q=80', 1, CURRENT_TIMESTAMP, 'Series 03 · Flush Hidden', '["16 SKUs","3D Concealed Hinges","Magnetic Silent Lock"]'),
  ('seed-029', 'IA-0001–0113', 'Wooden & Metal Doors', 'Interior Wooden Acoustic Doors', 'item', 0, '113 interior wooden door designs (IA-0001 to IA-0113) spanning minimalist metal-inlay flush slabs, classic shakers & hygienic hospital/hotel fire-rated cores.', 'https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=900&q=80', 1, CURRENT_TIMESTAMP, 'Series 04 · Interior Wood', '["113 SKUs","Acoustic Solid Core","Hospital & Hotel Rated"]'),
  ('seed-030', 'FA-0001–0032', 'Wooden & Metal Doors', 'Panoramic Fold & Bi-Fold Doors', 'item', 0, '32 slimline aluminum and timber bi-fold terrace & interior divider doors (FA-0001 to FA-0032) engineered for seamless indoor-outdoor spans.', 'https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=900&q=80', 1, CURRENT_TIMESTAMP, 'Series 05 · Bi-Fold', '["32 SKUs","Double Tempered Glass","Wide Terrace Spans"]'),
  ('seed-031', 'FB-0001–0032', 'Wooden & Metal Doors', 'Divided-Lite French Doors', 'item', 0, '32 architectural French single and double glazed door sets (FB-0001 to FB-0032) in matte black, alabaster white & walnut with optional transoms.', 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=900&q=80', 1, CURRENT_TIMESTAMP, 'Series 06 · French Double', '["32 SKUs","Clear / Frosted / Laminated","Transom Options"]'),
  ('seed-032', 'SB-0001–0032', 'Wooden & Metal Doors', 'Architectural Sliding Doors', 'item', 0, '32 top-hung soft-close wooden, barn & fluted-glass sliding doors (SB-0001 to SB-0032) ideal for offices, walk-in closets, clinics & lounges.', 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=900&q=80', 1, CURRENT_TIMESTAMP, 'Series 07 · Sliding', '["32 SKUs","Soft-Close Track","Clear / Fluted / Pinreed"]'),
  ('seed-033', 'FL-HOS-01', 'Hotel & Hospitality Supplies', 'Guest Room Linens & Bath Textiles', 'item', 0, 'Commercial 300–600TC Egyptian-cotton-feel sateen bedding, duvets, plush 650 GSM terry towels, bathrobes & custom hotel-logo embroidery.', 'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=900&q=80', 1, CURRENT_TIMESTAMP, 'Category 01 · Textiles', '["5★ Sateen Linens","650 GSM Towels","Custom Embroidery"]'),
  ('seed-034', 'FL-HOS-02', 'Hotel & Hospitality Supplies', 'Leather Room Sets & Guest Amenities', 'item', 0, 'Stitched saddle-leather welcome trays, tissue boxes, desk blotters, luggage racks, waste bins & branded bathroom amenity dispensers.', 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=900&q=80', 1, CURRENT_TIMESTAMP, 'Category 02 · In-Room', '["Bespoke Leatherette","Brand Embossing","Complete Suite Sets"]'),
  ('seed-035', 'FL-HOS-03', 'Hotel & Hospitality Supplies', 'In-Room Small Appliances & Safes', 'item', 0, 'Whisper-quiet absorption minibars, digital laptop safes, cordless kettle sets, wall-mounted hairdryers & garment steamers (220–240V/50Hz).', 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=900&q=80', 1, CURRENT_TIMESTAMP, 'Category 03 · Appliances', '["Silent Minibars","Digital Laptop Safes","Kenya 240V/50Hz"]'),
  ('seed-036', 'FL-HOS-04', 'Hotel & Hospitality Supplies', 'Kitchen, Banquet Linens & Tableware', 'item', 0, 'Bone china dinnerware, PVD brushed-gold & 18/10 stainless cutlery, crystal glassware, roll-top chafing dishes & wrinkle-resistant banquet linens.', 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=900&q=80', 1, CURRENT_TIMESTAMP, 'Category 04 · Dining', '["Bone China & Crystal","PVD Gold Cutlery","Buffet Chafing Sets"]'),
  ('seed-037', 'FL-HOS-05', 'Hotel & Hospitality Supplies', 'Commercial Kitchen Equipment', 'item', 0, 'SUS 304 prep tables, commercial combi-ovens, upright blast chillers, under-counter dishwashers & stainless extraction hoods for hotels and hospitals.', 'https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=900&q=80', 1, CURRENT_TIMESTAMP, 'Category 05 · Commercial Kitchen', '["SUS 304 Kitchens","Commercial Cold Storage","Hotels & Hospitals"]'),
  ('seed-038', 'FL-HOS-06', 'Hotel & Hospitality Supplies', 'Lobby Brassware, Signage & Bellman Carts', 'item', 0, 'Titanium-gold birdcage luggage trolleys, velvet queue stanchions, illuminated floor directories, ash-urns & dedicated mother-and-infant care stations.', 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=900&q=80', 1, CURRENT_TIMESTAMP, 'Category 06 · Public Areas', '["Bellman Trolleys","Wayfinding Signage","Lobby Fixtures"]'),
  ('seed-039', 'FL-HOS-07', 'Hotel & Hospitality Supplies', 'Housekeeping & Back-of-House Trolleys', 'item', 0, 'Heavy-duty housekeeping maid carts, stainless linen-collection cages, room-service warmers & commercial floor scrubbers.', 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=900&q=80', 1, CURRENT_TIMESTAMP, 'Category 07 · Back of House', '["Housekeeping Fleets","Laundry Cages","Commercial Cleaning"]'),
  ('seed-040', 'FL-HOS-08', 'Hotel & Hospitality Supplies', 'Hotel Furniture, RFID Locks & Storage', 'item', 0, 'Contract-grade upholstered headboards, banquet stackable seating, lounge chairs, RFID smart hotel door locks & master keycard energy switches.', 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=900&q=80', 1, CURRENT_TIMESTAMP, 'Category 08 · FF&E & Security', '["Contract FF&E","RFID Smart Locks","Banquet Seating"]'),
  ('seed-041', 'MA-01', 'Modern Wall Art & Paintings', 'Sculpted Alabaster Arch Relief', 'item', 0, 'Minimalist recessed plaster arch with architectural shadow play, framed in 0.8cm × 3.5cm anodized alloy.', NULL, 1, CURRENT_TIMESTAMP, '3D Relief', '[]'),
  ('seed-042', 'MA-02', 'Modern Wall Art & Paintings', 'Obsidian & Gold Leaf Horizon', 'item', 0, 'Deep charcoal mineral relief intersected by brushed 24k-tone metallic veins for executive spaces.', NULL, 1, CURRENT_TIMESTAMP, 'Black & Gold', '[]'),
  ('seed-043', 'MA-03', 'Modern Wall Art & Paintings', 'Sienna Clay Geometric Study', 'item', 0, 'Warm terracotta and espresso interlocking forms curated for modern East African penthouses.', NULL, 1, CURRENT_TIMESTAMP, 'Terracotta', '[]'),
  ('seed-044', 'MA-04', 'Modern Wall Art & Paintings', 'Misty Sandstone Dunes', 'item', 0, 'Restorative tonal desert contours suited for hotel suites, executive boardrooms & VIP hospital lounges.', NULL, 1, CURRENT_TIMESTAMP, 'Calm Landscape', '[]'),
  ('seed-045', 'MA-05', 'Modern Wall Art & Paintings', 'Brushed Brass Palm Silhouette', 'item', 0, 'Refined botanical linework on warm textured linen with optional 3000K indirect LED backlighting.', NULL, 1, CURRENT_TIMESTAMP, 'Botanical', '[]'),
  ('seed-046', 'MA-06', 'Modern Wall Art & Paintings', 'Monochrome Ink Equilibrium', 'item', 0, 'Balanced architectural ink brushwork encased in razor-thin anodized aluminum gallery profiles.', NULL, 1, CURRENT_TIMESTAMP, 'Abstract Ink', '[]'),
  ('seed-047', 'BB66988–BB67001', '3D Textured & Oil Wall Art', 'Layered Terracotta & Umber Ridges', 'item', 0, 'Hand-troweled mineral quartz paste sculpted into sweeping terracotta and earth-tone architectural ridges.', 'https://images.unsplash.com/photo-1541961017774-22349e4a1262?auto=format&fit=crop&w=900&q=80', 1, CURRENT_TIMESTAMP, 'Series 01 · Quartz Paste', '["BB66988–BB67001","Hand-Sculpted","Mineral Quartz"]'),
  ('seed-048', 'BB73568–BB73714', '3D Textured & Oil Wall Art', 'Impasto Flowing Earth & Stone', 'item', 0, 'Thick palette-knife oil impasto in warm oat, honed travertine, and smoked walnut palettes.', 'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&w=900&q=80', 1, CURRENT_TIMESTAMP, 'Series 02 · Heavy Impasto', '["BB73568–BB73714","Palette-Knife Oil","Wabi-Sabi Tone"]'),
  ('seed-049', 'BB82924–BB82962', '3D Textured & Oil Wall Art', 'Tropical Flora 3D Plaster Relief', 'item', 0, 'Raised plaster coastal palm and botanical reliefs finished in matte alabaster and muted sage wash.', 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=900&q=80', 1, CURRENT_TIMESTAMP, 'Series 03 · Botanical Relief', '["BB82924–BB82962","3D Plaster Flora","Coastal & Spa"]'),
  ('seed-050', 'BB92150–BB95202', '3D Textured & Oil Wall Art', 'Topographic Sand & Gold Foil Contour', 'item', 0, 'Sculpted topographic relief lines accentuated with hand-gilded champagne gold leaf.', 'https://images.unsplash.com/photo-1549490349-8643362247b5?auto=format&fit=crop&w=900&q=80', 1, CURRENT_TIMESTAMP, 'Series 04 · Gold Contour', '["BB92150–BB95202","Gold Leaf Accents","Executive Lobby"]'),
  ('seed-051', 'BB67220–BB67286', '3D Textured & Oil Wall Art', 'Fluid Emerald, Navy & Gold Resin', 'item', 0, 'High-clarity crystal resin pours layered with mineral aggregates and luminous metallic veining.', 'https://images.unsplash.com/photo-1547826039-bfc35e0f1ea8?auto=format&fit=crop&w=900&q=80', 1, CURRENT_TIMESTAMP, 'Series 05 · Crystal Resin', '["BB67220–BB67286","Crystal Resin","Emerald & Navy"]'),
  ('seed-052', 'BB73926–BB73955', '3D Textured & Oil Wall Art', 'Wide Panoramic Over-Sofa Oil', 'item', 0, 'Grand horizontal canvases (160–240 cm wide) proportioned for penthouses, dining halls & boardrooms.', 'https://images.unsplash.com/photo-1578301978693-85fa9c0320b9?auto=format&fit=crop&w=900&q=80', 1, CURRENT_TIMESTAMP, 'Series 06 · Panoramic', '["BB73926–BB73955","Panoramic Scale","Boardroom & Villa"]'),
  ('seed-053', 'SB25-PLASTER', '3D Relief & Shadowbox Art 2025', 'Sculptural White Plaster Reliefs', 'item', 0, 'Gallery-deep shadowbox frames encasing hand-cast geometric plaster reliefs designed for grazing wall light.', 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=900&q=80', 1, CURRENT_TIMESTAMP, '2025 Edition · 01', '["Deep Shadowbox","Hand-Cast Plaster","Architectural White"]'),
  ('seed-054', 'SB25-BRASS', '3D Relief & Shadowbox Art 2025', 'Brass & Linen Mixed-Media Shadowboxes', 'item', 0, 'Brushed brass geometric rods, natural travertine discs & woven linen mounted behind museum-grade clear acrylic.', 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=900&q=80', 1, CURRENT_TIMESTAMP, '2025 Edition · 02', '["Brushed Brass","Natural Linen","Ultra-Clear Glazing"]'),
  ('seed-055', 'SB25-CLUB', '3D Relief & Shadowbox Art 2025', 'Equestrian & Wine Club Feature Boards', 'item', 0, 'Curated saddle-leather trimmed shadowbox boards featuring equestrian motifs & vintage cellar artifacts for private lounges.', 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=900&q=80', 1, CURRENT_TIMESTAMP, '2025 Edition · 03', '["Private Lounges","Saddle Leather Trim","Hospitality Clubs"]'),
  ('seed-056', 'SB25-AUTO', '3D Relief & Shadowbox Art 2025', 'Collector Supercar & Superbike Shadowboxes', 'item', 0, 'Museum-mounted 3D scale supercar and superbike collector shadowboxes with technical blueprint backdrops.', 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=900&q=80', 1, CURRENT_TIMESTAMP, '2025 Edition · 04', '["3D Scale Models","Blueprint Backdrop","Executive Studies"]'),
  ('fit-gyp-flat', 'FLI-BOQ-GYP-001', 'Wall Panels & Ceilings', 'Standard gypsum board ceiling - supply and installation', 'm²', 2200, 'Indicative Nairobi supply-and-install benchmark for a standard flat gypsum ceiling. Final rate depends on ceiling height, framing, access, board specification and site conditions.', 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=900&q=80', 1, CURRENT_TIMESTAMP, 'Standard Gypsum Ceiling', '["Supply & Install","Indicative 2026 Rate"]'),
  ('fit-gyp-feature', 'FLI-BOQ-GYP-002', 'Wall Panels & Ceilings', 'Feature gypsum ceiling with coves and detailing', 'm²', 2800, 'Indicative supply-and-install benchmark for a designed gypsum ceiling with detailing. Confirm drawings, lighting coordination and site conditions before quotation.', 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=900&q=80', 1, CURRENT_TIMESTAMP, 'Feature Gypsum Ceiling', '["Supply & Install","Indicative 2026 Rate"]'),
  ('fit-kitchen-mid', 'FLI-BOQ-JOIN-001', 'Kitchens & Wardrobes', 'Custom kitchen cabinetry - mid-range', 'linear m', 65000, 'Indicative mid-range custom kitchen cabinetry rate per linear metre, including standard carcasses, fronts, hardware and installation; worktops and appliances excluded unless specified.', 'https://s3.poliform.it/2025/10/poliform-cucine-phoenix-lifestyle-01-1.jpg', 1, CURRENT_TIMESTAMP, 'Custom Kitchen Joinery', '["Supply & Install","Indicative 2026 Rate"]'),
  ('fit-wardrobe-mid', 'FLI-BOQ-JOIN-002', 'Kitchens & Wardrobes', 'Fitted wardrobe joinery - mid-range', 'linear m', 42000, 'Indicative fitted wardrobe rate per linear metre for a mid-range MDF/laminate specification with standard internals and installation. Final design and hardware affect the price.', 'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=900&q=80', 1, CURRENT_TIMESTAMP, 'Fitted Wardrobe Joinery', '["Supply & Install","Indicative 2026 Rate"]'),
  ('fit-spc-floor', 'FLI-BOQ-FLR-001', 'Porcelain Tiles & Slabs 2025', 'SPC flooring - supply and installation', 'm²', 3200, 'Indicative installed rate for standard SPC flooring, including normal installation consumables. Floor levelling, skirting, stairs and extensive preparation are excluded.', 'https://images.unsplash.com/photo-1600566752355-35792bedcfea?auto=format&fit=crop&w=900&q=80', 1, CURRENT_TIMESTAMP, 'SPC Flooring', '["Supply & Install","Indicative 2026 Rate"]'),
  ('fit-tile-floor', 'FLI-BOQ-FLR-002', 'Porcelain Tiles & Slabs 2025', 'Porcelain floor tile - supply and installation', 'm²', 3400, 'Indicative supply-and-install benchmark for standard porcelain floor tile. Tile format, tile grade, substrate preparation, adhesive, grout and pattern affect the final rate.', 'https://images.unsplash.com/photo-1600566752355-35792bedcfea?auto=format&fit=crop&w=900&q=80', 1, CURRENT_TIMESTAMP, 'Porcelain Tile Flooring', '["Supply & Install","Indicative 2026 Rate"]'),
  ('fit-acoustic-wall', 'FLI-BOQ-WALL-001', 'Wall Panels & Ceilings', 'Decorative acoustic wall panels', 'm²', 5500, 'Indicative installed rate for decorative acoustic wall-panel treatment using a standard project specification. NRC target, backing, fabric/finish, framing and coverage affect the final quote.', 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=900&q=80', 1, CURRENT_TIMESTAMP, 'Acoustic Wall Panels', '["Supply & Install","Indicative 2026 Rate"]'),
  ('fit-led-cove', 'FLI-BOQ-LIGHT-001', 'Architectural Lighting', 'LED cove strip with channel and driver', 'linear m', 2500, 'Indicative supply-and-install rate for architectural LED cove lighting with standard aluminium channel and driver allowance. Dimming, control systems, access and wiring routes may change the rate.', NULL, 1, CURRENT_TIMESTAMP, 'LED Cove Lighting', '["Supply & Install","Indicative 2026 Rate"]'),
  ('fit-led-downlight', 'FLI-BOQ-LIGHT-002', 'Architectural Lighting', 'Recessed LED downlight point', 'point', 2500, 'Indicative supply-and-install rate per recessed LED downlight point for standard access and wiring conditions. Premium fixtures, controls and circuit alterations are excluded.', NULL, 1, CURRENT_TIMESTAMP, 'Recessed LED Downlight', '["Supply & Install","Indicative 2026 Rate"]');

-- =========================================================================
-- Phase 5: Track My Unit Client Portal Schema & Demo Seed (FL-DEMO-101)
-- =========================================================================

CREATE TABLE IF NOT EXISTS projects (
  id TEXT PRIMARY KEY NOT NULL,
  reference_id TEXT NOT NULL UNIQUE,
  unit_label TEXT NOT NULL DEFAULT '',
  client_name TEXT NOT NULL DEFAULT '',
  client_email TEXT NOT NULL DEFAULT '',
  client_phone TEXT NOT NULL DEFAULT '',
  portal_pin TEXT NOT NULL,
  current_stage TEXT NOT NULL DEFAULT 'Brief & Site Survey',
  target_handover_date TEXT NOT NULL DEFAULT '',
  site_lead_name TEXT NOT NULL DEFAULT '',
  site_lead_phone TEXT NOT NULL DEFAULT '',
  stage_notes TEXT NOT NULL DEFAULT '',
  approved_boq_json TEXT NOT NULL DEFAULT '[]' CHECK (json_valid(approved_boq_json)),
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_projects_reference_id ON projects(reference_id);

CREATE TABLE IF NOT EXISTS project_milestones (
  id TEXT PRIMARY KEY NOT NULL,
  reference_id TEXT NOT NULL,
  stage_name TEXT NOT NULL,
  stage_order INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'upcoming' CHECK (status IN ('completed', 'in_progress', 'upcoming')),
  target_date TEXT NOT NULL DEFAULT '',
  completed_date TEXT NOT NULL DEFAULT '',
  summary TEXT NOT NULL DEFAULT ''
);

CREATE INDEX IF NOT EXISTS idx_project_milestones_ref ON project_milestones(reference_id, stage_order);

CREATE TABLE IF NOT EXISTS project_updates (
  id TEXT PRIMARY KEY NOT NULL,
  reference_id TEXT NOT NULL,
  title TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'Site First-Fix',
  notes TEXT NOT NULL DEFAULT '',
  media_url TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_project_updates_ref ON project_updates(reference_id, created_at DESC);

CREATE TABLE IF NOT EXISTS project_variations (
  id TEXT PRIMARY KEY NOT NULL,
  reference_id TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  amount_kes REAL NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'pending_approval' CHECK (status IN ('pending_approval', 'approved', 'declined')),
  approved_at TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_project_variations_ref ON project_variations(reference_id, created_at DESC);

CREATE TABLE IF NOT EXISTS project_payments (
  id TEXT PRIMARY KEY NOT NULL,
  reference_id TEXT NOT NULL,
  installment_label TEXT NOT NULL,
  amount_kes REAL NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'upcoming' CHECK (status IN ('paid', 'due', 'upcoming')),
  due_date TEXT NOT NULL DEFAULT '',
  paid_date TEXT NOT NULL DEFAULT '',
  receipt_url TEXT NOT NULL DEFAULT ''
);

CREATE INDEX IF NOT EXISTS idx_project_payments_ref ON project_payments(reference_id);

CREATE TABLE IF NOT EXISTS project_documents (
  id TEXT PRIMARY KEY NOT NULL,
  reference_id TEXT NOT NULL,
  doc_title TEXT NOT NULL,
  doc_type TEXT NOT NULL DEFAULT 'Floorplan',
  file_url TEXT NOT NULL DEFAULT '',
  uploaded_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_project_documents_ref ON project_documents(reference_id, uploaded_at DESC);

CREATE TABLE IF NOT EXISTS project_snags (
  id TEXT PRIMARY KEY NOT NULL,
  reference_id TEXT NOT NULL,
  location_area TEXT NOT NULL,
  description TEXT NOT NULL,
  photo_url TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'Open' CHECK (status IN ('Open', 'In Progress', 'Resolved')),
  reported_by TEXT NOT NULL DEFAULT 'Client',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  resolved_at TEXT NOT NULL DEFAULT ''
);

CREATE INDEX IF NOT EXISTS idx_project_snags_ref ON project_snags(reference_id, created_at DESC);

-- Demo Client Project Seed (FL-DEMO-101 / PIN: 2026FL)
INSERT OR IGNORE INTO projects (
  id, reference_id, unit_label, client_name, client_email, client_phone, portal_pin,
  current_stage, target_handover_date, site_lead_name, site_lead_phone, stage_notes, approved_boq_json, updated_at
) VALUES (
  'proj-demo-101',
  'FL-DEMO-101',
  'Unit A-08 — Kilimani Residences',
  'Dr. Wanjiku Kamau',
  'wanjiku.kamau@kilimani-demo.co.ke',
  '+254 722 418 902',
  '2026FL',
  'On-Site Installation',
  '2027-02-15',
  'Eng. Brian Mwangi (Senior Site Lead)',
  '+254 725 366 284',
  'Gypsum shadowline ceiling and porcelain 1200x1200mm slab laying completed across living and dining zones. Custom UV lacquer kitchen carcasses arriving on site for week 14 assembly.',
  '[{"sku":"FLI-BOQ-GYP-002","title":"Feature gypsum ceiling with coves and detailing","qty":145,"unit":"m²","rate_kes":2800,"total_kes":406000},{"sku":"FLI-BOQ-FLR-002","title":"Porcelain floor tile - supply and installation","qty":165,"unit":"m²","rate_kes":3400,"total_kes":561000},{"sku":"FLI-BOQ-JOIN-001","title":"Custom kitchen cabinetry - mid-range (UV Lacquer)","qty":8.5,"unit":"linear m","rate_kes":65000,"total_kes":552500},{"sku":"FLI-BOQ-JOIN-002","title":"Fitted wardrobe joinery - mid-range (Master & Guest)","qty":11,"unit":"linear m","rate_kes":42000,"total_kes":462000},{"sku":"FLI-BOQ-WALL-001","title":"Decorative acoustic WPC wall panels (TV & Headboard)","qty":38,"unit":"m²","rate_kes":5500,"total_kes":209000},{"sku":"FLI-BOQ-LIGHT-001","title":"LED cove strip with channel and driver","qty":64,"unit":"linear m","rate_kes":2500,"total_kes":160000}]',
  CURRENT_TIMESTAMP
);

INSERT OR IGNORE INTO project_milestones (id, reference_id, stage_name, stage_order, status, target_date, completed_date, summary) VALUES
  ('ms-demo-1', 'FL-DEMO-101', 'Brief & Site Survey', 1, 'completed', '2026-10-10', '2026-10-08', 'Laser measurements, MEP coordination check, and spatial zoning signed off.'),
  ('ms-demo-2', 'FL-DEMO-101', 'BOQ & Design Approval', 2, 'completed', '2026-10-28', '2026-10-27', '3D renders, material sample board, and KES 2,350,500 base BOQ approved.'),
  ('ms-demo-3', 'FL-DEMO-101', 'Factory Fabrication & Procurement', 3, 'completed', '2026-12-02', '2026-11-30', 'Foshan 3-stage QC passed; 40ft container cleared at Port of Mombasa.'),
  ('ms-demo-4', 'FL-DEMO-101', 'On-Site Installation', 4, 'in_progress', '2027-01-28', '', 'Gypsum ceilings & porcelain slabs complete; kitchen & wardrobe joinery fitting underway.'),
  ('ms-demo-5', 'FL-DEMO-101', 'Snagging & Handover', 5, 'upcoming', '2027-02-15', '', 'Final 3000K lighting commissioning, deep clean, snag sign-off & key handover.');

INSERT OR IGNORE INTO project_updates (id, reference_id, title, category, notes, media_url, created_at) VALUES
  ('upd-demo-1', 'FL-DEMO-101', 'Living & Dining Porcelain Slab Laying Complete', 'Installation', 'Completed 1200x1200mm Fish Maw White porcelain slab installation with 1.5mm epoxy grout joints and laser-leveled transitions.', '/assets/img/living-room.jpg', '2026-12-03 14:20:00'),
  ('upd-demo-2', 'FL-DEMO-101', 'Foshan Joinery Carcass & Veneer QC Sign-Off', 'Workshop Joinery', 'Pre-shipment inspection of moisture-resistant E0 kitchen cabinetry and bronze glass walk-in closet frames passed with zero defects.', '/assets/img/wood-joinery.jpg', '2026-11-22 10:15:00'),
  ('upd-demo-3', 'FL-DEMO-101', 'Gypsum Shadowline & Concealed Curtain Pelmets', 'Site First-Fix', '15mm shadowline perimeter framing, recessed curtain pelmets, and 240V/50Hz LED driver conduits tested across all bedrooms.', '/assets/img/story-1.jpg', '2026-11-12 16:40:00');

INSERT OR IGNORE INTO project_variations (id, reference_id, title, description, amount_kes, status, approved_at, created_at) VALUES
  ('var-demo-1', 'FL-DEMO-101', 'VO-01: Master Suite Bronze Glass Walk-In Upgrade', 'Upgrade master wardrobe doors from matte melamine to bronze-tinted anodized aluminum glass frames with vertical 3000K motion-sensor strip LEDs.', 145000, 'approved', '2026-11-18 09:30:00', '2026-11-15 11:00:00'),
  ('var-demo-2', 'FL-DEMO-101', 'VO-02: Balcony WPC Fluted Cladding & Exterior Sconces', 'Extend B1 exterior-grade fluted WPC cladding onto the main living terrace soffit with 4 IP65 architectural wall sconces.', 88500, 'pending_approval', '', '2026-12-04 08:45:00');

INSERT OR IGNORE INTO project_payments (id, reference_id, installment_label, amount_kes, status, due_date, paid_date, receipt_url) VALUES
  ('pay-demo-1', 'FL-DEMO-101', '40% Mobilization & Factory Booking Deposit', 998200, 'paid', '2026-10-30', '2026-10-29', '/assets/img/architectural-design.jpg'),
  ('pay-demo-2', 'FL-DEMO-101', '40% Container Arrival & On-Site Fit-Out Milestone', 998200, 'due', '2026-12-12', '', ''),
  ('pay-demo-3', 'FL-DEMO-101', '20% Practical Completion & Handover Balance', 499100, 'upcoming', '2027-02-15', '', '');

INSERT OR IGNORE INTO project_documents (id, reference_id, doc_title, doc_type, file_url, uploaded_at) VALUES
  ('doc-demo-1', 'FL-DEMO-101', 'Unit A-08 Approved Architectural Floorplan & MEP Layout', 'Floorplan', '/assets/img/architectural-design.jpg', '2026-10-26 12:00:00'),
  ('doc-demo-2', 'FL-DEMO-101', 'Living & Kitchen 3D Photorealistic Render Pack', '3D Render', '/assets/img/living-room.jpg', '2026-10-27 15:30:00'),
  ('doc-demo-3', 'FL-DEMO-101', 'WPC E0/B1 & Porcelain Technical Spec Sheet', 'Material Spec', '/assets/img/story-2.jpg', '2026-11-02 09:15:00');

INSERT OR IGNORE INTO project_snags (id, reference_id, location_area, description, photo_url, status, reported_by, created_at, resolved_at) VALUES
  ('snag-demo-1', 'FL-DEMO-101', 'Guest Bedroom — Window Reveal', 'Minor paint touch-up needed along the right-hand shadowline plaster edge near curtain pelmet.', '', 'In Progress', 'Studio', '2026-12-02 11:20:00', ''),
  ('snag-demo-2', 'FL-DEMO-101', 'Main Entry — Threshold Trim', 'Brushed brass transition strip aligned and silicon-sealed cleanly after slab curing.', '', 'Resolved', 'Studio', '2026-11-28 14:10:00', '2026-12-01 17:00:00');
