import { closeModal, openModal } from '../core/shared.js';

const FAQ_DATA = {
  about: [
    {
      q: 'What is Firstline Interiors (FirstLine Limited)?',
      a: 'Firstline Interiors, operated by FirstLine Limited, is an independent Kenyan interior architecture, direct-factory procurement, and turnkey fit-out contracting firm serving Nairobi, Mombasa, Kisumu, and East Africa.'
    },
    {
      q: 'Where is your Kenyan headquarters and showroom located?',
      a: 'Our corporate headquarters and material specification desk is at 48 East, Athi River, Mombasa Road, serving projects across Nairobi, Mombasa / Nyali, Kisumu, and the wider East African region.'
    },
    {
      q: 'How does Firstline eliminate multi-vendor friction?',
      a: 'One dedicated team owns architectural shop drawings, audited BOQs, Foshan & Guangzhou factory production, 3-stage QC, Port of Mombasa clearing, and on-site Kenyan installation under a single contract.'
    }
  ],
  products: [
    {
      q: 'Which architectural product categories do you supply direct from factory?',
      a: 'Nine core categories spanning 685+ verified spec pages and 7,955 live SKUs: Wall Panels & Ceilings, Porcelain Tiles & Slabs, Whole-Line Sanitary Ware, Kitchens & Wardrobes, Wooden & Metal Doors, Hotel & Hospitality Supplies, Modern Wall Art, 3D Textured Art, and Medical & Contract Furniture.'
    },
    {
      q: 'Do you supply compliant hospital and clinical interiors?',
      a: 'Yes. Our Healthcare & Hospitals Division supplies seamless antibacterial vinyl/epoxy floors, B1/E0 wall cladding, hermetic doors, touchless IR sensor taps (N-8001–N-8030), SUS 304 grab bars, and 3/5-function electric ICU beds.'
    },
    {
      q: 'Are electrical fixtures and LED systems calibrated for Kenya?',
      a: 'Yes. All LED mirrors, smart bidet toilets, hotel minibars, and 3000K indirect LED artwork profiles are factory-verified for 220–240V / 50Hz operation during Stage 2 pre-shipment QC.'
    }
  ],
  logistics: [
    {
      q: 'What are the typical container sizes and lead times?',
      a: 'Projects typically consolidate into 1 × 20ft GP Mixed Container (up to ~220 m²), 1 × 40ft High-Cube (~220–600 m²), or staged 40ft HC containers for larger developments, with total turnkey windows of 14–26 weeks.'
    },
    {
      q: 'What are the commercial and milestone payment terms?',
      a: 'Site visits, 3D design retainers, and sample kits are settled via M-Pesa STK Push, PesaLink, Visa/Mastercard, or official corporate M-Pesa Paybill. Procurement mobilization and turnkey milestones are settled via Corporate Bank Transfer / RTGS (KES or USD) against signed BOQs and proforma invoices.'
    },
    {
      q: 'Can clients visit factories in Foshan & Guangzhou?',
      a: 'Yes. Private villa owners, hotel investors, and hospital project directors can book our Hosted 5-Day Foshan & Guangzhou Factory Sourcing Tour for physical sample sign-off and direct factory floor inspection.'
    }
  ],
  quality: [
    {
      q: 'How does Firstline’s 3-Stage Pre-Shipment Quality Control work?',
      a: 'Every batch undergoes raw-material & shop-drawing verification, mid-production dimensional tolerance & moisture checks, and pre-loading finish inspection with export-grade protective crating before container sealing.'
    },
    {
      q: 'Do you handle installation and after-sales support in Kenya?',
      a: 'Yes. Our local Kenyan site engineers, specialist joiners, and stone masons execute full installation to architectural tolerances, concluding with formal snag clearance and local post-handover support.'
    }
  ]
};

function initAboutGallery() {
  const track = document.getElementById('aboutGalleryTrack');
  const prev = document.getElementById('aboutGalPrev');
  const next = document.getElementById('aboutGalNext');
  if (!track) return;

  prev?.addEventListener('click', () => track.scrollBy({ left: -420, behavior: 'smooth' }));
  next?.addEventListener('click', () => track.scrollBy({ left: 420, behavior: 'smooth' }));
  track.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') track.scrollBy({ left: 420, behavior: 'smooth' });
    else if (e.key === 'ArrowLeft') track.scrollBy({ left: -420, behavior: 'smooth' });
  });
}

