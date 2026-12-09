    (function () {
      'use strict';

      /* -----------------------------------------------------------------------
         1. CENTRALIZED BRAND & CONTACT CONFIGURATION
         ----------------------------------------------------------------------- */
      const CONFIG = {
        companyName: 'Firstline Interiors',
        tagline: 'Design · Supply · Fix | Turnkey Architectural Interiors & Direct Factory Procurement',
        primaryWhatsApp: '254725366284',
        phones: [
          { display: '+254 725 366 284', tel: '+254725366284', wa: '254725366284', primary: true },
          { display: '+254 711 647 056', tel: '+254711647056', wa: '254711647056', primary: false },
          { display: '+254 714 000 692', tel: '+254714000692', wa: '254714000692', primary: false }
        ],
        email: 'projects@firstlineinteriors.co.ke',
        region: 'Nairobi · Mombasa / Nyali · East Africa',
        logoImageSrc: '/assets/img/firstline-logo-white.png'
      };

      /* -----------------------------------------------------------------------
         2. EXACT INTERLOCKING FI MONOGRAM INLINE SVG (100x100 VIEWBOX)
         ----------------------------------------------------------------------- */
      function getFirstlineMonogramSVG() {
        return (
          '<svg viewBox="0 0 100 100" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Firstline Interiors FI Monogram">' +
            '<rect width="100" height="100" rx="8" fill="#1A1918"/>' +
            '<rect x="10" y="10" width="9" height="80" fill="#C29B61"/>' +
            '<rect x="10" y="10" width="64" height="9" fill="#C29B61"/>' +
            '<rect x="81" y="10" width="9" height="9" fill="#C29B61"/>' +
            '<rect x="81" y="26" width="9" height="64" fill="#C29B61"/>' +
            '<rect x="43" y="81" width="47" height="9" fill="#C29B61"/>' +
            '<rect x="26" y="26" width="32" height="9" fill="#C29B61"/>' +
            '<rect x="26" y="26" width="9" height="26" fill="#C29B61"/>' +
            '<rect x="10" y="43" width="48" height="9" fill="#C29B61"/>' +
            '<rect x="26" y="58" width="9" height="32" fill="#C29B61"/>' +
            '<rect x="65" y="26" width="9" height="48" fill="#C29B61"/>' +
            '<rect x="43" y="65" width="31" height="9" fill="#C29B61"/>' +
          '</svg>'
        );
      }

      function mountBrandLogos() {
        document.querySelectorAll('[data-logo-slot]').forEach(function (slot) {
          if (CONFIG.logoImageSrc && CONFIG.logoImageSrc.trim() !== '') {
            const img = document.createElement('img');
            img.src = CONFIG.logoImageSrc;
            img.alt = CONFIG.companyName + ' Logo';
            img.onerror = function () { slot.innerHTML = getFirstlineMonogramSVG(); };
            slot.innerHTML = '';
            slot.appendChild(img);
          } else {
            slot.innerHTML = getFirstlineMonogramSVG();
          }
        });
      }

      /* -----------------------------------------------------------------------
         3. THREE PILLARS DATA (DESIGN · SUPPLY · FIX)
         ----------------------------------------------------------------------- */
      const PILLARS = {
        design: {
          img: 'https://www.theinfinitymarble.com/wp-content/uploads/2026/02/Untitled-design-2026-02-03T130849.434-1024x683.jpg',
          tag: 'Phase 01 · Architectural Design, Clinical Zoning & Audited BOQ',
          eyebrow: 'Concept & Technical Engineering',
          title: 'Spatial Design & Factory-Audited BOQ Engineering',
          desc: 'Every luxury residence, boutique hotel, commercial floor, and modern hospital wing is engineered to exact manufacturing tolerances before a single deposit leaves Kenya.',
          points: [
            'Photorealistic 3D interior renders & reflected ceiling plans (RCP) with 3000K architectural lighting',
            'Healthcare spatial compliance: sterile corridors, nurse stations, VIP wards & outpatient reception flow',
            'Audited Bill of Quantities (BOQ) reconciled directly to slab yields, WPC panel runs & door schedules',
            'Coordinated sanitary ware, bespoke cabinetry, medical/non-medical furniture & wall art schedules'
          ],
          duration: '2–4 Weeks',
          gate: 'Signed Shop Drawings'
        },
        supply: {
          img: 'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1400&q=85',
          tag: 'Phase 02 · Foshan & Guangzhou Direct Manufacturing + Mombasa Clearing',
          eyebrow: 'Direct Factory Procurement',
          title: 'Direct Manufacturing, 3-Stage QC & Mixed-Container Logistics',
          desc: 'Through our vetted Foshan & Guangzhou manufacturing network and medical furniture partners, we execute 3-stage factory QC and manage Port of Mombasa clearing right to your site.',
          points: [
            '25–40% direct-sourcing savings across all 9 white-labeled Direct Factory Collections & hospital furniture',
            'Mandatory 3-stage QC: dry-lay slab inspection, 220–240V/50Hz voltage verification & veneer color checks',
            'Export-grade timber crating & optimized 20ft GP / 40ft High-Cube mixed-container consolidation',
            'End-to-end sea freight tracking, customs documentation & Port of Mombasa clearing to Nairobi & East Africa'
          ],
          duration: '8–12 Weeks',
          gate: 'Pre-Shipment QC Sign-Off'
        },
        fix: {
          img: 'https://s3.poliform.it/2025/10/poliform-cucine-phoenix-lifestyle-01-1.jpg',
          tag: 'Phase 03 · Turnkey Site Execution & Commissioning Across East Africa',
          eyebrow: 'Kenya & East Africa Execution',
          title: 'Precision On-Site Installation & Zero-Snag Handover',
          desc: 'Dedicated local engineering and fit-out teams execute wet works, large-format slabs, hygienic clinical interiors, custom cabinetry, doors, and furniture commissioning.',
          points: [
            'Laser-leveled 1200×1800 & 1200×1200 porcelain slab laying with hairline epoxy grout joints',
            'Rapid WPC fluted & marble wall panel installation, ceiling baffles & frameless hidden-door integration',
            'Hospital seamless vinyl/epoxy flooring, hermetic clinical doors, IR sensor taps & medical bed commissioning',
            'Kitchen/wardrobe installation, backlit artwork mounting, snag-list clearance & local warranty support'
          ],
          duration: '4–8 Weeks',
          gate: 'Turnkey Handover Certificate'
        }
      };

      /* -----------------------------------------------------------------------
         4. DEDICATED HEALTHCARE & HOSPITAL DIVISION DATA
         ----------------------------------------------------------------------- */
      const HEALTHCARE_PACKAGES = [
        {
          id: 'HC-CLINICAL',
          briefLabel: 'Hospital Division: Clinical Architectural Interiors (Antibacterial Vinyl/Epoxy, B1 E0 WPC & HPL Cladding, Flush/Hermetic Doors, IR Sensor Taps N-8001–N-8030, SUS 304 Grab Bars JSJ-7074/A6080/A4234)',
          badge: '01 · Clinical Architecture',
          title: 'Clinical Architectural Interiors',
          img: 'https://www.dlrgroup.com/media/2022/07/AtriumHealth_Pineville-Ph-3-Bed-Tower_12-1920x1280.jpg',
          desc: 'Infection-control architectural interiors engineered for continuous hospital sanitation, impact durability, and calm acoustics.',
          points: [
            'Seamless antibacterial vinyl & medical-grade epoxy flooring with coved hospital skirting',
            'B1 flame-retardant, E0 waterproof WPC & HPL wall cladding plus wipeable acoustic ceilings',
            'Flush hygienic ward doors & hermetic clinical theatre/radiology doors with stainless protection',
            'Touchless automatic IR sensor faucets (N-8001–N-8030) & SUS 304 hospital grab bars / seats (JSJ-7074, JSJ-A6080, JSJ-A4234)'
          ]
        },
        {
          id: 'HC-MEDICAL',
          briefLabel: 'Hospital Division: Medical Furniture & Ward Systems (3/5-Function Electric ICU/Ward Beds, ABS Bedside Cabinets, Overbed Tables, SUS 304 Trolleys, Exam Couches, Solid-Surface Nurse Stations & Pharmacy Joinery)',
          badge: '02 · Medical Furniture',
          title: 'Medical Furniture & Ward Systems',
          img: 'https://falcontgroup.com/wp-content/uploads/2025/09/LED-Lighting-for-Patient-Rooms-6.jpg',
          desc: 'Direct-factory clinical furniture sourced from specialized medical-grade manufacturers for ICU wards, maternity units, and diagnostic rooms.',
          points: [
            '3-function & 5-function electric ICU and inpatient ward beds with lockable safety guardrails',
            'Antimicrobial ABS bedside cabinets, height-adjustable overbed dining tables & stainless IV stands',
            'SUS 304 dressing, medication distribution & emergency crash trolleys on silent lockable castors',
            'General & gynecological examination couches, seamless solid-surface nurse stations & pharmacy joinery'
          ]
        },
        {
          id: 'HC-PUBLIC',
          briefLabel: 'Hospital Division: Non-Medical & Patient Public Spaces (Executive Hospital Reception Desks, Heavy-Duty Antimicrobial Beam Seating, Doctors Consultation Offices, VIP Maternity Suites & Cafeteria Fit-Outs)',
          badge: '03 · Non-Medical & Public Spaces',
          title: 'Non-Medical & Patient Public Spaces',
          img: 'https://www.dlrgroup.com/media/2022/07/AtriumHealth_Pineville-Ph-3-Bed-Tower_12-1920x1280.jpg',
          desc: 'High-traffic hospitality-inspired public zones and administrative offices engineered for 24/7 hospital operations.',
          points: [
            'Executive solid-surface & fluted-timber hospital reception desks with integrated wayfinding',
            'Heavy-duty antimicrobial outpatient waiting beam seating & high-wear clinical lounge chairs',
            'Doctors’ consultation desks, ergonomic clinical task seating, boardrooms & staff locker rooms',
            'VIP maternity suites with family sleeper sofas plus wipeable hospital cafeteria & dining fit-outs'
          ]
        }
      ];

      /* -----------------------------------------------------------------------
         5. MASTER 9-CATEGORY DIRECT FACTORY COLLECTION (685+ SPEC PAGES)
            100% WHITE-LABELED FOR FIRSTLINE INTERIORS
         ----------------------------------------------------------------------- */
      let CATALOGUES = [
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

      /* -----------------------------------------------------------------------
         6. SIGNATURE SPACES LOOKBOOK DATA (6 SPACES)
         ----------------------------------------------------------------------- */
      const LOOKBOOK = [
        {
          id: 'LB-01',
          span: 'span-7',
          category: 'Residential Penthouse',
          title: 'Alabaster & Smoked Walnut Executive Salon',
          desc: '1200×1200 Shearling porcelain slabs, 195-12 fluted walnut WPC wall cladding, concealed hidden door HA-0001 & custom Yao Gold backlit artwork.',
          img: 'https://www.theinfinitymarble.com/wp-content/uploads/2026/02/Untitled-design-2026-02-03T130849.434-1024x683.jpg'
        },
        {
          id: 'LB-02',
          span: 'span-5',
          category: 'Residential Kitchen',
          title: 'Sculptural Sintered Stone Waterfall Island',
          desc: 'Anti-fingerprint UV lacquer cabinetry, sintered stone waterfall island, SUS 304 black nano workstation sink A-001 & 3000K linear task lighting.',
          img: 'https://s3.poliform.it/2025/10/poliform-cucine-phoenix-lifestyle-01-1.jpg'
        },
        {
          id: 'LB-03',
          span: 'span-4',
          category: 'Luxury Hospitality',
          title: 'Five-Star Boutique Hotel Lobby & Lounge',
          desc: '1200×1800 marble-effect slabs, architectural ceiling baffles, lobby brassware, contract lounge seating & 3D textured statement canvases.',
          img: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=85'
        },
        {
          id: 'LB-04',
          span: 'span-4',
          isHealthcare: true,
          category: 'Healthcare & Hospitals',
          title: 'Turnkey Private Hospital Wing & Nurse Station',
          desc: 'Seamless antibacterial clinical flooring, B1 E0 WPC wall cladding, solid-surface nurse desk, 5-function electric ICU bed, IR sensor taps & VIP lounge.',
          img: 'https://www.dlrgroup.com/media/2022/07/AtriumHealth_Pineville-Ph-3-Bed-Tower_12-1920x1280.jpg'
        },
        {
          id: 'LB-05',
          span: 'span-4',
          category: 'Commercial Corporate',
          title: 'Executive Boardroom & Atrium Lobby',
          desc: 'Dark basalt porcelain flooring, acoustic fluted walnut wall panels with brushed brass inlays, concealed doors & custom conference joinery.',
          img: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=85'
        },
        {
          id: 'LB-06',
          span: 'span-12',
          category: 'Spa Master Sanctuary',
          title: 'Travertino & Brushed Brass Master Bath',
          desc: 'Book-match Unique Travertino slabs (YTPD1575322M), floating oak LED vanity F7785, artificial stone freestanding tub DG801 & thermostatic rain shower.',
          img: 'https://static.asianpaints.com/content/dam/asianpaintsbeautifulhomes/gallery/bathroom/modern-bathroom-with-light-grey-ceramic-wall-tiles-and-floating-wood-vanity/modern-bathroom-with-led-mirror.jpg'
        }
      ];

      /* -----------------------------------------------------------------------
         7. APPLICATION STATE
         ----------------------------------------------------------------------- */
      function loadSavedBrief() {
        try {
          const raw = localStorage.getItem('fl_selected_brief_items');
          if (!raw) return [];
          const parsed = JSON.parse(raw);
          return Array.isArray(parsed) ? parsed.map(function (x) { return String(x).trim(); }).filter(Boolean) : [];
        } catch (e) {
          return [];
        }
      }

      const COLLECTION_ORDER = [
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
      function collectionRank(name) {
        const idx = COLLECTION_ORDER.indexOf(name);
        return idx === -1 ? 999 : idx;
      }

      const state = {
        activePillar: 'design',
        activeCatId: 'panels',
        activeCollection: 'All',
        activeCategory: 'All',
        catPageLimit: 36,
        apiItems: [],
        catSearch: '',
        activeFrame: 'yao-gold',
        brief: loadSavedBrief(),
        estType: 'apartment',
        estArea: 360,
        estTier: 'signature',
        estimateSummary: (function () { try { return localStorage.getItem('fl_estimator_summary') || ''; } catch (e) { return ''; } })(),
        specModalCat: null,
        specModalItem: null,
        artModalItem: null,
        artModalFrame: 'yao-gold',
        lightboxIndex: 0,
        lastBriefText: ''
      };

      const FRAME_META = {
        'yao-gold': { name: 'Yao Gold', cls: 'frame-yao-gold', hex: '#C8A258' },
        'dazzle-black': { name: 'Dazzle Black', cls: 'frame-dazzle-black', hex: '#1E1E1E' },
        'rose-gold': { name: 'Rose Gold', cls: 'frame-rose-gold', hex: '#C58F7D' }
      };

      /* -----------------------------------------------------------------------
         8. UTILITIES (SAFE ESCAPING, TOAST, WHATSAPP, CLIPBOARD, PROJECT BRIEF)
         ----------------------------------------------------------------------- */
      function esc(str) {
        return String(str)
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;')
          .replace(/'/g, '&#39;');
      }

      let toastTimer = null;
      function showToast(msg) {
        const el = document.getElementById('toast');
        document.getElementById('toastMsg').textContent = msg;
        el.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2800);
      }

      function dispatchWhatsApp(text, phoneNum) {
        const target = phoneNum || CONFIG.primaryWhatsApp;
        window.open('https://wa.me/' + target + '?text=' + encodeURIComponent(text), '_blank', 'noopener');
      }

      function copyTextSafely(text) {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try {
          document.execCommand('copy');
          showToast('Project Brief copied to clipboard');
        } catch (err) {
          showToast('Unable to copy automatically — please use Download .txt');
        }
        document.body.removeChild(ta);
      }

      function downloadBriefTxt(text) {
        const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'Firstline-Interiors-Project-Brief.txt';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        showToast('Downloaded Firstline-Interiors-Project-Brief.txt');
      }

      function isInBrief(label) {
        return state.brief.indexOf(label) !== -1;
      }

      function addBriefItem(label) {
        if (!label) return;
        if (!isInBrief(label)) {
          state.brief.push(label);
          showToast('Added to Project Brief');
        } else {
          showToast('Already in your Project Brief');
        }
        syncBriefUI();
      }

      function toggleBriefItem(label) {
        const idx = state.brief.indexOf(label);
        if (idx === -1) {
          state.brief.push(label);
          showToast('Added to Project Brief');
        } else {
          state.brief.splice(idx, 1);
          showToast('Removed from Project Brief');
        }
        syncBriefUI();
      }

      function removeBriefIndex(idx) {
        if (idx >= 0 && idx < state.brief.length) {
          state.brief.splice(idx, 1);
          syncBriefUI();
        }
      }

      function syncBriefUI() {
        try {
          localStorage.setItem('fl_selected_brief_items', JSON.stringify(state.brief));
        } catch (e) {}

        const count = state.brief.length;
        const navCount = document.getElementById('navBriefCount');
        if (navCount) navCount.textContent = String(count);

        const formCount = document.getElementById('formBriefCount');
        if (formCount) formCount.textContent = count + ' Selected';

        const hiddenBrief = document.getElementById('hiddenBrief');
        if (hiddenBrief) hiddenBrief.value = state.brief.join(' | ');

        const chipsHost = document.getElementById('formBriefChips');
        if (chipsHost) {
          if (count === 0) {
            chipsHost.innerHTML = '<span style="font-size:0.78rem; color:var(--slate);">No items selected yet — add items from the <a href="/catalog" style="text-decoration:underline; color:var(--charcoal);">Direct Factory Collection</a> or <a href="/services" style="text-decoration:underline; color:var(--charcoal);">Hospital Division</a>.</span>';
          } else {
            chipsHost.innerHTML = state.brief.map(function (item, idx) {
              return (
                '<span class="brief-chip">' +
                  '<span title="' + esc(item) + '">' + esc(item) + '</span>' +
                  '<button type="button" data-remove-brief="' + idx + '" aria-label="Remove item">&times;</button>' +
                '</span>'
              );
            }).join('');
          }
        }

        const drawerHost = document.getElementById('drawerList');
        if (drawerHost) {
          if (count === 0) {
            drawerHost.innerHTML = '<div style="padding:28px 16px; text-align:center; color:var(--slate); font-size:0.86rem;">Your Project Brief is currently empty. Add items from the Collections &amp; BOQ or Hospital Division.</div>';
          } else {
            drawerHost.innerHTML = state.brief.map(function (item, idx) {
              return (
                '<div class="drawer-item">' +
                  '<span>' + esc(item) + '</span>' +
                  '<button type="button" data-remove-brief="' + idx + '" style="color:var(--terracotta); font-weight:700; font-size:1.1rem; line-height:1;" aria-label="Remove">&times;</button>' +
                '</div>'
              );
            }).join('');
          }
        }

        renderHealthcareGrid();
        renderActiveCatalogue();
        renderHomeFeaturedCatalog();
        renderLookbook();
        const lbModal = document.getElementById('lightboxModal');
        if (lbModal && lbModal.classList.contains('open')) {
          updateLightboxContent();
        }
        if (typeof initElementisMotion === 'function') {
          initElementisMotion();
        }
      }

      /* -----------------------------------------------------------------------
         9. RENDER THREE PILLARS
         ----------------------------------------------------------------------- */
      function renderPillar(key) {
        const host = document.getElementById('pillarStage');
        if (!host) return;
        state.activePillar = key;
        const p = PILLARS[key];
        document.querySelectorAll('[data-pillar]').forEach(function (btn) {
          const active = btn.getAttribute('data-pillar') === key;
          btn.classList.toggle('active', active);
          btn.setAttribute('aria-selected', String(active));
        });
        host.innerHTML =
          '<div class="pillar-media img-box">' +
            '<img src="' + esc(p.img) + '" alt="' + esc(p.title) + '" loading="lazy" onerror="this.style.opacity=\'0\';" />' +
            '<div class="pillar-tag">' + esc(p.tag) + '</div>' +
          '</div>' +
          '<div class="pillar-content">' +
            '<div>' +
              '<span class="eyebrow">' + esc(p.eyebrow) + '</span>' +
              '<h3>' + esc(p.title) + '</h3>' +
              '<p>' + esc(p.desc) + '</p>' +
              '<ul class="checklist">' +
                p.points.map(function (pt) { return '<li>' + esc(pt) + '</li>'; }).join('') +
              '</ul>' +
            '</div>' +
            '<div class="pillar-meta">' +
              '<div class="pillar-meta-group">' +
                '<div><small>Typical Window</small><strong>' + esc(p.duration) + '</strong></div>' +
                '<div><small>Quality Gate</small><strong>' + esc(p.gate) + '</strong></div>' +
              '</div>' +
              '<a href="#contact" class="btn btn-dark btn-sm">Start BOQ Audit &rarr;</a>' +
            '</div>' +
          '</div>';
      }

      /* -----------------------------------------------------------------------
         10. RENDER HOSPITAL & HEALTHCARE DIVISION
         ----------------------------------------------------------------------- */
      function renderHealthcareGrid() {
        const host = document.getElementById('healthcareGrid');
        if (!host) return;
        host.innerHTML = HEALTHCARE_PACKAGES.map(function (pkg, idx) {
          const added = isInBrief(pkg.briefLabel);
          return (
            '<article class="hc-card' + (added ? ' in-brief' : '') + '">' +
              '<div>' +
                '<div class="hc-card-media img-box">' +
                  '<img src="' + esc(pkg.img) + '" alt="' + esc(pkg.title) + '" loading="lazy" onerror="this.style.opacity=\'0\';" />' +
                '</div>' +
                '<div class="hc-card-body">' +
                  '<span class="hc-card-tag">' + esc(pkg.badge) + '</span>' +
                  '<h4>' + esc(pkg.title) + '</h4>' +
                  '<p>' + esc(pkg.desc) + '</p>' +
                  '<ul class="checklist checklist-clinical">' +
                    pkg.points.map(function (pt) { return '<li style="font-size:0.8rem;">' + esc(pt) + '</li>'; }).join('') +
                  '</ul>' +
                '</div>' +
              '</div>' +
              '<div class="hc-card-foot">' +
                '<button type="button" class="btn btn-sm ' + (added ? 'btn-added' : 'btn-clinical') + '" data-toggle-hc="' + idx + '">' +
                  (added ? '&#10003; Added to Project Brief' : '+ Add Hospital Package to Brief') +
                '</button>' +
              '</div>' +
            '</article>'
          );
        }).join('');
      }

      /* -----------------------------------------------------------------------
         11. INLINE BESPOKE SVG ARTWORK GENERATOR (MODERN WALL ART)
         ----------------------------------------------------------------------- */
      function getArtworkSVG(kind) {
        if (kind === 'arch') {
          return '<svg viewBox="0 0 180 240" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg"><rect width="180" height="240" fill="#F2EDE4"/><path d="M35 220 V95 A55 55 0 0 1 145 95 V220 Z" fill="#E3DACB"/><path d="M55 220 V108 A35 35 0 0 1 125 108 V220 Z" fill="#D5C8B4"/><circle cx="90" cy="88" r="18" fill="#FAF7F2" opacity="0.85"/></svg>';
        }
        if (kind === 'gold') {
          return '<svg viewBox="0 0 180 240" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg"><rect width="180" height="240" fill="#1F1E1C"/><path d="M0 132 Q60 108 110 135 T180 118 L180 240 L0 240 Z" fill="#2B2926"/><path d="M0 134 Q60 110 110 137 T180 120" stroke="#D5B26E" stroke-width="5" fill="none"/><path d="M0 144 Q65 122 115 148 T180 134" stroke="#A67E3B" stroke-width="2" fill="none"/><circle cx="128" cy="64" r="24" fill="#C8A258" opacity="0.22"/></svg>';
        }
        if (kind === 'terracotta') {
          return '<svg viewBox="0 0 180 240" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg"><rect width="180" height="240" fill="#F4EFE7"/><rect x="22" y="24" width="76" height="118" rx="38" fill="#A65A3E"/><rect x="82" y="96" width="76" height="120" fill="#2A2724" opacity="0.88"/><circle cx="122" cy="62" r="22" fill="#C29B61"/></svg>';
        }
        if (kind === 'dunes') {
          return '<svg viewBox="0 0 180 240" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg"><rect width="180" height="240" fill="#EFEAE0"/><circle cx="126" cy="56" r="20" fill="#DFC59A"/><path d="M0 155 Q52 122 108 148 T180 136 V240 H0 Z" fill="#D8C9B4"/><path d="M0 182 Q70 152 135 178 T180 170 V240 H0 Z" fill="#BCA58B"/><path d="M0 208 Q64 188 180 206 V240 H0 Z" fill="#8C735B"/></svg>';
        }
        if (kind === 'botanical') {
          return '<svg viewBox="0 0 180 240" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg"><rect width="180" height="240" fill="#F5F2EB"/><path d="M90 222 Q88 130 112 36" stroke="#C29B61" stroke-width="2.5" fill="none"/><path d="M96 155 Q48 142 36 108 Q74 114 96 146 Z" fill="#2E574D" opacity="0.72"/><path d="M100 120 Q146 105 154 74 Q118 82 100 112 Z" fill="#C29B61" opacity="0.78"/><path d="M94 94 Q54 78 48 48 Q82 56 96 86 Z" fill="#A65A3E" opacity="0.65"/></svg>';
        }
        return '<svg viewBox="0 0 180 240" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg"><rect width="180" height="240" fill="#F6F3EC"/><path d="M36 46 C94 34, 146 92, 118 146 C90 198, 42 184, 58 134 C72 90, 128 112, 146 196" stroke="#1A1918" stroke-width="11" stroke-linecap="round" fill="none"/><circle cx="128" cy="64" r="14" fill="#C29B61"/></svg>';
      }

      /* -----------------------------------------------------------------------
         12. RENDER MASTER 9-CATEGORY DIRECT FACTORY COLLECTION HUB
         ----------------------------------------------------------------------- */
      function renderCatalogueTabs() {
        const collHost = document.getElementById('catCollectionsBar');
        const host = document.getElementById('catTabsScroll');
        if (!host) return;

        if (state.apiItems.length > 0) {
          if (collHost) {
            const collCounts = Object.create(null);
            const collOrder = [];
            state.apiItems.forEach(function (it) {
              const c = it.collection || 'General';
              if (!collCounts[c]) { collCounts[c] = 0; collOrder.push(c); }
              collCounts[c] += 1;
            });
            collOrder.sort(function (a, b) {
              const diff = collectionRank(a) - collectionRank(b);
              return diff !== 0 ? diff : a.localeCompare(b);
            });
            const allBtn =
              '<button type="button" class="cat-coll-btn' + (state.activeCollection === 'All' ? ' active' : '') + '" data-coll-tab="All" role="tab" aria-selected="' + (state.activeCollection === 'All') + '">' +
                '<span>All Collections</span><span class="cat-coll-count">' + state.apiItems.length + '</span>' +
              '</button>';
            collHost.innerHTML = allBtn + collOrder.map(function (c) {
              const active = state.activeCollection === c;
              return (
                '<button type="button" class="cat-coll-btn' + (active ? ' active' : '') + '" data-coll-tab="' + esc(c) + '" role="tab" aria-selected="' + active + '">' +
                  '<span>' + esc(c) + '</span><span class="cat-coll-count">' + collCounts[c] + '</span>' +
                '</button>'
              );
            }).join('');
          }

          const inColl = state.activeCollection === 'All'
            ? state.apiItems
            : state.apiItems.filter(function (it) { return it.collection === state.activeCollection; });

          const catCounts = Object.create(null);
          const catOrder = [];
          inColl.forEach(function (it) {
            const k = it.category || 'General';
            if (!catCounts[k]) { catCounts[k] = 0; catOrder.push(k); }
            catCounts[k] += 1;
          });

          const allCatsActive = state.activeCategory === 'All';
          const allCatsBtn =
            '<button type="button" class="cat-tab' + (allCatsActive ? ' active' : '') + '" data-cat-pill="All" role="tab" aria-selected="' + allCatsActive + '">' +
              '<div class="cat-tab-meta">' +
                '<span class="cat-tab-num">' + esc(state.activeCollection === 'All' ? 'All Collections' : state.activeCollection) + '</span>' +
                '<span class="cat-tab-pg">' + inColl.length + ' SKUs</span>' +
              '</div>' +
              '<strong>All Categories</strong>' +
            '</button>';

          host.innerHTML = allCatsBtn + catOrder.map(function (catName, idx) {
            const active = state.activeCategory === catName;
            return (
              '<button type="button" class="cat-tab' + (active ? ' active' : '') + '" data-cat-pill="' + esc(catName) + '" role="tab" aria-selected="' + active + '">' +
                '<div class="cat-tab-meta">' +
                  '<span class="cat-tab-num">Category ' + String(idx + 1).padStart(2, '0') + '</span>' +
                  '<span class="cat-tab-pg">' + catCounts[catName] + ' SKUs</span>' +
                '</div>' +
                '<strong>' + esc(catName) + '</strong>' +
              '</button>'
            );
          }).join('');
          return;
        }

        if (collHost) collHost.innerHTML = '';
        host.innerHTML = CATALOGUES.map(function (c, index) {
          const active = c.id === state.activeCatId;
          return (
            '<button type="button" class="cat-tab' + (active ? ' active' : '') + '" data-cat-tab="' + esc(c.id) + '" role="tab" aria-selected="' + active + '">' +
              '<div class="cat-tab-meta">' +
                '<span class="cat-tab-num">Collection ' + esc(c.num || String(index + 1).padStart(2, '0')) + '</span>' +
                '<span class="cat-tab-pg">' + esc(c.pages || (c.items.length + ' Items')) + '</span>' +
              '</div>' +
              '<strong>' + esc(c.shortTitle) + '</strong>' +
            '</button>'
          );
        }).join('');
      }

      function renderActiveCatalogue() {
        const stage = document.getElementById('catalogStage');
        if (!stage) return;

        if (state.apiItems.length > 0) {
          const q = state.catSearch.trim().toLowerCase();
          const filtered = state.apiItems.filter(function (item) {
            if (state.activeCollection !== 'All' && item.collection !== state.activeCollection) return false;
            if (state.activeCategory !== 'All' && item.category !== state.activeCategory) return false;
            if (!q) return true;
            const hay = [item.sku, item.collection, item.category, item.title, item.desc, (item.tags || []).join(' ')].join(' ').toLowerCase();
            return hay.indexOf(q) !== -1;
          });

          const visible = filtered.slice(0, state.catPageLimit);
          const scopeLabel = (state.activeCollection === 'All' ? 'All Collections' : state.activeCollection) +
            (state.activeCategory === 'All' ? '' : ' · ' + state.activeCategory);
          const metaEl = document.getElementById('catActiveMeta');
          if (metaEl) {
            metaEl.textContent = scopeLabel + ' · Showing ' + visible.length + ' of ' + filtered.length + ' SKUs';
          }

          let html = '';
          if (filtered.length === 0) {
            html = '<div style="padding:36px; text-align:center; background:var(--surface); border:1px solid var(--border); border-radius:var(--r-md); color:var(--slate);">No SKUs match "<strong>' + esc(state.catSearch) + '</strong>" in ' + esc(scopeLabel) + '. Clear your search or switch categories.</div>';
          } else {
            const formatter = new Intl.NumberFormat('en-KE');
            html = '<div class="catalog-grid catalog-grid-4">' + visible.map(function (item) {
              const label = item.collection + ' · ' + item.category + ' [' + item.sku + ']: ' + item.title;
              const added = isInBrief(label);
              const price = Number(item.unit_price_kes || 0);
              const ratePill = price > 0
                ? '<span class="rate-pill rate-pill-priced">KES ' + formatter.format(price) + ' / ' + esc(item.unit || 'piece') + '</span>'
                : '<span class="rate-pill">Rate on Request</span>';
              return (
                '<article class="prod-card' + (added ? ' in-brief' : '') + '">' +
                  '<div>' +
                    '<div class="prod-media img-box" data-open-api-spec="' + item._idx + '">' +
                      '<img src="' + esc(item.img) + '" alt="' + esc(item.title) + '" loading="lazy" onerror="this.style.opacity=\'0\';" />' +
                      '<span class="prod-badge">' + esc(item.collection + ' · ' + item.category) + '</span>' +
                      '<span class="prod-sku-pill">' + esc(item.sku) + '</span>' +
                    '</div>' +
                    '<div class="prod-body">' +
                      '<div class="prod-eyebrow">' + esc(item.collection + ' · ' + item.category) + '</div>' +
                      '<h4>' + esc(item.title) + '</h4>' +
                      '<p>' + esc(item.desc) + '</p>' +
                      ratePill +
                    '</div>' +
                  '</div>' +
                  '<div class="prod-actions">' +
                    '<button type="button" class="btn btn-sm ' + (added ? 'btn-added' : 'btn-dark') + '" data-toggle-brief="' + esc(label) + '">' +
                      (added ? '&#10003; In Brief' : '+ Add to Brief') +
                    '</button>' +
                    '<button type="button" class="btn btn-sm btn-outline" data-open-api-spec="' + item._idx + '">Specs</button>' +
                  '</div>' +
                '</article>'
              );
            }).join('') + '</div>';

            if (filtered.length > visible.length) {
              html +=
                '<div class="cat-pagination">' +
                  '<button type="button" class="btn btn-outline" id="catLoadMoreBtn">Load More (' + visible.length + ' of ' + filtered.length + ' SKUs shown)</button>' +
                '</div>';
            }
          }

          stage.innerHTML = html;
          if (typeof initElementisMotion === 'function') initElementisMotion();
          return;
        }

        const cat = CATALOGUES.find(function (c) { return c.id === state.activeCatId; }) || CATALOGUES[0];
        const q = state.catSearch.trim().toLowerCase();

        const filtered = cat.items.filter(function (item) {
          if (!q) return true;
          const hay = [item.sku, item.badge, item.title, item.desc, (item.tags || []).join(' ')].join(' ').toLowerCase();
          return hay.indexOf(q) !== -1;
        });

        document.getElementById('catActiveMeta').textContent =
          'Firstline ' + cat.shortTitle + ' (' + cat.pages + ') · Showing ' + filtered.length + ' of ' + cat.items.length + ' series';

        let html = '';

        // Quick SKU Specifier Bar
        if (cat.specifier) {
          html +=
            '<div class="specifier-bar">' +
              '<label for="quickSkuInput">' + esc(cat.specifier.label) + '</label>' +
              '<input type="text" id="quickSkuInput" placeholder="' + esc(cat.specifier.skuPlaceholder) + '" />' +
              '<select id="quickSkuOption">' +
                cat.specifier.options.map(function (opt) { return '<option value="' + esc(opt) + '">' + esc(opt) + '</option>'; }).join('') +
              '</select>' +
              '<button type="button" class="btn btn-brass btn-sm" id="quickSkuAddBtn">+ Add SKU to Brief</button>' +
            '</div>';
        }

        // Live Aluminum Frame Finish Switcher (Modern Wall Art)
        if (cat.isModernArt) {
          html +=
            '<div class="frame-bar">' +
              '<div>' +
                '<strong style="font-family:var(--font-head); font-size:0.9rem; text-transform:uppercase; display:block;">Live Aluminum Frame Finish Switcher &middot; 0.8 cm &times; 3.5 cm</strong>' +
                '<small style="font-size:0.75rem; color:var(--slate);">Switch finishes live or click any artwork to configure dimensions &amp; preview warm 3000K indirect LED backlight.</small>' +
              '</div>' +
              '<div class="frame-switchers">' +
                '<button type="button" class="frame-btn' + (state.activeFrame === 'yao-gold' ? ' active' : '') + '" data-frame-pick="yao-gold">' +
                  '<span class="swatch-dot" style="background:#C8A258;"></span><div><strong>Yao Gold</strong><small>#C8A258</small></div>' +
                '</button>' +
                '<button type="button" class="frame-btn' + (state.activeFrame === 'dazzle-black' ? ' active' : '') + '" data-frame-pick="dazzle-black">' +
                  '<span class="swatch-dot" style="background:#1E1E1E;"></span><div><strong>Dazzle Black</strong><small>#1E1E1E</small></div>' +
                '</button>' +
                '<button type="button" class="frame-btn' + (state.activeFrame === 'rose-gold' ? ' active' : '') + '" data-frame-pick="rose-gold">' +
                  '<span class="swatch-dot" style="background:#C58F7D;"></span><div><strong>Rose Gold</strong><small>#C58F7D</small></div>' +
                '</button>' +
              '</div>' +
            '</div>';
        }

        // Cards
        if (filtered.length === 0) {
          html += '<div style="padding:36px; text-align:center; background:var(--surface); border:1px solid var(--border); border-radius:var(--r-md); color:var(--slate);">No items match "<strong>' + esc(state.catSearch) + '</strong>" in ' + esc(cat.shortTitle) + '. Clear your search or switch collection tabs.</div>';
        } else if (cat.isModernArt) {
          const fm = FRAME_META[state.activeFrame];
          html += '<div class="catalog-grid">' + filtered.map(function (item) {
            const label = 'Modern Wall Art [' + item.sku + ']: ' + item.title + ' — ' + fm.name + ' (0.8×3.5cm)';
            const added = isInBrief(label);
            return (
              '<article class="prod-card' + (added ? ' in-brief' : '') + '">' +
                '<div>' +
                  '<div class="art-stage" data-open-art="' + esc(item.sku) + '">' +
                    '<div style="width:100%; display:flex; justify-content:space-between; margin-bottom:10px;">' +
                      '<span class="mini-tag" style="background:var(--charcoal); color:var(--brass); border:none;">' + esc(item.sku) + '</span>' +
                      '<span class="mini-tag">' + esc(item.badge) + '</span>' +
                    '</div>' +
                    '<div class="art-frame ' + fm.cls + '">' +
                      '<div class="art-inner">' + getArtworkSVG(item.svgKind) + '</div>' +
                    '</div>' +
                  '</div>' +
                  '<div class="prod-body">' +
                    '<h4>' + esc(item.title) + '</h4>' +
                    '<p>' + esc(item.desc) + '</p>' +
                  '</div>' +
                '</div>' +
                '<div class="prod-actions">' +
                  '<button type="button" class="btn btn-sm btn-dark" data-open-art="' + esc(item.sku) + '">Configure + 3000K LED</button>' +
                  '<button type="button" class="btn btn-sm ' + (added ? 'btn-added' : 'btn-outline') + '" data-toggle-brief="' + esc(label) + '">' + (added ? '&#10003;' : '+ Brief') + '</button>' +
                '</div>' +
              '</article>'
            );
          }).join('') + '</div>';
        } else {
          const gridClass = (cat.id === 'ym-art' || cat.id === 'hotel') ? 'catalog-grid catalog-grid-4' : 'catalog-grid';
          html += '<div class="' + gridClass + '">' + filtered.map(function (item, idx) {
            const label = cat.shortTitle + ' [' + item.sku + ']: ' + item.title;
            const added = isInBrief(label);
            const origIndex = cat.items.indexOf(item);
            const priceMarkup = Number(item.unit_price_kes) > 0
              ? '<p style="font-size:.76rem; font-weight:700; color:var(--terracotta);">Indicative rate: KES ' +
                Number(item.unit_price_kes).toLocaleString('en-KE') + ' / ' + esc(item.unit || 'item') + '</p>'
              : '';
            return (
              '<article class="prod-card' + (added ? ' in-brief' : '') + '">' +
                '<div>' +
                  '<div class="prod-media img-box" data-open-spec="' + esc(cat.id) + ':' + origIndex + '">' +
                    '<img src="' + esc(item.img) + '" alt="' + esc(item.title) + '" loading="lazy" onerror="this.style.opacity=\'0\';" />' +
                    '<span class="prod-badge">' + esc(item.badge) + '</span>' +
                    '<span class="prod-sku-pill">' + esc(item.sku) + '</span>' +
                  '</div>' +
                  '<div class="prod-body">' +
                    '<h4>' + esc(item.title) + '</h4>' +
                    '<p>' + esc(item.desc) + '</p>' +
                    priceMarkup +
                    '<div class="tag-row">' +
                      (item.tags || []).map(function (t) {
                        const isClinical = /hospital|clinical|grab|sensor/i.test(t);
                        return '<span class="mini-tag' + (isClinical ? ' mini-tag-clinical' : '') + '">' + esc(t) + '</span>';
                      }).join('') +
                    '</div>' +
                  '</div>' +
                '</div>' +
                '<div class="prod-actions">' +
                  '<button type="button" class="btn btn-sm ' + (added ? 'btn-added' : 'btn-dark') + '" data-toggle-brief="' + esc(label) + '">' +
                    (added ? '&#10003; In Brief' : '+ Add to Brief') +
                  '</button>' +
                  '<button type="button" class="btn btn-sm btn-outline" data-open-spec="' + esc(cat.id) + ':' + origIndex + '">' +
                    (cat.isDoors ? 'Specify Size' : 'Specs') +
                  '</button>' +
                '</div>' +
              '</article>'
            );
          }).join('') + '</div>';
        }

        document.getElementById('catalogStage').innerHTML = html;
        if (typeof initElementisMotion === 'function') initElementisMotion();
      }

      function renderEstimatorBoqRates() {
        const host = document.getElementById('estimatorBoqRates');
        if (!host) return;
        const rateItems = [];
        CATALOGUES.forEach(function (category) {
          category.items.forEach(function (item) {
            if (Number(item.unit_price_kes) > 0) rateItems.push(item);
          });
        });

        if (!rateItems.length) {
          host.innerHTML = '<p style="color:var(--slate);">All current factory-direct SKUs are quoted as <strong>Rate on Request</strong> &mdash; add items from the <a href="/catalog" style="text-decoration:underline; color:var(--charcoal);">Direct Factory Collection</a> to your Project Brief to receive an itemized Kenyan BOQ.</p>';
          return;
        }

        const formatter = new Intl.NumberFormat('en-KE');
        host.innerHTML = rateItems.map(function (item) {
          const unit = item.unit || 'item';
          const price = formatter.format(Number(item.unit_price_kes));
          const briefLabel = 'Interior BOQ [' + item.sku + ']: ' + item.title + ' — KES ' + price + ' / ' + unit;
          return (
            '<article class="boq-rate-card">' +
              '<strong>' + esc(item.title) + '</strong>' +
              '<small>' + esc(item.sku) + '</small>' +
              '<div class="rate-price">KES ' + price + ' / ' + esc(unit) + '</div>' +
              '<button type="button" class="btn btn-sm btn-outline" data-rate-brief="' + esc(briefLabel) + '">Add to Project Brief</button>' +
            '</article>'
          );
        }).join('');
      }

      function hydrateCatalogFromApi() {
        fetch('/api/catalog')
          .then(function (response) {
            if (!response.ok) throw new Error('Catalog API returned ' + response.status);
            return response.json();
          })
          .then(function (result) {
            if (!result || !Array.isArray(result.catalog) || result.catalog.length === 0) return;

            const apiItems = [];
            const categories = [];
            const byTitle = Object.create(null);

            const sortedCatalog = result.catalog.slice().sort(function (a, b) {
              const ra = collectionRank(String(a.collection || 'General'));
              const rb = collectionRank(String(b.collection || 'General'));
              if (ra !== rb) return ra - rb;
              const ca = String(a.category || '').localeCompare(String(b.category || ''));
              if (ca !== 0) return ca;
              return String(a.name || '').localeCompare(String(b.name || ''));
            });

            sortedCatalog.forEach(function (row, idx) {
              const collection = String(row.collection || 'General');
              const title = String(row.category || 'General');
              let category = byTitle[title.toLowerCase()];
              if (!category) {
                category = {
                  id: 'db-' + title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
                  num: String(categories.length + 1).padStart(2, '0'),
                  shortTitle: title,
                  collection: collection,
                  pages: 'Direct Factory',
                  items: []
                };
                byTitle[title.toLowerCase()] = category;
                categories.push(category);
              }

              let tags = [];
              try {
                const parsedTags = JSON.parse(row.tags_json || '[]');
                if (Array.isArray(parsedTags)) tags = parsedTags;
              } catch (error) {
                console.warn('Ignoring invalid catalog tags for ' + row.sku_code, error);
              }

              const normalized = {
                _idx: idx,
                sku: row.sku_code,
                collection: collection,
                category: title,
                badge: row.badge || (collection + ' · ' + title),
                title: row.name,
                img: row.image_url || '',
                desc: row.description || '',
                tags: tags,
                unit: row.unit || 'piece',
                unit_price_kes: Number(row.unit_price_kes) || 0
              };
              apiItems.push(normalized);
              category.items.push(normalized);
            });

            state.apiItems = apiItems;
            CATALOGUES = categories.filter(function (category) { return category.items.length > 0; });
            if (CATALOGUES.length && !CATALOGUES.some(function (category) { return category.id === state.activeCatId; })) {
              state.activeCatId = CATALOGUES[0].id;
            }
            renderCatalogueTabs();
            renderActiveCatalogue();
            renderHomeFeaturedCatalog();
            renderEstimatorBoqRates();
            if (typeof initElementisMotion === 'function') initElementisMotion();
          })
          .catch(function (error) {
            console.warn('Using built-in catalog because the catalog API is unavailable.', error);
          });
      }

      function renderHomeFeaturedCatalog() {
        const host = document.getElementById('homeFeaturedCatalog');
        if (!host) return;
        const picks = [];
        CATALOGUES.forEach(function (cat) {
          cat.items.forEach(function (item) {
            if (Number(item.unit_price_kes) > 0 && picks.length < 6) {
              picks.push({ cat: cat, item: item });
            }
          });
        });
        if (picks.length < 6) {
          CATALOGUES.forEach(function (cat) {
            if (picks.length < 6 && cat.items[0]) {
              const exists = picks.some(function (p) { return p.item.sku === cat.items[0].sku; });
              if (!exists) picks.push({ cat: cat, item: cat.items[0] });
            }
          });
        }
        const formatter = new Intl.NumberFormat('en-KE');
        host.innerHTML = picks.map(function (entry) {
          const item = entry.item;
          const cat = entry.cat;
          const price = Number(item.unit_price_kes || 0);
          const rateText = price > 0 ? ('KES ' + formatter.format(price) + ' / ' + (item.unit || 'piece')) : 'Rate on Request';
          const briefLabel = (item.collection ? item.collection + ' · ' : '') + cat.shortTitle + ' [' + item.sku + ']: ' + item.title + (price > 0 ? ' (KES ' + formatter.format(price) + ' / ' + (item.unit || 'piece') + ')' : '');
          const added = isInBrief(briefLabel);
          return (
            '<article class="sku-card' + (added ? ' in-brief' : '') + '">' +
              '<div class="sku-media img-box">' +
                '<img src="' + esc(item.img) + '" alt="' + esc(item.title) + '" loading="lazy" onerror="this.style.opacity=\'0\';" />' +
                '<div class="sku-media-badges">' +
                  '<span class="sku-badge">' + esc(item.badge || cat.shortTitle) + '</span>' +
                  '<span class="sku-code">' + esc(item.sku) + '</span>' +
                '</div>' +
              '</div>' +
              '<div class="sku-body">' +
                '<h4>' + esc(item.title) + '</h4>' +
                '<p>' + esc(item.desc) + '</p>' +
                '<div style="font-family:var(--font-head); font-size:0.74rem; font-weight:700; color:var(--terracotta); margin-top:4px;">' + esc(rateText) + '</div>' +
              '</div>' +
              '<div class="sku-foot">' +
                '<a href="/catalog" class="btn btn-outline btn-sm">View in Catalog</a>' +
                '<button type="button" class="btn btn-sm ' + (added ? 'btn-added' : 'btn-primary') + '" data-toggle-brief="' + esc(briefLabel) + '">' +
                  (added ? '&#10003; Added' : '+ Add to Brief') +
                '</button>' +
              '</div>' +
            '</article>'
          );
        }).join('');
      }

      /* -----------------------------------------------------------------------
         13. SPEC DETAIL & CUSTOM DOOR/SKU CONFIGURATOR MODAL
         ----------------------------------------------------------------------- */
      function openApiSpecModal(idx) {
        const item = state.apiItems[idx];
        if (!item) return;
        state.specModalCat = {
          shortTitle: item.collection + ' · ' + item.category,
          pages: 'Direct Factory',
          isDoors: false
        };
        state.specModalItem = item;

        const img = document.getElementById('specModalImg');
        img.style.opacity = '1';
        img.src = item.img;
        img.alt = item.title;

        document.getElementById('specModalBadge').textContent = item.collection + ' · ' + item.category;
        document.getElementById('specModalSku').textContent = item.sku;
        document.getElementById('specModalCat').textContent = 'Firstline Direct Factory · ' + item.collection + ' · ' + item.category;
        document.getElementById('specModalTitle').textContent = item.title;
        const rateLabel = Number(item.unit_price_kes) > 0
          ? 'KES ' + Number(item.unit_price_kes).toLocaleString('en-KE') + ' / ' + (item.unit || 'piece')
          : 'Rate on Request';
        document.getElementById('specModalDesc').textContent = (item.desc ? item.desc + ' · ' : '') + rateLabel;
        document.getElementById('specModalTags').innerHTML = (item.tags || []).map(function (t) {
          return '<span class="mini-tag">' + esc(t) + '</span>';
        }).join('');

        const skuInput = document.getElementById('specCustomSku');
        skuInput.value = '';
        skuInput.placeholder = 'Optional finish/fabric note for ' + item.sku;
        document.getElementById('specDoorExtra').style.display = 'none';
        openModal('specModal');
      }

      function openSpecModal(catId, itemIdx) {
        const cat = CATALOGUES.find(function (c) { return c.id === catId; });
        if (!cat || !cat.items[itemIdx]) return;
        const item = cat.items[itemIdx];
        state.specModalCat = cat;
        state.specModalItem = item;

        const img = document.getElementById('specModalImg');
        img.style.opacity = '1';
        img.src = item.img;
        img.alt = item.title;

        document.getElementById('specModalBadge').textContent = item.badge;
        document.getElementById('specModalSku').textContent = item.sku;
        document.getElementById('specModalCat').textContent = 'Firstline Direct Factory · ' + cat.shortTitle + ' (' + cat.pages + ')';
        document.getElementById('specModalTitle').textContent = item.title;
        document.getElementById('specModalDesc').textContent = item.desc;
        document.getElementById('specModalTags').innerHTML = (item.tags || []).map(function (t) {
          return '<span class="mini-tag">' + esc(t) + '</span>';
        }).join('');

        const skuInput = document.getElementById('specCustomSku');
        skuInput.value = '';
        skuInput.placeholder = cat.isDoors ? 'e.g., ' + item.sku.split('–')[0] + ' / Custom Finish' : 'Optional exact SKU or color code from ' + item.sku;

        const doorExtra = document.getElementById('specDoorExtra');
        doorExtra.style.display = cat.isDoors ? 'grid' : 'none';
        document.getElementById('specDoorDims').value = '';
        document.getElementById('specDoorQty').value = '1';

        openModal('specModal');
      }

      /* -----------------------------------------------------------------------
         14. ARTWORK CONFIGURATOR MODAL (LIVE 3000K LED BACKLIGHT)
         ----------------------------------------------------------------------- */
      function openArtModal(sku) {
        const artCat = CATALOGUES.find(function (c) { return c.id === 'modern-art'; });
        const item = artCat.items.find(function (i) { return i.sku === sku; });
        if (!item) return;
        state.artModalItem = item;
        state.artModalFrame = state.activeFrame;

        document.getElementById('artModalSeries').textContent = 'Firstline Modern Wall Art · ' + item.sku;
        document.getElementById('artModalTitle').textContent = item.title;
        document.getElementById('artModalDesc').textContent = item.desc;
        document.getElementById('artModalSvgHost').innerHTML = getArtworkSVG(item.svgKind);
        document.getElementById('artLedToggle').checked = false;

        updateArtModalPreview();
        openModal('artModal');
      }

      function updateArtModalPreview() {
        if (!state.artModalItem) return;
        const fm = FRAME_META[state.artModalFrame];
        const size = document.getElementById('artSizeSelect').value;
        const led = document.getElementById('artLedToggle').checked;

        document.getElementById('artModalFrame').className = 'art-frame ' + fm.cls + (led ? ' led-glow' : '');
        document.getElementById('artModalStage').classList.toggle('dark-stage', led);
        document.getElementById('artModalFrameMeta').textContent =
          fm.name + ' · 0.8 cm × 3.5 cm' + (led ? ' · 3000K LED Backlight ON' : '');

        document.querySelectorAll('[data-mframe]').forEach(function (b) {
          b.classList.toggle('active', b.getAttribute('data-mframe') === state.artModalFrame);
        });

        document.getElementById('artConfigSummary').textContent =
          state.artModalItem.sku + ' ' + state.artModalItem.title + ' | ' + fm.name + ' | ' + size + (led ? ' | 3000K Indirect LED Backlight' : '');
      }

      /* -----------------------------------------------------------------------
         15. SIGNATURE SPACES LOOKBOOK & KEYBOARD LIGHTBOX
         ----------------------------------------------------------------------- */
      function renderLookbook() {
        const host = document.getElementById('lookbookGrid');
        if (!host) return;
        host.innerHTML = LOOKBOOK.map(function (item, idx) {
          const briefLabel = 'Lookbook Look [' + item.id + ']: ' + item.title + ' (' + item.category + ')';
          const added = isInBrief(briefLabel);
          return (
            '<button type="button" class="look-card img-box ' + item.span + '" data-open-lb="' + idx + '">' +
              '<img src="' + esc(item.img) + '" alt="' + esc(item.title) + '" loading="lazy" onerror="this.style.opacity=\'0\';" />' +
              '<div class="look-overlay">' +
                '<div class="look-top">' +
                  '<span class="look-cat' + (item.isHealthcare ? ' look-cat-clinical' : '') + '">' + esc(item.category) + '</span>' +
                  (added ? '<span class="look-specified">&#10003; Specified</span>' : '') +
                '</div>' +
                '<div>' +
                  '<h3>' + esc(item.title) + '</h3>' +
                  '<p>' + esc(item.desc) + '</p>' +
                '</div>' +
              '</div>' +
            '</button>'
          );
        }).join('');
      }

      function openLightbox(idx) {
        state.lightboxIndex = (idx + LOOKBOOK.length) % LOOKBOOK.length;
        updateLightboxContent();
        openModal('lightboxModal');
      }

      function updateLightboxContent() {
        const item = LOOKBOOK[state.lightboxIndex];
        const briefLabel = 'Lookbook Look [' + item.id + ']: ' + item.title + ' (' + item.category + ')';
        const added = isInBrief(briefLabel);

        const img = document.getElementById('lbImg');
        img.style.opacity = '1';
        img.src = item.img;
        img.alt = item.title;
        document.getElementById('lbCat').textContent = item.category;
        document.getElementById('lbTitle').textContent = item.title;
        document.getElementById('lbDesc').textContent = item.desc;
        document.getElementById('lbCounter').textContent = (state.lightboxIndex + 1) + ' / ' + LOOKBOOK.length;

        const btn = document.getElementById('lbSpecifyBtn');
        btn.className = 'btn ' + (added ? 'btn-added' : 'btn-primary');
        btn.textContent = added ? '✓ Specified in Project Brief' : '+ Specify This Look';
      }

      /* -----------------------------------------------------------------------
         16. 4-SECTOR TIMELINE & MIXED-CONTAINER ESTIMATOR
         ----------------------------------------------------------------------- */
      function updateEstimator() {
        const areaValEl = document.getElementById('estAreaVal');
        if (!areaValEl) return;
        const area = Number(state.estArea);
        areaValEl.textContent = area.toLocaleString();

        const typeMult = { apartment: 1.0, villa: 1.15, hospital: 1.35, hotel: 1.28 }[state.estType];
        const tierMult = { contemporary: 0.92, signature: 1.08, bespoke: 1.25 }[state.estTier];
        const effArea = area * typeMult * tierMult;

        let container = '1 × 20ft GP Mixed Container';
        if (effArea >= 260 && effArea < 720) container = '1 × 40ft High-Cube Container';
        else if (effArea >= 720 && effArea < 1650) container = '2 × 40ft High-Cube Containers';
        else if (effArea >= 1650) container = '3+ × 40ft HC (Staged Phased Supply)';

        const dWks = Math.max(2, Math.min(6, Math.round(2 + effArea / 750)));
        const pWks = Math.max(4, Math.min(10, Math.round(4 + effArea / 500)));
        const sWks = 6;
        const fWks = Math.max(4, Math.min(14, Math.round(3 + effArea / 320)));
        const total = dWks + pWks + sWks + fWks;

        const savingsMap = {
          contemporary: '25% – 32%',
          signature: '28% – 36%',
          bespoke: '32% – 40%'
        };

        document.getElementById('estContainer').textContent = container;
        document.getElementById('estTotalWeeks').textContent = total + '–' + (total + 3) + ' Weeks';
        document.getElementById('estSavings').textContent = savingsMap[state.estTier];

        document.getElementById('tDesign').textContent = dWks + ' wks';
        document.getElementById('tProd').textContent = pWks + ' wks';
        document.getElementById('tShip').textContent = sWks + ' wks';
        document.getElementById('tFix').textContent = fWks + ' wks';

        document.getElementById('bDesign').style.width = Math.round((dWks / total) * 100) + '%';
        document.getElementById('bProd').style.width = Math.round((pWks / total) * 100) + '%';
        document.getElementById('bShip').style.width = Math.round((sWks / total) * 100) + '%';
        document.getElementById('bFix').style.width = Math.round((fWks / total) * 100) + '%';

        const typeLabel = {
          apartment: 'Luxury Apartment',
          villa: 'Private Villa',
          hospital: 'Hospital / Healthcare',
          hotel: 'Hotel / Commercial'
        }[state.estType];

        state.estimateSummary =
          typeLabel + ' (' + area + ' m², ' + state.estTier.toUpperCase() + ' tier) → ' +
          container + ' | Est. ' + total + '–' + (total + 3) + ' wks | Savings ' + savingsMap[state.estTier];
        try { localStorage.setItem('fl_estimator_summary', state.estimateSummary); } catch (e) {}
        const hiddenEst = document.getElementById('hiddenEstimate');
        if (hiddenEst) hiddenEst.value = state.estimateSummary;
      }

      /* -----------------------------------------------------------------------
         17. MODAL & DRAWER HELPERS
         ----------------------------------------------------------------------- */
      function openModal(id) {
        const el = document.getElementById(id);
        if (el) el.classList.add('open');
      }
      function closeModal(id) {
        const el = document.getElementById(id);
        if (el) el.classList.remove('open');
      }
      function closeAllOverlays() {
        document.querySelectorAll('.modal-backdrop.open, .drawer-backdrop.open').forEach(function (el) {
          el.classList.remove('open');
        });
      }

      /* -----------------------------------------------------------------------
         18. BOQ BRIEF BUILDER & FORM HANDLING
         ----------------------------------------------------------------------- */
      function buildBriefText(ref, name, phone, email, loc, scope, fileName, notes) {
        return [
          '==================================================',
          'FIRSTLINE INTERIORS — PROJECT BRIEF & BOQ INQUIRY',
          CONFIG.tagline,
          'Tel/WA: +254 725 366 284 / +254 711 647 056 / +254 714 000 692',
          'Email : ' + CONFIG.email,
          '==================================================',
          'Reference : ' + ref,
          'Client    : ' + name,
          'Phone/WA  : ' + phone,
          'Email     : ' + email,
          'Location  : ' + loc,
          'Scope     : ' + scope,
          'Attachment: ' + (fileName || 'None attached'),
          '',
          '--- 4-SECTOR ESTIMATOR PLAN ---',
          state.estimateSummary || 'Not configured',
          '',
          '--- SELECTED DIRECT FACTORY & DIVISION ITEMS (' + state.brief.length + ') ---',
          state.brief.length ? state.brief.map(function (b, i) { return (i + 1) + '. ' + b; }).join('\n') : 'None selected',
          '',
          '--- PROJECT NOTES ---',
          notes || 'No additional notes provided.',
          '=================================================='
        ].join('\n');
      }

      function buildQuickWhatsAppMessage() {
        return (
          'Hello Firstline Interiors, I would like to discuss a turnkey Design, Supply & Fix project.\n\n' +
          'Estimator Plan: ' + (state.estimateSummary || 'Pending') + '\n\n' +
          'Selected Items (' + state.brief.length + '):\n' +
          (state.brief.length ? state.brief.map(function (b, i) { return (i + 1) + '. ' + b; }).join('\n') : 'General BOQ & Direct Factory Consultation')
        );
      }

      /* -----------------------------------------------------------------------
         19. EVENT DELEGATION & INTERACTION WIRING
         ----------------------------------------------------------------------- */
      function bindEvents() {
        window.addEventListener('scroll', function () {
          document.getElementById('navbar').classList.toggle('scrolled', window.scrollY > 40);
        }, { passive: true });

        document.addEventListener('click', function (e) {
          const target = e.target;

          const rateBriefBtn = target.closest('[data-rate-brief]');
          if (rateBriefBtn) {
            addBriefItem(rateBriefBtn.getAttribute('data-rate-brief'));
            return;
          }

          const closeBtn = target.closest('[data-close-modal]');
          if (closeBtn) {
            closeModal(closeBtn.getAttribute('data-close-modal'));
            return;
          }
          if (target.classList.contains('modal-backdrop') || target.classList.contains('drawer-backdrop')) {
            target.classList.remove('open');
            return;
          }

          const pillarBtn = target.closest('[data-pillar]');
          if (pillarBtn) {
            renderPillar(pillarBtn.getAttribute('data-pillar'));
            return;
          }

          const hcBtn = target.closest('[data-toggle-hc]');
          if (hcBtn) {
            const idx = Number(hcBtn.getAttribute('data-toggle-hc'));
            if (HEALTHCARE_PACKAGES[idx]) toggleBriefItem(HEALTHCARE_PACKAGES[idx].briefLabel);
            return;
          }

          const collBtn = target.closest('[data-coll-tab]');
          if (collBtn) {
            state.activeCollection = collBtn.getAttribute('data-coll-tab');
            state.activeCategory = 'All';
            state.catPageLimit = 36;
            state.catSearch = '';
            const searchEl = document.getElementById('catSearchInput');
            if (searchEl) searchEl.value = '';
            renderCatalogueTabs();
            renderActiveCatalogue();
            return;
          }

          const catPillBtn = target.closest('[data-cat-pill]');
          if (catPillBtn) {
            state.activeCategory = catPillBtn.getAttribute('data-cat-pill');
            state.catPageLimit = 36;
            renderCatalogueTabs();
            renderActiveCatalogue();
            return;
          }

          if (target.closest('#catLoadMoreBtn')) {
            state.catPageLimit += 36;
            renderActiveCatalogue();
            return;
          }

          const apiSpecTrigger = target.closest('[data-open-api-spec]');
          if (apiSpecTrigger) {
            openApiSpecModal(Number(apiSpecTrigger.getAttribute('data-open-api-spec')));
            return;
          }

          const catBtn = target.closest('[data-cat-tab]');
          if (catBtn) {
            state.activeCatId = catBtn.getAttribute('data-cat-tab');
            state.catSearch = '';
            document.getElementById('catSearchInput').value = '';
            renderCatalogueTabs();
            renderActiveCatalogue();
            return;
          }

          if (target.closest('#quickSkuAddBtn')) {
            const cat = CATALOGUES.find(function (c) { return c.id === state.activeCatId; });
            const skuInput = document.getElementById('quickSkuInput');
            const optSelect = document.getElementById('quickSkuOption');
            const code = skuInput ? skuInput.value.trim() : '';
            if (!code) {
              showToast('Please enter a SKU or finish code first');
              if (skuInput) skuInput.focus();
              return;
            }
            addBriefItem(cat.shortTitle + ' Custom SKU [' + code + '] — ' + (optSelect ? optSelect.value : 'Standard'));
            skuInput.value = '';
            return;
          }

          const frameBtn = target.closest('[data-frame-pick]');
          if (frameBtn) {
            state.activeFrame = frameBtn.getAttribute('data-frame-pick');
            renderActiveCatalogue();
            return;
          }

          const artTrigger = target.closest('[data-open-art]');
          if (artTrigger) {
            openArtModal(artTrigger.getAttribute('data-open-art'));
            return;
          }

          const mFrameBtn = target.closest('[data-mframe]');
          if (mFrameBtn) {
            state.artModalFrame = mFrameBtn.getAttribute('data-mframe');
            updateArtModalPreview();
            return;
          }

          const specTrigger = target.closest('[data-open-spec]');
          if (specTrigger) {
            const parts = specTrigger.getAttribute('data-open-spec').split(':');
            openSpecModal(parts[0], Number(parts[1]));
            return;
          }

          const briefBtn = target.closest('[data-toggle-brief]');
          if (briefBtn) {
            toggleBriefItem(briefBtn.getAttribute('data-toggle-brief'));
            return;
          }

          const removeBtn = target.closest('[data-remove-brief]');
          if (removeBtn) {
            removeBriefIndex(Number(removeBtn.getAttribute('data-remove-brief')));
            return;
          }

          const lbCard = target.closest('[data-open-lb]');
          if (lbCard) {
            openLightbox(Number(lbCard.getAttribute('data-open-lb')));
            return;
          }

          const estTypeBtn = target.closest('[data-est-type]');
          if (estTypeBtn) {
            state.estType = estTypeBtn.getAttribute('data-est-type');
            document.querySelectorAll('[data-est-type]').forEach(function (b) {
              b.classList.toggle('active', b === estTypeBtn);
            });
            updateEstimator();
            return;
          }

          const estTierBtn = target.closest('[data-est-tier]');
          if (estTierBtn) {
            state.estTier = estTierBtn.getAttribute('data-est-tier');
            document.querySelectorAll('[data-est-tier]').forEach(function (b) {
              b.classList.toggle('active-terra', b === estTierBtn);
            });
            updateEstimator();
            return;
          }

          const presetBtn = target.closest('[data-area]');
          if (presetBtn) {
            state.estArea = Number(presetBtn.getAttribute('data-area'));
            document.getElementById('estAreaSlider').value = String(state.estArea);
            updateEstimator();
            return;
          }

          if (target.closest('.mobile-nav-link')) {
            closeModal('mobileDrawer');
          }
        });

        function onId(id, evt, handler) {
          const el = document.getElementById(id);
          if (el) el.addEventListener(evt, handler);
        }

        // Live catalogue search
        onId('catSearchInput', 'input', function (e) {
          state.catSearch = e.target.value;
          state.catPageLimit = 36;
          renderActiveCatalogue();
        });

        // Toolbar White-Label Spec Sheet on WhatsApp
        onId('catWaSpecBtn', 'click', function () {
          const cat = CATALOGUES.find(function (c) { return c.id === state.activeCatId; }) || CATALOGUES[0];
          dispatchWhatsApp(
            'Hello Firstline Interiors, please share the white-label specification sheet and factory-direct pricing for your ' +
            cat.shortTitle + ' (' + cat.pages + ') collection.'
          );
        });

        // Spec Modal Actions
        onId('specModalAddBtn', 'click', function () {
          if (!state.specModalCat || !state.specModalItem) return;
          const customSku = document.getElementById('specCustomSku').value.trim();
          const doorDims = document.getElementById('specDoorDims').value.trim();
          const doorQty = document.getElementById('specDoorQty').value;
          let entry = state.specModalCat.shortTitle + ' [' + (customSku || state.specModalItem.sku) + ']: ' + state.specModalItem.title;
          if (state.specModalCat.isDoors) {
            if (doorDims) entry += ' | Opening: ' + doorDims;
            if (doorQty && Number(doorQty) > 0) entry += ' | Qty: ' + doorQty;
          }
          addBriefItem(entry);
          closeModal('specModal');
        });

        onId('specModalWaBtn', 'click', function () {
          if (!state.specModalCat || !state.specModalItem) return;
          const customSku = document.getElementById('specCustomSku').value.trim();
          const doorDims = document.getElementById('specDoorDims').value.trim();
          dispatchWhatsApp(
            'Hello Firstline Interiors, please send me the white-label spec sheet and factory-direct quote for:\n' +
            'Collection: ' + state.specModalCat.shortTitle + '\n' +
            'Item: ' + state.specModalItem.title + '\n' +
            'SKU: ' + (customSku || state.specModalItem.sku) +
            (doorDims ? '\nOpening Size: ' + doorDims : '')
          );
        });

        // Artwork Modal Controls
        onId('artSizeSelect', 'change', updateArtModalPreview);
        onId('artLedToggle', 'change', updateArtModalPreview);
        onId('artModalAddBtn', 'click', function () {
          const summary = document.getElementById('artConfigSummary').textContent;
          addBriefItem('Modern Wall Art Configured: ' + summary);
          closeModal('artModal');
        });

        function goToBriefOrScroll() {
          const contactEl = document.getElementById('contact');
          if (contactEl) {
            contactEl.scrollIntoView({ behavior: 'smooth' });
          } else {
            window.location.href = '/brief';
          }
        }

        // Healthcare CTAs
        onId('reqHospitalProposalBtn', 'click', function () {
          const scopeEl = document.getElementById('serviceScope');
          if (scopeEl) scopeEl.value = 'Hospital Interiors, Medical & Non-Medical Furniture';
          addBriefItem('Request: Turnkey Hospital Proposal, Clinical Interiors & Medical/Non-Medical Furniture BOQ');
          goToBriefOrScroll();
        });

        onId('addAllHospitalBtn', 'click', function () {
          HEALTHCARE_PACKAGES.forEach(function (pkg) {
            if (!isInBrief(pkg.briefLabel)) state.brief.push(pkg.briefLabel);
          });
          const scopeEl = document.getElementById('serviceScope');
          if (scopeEl) scopeEl.value = 'Hospital Interiors, Medical & Non-Medical Furniture';
          showToast('Complete 3-Part Hospital Package added to Project Brief');
          syncBriefUI();
        });

        // Estimator Controls
        onId('estAreaSlider', 'input', function (e) {
          state.estArea = Number(e.target.value);
          updateEstimator();
        });

        onId('loadEstimateBtn', 'click', function () {
          addBriefItem('Estimator Plan: ' + state.estimateSummary);
          const scopeEl = document.getElementById('serviceScope');
          if (scopeEl) {
            if (state.estType === 'hospital') {
              scopeEl.value = 'Hospital Interiors, Medical & Non-Medical Furniture';
            } else if (state.estType === 'hotel') {
              scopeEl.value = 'Hotel & Hospitality OS&E / FF&E Package';
            }
          }
          goToBriefOrScroll();
        });

        // China Sourcing Tour CTA
        onId('tourCtaBtn', 'click', function () {
          const scopeEl = document.getElementById('serviceScope');
          if (scopeEl) scopeEl.value = 'Guided 5-Day Foshan & Guangzhou Sourcing Tour';
          addBriefItem('Request: Guided 5-Day Foshan & Guangzhou Factory Sourcing Tour Itinerary');
          goToBriefOrScroll();
        });

        // Lightbox Controls & Keyboard Nav
        onId('lbPrev', 'click', function () { openLightbox(state.lightboxIndex - 1); });
        onId('lbNext', 'click', function () { openLightbox(state.lightboxIndex + 1); });
        onId('lbSpecifyBtn', 'click', function () {
          const item = LOOKBOOK[state.lightboxIndex];
          toggleBriefItem('Lookbook Look [' + item.id + ']: ' + item.title + ' (' + item.category + ')');
        });

        document.addEventListener('keydown', function (e) {
          const lbModal = document.getElementById('lightboxModal');
          const lbOpen = lbModal && lbModal.classList.contains('open');
          if (e.key === 'Escape') {
            closeAllOverlays();
          } else if (lbOpen && e.key === 'ArrowRight') {
            openLightbox(state.lightboxIndex + 1);
          } else if (lbOpen && e.key === 'ArrowLeft') {
            openLightbox(state.lightboxIndex - 1);
          }
        });

        // Drawers
        onId('openBriefBtn', 'click', function () { openModal('briefDrawer'); });
        onId('closeBriefBtn', 'click', function () { closeModal('briefDrawer'); });
        onId('openMobileBtn', 'click', function () { openModal('mobileDrawer'); });
        onId('closeMobileBtn', 'click', function () { closeModal('mobileDrawer'); });
        onId('drawerProceedBtn', 'click', function () {
          closeModal('briefDrawer');
          goToBriefOrScroll();
        });
        onId('drawerWaBtn', 'click', function () {
          dispatchWhatsApp(buildQuickWhatsAppMessage());
        });
        onId('drawerClearBtn', 'click', function () {
          state.brief = [];
          showToast('Cleared Project Brief');
          syncBriefUI();
        });

        // Consultation Desk WhatsApp Dispatch
        onId('deskWaBtn', 'click', function () {
          dispatchWhatsApp(buildQuickWhatsAppMessage());
        });

        // File Input Display
        onId('boqFile', 'change', function (e) {
          const file = e.target.files && e.target.files[0];
          const lbl = document.getElementById('fileLabel');
          if (lbl) lbl.textContent = file ? 'Attached: ' + file.name : 'Upload JPEG, PNG, WebP, or PDF (max 8 MB)';
        });

        // Upload the optional brief before submitting the inquiry.
        onId('boqForm', 'submit', async function (e) {
          e.preventDefault();
          const name = document.getElementById('clientName').value.trim();
          const phone = document.getElementById('clientPhone').value.trim();
          const emailInput = document.getElementById('clientEmail');
          const email = emailInput.value.trim();
          const loc = document.getElementById('projectLocation').value.trim();
          const scope = document.getElementById('serviceScope').value;
          const notes = document.getElementById('projectNotes').value.trim();
          const fileInput = document.getElementById('boqFile');
          const fileName = fileInput.files && fileInput.files[0] ? fileInput.files[0].name : '';
          const errBox = document.getElementById('formError');
          const submitButton = e.currentTarget.querySelector('button[type="submit"]');

          if (!name || !phone || !email || !emailInput.checkValidity() || !loc) {
            errBox.textContent = 'Please complete all required fields (Full Name, Phone/WhatsApp, Email, and Project Location).';
            errBox.style.display = 'block';
            return;
          }
          errBox.style.display = 'none';

          const ref = 'FLI-' + new Date().getFullYear() + '-' + String(Math.floor(1000 + Math.random() * 9000));
          submitButton.disabled = true;
          submitButton.textContent = fileName ? 'Uploading attachment...' : 'Submitting...';
          try {
            let attachmentUrl = '';
            const file = fileInput.files && fileInput.files[0];
            if (file) {
              const uploadBody = new FormData();
              uploadBody.append('file', file, file.name);
              const uploadResponse = await fetch('/api/upload-brief', {
                method: 'POST',
                body: uploadBody
              });
              const uploadResult = await uploadResponse.json();
              if (!uploadResponse.ok || !uploadResult.ok || typeof uploadResult.url !== 'string') {
                throw new Error(uploadResult.error || 'Unable to upload the selected attachment.');
              }
              attachmentUrl = uploadResult.url;
              submitButton.textContent = 'Submitting...';
            }

            const response = await fetch('/api/inquiry', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                ref: ref,
                name: name,
                phone: phone,
                email: email,
                location: loc,
                scope: scope,
                selected_brief_items: document.getElementById('hiddenBrief').value,
                estimator_summary: document.getElementById('hiddenEstimate').value,
                attachment_name: fileName,
                attachment_url: attachmentUrl,
                notes: notes
              })
            });
            const result = await response.json();
            if (!response.ok || !result.ok) {
              throw new Error(result.error || 'Unable to submit your inquiry.');
            }

            const submittedRef = result.ref || ref;
            const briefText = buildBriefText(submittedRef, name, phone, email, loc, scope, fileName, notes);
            state.lastBriefText = briefText;
            document.getElementById('receiptRef').textContent = submittedRef;
            document.getElementById('receiptPreview').textContent = briefText;
            document.getElementById('formCard').style.display = 'none';
            document.getElementById('receiptCard').style.display = 'block';
            showToast('Project Brief submitted (' + submittedRef + ')');
          } catch (err) {
            errBox.textContent = err && err.message ? err.message : 'We could not submit your inquiry. Please check your connection and try again.';
            errBox.style.display = 'block';
          } finally {
            submitButton.disabled = false;
            submitButton.textContent = 'Submit Project Brief to Firstline Interiors';
          }
        });

        // Receipt Controls
        onId('receiptWaBtn', 'click', function () { dispatchWhatsApp(state.lastBriefText); });
        onId('receiptCopyBtn', 'click', function () { copyTextSafely(state.lastBriefText); });
        onId('receiptDownloadBtn', 'click', function () { downloadBriefTxt(state.lastBriefText); });
        onId('receiptResetBtn', 'click', function () {
          const rc = document.getElementById('receiptCard');
          const fc = document.getElementById('formCard');
          if (rc) rc.style.display = 'none';
          if (fc) fc.style.display = 'block';
        });
      }

      /* -----------------------------------------------------------------------
         19B. 6-LANGUAGE I18N DICTIONARY & EDGE GEO LANGUAGE SWITCHER
         ----------------------------------------------------------------------- */
      const I18N_SUPPORTED = new Set(['en', 'fr', 'pt', 'it', 'es', 'ar']);
      const I18N = {
        en: {
          'nav.process': 'Design · Supply · Fix',
          'nav.hospital': 'Hospital Division',
          'nav.clinical': 'Clinical',
          'nav.catalog': 'Factory Catalogues',
          'nav.lookbook': 'Lookbook',
          'nav.estimator': 'Estimator',
          'nav.inquiry': 'BOQ Inquiry',
          'nav.brief': 'Project Brief',
          'nav.revertEn': 'Revert to English',
          'hero.title': 'Precision Turnkey Design, Supply & Fix — Direct From Factory to Site.',
          'hero.lead': 'Firstline Interiors is an independent Kenyan architectural interiors and direct factory procurement house delivering complete turnkey fit-outs across Luxury Residential, Hospitality, Healthcare & Hospitals, and Commercial projects — powered by our vetted Foshan & Guangzhou manufacturing network and specialized medical furniture factories.',
          'hero.ctaBoq': 'Submit Your BOQ / Floor Plan →',
          'hero.ctaCatalog': 'Explore Direct Factory Collection',
          'hero.ctaHospital': 'Hospital & Medical Division',
          'hero.desk': 'Direct Desk:',
          'process.eyebrow': 'Turnkey Delivery Model',
          'process.title': 'Design. Supply. Fix. Under One Accountable Contract.',
          'process.desc': 'We eliminate the gaps between architects, overseas factories, clearing agents, and site installers — delivering audited BOQs, verified containers, and zero-snag commissioning across East Africa.',
          'process.p1Chip': 'Design & BOQ',
          'process.p1Title': 'Architectural Design',
          'process.p1Desc': '3D spatial visualization, clinical & hospitality planning, material boards, and factory-reconciled BOQs.',
          'process.p2Chip': 'Direct Factory QC',
          'process.p2Title': 'Factory Procurement',
          'process.p2Desc': 'Direct Foshan & Guangzhou factory production, 3-stage QC, mixed containers & Port of Mombasa clearing.',
          'process.p3Chip': 'Site Commissioning',
          'process.p3Title': 'Precision On-Site Fix',
          'process.p3Desc': 'Large-format slab laying, WPC cladding, hospital hygiene interiors, bespoke joinery & FF&E installation.',
          'hc.eyebrow': 'Healthcare & Institutional Division',
          'hc.title': 'Hospital Interiors, Medical & Non-Medical Furniture.',
          'hc.desc': 'Infection-control architecture unified with direct clinical furniture and welcoming public spaces for private hospitals, maternity wings, diagnostic labs, and specialist clinics across East Africa.',
          'hc.badge': 'Turnkey Hospital Fit-Out & Equipment Furniture',
          'hc.bannerTitle': 'Clinical Compliance Meets Hospitality-Grade Healing Environments.',
          'hc.bannerDesc': 'Firstline Interiors combines hygienic architectural finishes, touchless clinical sanitary fixtures, certified medical ward furniture, and heavy-duty non-medical public seating into one consolidated direct-factory procurement stream — reducing hospital capital expenditure while accelerating opening timelines.',
          'hc.ctaProposal': 'Request Hospital Turnkey Proposal →',
          'hc.ctaPackage': '+ Add Complete Hospital Package to Brief',
          'cat.eyebrow': 'Firstline Interiors Direct Factory Collection · 685+ Verified Spec Pages',
          'cat.title': 'Browse Direct Factory Collections & BOQ Rates.',
          'cat.desc': 'Inspect technical series across our Foshan & Guangzhou factory network, search SKUs live, configure custom dimensions or frame finishes, and add specs directly into your Project Brief or request white-label spec sheets on WhatsApp.',
          'cat.searchPlaceholder': 'Search SKUs, series, finishes, or dimensions in this collection...',
          'cat.waSpecBtn': 'Request White-Label Spec Sheet on WhatsApp',
          'lookbook.eyebrow': 'Signature Spaces Lookbook',
          'lookbook.title': 'Residential, Hospitality, Healthcare & Commercial Spaces.',
          'lookbook.desc': 'Click any architectural environment to inspect full-screen with keyboard navigation (← / → / ESC) and specify the complete material palette straight into your Project Brief.',
          'est.eyebrow': 'Logistics & Scheduling Tool',
          'est.title': '4-Sector Timeline & Mixed-Container Estimator',
          'est.desc': 'Model container capacity, Foshan & Guangzhou production windows, Port of Mombasa clearing, and direct-sourcing cost savings tailored to your exact floor area.',
          'est.sectorLabel': '01. Project Sector',
          'est.secApartment': 'Luxury Apartment',
          'est.secVilla': 'Private Villa',
          'est.secHospital': 'Hospital / Healthcare',
          'est.secHotel': 'Hotel / Commercial',
          'est.areaLabel': '02. Total Fit-Out Area',
          'est.tierLabel': '03. Specification Tier',
          'est.tierContemporary': 'Contemporary / Clinical',
          'est.tierContemporarySub': 'Clean durable core',
          'est.tierSignature': 'Signature Executive',
          'est.tierSignatureSub': 'Slabs, panels & art',
          'est.tierBespoke': 'Bespoke Flagship',
          'est.tierBespokeSub': '5★ / VIP & custom',
          'est.loadBtn': 'Load This Plan Into My BOQ Inquiry →',
          'est.ratesEyebrow': 'Indicative Kenya Rates',
          'est.ratesTitle': 'Turnkey Interior BOQ Reference',
          'est.ratesDesc': 'Starter supply-and-install benchmarks. Final rates depend on measurements, specifications and site conditions.',
          'contact.eyebrow': 'Start Your Project',
          'contact.title': 'Request a Factory-Direct Quote & Audited BOQ',
          'contact.desc': 'Attach your architectural floor plan, hospital schedule, or selected SKUs. Our Kenya advisory desk responds within 48 hours with a turnkey procurement and site-execution roadmap.',
          'form.briefTitle': 'Items in Your Project Brief',
          'form.nameLabel': 'Full Name *',
          'form.namePlaceholder': 'e.g., Dr. Wanjiku Kamau / David Otieno',
          'form.phoneLabel': 'WhatsApp / Phone *',
          'form.phonePlaceholder': '+254 7XX XXX XXX',
          'form.emailLabel': 'Email Address *',
          'form.emailPlaceholder': 'you@organization.co.ke',
          'form.locationLabel': 'Project Location *',
          'form.locationPlaceholder': 'e.g., Westlands, Nairobi / Nyali, Mombasa',
          'form.scopeLabel': 'Service Scope',
          'form.attachLabel': 'Attach BOQ / Floor Plan (Optional)',
          'form.filePrompt': 'Upload JPEG, PNG, WebP, or PDF (max 8 MB)',
          'form.fileHint': 'The file is stored with your inquiry for project review.',
          'form.notesLabel': 'Project Scope, Room/Bed Counts, SKUs & Target Handover',
          'form.notesPlaceholder': 'Share fit-out area, unit or hospital bed counts, selected collection SKUs, or desired completion date...',
          'form.submitBtn': 'Submit Project Brief to Firstline Interiors',
          'receipt.eyebrow': 'Brief Prepared Successfully',
          'receipt.title': 'Firstline Interiors Project Brief',
          'receipt.refLabel': 'Reference',
          'receipt.waBtn': 'Send via WhatsApp',
          'receipt.copyBtn': 'Copy Brief',
          'receipt.downloadBtn': 'Download .txt',
          'receipt.resetBtn': 'Edit or submit another BOQ inquiry'
        },
        fr: {
          'nav.process': 'Conception · Fourniture · Pose',
          'nav.hospital': 'Division Hospitalière',
          'nav.clinical': 'Clinique',
          'nav.catalog': 'Catalogues Usine',
          'nav.lookbook': 'Lookbook',
          'nav.estimator': 'Estimateur',
          'nav.inquiry': 'Demande de DQE / BOQ',
          'nav.brief': 'Cahier des Charges',
          'nav.revertEn': 'Revenir en anglais (EN)',
          'hero.title': 'Conception, Fourniture & Pose Clé en Main — Directement de l’Usine au Chantier.',
          'hero.lead': 'Firstline Interiors est une maison kenyane d’architecture intérieure et d’approvisionnement direct usine réalisant des aménagements clé en main (résidentiel de luxe, hôtellerie, santé & hôpitaux, tertiaire) grâce à notre réseau certifié à Foshan et Guangzhou.',
          'hero.ctaBoq': 'Soumettre Votre DQE / Plan →',
          'hero.ctaCatalog': 'Explorer la Collection Usine',
          'hero.ctaHospital': 'Division Hôpitaux & Médical',
          'hero.desk': 'Ligne Directe :',
          'process.eyebrow': 'Modèle Clé en Main',
          'process.title': 'Concevoir. Fournir. Poser. Sous un Contrat Unique.',
          'process.desc': 'Nous éliminons les intermédiaires entre architectes, usines et poseurs — plafonds en plâtre avec joint creux, menuiserie sur mesure, DQE audités et livraison sans réserve.',
          'process.p1Chip': 'Étude & DQE',
          'process.p1Title': 'Architecture Intérieure',
          'process.p1Desc': 'Visualisation 3D, planification clinique et hôtelière, planches matériaux et DQE chiffrés au m² et mètre linéaire.',
          'process.p2Chip': 'Contrôle Qualité Usine',
          'process.p2Title': 'Approvisionnement Direct',
          'process.p2Desc': 'Production directe à Foshan & Guangzhou, contrôle qualité en 3 étapes, conteneurs mixtes et dédouanement à Mombasa.',
          'process.p3Chip': 'Exécution Chantier',
          'process.p3Title': 'Pose & Mise en Service',
          'process.p3Desc': 'Pose de dalles grand format, bardage WPC, finitions hospitalières hygiéniques, menuiserie et installation FF&E.',
          'hc.eyebrow': 'Division Santé & Institutions',
          'hc.title': 'Intérieurs Hospitaliers, Mobilier Médical & Non Médical.',
          'hc.desc': 'Architecture anti-infectieuse alliée au mobilier clinique direct usine pour cliniques, maternités et laboratoires en Afrique de l’Est.',
          'hc.badge': 'Aménagement Hospitalier Clé en Main',
          'hc.bannerTitle': 'Conformité Clinique et Espaces de Soins Chaleureux.',
          'hc.bannerDesc': 'Firstline Interiors réunit revêtements hygiéniques, robinetterie sans contact, mobilier médical certifié et assises d’accueil haute résistance dans une chaîne d’approvisionnement directe.',
          'hc.ctaProposal': 'Demander un Devis Hospitalier →',
          'hc.ctaPackage': '+ Ajouter le Pack Hôpital Complet au Dossier',
          'cat.eyebrow': 'Collection Direct Usine Firstline Interiors · 685+ Pages Techniques',
          'cat.title': 'Parcourir les Collections Usine & Tarifs BOQ.',
          'cat.desc': 'Consultez nos gammes techniques, recherchez par référence SKU, configurez vos dimensions et ajoutez vos articles au cahier des charges.',
          'cat.searchPlaceholder': 'Rechercher une référence SKU, série, finition ou dimension...',
          'cat.waSpecBtn': 'Demander la Fiche Technique sur WhatsApp',
          'lookbook.eyebrow': 'Lookbook Espaces Signature',
          'lookbook.title': 'Espaces Résidentiels, Hôteliers, Hospitaliers & Commerciaux.',
          'lookbook.desc': 'Cliquez sur un environnement architectural pour l’inspecter en plein écran et intégrer la palette complète à votre dossier.',
          'est.eyebrow': 'Outil Logistique & Planning',
          'est.title': 'Estimateur de Délais & Conteneurs Mixtes',
          'est.desc': 'Simulez la capacité conteneur, les délais usine à Foshan & Guangzhou, le dédouanement à Mombasa et vos économies d’achat direct.',
          'est.sectorLabel': '01. Secteur du Projet',
          'est.secApartment': 'Appartement de Luxe',
          'est.secVilla': 'Villa Privée',
          'est.secHospital': 'Hôpital / Santé',
          'est.secHotel': 'Hôtel / Tertiaire',
          'est.areaLabel': '02. Surface Totale (m²)',
          'est.tierLabel': '03. Niveau de Gamme',
          'est.tierContemporary': 'Contemporain / Clinique',
          'est.tierContemporarySub': 'Essentiel durable',
          'est.tierSignature': 'Signature Exécutif',
          'est.tierSignatureSub': 'Dalles, panneaux & art',
          'est.tierBespoke': 'Sur-Mesure Prestige',
          'est.tierBespokeSub': '5★ / VIP & bespoke',
          'est.loadBtn': 'Charger ce Plan dans Ma Demande de DQE →',
          'est.ratesEyebrow': 'Tarifs Indicatifs Kenya',
          'est.ratesTitle': 'Référentiel BOQ Intérieur Clé en Main',
          'est.ratesDesc': 'Tarifs indicatifs fourniture et pose (m², mètre linéaire, point). Les prix finaux dépendent des relevés sur site.',
          'contact.eyebrow': 'Démarrer Votre Projet',
          'contact.title': 'Demander un Devis BOQ Direct Usine',
          'contact.desc': 'Joignez votre plan d’architecte, programme hospitalier ou références SKU. Notre bureau répond sous 48h.',
          'form.briefTitle': 'Articles dans Votre Cahier des Charges',
          'form.nameLabel': 'Nom Complet *',
          'form.namePlaceholder': 'ex. Dr. Wanjiku Kamau / Jean-Luc Moreau',
          'form.phoneLabel': 'WhatsApp / Téléphone *',
          'form.phonePlaceholder': '+254 7XX XXX XXX',
          'form.emailLabel': 'Adresse E-mail *',
          'form.emailPlaceholder': 'vous@entreprise.com',
          'form.locationLabel': 'Localisation du Projet *',
          'form.locationPlaceholder': 'ex. Westlands, Nairobi / Mombasa',
          'form.scopeLabel': 'Périmètre de Prestation',
          'form.attachLabel': 'Joindre DQE / Plan (Optionnel)',
          'form.filePrompt': 'Importer JPEG, PNG, WebP ou PDF (max 8 Mo)',
          'form.fileHint': 'Le fichier est enregistré avec votre demande pour étude technique.',
          'form.notesLabel': 'Surface, Nombre de Pièces/Lits, SKU & Délai Souhaité',
          'form.notesPlaceholder': 'Indiquez la surface en m², le nombre de chambres ou lits, les SKU souhaités ou la date de livraison...',
          'form.submitBtn': 'Soumettre le Cahier des Charges à Firstline Interiors',
          'receipt.eyebrow': 'Dossier Préparé avec Succès',
          'receipt.title': 'Cahier des Charges Firstline Interiors',
          'receipt.refLabel': 'Référence',
          'receipt.waBtn': 'Envoyer via WhatsApp',
          'receipt.copyBtn': 'Copier le Dossier',
          'receipt.downloadBtn': 'Télécharger .txt',
          'receipt.resetBtn': 'Modifier ou soumettre une autre demande de DQE'
        },
        pt: {
          'nav.process': 'Projeto · Fornecimento · Obra',
          'nav.hospital': 'Divisão Hospitalar',
          'nav.clinical': 'Clínico',
          'nav.catalog': 'Catálogos de Fábrica',
          'nav.lookbook': 'Lookbook',
          'nav.estimator': 'Estimador',
          'nav.inquiry': 'Orçamento BOQ',
          'nav.brief': 'Resumo do Projeto',
          'nav.revertEn': 'Voltar ao inglês (EN)',
          'hero.title': 'Projeto, Fornecimento e Execução Chave na Mão — Direto da Fábrica para a Obra.',
          'hero.lead': 'A Firstline Interiors é uma casa queniana de arquitetura de interiores e compras diretas de fábrica que entrega obras chave na mão em Residencial de Luxo, Hotelaria, Saúde e Hospitais e Comércio — com rede certificada em Foshan e Guangzhou.',
          'hero.ctaBoq': 'Enviar Mapa de Quantidades / Planta →',
          'hero.ctaCatalog': 'Explorar Coleção de Fábrica',
          'hero.ctaHospital': 'Divisão Hospitalar e Médica',
          'hero.desk': 'Contacto Direto:',
          'process.eyebrow': 'Modelo Chave na Mão',
          'process.title': 'Projetar. Fornecer. Executar. Num Contrato Único.',
          'process.desc': 'Eliminamos falhas entre arquitetos, fábricas e equipas de obra — tetos em gesso com alheta sombra, marcenaria sob medida, mapas BOQ auditados e entrega sem falhas.',
          'process.p1Chip': 'Projeto & BOQ',
          'process.p1Title': 'Arquitetura de Interiores',
          'process.p1Desc': 'Visualização 3D, planeamento clínico e hoteleiro, quadros de materiais e orçamentos por m² e metro linear.',
          'process.p2Chip': 'Controlo de Fábrica',
          'process.p2Title': 'Compras Diretas',
          'process.p2Desc': 'Produção direta em Foshan e Guangzhou, controlo de qualidade em 3 etapas, contentores mistos e desalfandegamento em Mombaça.',
          'process.p3Chip': 'Execução em Obra',
          'process.p3Title': 'Instalação de Precisão',
          'process.p3Desc': 'Assentamento de placas de grande formato, revestimento WPC, interiores hospitalares higiénicos, marcenaria e FF&E.',
          'hc.eyebrow': 'Divisão Saúde e Institucional',
          'hc.title': 'Interiores Hospitalares, Mobiliário Médico e Não Médico.',
          'hc.desc': 'Arquitetura de controlo de infeção aliada a mobiliário clínico direto de fábrica para hospitais privados, maternidades e clínicas.',
          'hc.badge': 'Obra Hospitalar Chave na Mão',
          'hc.bannerTitle': 'Rigor Clínico e Ambientes de Cura de Padrão Hoteleiro.',
          'hc.bannerDesc': 'Reunimos acabamentos higiénicos, louças sanitárias sem contacto, mobiliário hospitalar certificado e assentos públicos num único fluxo direto de fábrica.',
          'hc.ctaProposal': 'Solicitar Proposta Hospitalar →',
          'hc.ctaPackage': '+ Adicionar Pacote Hospitalar Completo',
          'cat.eyebrow': 'Coleção Direta de Fábrica Firstline Interiors · 685+ Páginas Técnicas',
          'cat.title': 'Explorar Coleções de Fábrica e Tarifas BOQ.',
          'cat.desc': 'Pesquise SKUs em tempo real, configure dimensões ou acabamentos e adicione especificações diretamente ao seu Resumo do Projeto.',
          'cat.searchPlaceholder': 'Pesquisar SKUs, séries, acabamentos ou dimensões...',
          'cat.waSpecBtn': 'Pedir Ficha Técnica no WhatsApp',
          'lookbook.eyebrow': 'Lookbook Espaços de Assinatura',
          'lookbook.title': 'Espaços Residenciais, Hoteleiros, Hospitalares e Comerciais.',
          'lookbook.desc': 'Clique em qualquer ambiente para inspecionar em ecrã inteiro e especificar a paleta completa no seu Resumo do Projeto.',
          'est.eyebrow': 'Ferramenta Logística e Prazos',
          'est.title': 'Estimador de Prazos e Contentores Mistos',
          'est.desc': 'Modele a capacidade de contentores, janelas de produção em Foshan e Guangzhou, desalfandegamento em Mombaça e poupanças diretas.',
          'est.sectorLabel': '01. Setor do Projeto',
          'est.secApartment': 'Apartamento de Luxo',
          'est.secVilla': 'Moradia Privada',
          'est.secHospital': 'Hospital / Saúde',
          'est.secHotel': 'Hotel / Comercial',
          'est.areaLabel': '02. Área Total de Obra',
          'est.tierLabel': '03. Nível de Especificação',
          'est.tierContemporary': 'Contemporâneo / Clínico',
          'est.tierContemporarySub': 'Base durável e limpa',
          'est.tierSignature': 'Assinatura Executiva',
          'est.tierSignatureSub': 'Placas, painéis e arte',
          'est.tierBespoke': 'Exclusivo Flagship',
          'est.tierBespokeSub': '5★ / VIP sob medida',
          'est.loadBtn': 'Carregar Este Plano no Meu Pedido BOQ →',
          'est.ratesEyebrow': 'Tarifas Indicativas Quénia',
          'est.ratesTitle': 'Referência BOQ de Interiores Chave na Mão',
          'est.ratesDesc': 'Valores indicativos de fornecimento e instalação. As tarifas finais dependem de medições e condições de obra.',
          'contact.eyebrow': 'Iniciar o Seu Projeto',
          'contact.title': 'Solicitar Orçamento BOQ Direto de Fábrica',
          'contact.desc': 'Anexe a sua planta arquitetónica ou SKUs selecionados. A nossa equipa responde em 48 horas.',
          'form.briefTitle': 'Itens no Seu Resumo do Projeto',
          'form.nameLabel': 'Nome Completo *',
          'form.namePlaceholder': 'ex. Dra. Wanjiku Kamau / João Silva',
          'form.phoneLabel': 'WhatsApp / Telefone *',
          'form.phonePlaceholder': '+254 7XX XXX XXX',
          'form.emailLabel': 'Endereço de E-mail *',
          'form.emailPlaceholder': 'voce@empresa.com',
          'form.locationLabel': 'Localização do Projeto *',
          'form.locationPlaceholder': 'ex. Westlands, Nairobi / Mombaça',
          'form.scopeLabel': 'Âmbito do Serviço',
          'form.attachLabel': 'Anexar BOQ / Planta (Opcional)',
          'form.filePrompt': 'Carregar JPEG, PNG, WebP ou PDF (máx. 8 MB)',
          'form.fileHint': 'O ficheiro é guardado com o seu pedido para análise técnica.',
          'form.notesLabel': 'Área, Quartos/Camas, SKUs e Prazo Pretendido',
          'form.notesPlaceholder': 'Indique a área em m², número de unidades ou camas hospitalares, SKUs ou data de entrega...',
          'form.submitBtn': 'Enviar Resumo do Projeto para a Firstline Interiors',
          'receipt.eyebrow': 'Resumo Preparado com Sucesso',
          'receipt.title': 'Resumo do Projeto Firstline Interiors',
          'receipt.refLabel': 'Referência',
          'receipt.waBtn': 'Enviar via WhatsApp',
          'receipt.copyBtn': 'Copiar Resumo',
          'receipt.downloadBtn': 'Descarregar .txt',
          'receipt.resetBtn': 'Editar ou enviar outro pedido BOQ'
        },
        it: {
          'nav.process': 'Progetto · Fornitura · Posa',
          'nav.hospital': 'Divisione Ospedaliera',
          'nav.clinical': 'Clinico',
          'nav.catalog': 'Cataloghi Fabbrica',
          'nav.lookbook': 'Lookbook',
          'nav.estimator': 'Stimatore',
          'nav.inquiry': 'Richiesta BOQ',
          'nav.brief': 'Scheda Progetto',
          'nav.revertEn': 'Torna all’inglese (EN)',
          'hero.title': 'Progettazione, Fornitura e Posa Chiavi in Mano — Direttamente dalla Fabbrica al Cantiere.',
          'hero.lead': 'Firstline Interiors è uno studio keniota di architettura d’interni e approvvigionamento diretto da fabbrica per realizzazioni chiavi in mano nei settori Residenziale di Lusso, Ospitalità, Sanità e Commerciale, con rete certificata a Foshan e Guangzhou.',
          'hero.ctaBoq': 'Invia Computo / Planimetria →',
          'hero.ctaCatalog': 'Esplora la Collezione Fabbrica',
          'hero.ctaHospital': 'Divisione Ospedali e Medicale',
          'hero.desk': 'Linea Diretta:',
          'process.eyebrow': 'Modello Chiavi in Mano',
          'process.title': 'Progettare. Fornire. Posare. Con un Unico Contratto.',
          'process.desc': 'Eliminiamo le distanze tra architetti, fabbriche estere e posatori — controsoffitti in cartongesso con scuretto perimetrale, falegnameria su misura e computi metrici certificati.',
          'process.p1Chip': 'Design & BOQ',
          'process.p1Title': 'Architettura d’Interni',
          'process.p1Desc': 'Rendering 3D, pianificazione clinica e alberghiera, materioteche e computi metrici al m² e metro lineare.',
          'process.p2Chip': 'Controllo Qualità',
          'process.p2Title': 'Approvvigionamento Diretto',
          'process.p2Desc': 'Produzione diretta a Foshan e Guangzhou, controllo qualità in 3 fasi, container misti e sdoganamento a Mombasa.',
          'process.p3Chip': 'Direzione Lavori',
          'process.p3Title': 'Posa di Precisione',
          'process.p3Desc': 'Posa di grandi lastre, rivestimenti WPC, finiture ospedaliere igieniche, falegnameria su misura e arredi FF&E.',
          'hc.eyebrow': 'Divisione Sanità e Istituzionale',
          'hc.title': 'Interni Ospedalieri, Arredi Medici e Non Medici.',
          'hc.desc': 'Architettura per il controllo delle infezioni unita ad arredi clinici diretti da fabbrica per cliniche, reparti maternità e laboratori.',
          'hc.badge': 'Allestimento Ospedaliero Chiavi in Mano',
          'hc.bannerTitle': 'Conformità Clinica e Ambienti di Cura di Livello Alberghiero.',
          'hc.bannerDesc': 'Integriamo finiture igieniche, sanitari touchless, arredi ospedalieri certificati e sedute per aree comuni in un’unica fornitura diretta.',
          'hc.ctaProposal': 'Richiedi Proposta Ospedaliera →',
          'hc.ctaPackage': '+ Aggiungi Pacchetto Ospedale Completo',
          'cat.eyebrow': 'Collezione Diretta Firstline Interiors · 685+ Pagine Tecniche',
          'cat.title': 'Sfoglia le Collezioni Fabbrica e Tariffe BOQ.',
          'cat.desc': 'Cerca codici SKU in tempo reale, configura dimensioni o finiture e aggiungi le specifiche alla tua Scheda Progetto.',
          'cat.searchPlaceholder': 'Cerca SKU, serie, finiture o dimensioni...',
          'cat.waSpecBtn': 'Richiedi Scheda Tecnica su WhatsApp',
          'lookbook.eyebrow': 'Lookbook Spazi d’Autore',
          'lookbook.title': 'Spazi Residenziali, Alberghieri, Ospedalieri e Commerciali.',
          'lookbook.desc': 'Clicca su qualsiasi ambiente per ispezionarlo a schermo intero e inserire la palette completa nella tua Scheda Progetto.',
          'est.eyebrow': 'Strumento Logistica e Tempi',
          'est.title': 'Stimatore Tempi e Container Misti (4 Settori)',
          'est.desc': 'Simula capacità dei container, tempi di produzione a Foshan e Guangzhou, sdoganamento a Mombasa e risparmi diretti.',
          'est.sectorLabel': '01. Settore del Progetto',
          'est.secApartment': 'Appartamento di Lusso',
          'est.secVilla': 'Villa Privata',
          'est.secHospital': 'Ospedale / Sanità',
          'est.secHotel': 'Hotel / Commerciale',
          'est.areaLabel': '02. Superficie Totale',
          'est.tierLabel': '03. Livello di Finitura',
          'est.tierContemporary': 'Contemporaneo / Clinico',
          'est.tierContemporarySub': 'Essenziale durevole',
          'est.tierSignature': 'Signature Executive',
          'est.tierSignatureSub': 'Lastre, pannelli e arte',
          'est.tierBespoke': 'Bespoke Flagship',
          'est.tierBespokeSub': '5★ / VIP su misura',
          'est.loadBtn': 'Carica Questo Piano nella Richiesta BOQ →',
          'est.ratesEyebrow': 'Tariffe Indicative Kenya',
          'est.ratesTitle': 'Riferimento BOQ Interni Chiavi in Mano',
          'est.ratesDesc': 'Parametri indicativi fornitura e posa. Le tariffe finali dipendono da rilievi e condizioni di cantiere.',
          'contact.eyebrow': 'Avvia il Tuo Progetto',
          'contact.title': 'Richiedi un Preventivo BOQ Diretto da Fabbrica',
          'contact.desc': 'Allega la tua planimetria o gli SKU selezionati. Il nostro ufficio risponde entro 48 ore.',
          'form.briefTitle': 'Voci nella Tua Scheda Progetto',
          'form.nameLabel': 'Nome Completo *',
          'form.namePlaceholder': 'es. Dott.ssa Wanjiku Kamau / Marco Rossi',
          'form.phoneLabel': 'WhatsApp / Telefono *',
          'form.phonePlaceholder': '+254 7XX XXX XXX',
          'form.emailLabel': 'Indirizzo E-mail *',
          'form.emailPlaceholder': 'tu@azienda.com',
          'form.locationLabel': 'Località del Progetto *',
          'form.locationPlaceholder': 'es. Westlands, Nairobi / Mombasa',
          'form.scopeLabel': 'Ambito del Servizio',
          'form.attachLabel': 'Allega BOQ / Planimetria (Opzionale)',
          'form.filePrompt': 'Carica JPEG, PNG, WebP o PDF (max 8 MB)',
          'form.fileHint': 'Il file viene salvato con la richiesta per la revisione tecnica.',
          'form.notesLabel': 'Superficie, Numero Stanze/Letti, SKU e Consegna',
          'form.notesPlaceholder': 'Indica superficie in m², numero camere o posti letto, SKU selezionati o data prevista...',
          'form.submitBtn': 'Invia Scheda Progetto a Firstline Interiors',
          'receipt.eyebrow': 'Scheda Preparata con Successo',
          'receipt.title': 'Scheda Progetto Firstline Interiors',
          'receipt.refLabel': 'Riferimento',
          'receipt.waBtn': 'Invia tramite WhatsApp',
          'receipt.copyBtn': 'Copia Scheda',
          'receipt.downloadBtn': 'Scarica .txt',
          'receipt.resetBtn': 'Modifica o invia un’altra richiesta BOQ'
        },
        es: {
          'nav.process': 'Diseño · Suministro · Obra',
          'nav.hospital': 'División Hospitalaria',
          'nav.clinical': 'Clínico',
          'nav.catalog': 'Catálogos de Fábrica',
          'nav.lookbook': 'Lookbook',
          'nav.estimator': 'Estimador',
          'nav.inquiry': 'Solicitud BOQ',
          'nav.brief': 'Resumen del Proyecto',
          'nav.revertEn': 'Volver a inglés (EN)',
          'hero.title': 'Diseño, Suministro e Instalación Llave en Mano — Directo de Fábrica a Obra.',
          'hero.lead': 'Firstline Interiors es una firma keniana de arquitectura de interiores y compra directa de fábrica que ejecuta proyectos llave en mano en Residencial de Lujo, Hotelería, Salud y Hospitales y Comercial, con nuestra red certificada en Foshan y Guangzhou.',
          'hero.ctaBoq': 'Enviar Presupuesto BOQ / Plano →',
          'hero.ctaCatalog': 'Explorar Colección de Fábrica',
          'hero.ctaHospital': 'División Hospitalaria y Médica',
          'hero.desk': 'Atención Directa:',
          'process.eyebrow': 'Modelo Llave en Mano',
          'process.title': 'Diseñar. Suministrar. Instalar. Bajo un Solo Contrato.',
          'process.desc': 'Eliminamos brechas entre arquitectos, fábricas e instaladores — cielos rasos de yeso con junta perimetral, carpintería a medida y presupuestos BOQ auditados.',
          'process.p1Chip': 'Diseño y BOQ',
          'process.p1Title': 'Diseño Arquitectónico',
          'process.p1Desc': 'Visualización 3D, planificación clínica y hotelera, tableros de materiales y mediciones por m² y metro lineal.',
          'process.p2Chip': 'Control en Fábrica',
          'process.p2Title': 'Compra Directa en Fábrica',
          'process.p2Desc': 'Producción directa en Foshan y Guangzhou, control de calidad en 3 etapas, contenedores mixtos y aduana en Mombasa.',
          'process.p3Chip': 'Ejecución en Obra',
          'process.p3Title': 'Instalación de Precisión',
          'process.p3Desc': 'Colocación de placas de gran formato, revestimiento WPC, interiores hospitalarios higiénicos, carpintería y FF&E.',
          'hc.eyebrow': 'División Salud e Institucional',
          'hc.title': 'Interiores Hospitalarios, Mobiliario Médico y No Médico.',
          'hc.desc': 'Arquitectura para control de infecciones combinada con mobiliario clínico directo de fábrica para hospitales privados, maternidades y clínicas.',
          'hc.badge': 'Equipamiento Hospitalario Llave en Mano',
          'hc.bannerTitle': 'Cumplimiento Clínico y Espacios de Recuperación de Nivel Hotelero.',
          'hc.bannerDesc': 'Integramos acabados higiénicos, grifería sin contacto, mobiliario médico certificado y sillería pública en un solo suministro directo.',
          'hc.ctaProposal': 'Solicitar Propuesta Hospitalaria →',
          'hc.ctaPackage': '+ Añadir Paquete Hospitalario Completo',
          'cat.eyebrow': 'Colección Directa de Fábrica Firstline Interiors · 685+ Páginas Técnicas',
          'cat.title': 'Explorar Colecciones de Fábrica y Tarifas BOQ.',
          'cat.desc': 'Busque SKUs en tiempo real, configure dimensiones o acabados y añada especificaciones a su Resumen del Proyecto.',
          'cat.searchPlaceholder': 'Buscar SKUs, series, acabados o dimensiones...',
          'cat.waSpecBtn': 'Solicitar Ficha Técnica por WhatsApp',
          'lookbook.eyebrow': 'Lookbook Espacios Insignia',
          'lookbook.title': 'Espacios Residenciales, Hoteleros, Hospitalarios y Comerciales.',
          'lookbook.desc': 'Haga clic en cualquier ambiente para verlo a pantalla completa y añadir la paleta de materiales a su Resumen del Proyecto.',
          'est.eyebrow': 'Herramienta Logística y Plazos',
          'est.title': 'Estimador de Plazos y Contenedores Mixtos',
          'est.desc': 'Modele capacidad de contenedores, producción en Foshan y Guangzhou, despacho en Mombasa y ahorros por compra directa.',
          'est.sectorLabel': '01. Sector del Proyecto',
          'est.secApartment': 'Apartamento de Lujo',
          'est.secVilla': 'Villa Privada',
          'est.secHospital': 'Hospital / Salud',
          'est.secHotel': 'Hotel / Comercial',
          'est.areaLabel': '02. Superficie Total',
          'est.tierLabel': '03. Nivel de Especificación',
          'est.tierContemporary': 'Contemporáneo / Clínico',
          'est.tierContemporarySub': 'Base limpia y durable',
          'est.tierSignature': 'Signature Ejecutivo',
          'est.tierSignatureSub': 'Placas, paneles y arte',
          'est.tierBespoke': 'Bespoke Insignia',
          'est.tierBespokeSub': '5★ / VIP a medida',
          'est.loadBtn': 'Cargar Este Plan en Mi Solicitud BOQ →',
          'est.ratesEyebrow': 'Tarifas Indicativas Kenia',
          'est.ratesTitle': 'Referencia BOQ de Interiores Llave en Mano',
          'est.ratesDesc': 'Referencias iniciales de suministro e instalación. Los precios finales dependen de mediciones y obra.',
          'contact.eyebrow': 'Inicie Su Proyecto',
          'contact.title': 'Solicitar Cotización BOQ Directa de Fábrica',
          'contact.desc': 'Adjunte su plano arquitectónico o SKUs seleccionados. Nuestro equipo responde en 48 horas.',
          'form.briefTitle': 'Artículos en Su Resumen del Proyecto',
          'form.nameLabel': 'Nombre Completo *',
          'form.namePlaceholder': 'ej. Dra. Wanjiku Kamau / Carlos Méndez',
          'form.phoneLabel': 'WhatsApp / Teléfono *',
          'form.phonePlaceholder': '+254 7XX XXX XXX',
          'form.emailLabel': 'Correo Electrónico *',
          'form.emailPlaceholder': 'usted@empresa.com',
          'form.locationLabel': 'Ubicación del Proyecto *',
          'form.locationPlaceholder': 'ej. Westlands, Nairobi / Mombasa',
          'form.scopeLabel': 'Alcance del Servicio',
          'form.attachLabel': 'Adjuntar BOQ / Plano (Opcional)',
          'form.filePrompt': 'Subir JPEG, PNG, WebP o PDF (máx. 8 MB)',
          'form.fileHint': 'El archivo se guarda con su solicitud para revisión técnica.',
          'form.notesLabel': 'Superficie, Habitaciones/Camas, SKUs y Entrega',
          'form.notesPlaceholder': 'Indique área en m², número de unidades o camas, SKUs seleccionados o fecha objetivo...',
          'form.submitBtn': 'Enviar Resumen del Proyecto a Firstline Interiors',
          'receipt.eyebrow': 'Resumen Preparado con Éxito',
          'receipt.title': 'Resumen del Proyecto Firstline Interiors',
          'receipt.refLabel': 'Referencia',
          'receipt.waBtn': 'Enviar por WhatsApp',
          'receipt.copyBtn': 'Copiar Resumen',
          'receipt.downloadBtn': 'Descargar .txt',
          'receipt.resetBtn': 'Editar o enviar otra solicitud BOQ'
        },
        ar: {
          'nav.process': 'تصميم · توريد · تنفيذ',
          'nav.hospital': 'قسم المستشفيات',
          'nav.clinical': 'طبي',
          'nav.catalog': 'كتالوجات المصانع',
          'nav.lookbook': 'معرض الأعمال',
          'nav.estimator': 'حاسبة المشروع',
          'nav.inquiry': 'طلب تسعير BOQ',
          'nav.brief': 'ملخص المشروع',
          'nav.revertEn': 'العودة إلى الإنجليزية (EN)',
          'hero.title': 'تصميم وتوريد وتنفيذ متكامل تسليم مفتاح — مباشرة من المصنع إلى الموقع.',
          'hero.lead': 'فيرست لاين إنتيريورز بيت خبرة كيني للتصميم الداخلي المعماري والتوريد المباشر من المصانع لتنفيذ مشاريع الفلل الفاخرة، الضيافة، المستشفيات والرعاية الصحية، والمباني التجارية عبر شبكتنا المعتمدة في فوشان وغوانغتشو.',
          'hero.ctaBoq': 'إرسال جدول الكميات / المخطط ←',
          'hero.ctaCatalog': 'استكشف مجموعة المصانع المباشرة',
          'hero.ctaHospital': 'قسم المستشفيات والتجهيز الطبي',
          'hero.desk': 'التواصل المباشر:',
          'process.eyebrow': 'نموذج التسليم المتكامل',
          'process.title': 'تصميم. توريد. تنفيذ. تحت عقد واحد مسؤول.',
          'process.desc': 'نزيل الفجوات بين المصممين والمصانع الخارجية وفرق التنفيذ — أسقف جبسية بإنارة مخفية، أعمال نجارة مخصصة، وجداول كميات BOQ مدققة بالمتر المربع والمتر الطولي.',
          'process.p1Chip': 'التصميم و BOQ',
          'process.p1Title': 'التصميم المعماري الداخلي',
          'process.p1Desc': 'تصور ثلاثي الأبعاد، تخطيط طبي وفندقي، لوحات مواد، وجداول كميات مطابقة للمصنع.',
          'process.p2Chip': 'جودة المصانع المباشرة',
          'process.p2Title': 'التوريد المباشر من المصنع',
          'process.p2Desc': 'إنتاج مباشر في فوشان وغوانغتشو، فحص جودة على 3 مراحل، حاويات مجمعة وتخليص في ميناء مومباسا.',
          'process.p3Chip': 'التنفيذ والتشغيل',
          'process.p3Title': 'التركيب الدقيق في الموقع',
          'process.p3Desc': 'تركيب ألواح البورسلين الكبيرة، تكسية WPC، تشطيبات المستشفيات الصحية، النجارة والأثاث.',
          'hc.eyebrow': 'قسم الرعاية الصحية والمؤسسات',
          'hc.title': 'التجهيز الداخلي للمستشفيات والأثاث الطبي وغير الطبي.',
          'hc.desc': 'عمارة مكافحة العدوى مع أثاث طبي مباشر من المصنع للمستشفيات الخاصة وأجنحة الولادة والمختبرات.',
          'hc.badge': 'تجهيز المستشفيات تسليم مفتاح',
          'hc.bannerTitle': 'المعايير السريرية تلتقي ببيئات الاستشفاء الفاخرة.',
          'hc.bannerDesc': 'نجمع بين التشطيبات الصحية والأدوات الصحية بدون لمس والأثاث الطبي المعتمد ومقاعد الانتظار في مسار توريد مباشر واحد.',
          'hc.ctaProposal': 'طلب عرض تجهيز مستشفى ←',
          'hc.ctaPackage': '+ إضافة باقة المستشفى الكاملة للملخص',
          'cat.eyebrow': 'مجموعة المصانع المباشرة · أكثر من 685 صفحة مواصفات',
          'cat.title': 'تصفح مجموعات المصانع وأسعار BOQ.',
          'cat.desc': 'ابحث في رموز SKU مباشرة، حدد المقاسات والتشطيبات، وأضف المواصفات إلى ملخص مشروعك.',
          'cat.searchPlaceholder': 'ابحث برمز SKU أو السلسلة أو التشطيب أو المقاس...',
          'cat.waSpecBtn': 'طلب ورقة المواصفات عبر واتساب',
          'lookbook.eyebrow': 'معرض المساحات المميزة',
          'lookbook.title': 'مساحات سكنية، فندقية، طبية وتجارية.',
          'lookbook.desc': 'انقر على أي مساحة لاستعراضها بملء الشاشة وإضافة لوحة المواد كاملة إلى ملخص مشروعك.',
          'est.eyebrow': 'أداة الجدولة واللوجستيات',
          'est.title': 'حاسبة الجدول الزمني والحاويات المختلطة',
          'est.desc': 'احسب سعة الحاويات، مدة التصنيع في فوشان وغوانغتشو، التخليص في مومباسا، والوفورات المباشرة.',
          'est.sectorLabel': '01. قطاع المشروع',
          'est.secApartment': 'شقة فاخرة',
          'est.secVilla': 'فيلا خاصة',
          'est.secHospital': 'مستشفى / رعاية صحية',
          'est.secHotel': 'فندق / تجاري',
          'est.areaLabel': '02. المساحة الإجمالية',
          'est.tierLabel': '03. مستوى المواصفات',
          'est.tierContemporary': 'معاصر / سريري',
          'est.tierContemporarySub': 'أساس متين ونظيف',
          'est.tierSignature': 'سيغنتشر تنفيذي',
          'est.tierSignatureSub': 'ألواح، تكسية وفنون',
          'est.tierBespoke': 'فاخر مخصص',
          'est.tierBespokeSub': '5 نجوم / VIP مخصص',
          'est.loadBtn': 'تحميل هذه الخطة في طلب التسعير ←',
          'est.ratesEyebrow': 'أسعار استرشادية في كينيا',
          'est.ratesTitle': 'مرجع أسعار جدول الكميات BOQ',
          'est.ratesDesc': 'أسعار استرشادية للتوريد والتركيب. تعتمد الأسعار النهائية على القياسات وظروف الموقع.',
          'contact.eyebrow': 'ابدأ مشروعك',
          'contact.title': 'اطلب عرض سعر BOQ مباشر من المصنع',
          'contact.desc': 'أرفق المخطط المعماري أو رموز SKU المختارة. يرد فريقنا الاستشاري خلال 48 ساعة.',
          'form.briefTitle': 'العناصر المختارة في ملخص المشروع',
          'form.nameLabel': 'الاسم الكامل *',
          'form.namePlaceholder': 'مثال: د. وانجيكو كاماو / أحمد المنصور',
          'form.phoneLabel': 'واتساب / الهاتف *',
          'form.phonePlaceholder': '+254 7XX XXX XXX',
          'form.emailLabel': 'البريد الإلكتروني *',
          'form.emailPlaceholder': 'you@organization.co.ke',
          'form.locationLabel': 'موقع المشروع *',
          'form.locationPlaceholder': 'مثال: ويستلاندز، نيروبي / دبي',
          'form.scopeLabel': 'نطاق الخدمة',
          'form.attachLabel': 'إرفاق BOQ / مخطط هندسي (اختياري)',
          'form.filePrompt': 'رفع JPEG أو PNG أو WebP أو PDF (بحد أقصى 8 ميجابايت)',
          'form.fileHint': 'يتم حفظ الملف مع طلبك للمراجعة الهندسية.',
          'form.notesLabel': 'المساحة، عدد الغرف/الأسرة، الرموز وموعد التسليم',
          'form.notesPlaceholder': 'شاركنا المساحة بالمتر المربع، عدد الغرف أو الأسرة، رموز SKU أو تاريخ التسليم المطلوب...',
          'form.submitBtn': 'إرسال ملخص المشروع إلى فيرست لاين إنتيريورز',
          'receipt.eyebrow': 'تم إعداد الملخص بنجاح',
          'receipt.title': 'ملخص مشروع فيرست لاين إنتيريورز',
          'receipt.refLabel': 'المرجع',
          'receipt.waBtn': 'إرسال عبر واتساب',
          'receipt.copyBtn': 'نسخ الملخص',
          'receipt.downloadBtn': 'تحميل .txt',
          'receipt.resetBtn': 'تعديل أو إرسال طلب تسعير آخر'
        }
      };

      function readCookie(name) {
        const parts = String(document.cookie || '').split(';');
        for (let i = 0; i < parts.length; i += 1) {
          const part = parts[i].trim();
          const eq = part.indexOf('=');
          if (eq !== -1 && part.slice(0, eq).trim() === name) {
            try { return decodeURIComponent(part.slice(eq + 1).trim()); }
            catch (e) { return part.slice(eq + 1).trim(); }
          }
        }
        return '';
      }

      function persistLanguage(lang) {
        try { localStorage.setItem('fl_lang', lang); } catch (e) {}
        document.cookie = 'fl_lang=' + encodeURIComponent(lang) + '; Path=/; Max-Age=31536000; SameSite=Lax';
      }

      function applyLanguage(lang, persist) {
        const safeLang = I18N_SUPPORTED.has(lang) ? lang : 'en';
        const dict = I18N[safeLang] || I18N.en;
        const fallback = I18N.en;

        document.documentElement.lang = safeLang;
        document.documentElement.dir = safeLang === 'ar' ? 'rtl' : 'ltr';

        document.querySelectorAll('[data-i18n]').forEach(function (el) {
          const key = el.getAttribute('data-i18n');
          const val = dict[key] || fallback[key];
          if (val) el.textContent = val;
        });

        document.querySelectorAll('[data-i18n-placeholder]').forEach(function (el) {
          const key = el.getAttribute('data-i18n-placeholder');
          const val = dict[key] || fallback[key];
          if (val) el.setAttribute('placeholder', val);
        });

        const switcher = document.getElementById('langSwitcher');
        if (switcher) switcher.value = safeLang;

        const isNonEnglish = safeLang !== 'en';
        const revertBtn = document.getElementById('revertEnglishBtn');
        const mobileRevertBtn = document.getElementById('mobileRevertEnglishBtn');
        if (revertBtn) revertBtn.hidden = !isNonEnglish;
        if (mobileRevertBtn) mobileRevertBtn.hidden = !isNonEnglish;

        if (persist) persistLanguage(safeLang);
      }

      function initI18n() {
        const params = new URLSearchParams(window.location.search);
        const queryLang = (params.get('lang') || '').trim().toLowerCase();
        let storedLang = '';
        try { storedLang = (localStorage.getItem('fl_lang') || '').trim().toLowerCase(); } catch (e) {}
        const cookieLang = readCookie('fl_lang').trim().toLowerCase();
        const metaLang = ((document.querySelector('meta[name="fl-detected-lang"]') || {}).content || '').trim().toLowerCase();
        const edgeLang = String(window.__FL_DETECTED_LANG__ || metaLang || 'en').trim().toLowerCase();

        let initialLang = 'en';
        let shouldPersist = false;
        if (I18N_SUPPORTED.has(queryLang)) {
          initialLang = queryLang;
          shouldPersist = true;
        } else if (I18N_SUPPORTED.has(cookieLang)) {
          initialLang = cookieLang;
        } else if (I18N_SUPPORTED.has(storedLang)) {
          initialLang = storedLang;
        } else if (I18N_SUPPORTED.has(edgeLang)) {
          initialLang = edgeLang;
        }

        applyLanguage(initialLang, shouldPersist);

        const switcher = document.getElementById('langSwitcher');
        if (switcher) {
          switcher.addEventListener('change', function () {
            applyLanguage(switcher.value, true);
          });
        }
        const revertBtn = document.getElementById('revertEnglishBtn');
        if (revertBtn) {
          revertBtn.addEventListener('click', function () {
            applyLanguage('en', true);
          });
        }
        const mobileRevertBtn = document.getElementById('mobileRevertEnglishBtn');
        if (mobileRevertBtn) {
          mobileRevertBtn.addEventListener('click', function () {
            applyLanguage('en', true);
          });
        }
      }

      /* -----------------------------------------------------------------------
         20. INITIALIZE APPLICATION
         ----------------------------------------------------------------------- */
      function highlightActiveNavLink() {
        const path = (window.location.pathname || '/').replace(/\/+$/, '') || '/';
        document.querySelectorAll('.nav-links a').forEach(function (link) {
          const href = (link.getAttribute('href') || '').replace(/\/+$/, '') || '/';
          if (href === path || (path === '/index.html' && href === '/')) {
            link.setAttribute('aria-current', 'page');
          } else {
            link.removeAttribute('aria-current');
          }
        });
      }

      let elRevealObserver = null;
      function initElementisMotion() {
        const targets = document.querySelectorAll(
          '.el-statement, .el-story-copy, .el-media-card, .el-cap-item, ' +
          '.el-pillars-lead, .el-pillar-row, .el-pillars-visuals .img-box, ' +
          '.el-inquiry-body, .section-head, .sku-card, .prod-card, .look-card, ' +
          '.workflow-step, .hc-card, .cap-card'
        );
        if (!targets.length) return;

        const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (reduced || typeof IntersectionObserver === 'undefined') {
          targets.forEach(function (el) {
            el.classList.add('el-reveal', 'is-revealed');
          });
          return;
        }

        if (!elRevealObserver) {
          elRevealObserver = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
              if (entry.isIntersecting) {
                entry.target.classList.add('is-revealed');
                elRevealObserver.unobserve(entry.target);
              }
            });
          }, { threshold: 0.06, rootMargin: '0px 0px -24px 0px' });
        }

        targets.forEach(function (el, idx) {
          if (el.classList.contains('el-reveal')) return;
          el.classList.add('el-reveal');
          if (el.matches('.el-media-card, .el-pillars-visuals .img-box, .look-card')) {
            el.classList.add('el-reveal-media');
          }
          el.style.setProperty('--reveal-delay', ((idx % 4) * 65) + 'ms');
          elRevealObserver.observe(el);
        });
      }

      function initVideoHeroControls() {
        const heroSection = document.getElementById('top');
        const ambient = document.getElementById('heroAmbientVideo');
        const toggleAmbientBtn = document.getElementById('toggleAmbientVideoBtn');
        const openReelBtn = document.getElementById('openVideoReelBtn');
        const cursorEl = document.getElementById('videoHeroCursor');
        const modal = document.getElementById('videoReelModal');
        const backdrop = document.getElementById('videoReelBackdrop');
        const closeReelBtn = document.getElementById('closeVideoReelBtn');
        const modalVideo = document.getElementById('modalReelVideo');
        const playPauseBtn = document.getElementById('reelPlayPauseBtn');
        const muteBtn = document.getElementById('reelMuteBtn');
        const seekBar = document.getElementById('reelSeekBar');
        const timeDisplay = document.getElementById('reelTimeDisplay');
        if (!heroSection || !ambient || !modal || !modalVideo) return;

        let userPausedAmbient = false;
        const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (prefersReduced) {
          ambient.pause();
          if (toggleAmbientBtn) {
            toggleAmbientBtn.textContent = 'Play Reel';
            toggleAmbientBtn.setAttribute('aria-pressed', 'true');
            toggleAmbientBtn.setAttribute('aria-label', 'Play background video');
          }
        }

        // Elementis-style smooth floating play cursor on desktop hover
        if (cursorEl && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
          let targetX = -100;
          let targetY = -100;
          let curX = -100;
          let curY = -100;
          let active = false;
          let rafId = null;

          function renderCursor() {
            curX += (targetX - curX) * 0.18;
            curY += (targetY - curY) * 0.18;
            cursorEl.style.transform = 'translate3d(' + curX.toFixed(1) + 'px, ' + curY.toFixed(1) + 'px, 0)';
            if (active || Math.abs(targetX - curX) > 0.2 || Math.abs(targetY - curY) > 0.2) {
              rafId = requestAnimationFrame(renderCursor);
            } else {
              rafId = null;
            }
          }

          heroSection.addEventListener('mousemove', function (e) {
            if (e.target.closest('.el-video-hero-bottom')) {
              cursorEl.classList.remove('is-visible');
              active = false;
              return;
            }
            targetX = e.clientX;
            targetY = e.clientY;
            if (!active) {
              curX = targetX;
              curY = targetY;
              active = true;
            }
            cursorEl.classList.add('is-visible');
            if (!rafId) rafId = requestAnimationFrame(renderCursor);
          });

          heroSection.addEventListener('mouseleave', function () {
            active = false;
            cursorEl.classList.remove('is-visible');
            cursorEl.classList.remove('is-clicked');
          });

          heroSection.addEventListener('mousedown', function (e) {
            if (!e.target.closest('.el-video-hero-bottom')) {
              cursorEl.classList.add('is-clicked');
            }
          });
          window.addEventListener('mouseup', function () {
            cursorEl.classList.remove('is-clicked');
          });
        }

        function fmtTime(sec) {
          if (!Number.isFinite(sec) || sec < 0) return '00:00';
          const m = Math.floor(sec / 60);
          const s = Math.floor(sec % 60);
          return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
        }

        function syncModalControls() {
          if (playPauseBtn) {
            const playing = !modalVideo.paused && !modalVideo.ended;
            playPauseBtn.textContent = playing ? 'Pause' : 'Play';
            playPauseBtn.setAttribute('aria-pressed', String(playing));
            playPauseBtn.setAttribute('aria-label', playing ? 'Pause video' : 'Play video');
          }
          if (muteBtn) {
            muteBtn.textContent = modalVideo.muted ? 'Muted' : 'Sound On';
            muteBtn.setAttribute('aria-pressed', String(modalVideo.muted));
            muteBtn.setAttribute('aria-label', modalVideo.muted ? 'Unmute video' : 'Mute video');
          }
          if (timeDisplay) {
            timeDisplay.textContent = fmtTime(modalVideo.currentTime) + ' / ' + fmtTime(modalVideo.duration);
          }
          if (seekBar && Number.isFinite(modalVideo.duration) && modalVideo.duration > 0) {
            seekBar.value = String((modalVideo.currentTime / modalVideo.duration) * 100);
          }
        }

        function openModal() {
          modal.hidden = false;
          document.body.style.overflow = 'hidden';
          if (cursorEl) cursorEl.classList.remove('is-visible');
          ambient.pause();
          modalVideo.muted = true;
          if (Number.isFinite(ambient.currentTime) && modalVideo.readyState >= 1) {
            try { modalVideo.currentTime = ambient.currentTime; } catch (_) {}
          }
          const p = modalVideo.play();
          if (p && typeof p.catch === 'function') p.catch(function () {});
          syncModalControls();
          if (closeReelBtn) closeReelBtn.focus();
        }

        function closeModal() {
          if (modal.hidden) return;
          modalVideo.pause();
          modal.hidden = true;
          document.body.style.overflow = '';
          if (!userPausedAmbient && !prefersReduced) {
            const p = ambient.play();
            if (p && typeof p.catch === 'function') p.catch(function () {});
          }
          if (openReelBtn) openReelBtn.focus();
        }

        heroSection.addEventListener('click', function (e) {
          if (e.target.closest('.el-video-hero-bottom')) return;
          openModal();
        });

        if (toggleAmbientBtn) {
          toggleAmbientBtn.addEventListener('click', function () {
            if (ambient.paused) {
              userPausedAmbient = false;
              const p = ambient.play();
              if (p && typeof p.catch === 'function') p.catch(function () {});
              toggleAmbientBtn.textContent = 'Pause Reel';
              toggleAmbientBtn.setAttribute('aria-pressed', 'false');
              toggleAmbientBtn.setAttribute('aria-label', 'Pause background video');
            } else {
              userPausedAmbient = true;
              ambient.pause();
              toggleAmbientBtn.textContent = 'Play Reel';
              toggleAmbientBtn.setAttribute('aria-pressed', 'true');
              toggleAmbientBtn.setAttribute('aria-label', 'Play background video');
            }
          });
        }

        if (openReelBtn) openReelBtn.addEventListener('click', function (e) { e.stopPropagation(); openModal(); });
        if (closeReelBtn) closeReelBtn.addEventListener('click', closeModal);
        if (backdrop) backdrop.addEventListener('click', closeModal);
        document.addEventListener('keydown', function (e) {
          if (e.key === 'Escape' && !modal.hidden) closeModal();
        });

        if (playPauseBtn) {
          playPauseBtn.addEventListener('click', function () {
            if (modalVideo.paused || modalVideo.ended) {
              const p = modalVideo.play();
              if (p && typeof p.catch === 'function') p.catch(function () {});
            } else {
              modalVideo.pause();
            }
            syncModalControls();
          });
        }
        if (muteBtn) {
          muteBtn.addEventListener('click', function () {
            modalVideo.muted = !modalVideo.muted;
            syncModalControls();
          });
        }
        if (seekBar) {
          seekBar.addEventListener('input', function () {
            if (Number.isFinite(modalVideo.duration) && modalVideo.duration > 0) {
              modalVideo.currentTime = (parseFloat(seekBar.value) / 100) * modalVideo.duration;
            }
          });
        }
        modalVideo.addEventListener('timeupdate', syncModalControls);
        modalVideo.addEventListener('loadedmetadata', syncModalControls);
        modalVideo.addEventListener('play', syncModalControls);
        modalVideo.addEventListener('pause', syncModalControls);
      }

      function initBrandIntroPreloader() {
        const curtain = document.getElementById('elBrandIntro');
        const subInner = document.getElementById('elBrandIntroSub');
        const strokes = curtain ? Array.from(curtain.querySelectorAll('.el-wm-stroke')) : [];
        if (!curtain) {
          document.documentElement.classList.remove('el-intro-pending');
          return;
        }
        const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (prefersReduced) {
          curtain.classList.add('is-done');
          document.documentElement.classList.remove('el-intro-pending');
          return;
        }

        // Stage 2 (350ms - 1450ms): Left-to-right stroke-by-stroke reveal of FIRSTLINE
        strokes.forEach(function (path, idx) {
          const delay = 350 + idx * 42;
          if (typeof path.animate === 'function') {
            path.animate(
              [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }],
              { duration: 340, delay: delay, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' }
            );
          } else {
            path.style.strokeDashoffset = '0';
          }
        });

        // Stage 2b (850ms - 1400ms): INTERIORS rises from overflow:hidden mask
        if (subInner && typeof subInner.animate === 'function') {
          subInner.animate(
            [
              { transform: 'translateY(115%)', opacity: 0 },
              { transform: 'translateY(0)', opacity: 1 }
            ],
            { duration: 550, delay: 850, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' }
          );
        } else if (subInner) {
          subInner.style.transform = 'translateY(0)';
          subInner.style.opacity = '1';
        }

        // Stage 3 (1550ms - 2150ms): Polarity inversion (#CED1BF -> #2B3530, text -> #F5F3EE)
        window.setTimeout(function () {
          curtain.classList.add('is-inverted');
        }, 1550);

        // Stage 4 (2250ms - 3050ms): Left-to-right stroke retraction + INTERIORS mask out
        strokes.forEach(function (path, idx) {
          const delay = 2250 + idx * 28;
          if (typeof path.animate === 'function') {
            path.animate(
              [{ strokeDashoffset: 0 }, { strokeDashoffset: -1 }],
              { duration: 280, delay: delay, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' }
            );
          }
        });
        if (subInner && typeof subInner.animate === 'function') {
          subInner.animate(
            [
              { transform: 'translateY(0)', opacity: 1 },
              { transform: 'translateY(-115%)', opacity: 0 }
            ],
            { duration: 520, delay: 2250, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' }
          );
        }

        // Stage 5 (3050ms - 3650ms): Curtain dissolve & masked hero entrance (3150ms - 3850ms)
        window.setTimeout(function () {
          curtain.classList.add('is-leaving');
        }, 3050);

        window.setTimeout(function () {
          document.documentElement.classList.remove('el-intro-pending');
        }, 3150);

        window.setTimeout(function () {
          curtain.classList.add('is-done');
        }, 3680);
      }

      function init() {
        initBrandIntroPreloader();
        const yearEl = document.getElementById('yearNow');
        if (yearEl) yearEl.textContent = String(new Date().getFullYear());
        const emailEl = document.getElementById('displayEmail');
        if (emailEl) emailEl.textContent = CONFIG.email;

        highlightActiveNavLink();
        initI18n();
        mountBrandLogos();
        renderPillar('design');
        renderHealthcareGrid();
        renderCatalogueTabs();
        renderActiveCatalogue();
        renderHomeFeaturedCatalog();
        renderEstimatorBoqRates();
        renderLookbook();
        updateEstimator();
        syncBriefUI();
        bindEvents();
        initElementisMotion();
        initVideoHeroControls();
        hydrateCatalogFromApi();
      }

      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
      } else {
        init();
      }
    })();