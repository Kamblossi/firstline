export let CATALOGUES = [
        {
          id: 'panels',
          num: '01',
          shortTitle: 'Wall Panels & Ceilings',
          pages: '32 Pgs',
          specifier: {
            label: 'Quick Wall Panel SKU Specifier',
            skuPlaceholder: 'e.g., 195-12 / JL-2173 / T78785 / 3651',
            options: ['Flat WPC (1220×3000×8mm)', 'PET-G Marble (1220×3000×8mm)', 'Fluted Grille (2800mm)', 'Imitation Marble (1200×3000)', 'Ceiling/Partition Strip (3m–4m)', 'Aluminium Trim (3m)']
          },
          items: [
            {
              sku: 'WPC-1220-8MM',
              badge: 'Flat WPC Series',
              title: 'Flat WPC Architectural Wall Panels',
              img: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=900&q=80',
              desc: '1220×3000×8mm hot-glue wrapped WPC boards (13 kg/pc). Heated & bendable, E0 eco-certified, B1 flame retardant, waterproof & termite-proof in 100+ wood grains and matte solids.',
              tags: ['1220×3000×8mm', 'E0 / B1 Fire-Rated', 'Waterproof · 13kg', '100+ Finishes']
            },
            {
              sku: 'T78785 · TJ6723 · TJ6810',
              badge: 'PET-G Marble Series',
              title: 'PET-G High-Gloss Marble Panels',
              img: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80',
              desc: 'High-gloss crystal PET-G surface over textured marble film and 8mm WPC core (1220×3000mm). Delivers continuous stone elegance at a fraction of natural slab weight.',
              tags: ['T78785', 'TJ6723', 'TJ6810', 'Wet-Area Ready']
            },
            {
              sku: '3651–3658 · 355–359',
              badge: 'Metal Finish Series',
              title: 'Oxide & Super Metal Wall Panels',
              img: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=900&q=80',
              desc: 'Wire-drawn & aluminizing oxide metallic PET finish on lightweight 8mm WPC substrate (1220×3000mm). Built for executive lobbies, lift surrounds & commercial features.',
              tags: ['Super Metal 3651–3658', 'Oxide 355–359', '13kg/Sheet', 'Low Breakage']
            },
            {
              sku: '159 · 95 · 1126 · 139 · 166 · 195-12 · 1039',
              badge: 'Fluted Moulding Grilles',
              title: 'Fluted Moulding & Great Wall Grilles',
              img: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=900&q=80',
              desc: 'Interlocking 2800mm fluted WPC acoustic profiles spanning round, square & stepped geometries: 159 Small Round, 95 Gold, 1126 Classic, 139, 166 Solid, 195-12 Great Wall & 1039 Premium.',
              tags: ['159 / 95 / 1126', '139 / 166 Solid', '195-12 Great Wall', '1039 Premium']
            },
            {
              sku: 'D3223 · H6340 · JL-2173 · JL-3012 · Y7118',
              badge: 'Imitation Marble',
              title: 'Imitation Marble Color Card Panels',
              img: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=900&q=80',
              desc: 'Multi-layer 1200×3000×8mm bamboo-charcoal core panels with scratch-resistant PET coating and continuous book-match vein patterns including D3223, H6340, JL-2173, JL-3012 & Y7118.',
              tags: ['D3223 / H6340', 'JL-2173 / JL-3012', 'Y7118 Black Gold', 'Book-Match Continuous']
            },
            {
              sku: '25×50 · 40×80 · 40×25',
              badge: 'Ceiling & Partition',
              title: 'Ceiling Strips & Timber Partition Tubes',
              img: 'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=900&q=80',
              desc: 'Architectural WPC ceiling baffles (25×50, 40×80mm) and freestanding timber-tube room dividers (40×25, 50×25, 60×25mm) in 3m–4m lengths with adjustable hanger hardware.',
              tags: ['25×50 / 40×80 Ceiling', '40×25 Partition Tubes', '3m–4m Lengths', 'Commercial & Clinical']
            },
            {
              sku: 'DE-02 to DE-07 · ALU-3M',
              badge: 'Aluminum Trims',
              title: 'Anodized Aluminum Profiles & Decorative Trims',
              img: 'https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=900&q=80',
              desc: 'Precision 3-meter aluminum corner, H-joiner & shadowline edge profiles in Matte Gold, Matte Black & Rose Gold paired with DE-02 through DE-07 decorative crown and baseboard trims.',
              tags: ['DE-02 to DE-07', 'Matte Gold / Black / Rose', '3m Anodized Alloy', 'Snap-Fit Bases']
            },
            {
              sku: 'FLI-BOQ-GYP-001',
              badge: 'Standard Gypsum Ceiling',
              title: 'Standard gypsum board ceiling - supply and installation',
              img: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=900&q=80',
              desc: 'Indicative Nairobi supply-and-install benchmark for a standard flat gypsum ceiling. Final rate depends on ceiling height, framing, access, board specification and site conditions.',
              tags: ['Supply & Install', 'Indicative 2026 Rate'],
              unit: 'm²',
              unit_price_kes: 2200
            },
            {
              sku: 'FLI-BOQ-GYP-002',
              badge: 'Feature Gypsum Ceiling',
              title: 'Feature gypsum ceiling with coves and detailing',
              img: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=900&q=80',
              desc: 'Indicative supply-and-install benchmark for a designed gypsum ceiling with detailing. Confirm drawings, lighting coordination and site conditions before quotation.',
              tags: ['Supply & Install', 'Indicative 2026 Rate'],
              unit: 'm²',
              unit_price_kes: 2800
            },
            {
              sku: 'FLI-BOQ-WALL-001',
              badge: 'Acoustic Wall Panels',
              title: 'Decorative acoustic wall panels',
              img: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=900&q=80',
              desc: 'Indicative installed rate for decorative acoustic wall-panel treatment using a standard project specification. NRC target, backing, fabric/finish, framing and coverage affect the final quote.',
              tags: ['Supply & Install', 'Indicative 2026 Rate'],
              unit: 'm²',
              unit_price_kes: 5500
            }
          ]
        },
        {
          id: 'tiles',
          num: '02',
          shortTitle: 'Porcelain Tiles & Slabs 2025',
          pages: '112 Pgs',
          specifier: {
            label: 'Quick Tile SKU & Size Specifier',
            skuPlaceholder: 'e.g., TXD6001 / YTPD1575322M / 121227 / BLA01R',
            options: ['600×600 mm', '800×800 mm', '600×1200 mm', '750×1500 mm', '800×1350 mm', '1200×1200 mm', '1200×1800 mm']
          },
          items: [
            {
              sku: 'TXD6001 · TXD8000 · TXTD1575001',
              badge: 'Super Travertino',
              title: 'Super Travertino Porcelain Series',
              img: 'https://images.unsplash.com/photo-1600566752355-35792bedcfea?auto=format&fit=crop&w=900&q=80',
              desc: 'Classic Italian-inspired travertine porcelain in Glossy and Matt across 600×600, 800×800, 600×1200 & 750×1500mm (TXD6001 Bianco, TXD8000 Beige, TXTD1575001).',
              tags: ['TXD6001 / TXD8000', 'TXTD1575001', 'Glossy & Matt', 'ISO / EN Certified']
            },
            {
              sku: 'YTP1260011M · YTPD1575322M',
              badge: 'Vein & Cross-Cut Travertino',
              title: 'Vein-Cut & Cross-Cut Book-Match Travertino',
              img: 'https://images.unsplash.com/photo-1600585152915-d208bec867a1?auto=format&fit=crop&w=900&q=80',
              desc: 'Tactile natural-pore (Holes) and Flat honed travertine slabs (10mm/13mm) in 600×1200, 750×1500 & 900×1800mm including Moon Vein Cut YTP1260011M & Iwan Book Match YTPD1575322M.',
              tags: ['YTP1260011M', 'YTPD1575322M', 'Book-Match Vein Cut', '10mm / 13mm']
            },
            {
              sku: '121201–121229 · S1–S15 · ML1201S–1240',
              badge: '1200×1200 & 1200×1800 Slabs',
              title: 'Large-Format Polished, Shearling & Digital Slabs',
              img: 'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=900&q=80',
              desc: 'Grand 1200×1200mm & 1200×1800mm (9.5mm) slabs: Polished Glazed (121201–121229, 121811–121842), Shearling Soft-Matt (S1–S15), and Digital Glazed (ML1201S–ML1240).',
              tags: ['1200×1200 / 1200×1800', 'S1–S15 Shearling', 'ML1201S–ML1240', '121811–121842']
            },
            {
              sku: 'T1212P080 · T1212P001',
              badge: 'Signature White Body',
              title: 'Fish Maw White & Fish Maw Gold Slabs',
              img: 'https://images.unsplash.com/photo-1600585152220-90363fe7e115?auto=format&fit=crop&w=900&q=80',
              desc: 'Iconic 1200×1200mm white-body 4-face marble slabs available in Full Polished Glazed and Silk Matt (T1212P080 Fish Maw White & T1212P001 Fish Maw Gold).',
              tags: ['T1212P080 White', 'T1212P001 Gold', '1200×1200mm', '4-Face Random']
            },
            {
              sku: 'FCT612101L · BLA01R · PPT121201M',
              badge: 'Terrazzo & Anti-Slip R11',
              title: 'Fashion, Paris & Bologa Anti-Slip Terrazzo',
              img: 'https://images.unsplash.com/photo-1600573472591-ee6b68d14c68?auto=format&fit=crop&w=900&q=80',
              desc: 'Full-body speckled & white-body terrazzo across 600×600, 600×1200 & 1200×1200mm: Fashion FCT612101L, Bologa Anti-Slip R11 BLA01R & Paris PPT121201M for hospitals, terraces & retail.',
              tags: ['FCT612101L', 'BLA01R Anti-Slip R11', 'PPT121201M', 'Hospital & Commercial']
            },
            {
              sku: '8135P001 · 12R590H · KS61201R',
              badge: 'Golden Ratio & Velvet Stone',
              title: '800×1350 Golden Ratio, Velvet & Rock Stone',
              img: 'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=900&q=80',
              desc: 'Architectural 800×1350mm 0.618 golden-ratio slabs (8135P001), soft-touch Velvet porcelain (12R590H), and structured granular Rock Stone (KS61201R).',
              tags: ['8135P001 (800×1350)', '12R590H Velvet', 'KS61201R Rock Stone', 'High Wear Rating']
            },
            {
              sku: 'FLI-BOQ-FLR-001',
              badge: 'SPC Flooring',
              title: 'SPC flooring - supply and installation',
              img: 'https://images.unsplash.com/photo-1600566752355-35792bedcfea?auto=format&fit=crop&w=900&q=80',
              desc: 'Indicative installed rate for standard SPC flooring, including normal installation consumables. Floor levelling, skirting, stairs and extensive preparation are excluded.',
              tags: ['Supply & Install', 'Indicative 2026 Rate'],
              unit: 'm²',
              unit_price_kes: 3200
            },
            {
              sku: 'FLI-BOQ-FLR-002',
              badge: 'Porcelain Tile Flooring',
              title: 'Porcelain floor tile - supply and installation',
              img: 'https://images.unsplash.com/photo-1600566752355-35792bedcfea?auto=format&fit=crop&w=900&q=80',
              desc: 'Indicative supply-and-install benchmark for standard porcelain floor tile. Tile format, tile grade, substrate preparation, adhesive, grout and pattern affect the final rate.',
              tags: ['Supply & Install', 'Indicative 2026 Rate'],
              unit: 'm²',
              unit_price_kes: 3400
            }
          ]
        },
        {
          id: 'sanitary',
          num: '03',
          shortTitle: 'Whole-Line Sanitary Ware',
          pages: '187 Pgs',
          specifier: {
            label: 'Quick Sanitary SKU Specifier',
            skuPlaceholder: 'e.g., F7785 / G7pro / N-8001A / JSJ-7074 / DG801',
            options: ['LED Vanity / Mirror', 'Steam / Cedar Sauna', 'SUS 304 Shower Glass', 'Smart / Wall-Hung WC', 'Sensor / Concealed Faucet', 'Hospital Hardware / Sink / Tub']
          },
          items: [
            {
              sku: 'F7772 · F7785 · NW-3019 · AM-01–6836 · G-1001–1068',
              badge: 'Vanities & Smart Mirrors',
              title: 'Smart LED Bathroom Vanities & Mirrors',
              img: 'https://static.asianpaints.com/content/dam/asianpaintsbeautifulhomes/gallery/bathroom/modern-bathroom-with-light-grey-ceramic-wall-tiles-and-floating-wood-vanity/modern-bathroom-with-led-mirror.jpg',
              desc: 'Floating walnut, oak & aluminum vanities (600–2400mm) with seamless sintered-stone basins (F7772, F7785, NW-3019, AM-01–AM-6836, G-1001–G-1068) paired with anti-fog LED mirrors (M-632, DB01).',
              tags: ['F7772 / F7785 / NW-3019', 'AM-01–AM-6836', 'G-1001–G-1068', 'M-632 / DB01 Mirrors']
            },
            {
              sku: 'J3330 · G207–G218 · SG-020 · F-001–901 · E6A-7C',
              badge: 'Showers, Steam & Sauna',
              title: 'SUS 304 Showers, Steam & Cedar Sauna Rooms',
              img: 'https://images.unsplash.com/photo-1620626011761-996317b8d101?auto=format&fit=crop&w=900&q=80',
              desc: '8mm/10mm tempered shower glass enclosures in Matte Black, Gun Grey & Brushed Gold (SG-020, F-001–F-901, E6A-7C), computerized steam cabins (J3330) & Cedar dry saunas (G207–G218).',
              tags: ['SG-020 / F-001–901', 'E6A-7C Custom Glass', 'J3330 Steam', 'G207–G218 Cedar Sauna']
            },
            {
              sku: 'G5 · G7pro · T4 · M203 · M205 · 032A · T06',
              badge: 'Toilets & Concealed Tanks',
              title: 'Smart Bidet & Wall-Hung Toilets + HDPE Tanks',
              img: 'https://media.archiweb.pl/site_media/uploads/2025/06/Nowoczesny-luksus-pracownia14-fot.-Dominika-Wilk-41.jpg',
              desc: 'Automated smart bidet toilets (G5, G7pro, T4), sleek matte-colored wall-hung bowls (M203, M205), and heavy-duty concealed HDPE cisterns (032A, T06) with stainless & glass flush plates.',
              tags: ['G5 / G7pro / T4', 'M203 / M205 Wall-Hung', '032A / T06 HDPE Tanks', 'P-Trap & S-Trap']
            },
            {
              sku: 'N-8001–N-8030 · CF-1022–2033Q · CS-8035',
              badge: 'Faucets & Hospital Sensor Taps',
              title: 'Touchless Sensor Taps & Concealed Mixers',
              img: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=900&q=80',
              desc: 'Automatic infrared touchless clinical & commercial sensor faucets (N-8001–N-8030), wall-mounted concealed brass mixers (CF-1022–CF-2033Q), and thermostatic rain showers (CS-8035).',
              tags: ['Hospital Sensor N-8001–8030', 'CF-1022–2033Q', 'CS-8035 Showers', 'Solid Brass Core']
            },
            {
              sku: 'JSJ-7074 · JSJ-9921 · Linear Drains',
              badge: 'SUS 304 Clinical & Bath Hardware',
              title: 'SUS 304 Hospital Grab Bars, Accessories & Drains',
              img: 'https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=900&q=80',
              desc: 'Hospital-grade SUS 304 safety grab bars & foldable bathroom seats (JSJ-7074, JSJ-A6080, JSJ-A4234), brushed-gold hotel accessory suites (JSJ-9921), recessed niches & 300–1000mm linear drains.',
              tags: ['Hospital Grab Bars JSJ-7074', 'JSJ-9921 Bath Sets', '300–1000mm Linear Drains', 'SUS 304 Stainless']
            },
            {
              sku: 'A-001 · E-001 · AI-8002 · DG801 · GM832',
              badge: 'Workstation Sinks & Luxury Tubs',
              title: 'Nano Kitchen Sinks & Stone / Acrylic Bathtubs',
              img: 'https://images.unsplash.com/photo-1507652313519-d4e9174996dd?auto=format&fit=crop&w=900&q=80',
              desc: 'SUS 304 black nano double-groove sinks (A-001) & quartz stone sinks (E-001) alongside freestanding acrylic bathtubs (AI-8002), hydro-massage Jacuzzis & artificial stone tubs (DG801, GM832).',
              tags: ['A-001 Nano Sink', 'E-001 Quartz Sink', 'AI-8002 Acrylic Tub', 'DG801 / GM832 Stone Tub']
            }
          ]
        },
        {
          id: 'kitchens',
          num: '04',
          shortTitle: 'Kitchens & Wardrobes',
          pages: '65 Pgs',
          items: [
            {
              sku: 'FL-KW-MEL',
              badge: 'Modern Division',
              title: 'Modern Melamine Kitchens',
              img: 'https://s3.poliform.it/2025/10/poliform-cucine-phoenix-lifestyle-01-1.jpg',
              desc: 'Scratch-resistant architectural matte & synchronized wood-grain E0 moisture-resistant carcasses with handleless aluminum Gola rails and German soft-close runners.',
              tags: ['E0 Moisture-Resistant', 'Handleless Gola', 'Quartz / Sintered Top']
            },
            {
              sku: 'FL-KW-UV',
              badge: 'Modern Division',
              title: 'UV Lacquer & Skin-Touch Kitchens',
              img: 'https://static.asianpaints.com/content/dam/asianpaintsbeautifulhomes/gallery/modular-kitchen/modern-kitchen-with-matte-black-cabinets-and-marble-island/contemporary-black-kitchen-with-marble-island.jpg',
              desc: 'Ultra-durable UV-cured satin and anti-fingerprint cabinetry engineered for Nairobi & Mombasa coastal humidity with recessed 3000K task lighting.',
              tags: ['Anti-Fingerprint UV', '3000K Task LED', 'Custom Island Layouts']
            },
            {
              sku: 'FL-KW-HG',
              badge: 'High-Gloss Division',
              title: 'High-Gloss Lacquer & Acrylic Kitchens',
              img: 'https://s3.poliform.it/2025/10/poliform-cucine-phoenix-lifestyle-01-1.jpg',
              desc: 'Mirror-sheen piano lacquer and seamless laser-edged acrylic doors paired with concealed pocket appliance towers and waterfall stone counters.',
              tags: ['Piano Gloss Lacquer', 'Laser-Edged Acrylic', 'Appliance Garages']
            },
            {
              sku: 'FL-KW-CL',
              badge: 'Classical Division',
              title: 'Classical PVC & Solid Wood Kitchens',
              img: 'https://static.asianpaints.com/content/dam/asianpaintsbeautifulhomes/gallery/modular-kitchen/modern-kitchen-with-matte-black-cabinets-and-marble-island/contemporary-black-kitchen-with-marble-island.jpg',
              desc: 'Bespoke shaker and carved solid oak, cherry & vacuum-pressed PVC estate kitchens featuring fluted pilasters, cornices & brushed brass pulls.',
              tags: ['Solid Oak & Cherry', 'Shaker & Raised Panel', 'Villa Estates']
            },
            {
              sku: 'FL-WIC-LED',
              badge: 'Bespoke Closets',
              title: 'LED Glass Walk-In Closets',
              img: 'https://images.unsplash.com/photo-1558997519-83ea9252edf8?auto=format&fit=crop&w=900&q=80',
              desc: 'Floor-to-ceiling boutique dressing rooms with bronze-tinted aluminum glass doors, leatherette jewelry islands, pull-down rails & vertical motion-sensor lighting.',
              tags: ['Bronze Glass Doors', 'Leatherette Islands', 'Sensor Strip LED']
            },
            {
              sku: 'FL-WRD-SYS',
              badge: 'Wardrobe Systems',
              title: 'Swing & Sliding Door Wardrobes',
              img: 'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=900&q=80',
              desc: 'Full-height 2.8m minimalist hinged and soft-close aluminum sliding wardrobes built for master suites, multi-unit apartments & serviced residences.',
              tags: ['Full-Height 2.8m', 'Soft-Close Tracks', 'Multi-Unit Projects']
            },
            {
              sku: 'FLI-BOQ-JOIN-001',
              badge: 'Custom Kitchen Joinery',
              title: 'Custom kitchen cabinetry - mid-range',
              img: 'https://s3.poliform.it/2025/10/poliform-cucine-phoenix-lifestyle-01-1.jpg',
              desc: 'Indicative mid-range custom kitchen cabinetry rate per linear metre, including standard carcasses, fronts, hardware and installation; worktops and appliances excluded unless specified.',
              tags: ['Supply & Install', 'Indicative 2026 Rate'],
              unit: 'linear m',
              unit_price_kes: 65000
            },
            {
              sku: 'FLI-BOQ-JOIN-002',
              badge: 'Fitted Wardrobe Joinery',
              title: 'Fitted wardrobe joinery - mid-range',
              img: 'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=900&q=80',
              desc: 'Indicative fitted wardrobe rate per linear metre for a mid-range MDF/laminate specification with standard internals and installation. Final design and hardware affect the price.',
              tags: ['Supply & Install', 'Indicative 2026 Rate'],
              unit: 'linear m',
              unit_price_kes: 42000
            }
          ]
        },
        {
          id: 'doors',
          num: '05',
          shortTitle: 'Wooden & Metal Doors',
          pages: '63 Pgs',
          isDoors: true,
          specifier: {
            label: 'Quick Door SKU & Height Specifier',
            skuPlaceholder: 'e.g., EA-0070 / SA-0026 / HA-0001 / IA-0011',
            options: ['900×2100mm Standard', '900×2400mm Executive', '1000×2800mm Penthouse', '1200×2100mm Clinical/Hospital']
          },
          items: [
            {
              sku: 'EA-0001–0120',
              badge: 'Series 01 · Exterior',
              title: 'Exterior Solid Timber Doors',
              img: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=900&q=80',
              desc: '120 architectural solid-core wooden entrance designs (EA-0001 to EA-0120) including glazed sidelights, arched double estates & pivot entries.',
              tags: ['120 SKUs', 'Weather-Sealed Core', 'Pivot & Double Leaf']
            },
            {
              sku: 'SA-0001–0077',
              badge: 'Series 02 · Security Steel',
              title: 'Armored Security Steel Doors',
              img: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80',
              desc: '77 heavy-gauge galvanized armored steel security doors (SA-0001 to SA-0077) with multi-point deadbolts, biometric smart locks & thermal insulation.',
              tags: ['77 SKUs', 'Multi-Point Armored', 'Biometric Smart Lock']
            },
            {
              sku: 'HA-0001–0016',
              badge: 'Series 03 · Flush Hidden',
              title: 'Frameless Flush Hidden Doors',
              img: 'https://images.unsplash.com/photo-1600607687644-c7171b42498f?auto=format&fit=crop&w=900&q=80',
              desc: '16 zero-architrave invisible doors (HA-0001 to HA-0016) with 3D concealed hinges and magnetic silent locks, seamlessly blending into WPC fluted walls or plaster.',
              tags: ['16 SKUs', '3D Concealed Hinges', 'Magnetic Silent Lock']
            },
            {
              sku: 'IA-0001–0113',
              badge: 'Series 04 · Interior Wood',
              title: 'Interior Wooden Acoustic Doors',
              img: 'https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=900&q=80',
              desc: '113 interior wooden door designs (IA-0001 to IA-0113) spanning minimalist metal-inlay flush slabs, classic shakers & hygienic hospital/hotel fire-rated cores.',
              tags: ['113 SKUs', 'Acoustic Solid Core', 'Hospital & Hotel Rated']
            },
            {
              sku: 'FA-0001–0032',
              badge: 'Series 05 · Bi-Fold',
              title: 'Panoramic Fold & Bi-Fold Doors',
              img: 'https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=900&q=80',
              desc: '32 slimline aluminum and timber bi-fold terrace & interior divider doors (FA-0001 to FA-0032) engineered for seamless indoor-outdoor spans.',
              tags: ['32 SKUs', 'Double Tempered Glass', 'Wide Terrace Spans']
            },
            {
              sku: 'FB-0001–0032',
              badge: 'Series 06 · French Double',
              title: 'Divided-Lite French Doors',
              img: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=900&q=80',
              desc: '32 architectural French single and double glazed door sets (FB-0001 to FB-0032) in matte black, alabaster white & walnut with optional transoms.',
              tags: ['32 SKUs', 'Clear / Frosted / Laminated', 'Transom Options']
            },
            {
              sku: 'SB-0001–0032',
              badge: 'Series 07 · Sliding',
              title: 'Architectural Sliding Doors',
              img: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=900&q=80',
              desc: '32 top-hung soft-close wooden, barn & fluted-glass sliding doors (SB-0001 to SB-0032) ideal for offices, walk-in closets, clinics & lounges.',
              tags: ['32 SKUs', 'Soft-Close Track', 'Clear / Fluted / Pinreed']
            }
          ]
        },
        {
          id: 'hotel',
          num: '06',
          shortTitle: 'Hotel & Hospitality Supplies',
          pages: '39 Pgs',
          items: [
            {
              sku: 'FL-HOS-01',
              badge: 'Category 01 · Textiles',
              title: 'Guest Room Linens & Bath Textiles',
              img: 'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=900&q=80',
              desc: 'Commercial 300–600TC Egyptian-cotton-feel sateen bedding, duvets, plush 650 GSM terry towels, bathrobes & custom hotel-logo embroidery.',
              tags: ['5★ Sateen Linens', '650 GSM Towels', 'Custom Embroidery']
            },
            {
              sku: 'FL-HOS-02',
              badge: 'Category 02 · In-Room',
              title: 'Leather Room Sets & Guest Amenities',
              img: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=900&q=80',
              desc: 'Stitched saddle-leather welcome trays, tissue boxes, desk blotters, luggage racks, waste bins & branded bathroom amenity dispensers.',
              tags: ['Bespoke Leatherette', 'Brand Embossing', 'Complete Suite Sets']
            },
            {
              sku: 'FL-HOS-03',
              badge: 'Category 03 · Appliances',
              title: 'In-Room Small Appliances & Safes',
              img: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=900&q=80',
              desc: 'Whisper-quiet absorption minibars, digital laptop safes, cordless kettle sets, wall-mounted hairdryers & garment steamers (220–240V/50Hz).',
              tags: ['Silent Minibars', 'Digital Laptop Safes', 'Kenya 240V/50Hz']
            },
            {
              sku: 'FL-HOS-04',
              badge: 'Category 04 · Dining',
              title: 'Kitchen, Banquet Linens & Tableware',
              img: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=900&q=80',
              desc: 'Bone china dinnerware, PVD brushed-gold & 18/10 stainless cutlery, crystal glassware, roll-top chafing dishes & wrinkle-resistant banquet linens.',
              tags: ['Bone China & Crystal', 'PVD Gold Cutlery', 'Buffet Chafing Sets']
            },
            {
              sku: 'FL-HOS-05',
              badge: 'Category 05 · Commercial Kitchen',
              title: 'Commercial Kitchen Equipment',
              img: 'https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=900&q=80',
              desc: 'SUS 304 prep tables, commercial combi-ovens, upright blast chillers, under-counter dishwashers & stainless extraction hoods for hotels and hospitals.',
              tags: ['SUS 304 Kitchens', 'Commercial Cold Storage', 'Hotels & Hospitals']
            },
            {
              sku: 'FL-HOS-06',
              badge: 'Category 06 · Public Areas',
              title: 'Lobby Brassware, Signage & Bellman Carts',
              img: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=900&q=80',
              desc: 'Titanium-gold birdcage luggage trolleys, velvet queue stanchions, illuminated floor directories, ash-urns & dedicated mother-and-infant care stations.',
              tags: ['Bellman Trolleys', 'Wayfinding Signage', 'Lobby Fixtures']
            },
            {
              sku: 'FL-HOS-07',
              badge: 'Category 07 · Back of House',
              title: 'Housekeeping & Back-of-House Trolleys',
              img: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=900&q=80',
              desc: 'Heavy-duty housekeeping maid carts, stainless linen-collection cages, room-service warmers & commercial floor scrubbers.',
              tags: ['Housekeeping Fleets', 'Laundry Cages', 'Commercial Cleaning']
            },
            {
              sku: 'FL-HOS-08',
              badge: 'Category 08 · FF&E & Security',
              title: 'Hotel Furniture, RFID Locks & Storage',
              img: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=900&q=80',
              desc: 'Contract-grade upholstered headboards, banquet stackable seating, lounge chairs, RFID smart hotel door locks & master keycard energy switches.',
              tags: ['Contract FF&E', 'RFID Smart Locks', 'Banquet Seating']
            }
          ]
        },
        {
          id: 'modern-art',
          num: '07',
          shortTitle: 'Modern Wall Art & Paintings',
          pages: '40 Pgs',
          isModernArt: true,
          items: [
            { sku: 'MA-01', badge: '3D Relief', title: 'Sculpted Alabaster Arch Relief', desc: 'Minimalist recessed plaster arch with architectural shadow play, framed in 0.8cm × 3.5cm anodized alloy.', svgKind: 'arch' },
            { sku: 'MA-02', badge: 'Black & Gold', title: 'Obsidian & Gold Leaf Horizon', desc: 'Deep charcoal mineral relief intersected by brushed 24k-tone metallic veins for executive spaces.', svgKind: 'gold' },
            { sku: 'MA-03', badge: 'Terracotta', title: 'Sienna Clay Geometric Study', desc: 'Warm terracotta and espresso interlocking forms curated for modern East African penthouses.', svgKind: 'terracotta' },
            { sku: 'MA-04', badge: 'Calm Landscape', title: 'Misty Sandstone Dunes', desc: 'Restorative tonal desert contours suited for hotel suites, executive boardrooms & VIP hospital lounges.', svgKind: 'dunes' },
            { sku: 'MA-05', badge: 'Botanical', title: 'Brushed Brass Palm Silhouette', desc: 'Refined botanical linework on warm textured linen with optional 3000K indirect LED backlighting.', svgKind: 'botanical' },
            { sku: 'MA-06', badge: 'Abstract Ink', title: 'Monochrome Ink Equilibrium', desc: 'Balanced architectural ink brushwork encased in razor-thin anodized aluminum gallery profiles.', svgKind: 'ink' }
          ]
        },
        {
          id: 'jm-art',
          num: '08',
          shortTitle: '3D Textured & Oil Wall Art',
          pages: '100 Pgs',
          specifier: {
            label: 'Quick BB-SKU Specifier (100-Page Textured Art Collection)',
            skuPlaceholder: 'e.g., BB66988 / BB73568 / BB92150',
            options: ['60×90 cm', '80×120 cm', '100×150 cm', '120×200 cm Panoramic', 'Custom Wall Size']
          },
          items: [
            { sku: 'BB66988–BB67001', badge: 'Series 01 · Quartz Paste', title: 'Layered Terracotta & Umber Ridges', img: 'https://images.unsplash.com/photo-1541961017774-22349e4a1262?auto=format&fit=crop&w=900&q=80', desc: 'Hand-troweled mineral quartz paste sculpted into sweeping terracotta and earth-tone architectural ridges.', tags: ['BB66988–BB67001', 'Hand-Sculpted', 'Mineral Quartz'] },
            { sku: 'BB73568–BB73714', badge: 'Series 02 · Heavy Impasto', title: 'Impasto Flowing Earth & Stone', img: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&w=900&q=80', desc: 'Thick palette-knife oil impasto in warm oat, honed travertine, and smoked walnut palettes.', tags: ['BB73568–BB73714', 'Palette-Knife Oil', 'Wabi-Sabi Tone'] },
            { sku: 'BB82924–BB82962', badge: 'Series 03 · Botanical Relief', title: 'Tropical Flora 3D Plaster Relief', img: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=900&q=80', desc: 'Raised plaster coastal palm and botanical reliefs finished in matte alabaster and muted sage wash.', tags: ['BB82924–BB82962', '3D Plaster Flora', 'Coastal & Spa'] },
            { sku: 'BB92150–BB95202', badge: 'Series 04 · Gold Contour', title: 'Topographic Sand & Gold Foil Contour', img: 'https://images.unsplash.com/photo-1549490349-8643362247b5?auto=format&fit=crop&w=900&q=80', desc: 'Sculpted topographic relief lines accentuated with hand-gilded champagne gold leaf.', tags: ['BB92150–BB95202', 'Gold Leaf Accents', 'Executive Lobby'] },
            { sku: 'BB67220–BB67286', badge: 'Series 05 · Crystal Resin', title: 'Fluid Emerald, Navy & Gold Resin', img: 'https://images.unsplash.com/photo-1547826039-bfc35e0f1ea8?auto=format&fit=crop&w=900&q=80', desc: 'High-clarity crystal resin pours layered with mineral aggregates and luminous metallic veining.', tags: ['BB67220–BB67286', 'Crystal Resin', 'Emerald & Navy'] },
            { sku: 'BB73926–BB73955', badge: 'Series 06 · Panoramic', title: 'Wide Panoramic Over-Sofa Oil', img: 'https://images.unsplash.com/photo-1578301978693-85fa9c0320b9?auto=format&fit=crop&w=900&q=80', desc: 'Grand horizontal canvases (160–240 cm wide) proportioned for penthouses, dining halls & boardrooms.', tags: ['BB73926–BB73955', 'Panoramic Scale', 'Boardroom & Villa'] }
          ]
        },
        {
          id: 'ym-art',
          num: '09',
          shortTitle: '3D Relief & Shadowbox Art 2025',
          pages: '47 Pgs',
          items: [
            { sku: 'SB25-PLASTER', badge: '2025 Edition · 01', title: 'Sculptural White Plaster Reliefs', img: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=900&q=80', desc: 'Gallery-deep shadowbox frames encasing hand-cast geometric plaster reliefs designed for grazing wall light.', tags: ['Deep Shadowbox', 'Hand-Cast Plaster', 'Architectural White'] },
            { sku: 'SB25-BRASS', badge: '2025 Edition · 02', title: 'Brass & Linen Mixed-Media Shadowboxes', img: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=900&q=80', desc: 'Brushed brass geometric rods, natural travertine discs & woven linen mounted behind museum-grade clear acrylic.', tags: ['Brushed Brass', 'Natural Linen', 'Ultra-Clear Glazing'] },
            { sku: 'SB25-CLUB', badge: '2025 Edition · 03', title: 'Equestrian & Wine Club Feature Boards', img: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=900&q=80', desc: 'Curated saddle-leather trimmed shadowbox boards featuring equestrian motifs & vintage cellar artifacts for private lounges.', tags: ['Private Lounges', 'Saddle Leather Trim', 'Hospitality Clubs'] },
            { sku: 'SB25-AUTO', badge: '2025 Edition · 04', title: 'Collector Supercar & Superbike Shadowboxes', img: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=900&q=80', desc: 'Museum-mounted 3D scale supercar and superbike collector shadowboxes with technical blueprint backdrops.', tags: ['3D Scale Models', 'Blueprint Backdrop', 'Executive Studies'] }
          ]
        },
        {
          id: 'architectural-lighting',
          num: '10',
          shortTitle: 'Architectural Lighting',
          pages: '2 BOQ Rates',
          items: [
            {
              sku: 'FLI-BOQ-LIGHT-001',
              badge: 'LED Cove Lighting',
              title: 'LED cove strip with channel and driver',
              desc: 'Indicative supply-and-install rate for architectural LED cove lighting with standard aluminium channel and driver allowance. Dimming, control systems, access and wiring routes may change the rate.',
              tags: ['Supply & Install', 'Indicative 2026 Rate'],
              unit: 'linear m',
              unit_price_kes: 2500
            },
            {
              sku: 'FLI-BOQ-LIGHT-002',
              badge: 'Recessed LED Downlight',
              title: 'Recessed LED downlight point',
              desc: 'Indicative supply-and-install rate per recessed LED downlight point for standard access and wiring conditions. Premium fixtures, controls and circuit alterations are excluded.',
              tags: ['Supply & Install', 'Indicative 2026 Rate'],
              unit: 'point',
              unit_price_kes: 2500
            }
          ]
        }
      ];

      const STATIC_CATALOGUES = CATALOGUES;