function initAboutFaq() {
  const tabsEl = document.getElementById('aboutFaqTabs');
  const listEl = document.getElementById('aboutFaqList');
  if (!tabsEl || !listEl) return;

  function renderFaq(cat) {
    tabsEl.querySelectorAll('[data-faq-cat]').forEach((b) => {
      b.classList.toggle('is-active', b.getAttribute('data-faq-cat') === cat);
    });
    const rows = FAQ_DATA[cat] || FAQ_DATA.about;
    listEl.innerHTML = rows.map((row, idx) =>
      '<div class="about-faq-item">' +
        '<button type="button" class="about-faq-q" aria-expanded="' + (idx === 0 ? 'true' : 'false') + '">' +
          '<span>' + row.q + '</span><span>' + (idx === 0 ? '−' : '+') + '</span>' +
        '</button>' +
        '<div class="about-faq-a"' + (idx === 0 ? '' : ' hidden') + '>' + row.a + '</div>' +
      '</div>'
    ).join('');
  }

  tabsEl.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-faq-cat]');
    if (btn) renderFaq(btn.getAttribute('data-faq-cat'));
  });

  listEl.addEventListener('click', (e) => {
    const btn = e.target.closest('.about-faq-q');
    if (!btn) return;
    const ans = btn.nextElementSibling;
    const isOpen = !ans.hidden;
    ans.hidden = isOpen;
    btn.setAttribute('aria-expanded', String(!isOpen));
    btn.lastElementChild.textContent = isOpen ? '+' : '−';
  });

  renderFaq('about');
}

function initVrAndVideoModals() {
  document.addEventListener('click', (e) => {
    const vrBtn = e.target.closest('[data-open-vr]');
    if (vrBtn) {
      const title = vrBtn.getAttribute('data-vr-title') || '360° VR Environment';
      const img = vrBtn.getAttribute('data-vr-img') || '/img/about/villa-feature.webp';
      const desc = vrBtn.getAttribute('data-vr-desc') || '';
      const titleEl = document.getElementById('vrModalTitle');
      const imgEl = document.getElementById('vrModalImg');
      const descEl = document.getElementById('vrModalDesc');
      if (titleEl) titleEl.textContent = title;
      if (imgEl) imgEl.src = img;
      if (descEl) descEl.textContent = desc;
      openModal('vrModal');
      return;
    }

    const vidBtn = e.target.closest('[data-open-video]');
    if (vidBtn) {
      const title = vidBtn.getAttribute('data-video-title') || 'Firstline Architectural Film';
      const poster = vidBtn.getAttribute('data-video-poster') || '/img/about/showroom-tour.webp';
      const titleEl = document.getElementById('aboutVideoTitle');
      const player = document.getElementById('aboutModalVideo');
      if (titleEl) titleEl.textContent = title;
      if (player) {
        player.setAttribute('poster', poster);
        player.currentTime = 0;
        player.play().catch(() => {});
      }
      openModal('aboutVideoModal');
    }
  });

  document.getElementById('closeVrModalBtn')?.addEventListener('click', () => closeModal('vrModal'));
  document.getElementById('closeAboutVideoBtn')?.addEventListener('click', () => {
    const player = document.getElementById('aboutModalVideo');
    if (player) player.pause();
    closeModal('aboutVideoModal');
  });

  const filterBar = document.getElementById('videoFilterBar');
  if (filterBar) {
    filterBar.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-video-filter]');
      if (!btn) return;
      const f = btn.getAttribute('data-video-filter');
      filterBar.querySelectorAll('[data-video-filter]').forEach((b) => b.classList.toggle('is-active', b === btn));
      document.querySelectorAll('[data-video-cat]').forEach((card) => {
        card.hidden = f !== 'all' && card.getAttribute('data-video-cat') !== f;
      });
    });
  }
}

export function initAboutPage() {
  initAboutGallery();
  initAboutFaq();
  initVrAndVideoModals();
}
