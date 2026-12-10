import { esc } from '../core/shared.js';

const FAQ_ENTRIES = [
  {
    cat: 'about',
    catLabel: 'About Firstline',
    q: 'What is Firstline Interiors (FirstLine Limited)?',
    a: 'Firstline Interiors, operated by FirstLine Limited, is an independent Kenyan interior architecture, direct-factory procurement, and turnkey fit-out contracting firm serving private homeowners, real estate developers, hoteliers, healthcare institutions, and corporate organizations across Nairobi, Mombasa, Kisumu, and East Africa.'
  },
  {
    cat: 'about',
    catLabel: 'About Firstline',
    q: 'Where is your Kenyan headquarters and showroom located?',
    a: 'Our corporate headquarters and material specification desk is located at 48 East, Athi River, Mombasa Road, serving active project sites across Nairobi, Mombasa / Nyali, Kisumu, and the wider East African region.'
  },
  {
    cat: 'about',
    catLabel: 'About Firstline',
    q: 'How does Firstline eliminate multi-vendor friction and budget drift?',
    a: 'One dedicated team owns architectural shop drawings, line-by-line audited BOQs, vetted Foshan & Guangzhou factory production, 3-stage pre-shipment quality control, Port of Mombasa clearing, and on-site Kenyan installation under a single accountable contract.'
  },
  {
    cat: 'products',
    catLabel: 'Products & Services',
    q: 'Which architectural product categories do you supply direct from factory?',
    a: 'Ten canonical architectural collections spanning 685+ verified specification pages and 7,955 live SKUs: Hospitality & Commercial, Wall Cladding & Ceilings, Kitchens & Wardrobes, Porcelain & Tiles, Doors, Stone & Slabs, Sanitary Ware & Bathroom, Furniture, Decorative Lighting, and Artwork & Wall Decor.'
  },
  {
    cat: 'products',
    catLabel: 'Products & Services',
    q: 'Do you supply compliant hospital and clinical interiors?',
    a: 'Yes. Our Healthcare & Hospitals Division supplies seamless antibacterial vinyl and epoxy flooring, B1/E0 wall cladding, hermetic and flush clinical doors, touchless IR sensor faucets (N-8001–N-8030), SUS 304 grab bars (JSJ-7074, JSJ-A6080, JSJ-A4234), and 3-function/5-function electric ICU beds and ward furniture.'
  },
  {
    cat: 'products',
    catLabel: 'Products & Services',
    q: 'Are electrical fixtures, smart locks, and LED systems calibrated for Kenya?',
    a: 'Yes. Every motorized switchable partition, smart bidet toilet, LED bathroom mirror, hotel minibar, RFID door lock, and 3000K indirect LED aluminum profile is calibrated and factory-tested for 220–240V / 50Hz operation during Stage 2 pre-shipment inspection.'
  },
  {
    cat: 'logistics',
    catLabel: 'Ordering & Logistics',
    q: 'What are the typical minimum order quantities (MOQs), container sizes, and lead times?',
    a: 'Because we consolidate mixed architectural categories directly at our Foshan & Guangzhou logistics hubs, residential villas and commercial scopes combine cleanly into 1 x 20ft GP Mixed Container (up to ~220 m²), 1 x 40ft High-Cube (~220–600 m²), or staged 40ft HC containers. End-to-end turnkey windows range from 14 to 26 weeks including Port of Mombasa clearing and local installation.'
  },
  {
    cat: 'logistics',
    catLabel: 'Ordering & Logistics',
    q: 'What are your commercial and milestone payment channels in Kenya?',
    a: 'Site visits, 3D design retainers, and sample kits can be settled via M-Pesa STK Push, PesaLink, Visa/Mastercard, or official corporate M-Pesa Paybill. Procurement mobilization and turnkey fit-out milestones are invoiced against signed BOQs and settled via Corporate Bank Transfer / RTGS (KES or USD).'
  },
  {
    cat: 'logistics',
    catLabel: 'Ordering & Logistics',
    q: 'Can project owners or hospital directors visit the factories in China?',
    a: 'Yes. Our Guided 5-Day Foshan & Guangzhou Factory Sourcing Tour arranges pre-trip BOQ alignment in Nairobi followed by curated showroom and factory floor visits, physical material sample sign-off, and container consolidation planning.'
  },
  {
    cat: 'quality',
    catLabel: 'Quality & After-Sales',
    q: 'How does Firstline’s 3-Stage Pre-Shipment Quality Control work?',
    a: 'Stage 1 verifies raw material cores, finishes, and CAD shop drawings; Stage 2 checks mid-production dimensional tolerances, moisture levels, and 220–240V / 50Hz electrical performance; Stage 3 inspects finished batches and export-grade protective crating prior to container sealing.'
  },
  {
    cat: 'quality',
    catLabel: 'Quality & After-Sales',
    q: 'Do you handle installation, snag clearance, and after-sales support locally?',
    a: 'Yes. Unlike remote overseas suppliers, FirstLine Limited deploys dedicated Kenyan site engineers, specialist joiners, and large-format stone crews to execute on-site installation, concluding with formal snag clearance and local post-handover support.'
  }
];

export function initFaqPage() {
  const tabsEl = document.getElementById('faqTabs');
  const searchEl = document.getElementById('faqSearchInput');
  const listEl = document.getElementById('faqList');
  if (!tabsEl || !listEl) return;

  let activeCat = 'all';
  let query = '';

  function render() {
    const q = query.trim().toLowerCase();
    tabsEl.querySelectorAll('[data-faq-cat]').forEach((btn) => {
      const active = btn.getAttribute('data-faq-cat') === activeCat;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
    });

    const filtered = FAQ_ENTRIES.filter((entry) => {
      const catOk = activeCat === 'all' || entry.cat === activeCat;
      const qOk = !q || (entry.q + ' ' + entry.a + ' ' + entry.catLabel).toLowerCase().includes(q);
      return catOk && qOk;
    });

    if (!filtered.length) {
      listEl.innerHTML = '<p class="faq-empty">No questions matched your search. Try another keyword or switch category tabs above.</p>';
      return;
    }

    listEl.innerHTML = filtered.map((row, idx) =>
      '<div class="about-faq-item">' +
        '<button type="button" class="about-faq-q" aria-expanded="' + (idx === 0 ? 'true' : 'false') + '">' +
          '<span>' +
            '<span class="faq-cat-pill">' + esc(row.catLabel) + '</span>' +
            '<span class="faq-q-text">' + esc(row.q) + '</span>' +
          '</span>' +
          '<span>' + (idx === 0 ? '−' : '+') + '</span>' +
        '</button>' +
        '<div class="about-faq-a"' + (idx === 0 ? '' : ' hidden') + '>' + esc(row.a) + '</div>' +
      '</div>'
    ).join('');
  }

  tabsEl.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-faq-cat]');
    if (!btn) return;
    activeCat = btn.getAttribute('data-faq-cat') || 'all';
    render();
  });

  if (searchEl) {
    searchEl.addEventListener('input', () => {
      query = searchEl.value || '';
      render();
    });
  }

  listEl.addEventListener('click', (e) => {
    const btn = e.target.closest('.about-faq-q');
    if (!btn) return;
    const ans = btn.nextElementSibling;
    const isOpen = !ans.hidden;
    ans.hidden = isOpen;
    btn.setAttribute('aria-expanded', String(!isOpen));
    btn.lastElementChild.textContent = isOpen ? '+' : '−';
  });

  render();
}
