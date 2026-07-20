/* ============================================================
   ENZA TRADE CO. — script.js
   Full Features: Three.js 3D Background, i18n English/Arabic,
   COA Batch Verification Engine, Product Modals, Particle Canvas,
   Card Tilt, Scroll Reveal, and Form Interactivity.
   ============================================================ */

'use strict';

// ── 1. THREE.JS 3D MOLECULAR BACKGROUND ────────────────────
(function initThreeBackground() {
  const container = document.getElementById('three-container');
  if (!container || typeof THREE === 'undefined') return;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.z = 25;

  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  container.appendChild(renderer.domElement);

  const group = new THREE.Group();

  const sphereGeo = new THREE.SphereGeometry(0.4, 16, 16);
  const redMat    = new THREE.MeshBasicMaterial({ color: 0xE8232A, wireframe: true });
  const orangeMat = new THREE.MeshBasicMaterial({ color: 0xFF6B35, wireframe: true });
  const whiteMat  = new THREE.MeshBasicMaterial({ color: 0xFFFFFF, wireframe: true });

  const numAtoms = 40;
  const atoms = [];

  for (let i = 0; i < numAtoms; i++) {
    const mat = i % 3 === 0 ? redMat : (i % 3 === 1 ? orangeMat : whiteMat);
    const mesh = new THREE.Mesh(sphereGeo, mat);
    mesh.position.set(
      (Math.random() - 0.5) * 40,
      (Math.random() - 0.5) * 40,
      (Math.random() - 0.5) * 30
    );
    group.add(mesh);
    atoms.push(mesh);
  }

  const lineMat = new THREE.LineBasicMaterial({ color: 0xE8232A, transparent: true, opacity: 0.15 });
  for (let i = 0; i < atoms.length; i++) {
    for (let j = i + 1; j < atoms.length; j++) {
      if (atoms[i].position.distanceTo(atoms[j].position) < 10) {
        const lineGeo = new THREE.BufferGeometry().setFromPoints([
          atoms[i].position,
          atoms[j].position
        ]);
        const line = new THREE.Line(lineGeo, lineMat);
        group.add(line);
      }
    }
  }

  scene.add(group);

  let mouseX = 0, mouseY = 0;
  window.addEventListener('mousemove', (e) => {
    mouseX = (e.clientX / window.innerWidth - 0.5) * 0.5;
    mouseY = (e.clientY / window.innerHeight - 0.5) * 0.5;
  });

  function animate() {
    requestAnimationFrame(animate);
    group.rotation.y += 0.002;
    group.rotation.x += 0.001;

    group.rotation.y += (mouseX - group.rotation.y) * 0.05;
    group.rotation.x += (mouseY - group.rotation.x) * 0.05;

    renderer.render(scene, camera);
  }
  animate();

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
})();

// ── 2. PARTICLE CANVAS ──────────────────────────────────────
(function initParticles() {
  const canvas = document.getElementById('particle-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let W = window.innerWidth, H = window.innerHeight;
  canvas.width  = W;
  canvas.height = H;

  const COLORS = ['rgba(232,35,42,', 'rgba(255,107,53,', 'rgba(200,25,32,'];
  const NUM_PARTICLES = Math.min(80, Math.floor(W * H / 12000));

  const particles = Array.from({ length: NUM_PARTICLES }, () => ({
    x:    Math.random() * W,
    y:    Math.random() * H,
    r:    Math.random() * 1.8 + 0.4,
    dx:   (Math.random() - 0.5) * 0.35,
    dy:   (Math.random() - 0.5) * 0.35,
    col:  COLORS[Math.floor(Math.random() * COLORS.length)],
    a:    Math.random() * 0.5 + 0.1,
  }));

  function connect(p1, p2) {
    const dist = Math.hypot(p1.x - p2.x, p1.y - p2.y);
    if (dist < 140) {
      ctx.strokeStyle = `rgba(232,35,42,${0.08 * (1 - dist / 140)})`;
      ctx.lineWidth   = 0.6;
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();
    }
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    particles.forEach(p => {
      p.x += p.dx; p.y += p.dy;
      if (p.x < 0)  p.x = W;
      if (p.x > W)  p.x = 0;
      if (p.y < 0)  p.y = H;
      if (p.y > H)  p.y = 0;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.col + p.a + ')';
      ctx.fill();
    });

    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        connect(particles[i], particles[j]);
      }
    }
    requestAnimationFrame(draw);
  }
  draw();

  window.addEventListener('resize', () => {
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = W; canvas.height = H;
  });
})();

// ── 3. COA BATCH VERIFICATION DATABASE & ENGINE ────────────
const COA_DATABASE = {
  "2603251": {
    productName: "LEAD STABILIZER G20",
    invoiceNo: "SME26030903",
    exporter: "SINOCHEM MIDDLE EAST CORPORATION",
    buyer: "ENZA TRADE CO. (Alexandria, Egypt)",
    portLoading: "QINGDAO, CHINA",
    portDest: "ALEXANDRIA OLD PORT, EGYPT",
    quantity: "6000 KGS",
    mfgDate: "2026.03.25",
    expDate: "2027.03.24",
    status: "PASS",
    results: [
      { item: "APPEARANCE", spec: "WHITE FLAKE", result: "WHITE FLAKE", eval: "PASS" },
      { item: "METAL CONTENT (BASE ON PbO) %", spec: "22 ± 1.5", result: "22", eval: "PASS" },
      { item: "HEATING LOSS % ≤", spec: "1.0", result: "0.4", eval: "PASS" },
      { item: "CONTENT OF LUBRICATION %", spec: "---", result: "42", eval: "PASS" }
    ]
  },
  "20260314001": {
    productName: "DICAPRYL PHTHALATE (DOP)",
    invoiceNo: "SME26030903",
    exporter: "SINOCHEM MIDDLE EAST CORPORATION",
    buyer: "ENZA TRADE CO. (Alexandria, Egypt)",
    portLoading: "QINGDAO, CHINA",
    portDest: "ALEXANDRIA OLD PORT, EGYPT",
    quantity: "11200 KGS",
    mfgDate: "2026.03.14",
    expDate: "2027.03.13",
    status: "PASS",
    results: [
      { item: "EXTERIOR", spec: "TRANSPARENT OILY LIQUID", result: "CLEAR / NONE", eval: "PASS" },
      { item: "CHROMA (PLATINUM-COBALT) ≤", spec: "30", result: "15", eval: "PASS" },
      { item: "MOISTURE % ≤", spec: "0.1", result: "0.02", eval: "PASS" },
      { item: "ACIDITY (AS PHTHALIC ACID) % ≤", spec: "0.01", result: "0.005", eval: "PASS" },
      { item: "DOP PURITY (W) % ≥", spec: "99.5", result: "99.69", eval: "PASS" },
      { item: "DENSITY (20°C) G/CM3", spec: "0.982 - 0.988", result: "0.984", eval: "PASS" },
      { item: "FLASH POINT (OPEN CUP) °C ≥", spec: "196", result: "200", eval: "PASS" },
      { item: "VOLUME RESISTIVITY x10⁹ Ω*M ≥", spec: "1.0", result: "3.26", eval: "PASS" }
    ]
  }
};

function searchCoa(batchNo) {
  const input = document.getElementById('coa-input');
  if (input) input.value = batchNo;

  const resCard = document.getElementById('coa-result');
  const data = COA_DATABASE[batchNo.trim()];

  if (!data) {
    alert("Batch number not found. Please try '2603251' or '20260314001'.");
    return;
  }

  document.getElementById('coa-product-name').textContent = data.productName;
  document.getElementById('coa-invoice').textContent = `Invoice No: ${data.invoiceNo} | Exporter: ${data.exporter}`;
  document.getElementById('coa-buyer').textContent = data.buyer;
  document.getElementById('coa-port-load').textContent = data.portLoading;
  document.getElementById('coa-port-dest').textContent = data.portDest;
  document.getElementById('coa-qty').textContent = data.quantity;
  document.getElementById('coa-mfg').textContent = data.mfgDate;
  document.getElementById('coa-exp').textContent = data.expDate;

  const tbody = document.getElementById('coa-tbody');
  tbody.innerHTML = '';

  data.results.forEach(r => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><strong>${r.item}</strong></td>
      <td>${r.spec}</td>
      <td><strong>${r.result}</strong></td>
      <td><span class="eval-pass">✓ ${r.eval}</span></td>
    `;
    tbody.appendChild(tr);
  });

  resCard.style.display = 'block';
  resCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

document.getElementById('coa-search-btn')?.addEventListener('click', () => {
  const val = document.getElementById('coa-input').value;
  if (val) searchCoa(val);
});

// ── 4. PRODUCT DETAILS MODAL ───────────────────────────────
const PRODUCTS_DATA = {
  p1: { title: "Lead Stabilizer G20", badge: "Best Seller", desc: "Lead Stabilizer G20 is a high-grade one-pack lead heat stabilizer in white flake form designed for rigid PVC extrusion. Features exceptional heat resistance and lubrication.", specs: { "Form": "White Flake", "PbO Base": "22 ± 1.5%", "Heating Loss": "0.4%", "Lubrication": "42%", "Application": "PVC Pipes & Profiles" } },
  p2: { title: "DOP Plasticizer", badge: "Premium", desc: "Dioctyl Phthalate (DOP) is an ultra-pure primary plasticizer (99.69% purity). Provides high plasticizing efficiency, low volatility, and superb dielectric properties.", specs: { "Purity": "99.69%", "Flash Point": "200°C", "Density": "0.984 g/cm3", "Moisture": "0.02%", "Acidity": "0.005%" } },
  p3: { title: "Ca-Zn Stabilizer", badge: "Non-Toxic", desc: "Eco-friendly Calcium-Zinc heat stabilizer ideal for medical tubing, toys, and non-toxic PVC products. Replaces heavy metal stabilizers without loss of performance.", specs: { "Type": "Lead-Free Ca-Zn", "Appearance": "Powder", "Compatibility": "PVC Resin", "Application": "Flexible PVC" } },
  p4: { title: "Titanium Dioxide (TiO₂)", badge: "Rutile R", desc: "Premium rutile grade TiO₂ with extreme whiteness and opacity. Provides long-term weatherability and UV shielding for exterior plastics and paints.", specs: { "Grade": "Rutile R-218", "Whiteness": "≥ 98%", "TiO₂ Content": "≥ 93%", "Oil Abs.": "≤ 20 g/100g" } },
  p5: { title: "CPE 135A Impact Modifier", badge: "High Toughness", desc: "Chlorinated Polyethylene impact modifier providing superior impact strength at low temperatures for PVC pipe fittings, window profiles, and sheets.", specs: { "Chlorine": "35 ± 2%", "Tensile": "≥ 8.5 MPa", "App. Density": "≥ 0.52 g/ml", "Elongation": "≥ 700%" } },
  p6: { title: "SBS / SEBS Rubber", badge: "Thermoplastic", desc: "Styrene-Butadiene-Styrene block copolymer for modified asphalt, shoe soles, adhesives, and polymer compounding with high elasticity.", specs: { "Styrene %": "30 - 35%", "Structure": "Linear & Radial", "Tensile": "≥ 15 MPa", "Hardness": "65-75 Shore A" } }
};

function openProductModal(id) {
  const modal = document.getElementById('product-modal');
  const data  = PRODUCTS_DATA[id];
  if (!modal || !data) return;

  document.getElementById('modal-title').textContent = data.title;
  document.getElementById('modal-badge').textContent = data.badge;
  document.getElementById('modal-desc').textContent  = data.desc;

  const grid = document.getElementById('modal-specs');
  grid.innerHTML = '';
  for (const [k, v] of Object.entries(data.specs)) {
    const box = document.createElement('div');
    box.className = 'm-spec-box';
    box.innerHTML = `<span>${k}</span><strong>${v}</strong>`;
    grid.appendChild(box);
  }

  modal.classList.add('active');
}

function closeProductModal() {
  document.getElementById('product-modal')?.classList.remove('active');
}

// ── 5. MULTI-LANGUAGE ENGINE (I18N EN / AR) ────────────────
const I18N = {
  en: {
    nav_home: "Home", nav_about: "About", nav_products: "Products", nav_coa: "COA Verification", nav_services: "Services", nav_contact: "Contact", nav_cta: "Get a Quote",
    hero_badge: "Chemical Importer & B2B Distributor", hero_title_1: "Powering Industry With", hero_title_2: "Premium Chemical", hero_title_3: "Raw Materials",
    hero_subtitle: "Enza Trade Co. imports world-class chemical raw materials directly from leading Chinese manufacturers and distributes them to factories and companies across Egypt with guaranteed COA quality.",
    hero_btn_explore: "Explore Products", hero_btn_coa: "Verify COA Batch", stat_products: "Products Imported", stat_years: "Years Experience", stat_clients: "Factories Supplied", scroll: "Scroll",
    about_label: "Import & Distribution", about_title_1: "Egypt's Premier", about_title_2: "Chemical Importer &", about_title_3: "Supply Partner",
    about_c1_title: "Direct Import From China", about_c1_desc: "Direct sourcing and import from top-tier Chinese chemical plants to guarantee purity and market-leading prices.",
    about_c2_title: "COA Verified Quality", about_c2_desc: "Every imported batch includes full lab Certificate of Analysis (COA) documentation and verified specifications.",
    about_c3_title: "Logistics & Delivery", about_c3_desc: "Complete ocean shipping from Qingdao to Alexandria port, customs clearance, and direct factory delivery.",
    about_p1: "Located in the heart of Alexandria — at 15 Mostafa Sabry Street, Ibrahimia — Enza Trade Co. is a premier importer and distributor of industrial chemical raw materials. We connect global chemical manufacturers in China directly with Egyptian factories and industrial plants.",
    about_p2: "We specialize in importing, stocking, and distributing high-purity PVC heat stabilizers, plasticizers, and specialty compounds — providing complete B2B supply chain solutions with full lab quality assurance.",
    feat_1: "Direct import from certified Chinese factories", feat_2: "Complete customs clearance & logistics management", feat_3: "Full COA lab test reports on every shipment", feat_4: "Reliable B2B supply for factories across Egypt", about_btn: "Partner With Us",
    prod_label: "Imported Catalog", prod_title_1: "Premium Imported", prod_title_2: "Chemical Raw Materials", prod_desc: "High-purity raw materials imported from China for plastics, rubber, coatings, and industrial manufacturing.",
    badge_bestseller: "Best Seller", badge_premium: "Premium", badge_new: "New", btn_sample: "Request Sample",
    spec_form: "Form", spec_metal: "Metal Content", spec_heat: "Heating Loss", spec_purity: "Purity", spec_flash: "Flash Point", spec_density: "Density", spec_type: "Type", spec_app: "Application", spec_white: "Whiteness",
    coa_label: "Lab Assurance", coa_title_1: "Batch Quality &", coa_title_2: "COA Verification", coa_desc: "Search or test batch parameters live to verify lab analysis certificates for shipments imported by Enza Trade.",
    coa_btn_verify: "Verify Batch", coa_quick: "Quick Test Batches:", coa_m1: "Importer / Buyer", coa_m2: "Port of Loading", coa_m3: "Port of Destination", coa_m4: "Quantity", coa_m5: "Manufacture Date", coa_m6: "Expiry Date",
    th_item: "Item Tested", th_spec: "Specification Standard", th_res: "Actual Lab Result", th_eval: "Evaluation",
    svc_label: "Our Trade Services", svc_title_1: "Import & Distribution", svc_title_2: "For Factories",
    s1_title: "Lab Testing & COA Verification", s1_desc: "Every imported chemical batch is laboratory tested with complete Certificate of Analysis documentation.",
    s2_title: "Shipping & Customs Clearance", s2_desc: "We manage ocean freight from Chinese ports to Alexandria, handling customs clearance, tariffs, and inland transport.",
    s3_title: "Technical Support", s3_desc: "Our chemical specialists assist Egyptian factories in choosing the optimal imported grades for their production lines.",
    s4_title: "B2B Supply & Packaging", s4_desc: "Flexible order volumes from single pallets to container loads — delivered directly to your factory doors.",
    s5_title: "Direct Import Pricing", s5_desc: "Direct factory procurement in China eliminates middlemen, delivering maximum cost efficiency to Egyptian manufacturers.",
    s6_title: "Market Intelligence", s6_desc: "Stay ahead with our regular market reports on chemical prices, supply trends, and new product availability.",
    why_label: "Why Choose Us", why_t1: "Built on", why_t2: "Trust", why_t3: "Excellence", why_desc: "In chemical importing and distribution, supply chain reliability is everything.",
    w1_h: "Audited Chinese Producers", w1_p: "We import exclusively from vetted, ISO-certified chemical manufacturers in China.",
    w2_h: "Complete Traceability", w2_p: "Every order delivered to your factory includes verified COA documents and batch tracking.",
    w3_h: "Local Market Expertise", w3_p: "Based in Alexandria — we understand local industrial requirements, port logistics, and supply timelines.",
    cnt_label: "Get In Touch", cnt_t1: "Start Your", cnt_t2: "Supply Partnership", cnt_t3: "Today", cnt_desc: "Need high-quality imported chemical raw materials for your factory? Contact our trade team today.",
    ci1_h: "Our Office", ci1_p: "15 Mostafa Sabry Street\nIbrahimia, Alexandria\nEgypt", ci2_h: "Email Us", ci3_h: "Call Us", ci4_h: "Business Hours", ci4_p: "Sun – Thu: 9:00 AM – 6:00 PM\nFri – Sat: Closed",
    fl_name: "Full Name *", fl_comp: "Company / Factory", fl_email: "Email *", fl_phone: "Phone", fl_prod: "Product of Interest", opt_select: "Select a product…", fl_msg: "Requirements & Quantity *", btn_send: "Send Quote Request", msg_sent: "Message sent! Our trade team will contact you within 24 hours.",
    f_quick: "Quick Links", footer_brand: "Egypt's trusted importer and distributor of premium chemical raw materials from China — supplying factories and companies nationwide."
  },
  ar: {
    nav_home: "الرئيسية", nav_about: "من نحن", nav_products: "المنتجات", nav_coa: "التحقق من الشهادات", nav_services: "خدماتنا", nav_contact: "اتصل بنا", nav_cta: "طلب عرض سعر",
    hero_badge: "مستورد وموزع معتمد للخامات الكيميائية", hero_title_1: "ندعم الصناعة المصرية", hero_title_2: "بأجود المواد", hero_title_3: "الخام الكيميائية",
    hero_subtitle: "شركة إنزا تريد تستورد الخامات الكيميائية من أكبر المصانع الصينية وتوزعها مباشرة للشركات والمصانع في مصر بجودة مضمونة بشهادات تحليل COA.",
    hero_btn_explore: "تصفح الخامات المستوردة", hero_btn_coa: "فحص شحنة (COA)", stat_products: "خامة مستوردة", stat_years: "سنوات خبرة", stat_clients: "مصنع نورد له", scroll: "اسحب للأسفل",
    about_label: "الاستيراد والتوزيع التجاري", about_title_1: "شريكك الموثوق لاستيراد", about_title_2: "وتوزيع الكيماويات", about_title_3: "في مصر",
    about_c1_title: "استيراد مباشر من الصين", about_c1_desc: "تعاقدات واستيراد مباشر من كبرى المصانع الصينية لضمان نقاء الخامات وأفضل الأسعار لقطاع الصناعة.",
    about_c2_title: "شهادات جودة معتمدة COA", about_c2_desc: "كل شحنة مستوردة مرفق معها شهادة تحليل مخبري كاملة تضمن مطابقة المواصفات الفنية.",
    about_c3_title: "شحن وتوصيل للمصانع", about_c3_desc: "إدارة كاملة للشحن البحري من الصين حتى الإسكندرية، والتخليص الجمركي والتوصيل لباب مصنعك.",
    about_p1: "تقع شركة إنزا تريد في قلب الإسكندرية (15 شارع مصطفى صبري، الإبراهيمية) وتعمل كشركة استيراد وتوزيع متخصصة في خامات البلاستيك والكيماويات الصناعية. نحن الجسر التجاري المباشر بين مصنعي الكيماويات في الصين والمصانع والشركات المصرية.",
    about_p2: "نحن لا ننتج هذه المواد بل نقوم باستيرادها وتخزينها وتوزيعها للمصانع في مصر (بما في ذلك مثبتات PVC والملدنات والركائز الكيميائية) مع توفير الدعم الفني وشهادات الجودة المعتمدة.",
    feat_1: "استيراد مباشر من مصانع معتمدة في الصين", feat_2: "إدارة الشحن والتخليص الجمركي والتأمين", feat_3: "شهادات تحليل فني ومخبري COA موثقة", feat_4: "توريد وتوزيع مباشر لمصانع الشركات في مصر", about_btn: "تواصل لشراكة توريد",
    prod_label: "كتالوج الخامات المستوردة", prod_title_1: "خامات كيميائية", prod_title_2: "مستوردة عالية النقاء", prod_desc: "خامات كيميائية مستوردة من الصين لصناعات البلاستيك، المطاط، الدهانات والمصانع.",
    badge_bestseller: "الأكثر طلباً", badge_premium: "ممتاز", badge_new: "جديد", btn_sample: "طلب عينة / مواصفات",
    spec_form: "الشكل الظاهري", spec_metal: "محتوى المعادن", spec_heat: "الفقد بالحرارة", spec_purity: "نسبة النقاء", spec_flash: "نقطة الوميض", spec_density: "الكثافة", spec_type: "النوع", spec_app: "الاستخدام", spec_white: "درجة البياض",
    coa_label: "ضمان الجودة مخبرياً", coa_title_1: "التحقق المباشر من", coa_title_2: "شهادات التحليل (COA)", coa_desc: "ابحث برقم التشغيلة (Batch No) لرؤية نتائج الفحص المخبري الحقيقية للشحنات المستوردة لحساب إنزا تريد.",
    coa_btn_verify: "فحص رقم التشغيلة", coa_quick: "تجربة شحنات نموذجية:", coa_m1: "المستورد / المشتري", coa_m2: "ميناء الشحن", coa_m3: "ميناء الوصول", coa_m4: "الكمية", coa_m5: "تاريخ التصنيع", coa_m6: "تاريخ الانتهاء",
    th_item: "عنصر الفحص المخبري", th_spec: "المواصفة القياسية", th_res: "النتيجة الفعلية", th_eval: "التقييم",
    svc_label: "خدمات الاستيراد والتوزيع", svc_title_1: "خدمات توريد متكاملة", svc_title_2: "للمصانع والشركات",
    s1_title: "الفحص وتوفير شهادات COA", s1_desc: "كل تشغيلة كيميائية مستوردة تخضع للفحص المخبري الدقيق مع توفير شهادة التحليل الموثقة.",
    s2_title: "الشحن والتخليص الجمركي", s2_desc: "ندير عمليات الشحن البحري من الموانئ الصينية إلى ميناء الإسكندرية وإنهاء إجراءات التخليص الجمركي والنقل.",
    s3_title: "الدعم الفني للمصانع", s3_desc: "يقدم خبراء الكيمياء لدينا استشارات تقنية لمصانع مصر لاختيار أجود الخامات المستوردة المناسبة لخطوط إنتاجهم.",
    s4_title: "التوريد والتوزيع للمصانع (B2B)", s4_desc: "توريد وتوزيع الكميات المطلوبة من الحاويات والطن للمصانع والشركات بكافة المحافظات.",
    s5_title: "أسعار استيراد تنافسية", s5_desc: "استيراد مباشر من كبرى الشركات الصينية يضمن لك الحصول على أفضل سعر تنافسي بدون وسطاء.",
    s6_title: "تقارير ودراسات السوق", s6_desc: "نحيطكم علماً بأحدث اتجاهات أسعار خامات البلاستيك والكيماويات عالمياً.",
    why_label: "لماذا إنزا تريد", why_t1: "تأسست على", why_t2: "الثقة", why_t3: "والتميز", why_desc: "في مجال استيراد وتوزيع الكيماويات، الموثوقية الشديدة هي أساس الاستمرارية والتطوير.",
    w1_h: "مصانع صينية معتمدة", w1_p: "نستورد حصرياً من مصانع صينية مرخصة ومطابقة للمواصفات الدولية.",
    w2_h: "شفافية وتتبع كامل للتشغيلة", w2_p: "تتضمن كل شحنة نوردها لمصنعك تقارير فحص مخبري موثقة COA مع تتبع دقيق.",
    w3_h: "خبرة استيراد وتوزيع محلية", w3_p: "مقرنا بالإسكندرية يمنحنا الفهم التام لإجراءات الموانئ وااحتياجات القطاع الصناعي في مصر.",
    cnt_label: "تواصل معنا", cnt_t1: "ابدأ شراكة التوريد", cnt_t2: "المباشر", cnt_t3: "اليوم", cnt_desc: "هل تحتاج لطلب توريد خامات كيميائية مستوردة لمصنعك؟ تواصل مع فريق التجارة والاستيراد الآن.",
    ci1_h: "عنوان المكتب الرئيسي", ci1_p: "15 شارع مصطفى صبري\nالإبراهيمية، الإسكندرية\nجمهورية مصر العربية", ci2_h: "البريد الإلكتروني", ci3_h: "الهاتف", ci4_h: "مواعيد العمل", ci4_p: "الأحد – الخميس: 9:00 ص – 6:00 م\nالجمعة – السبت: عطلة أسبوعية",
    fl_name: "الاسم بالكامل *", fl_comp: "اسم الشركة / المصنع", fl_email: "البريد الإلكتروني *", fl_phone: "رقم الهاتف", fl_prod: "الخامة المطلوبة", opt_select: "اختر الخامة…", fl_msg: "تفاصيل الاحتياجات والكمية *", btn_send: "إرسال طلب التوريد", msg_sent: "تم إرسال طلبك بنجاح! وسنتواصل معك خلال 24 ساعة.",
    f_quick: "روابط سريعة", footer_brand: "شركة الاستيراد والتوزيع الموثوقة لخامات البلاستيك والكيماويات في مصر — نستورد من الصين ونورد للمصانع مباشرة."
  }
};

let currentLang = 'en';

function setLanguage(lang) {
  currentLang = lang;
  const root = document.getElementById('html-root');
  root.setAttribute('lang', lang);
  root.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');

  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    if (I18N[lang][key]) {
      el.textContent = I18N[lang][key];
    }
  });

  const langText = document.getElementById('lang-text');
  if (langText) langText.textContent = lang === 'en' ? 'العربية' : 'English';
}

document.getElementById('lang-toggle')?.addEventListener('click', () => {
  setLanguage(currentLang === 'en' ? 'ar' : 'en');
});

// ── Theme Switcher Engine (Light / Dark) ───────────────────
function setTheme(theme) {
  const root = document.documentElement;
  root.setAttribute('data-theme', theme);
  localStorage.setItem('theme', theme);
  const themeIcon = document.getElementById('theme-icon');
  if (themeIcon) {
    themeIcon.textContent = theme === 'light' ? '☀️' : '🌙';
  }
}

document.getElementById('theme-toggle')?.addEventListener('click', () => {
  const current = document.documentElement.getAttribute('data-theme') || 'dark';
  setTheme(current === 'dark' ? 'light' : 'dark');
});

// Load saved theme or default to dark
(function initTheme() {
  const saved = localStorage.getItem('theme') || 'dark';
  setTheme(saved);
})();

// ── 6. NAVBAR SCROLL & INTERACTION ──────────────────────────
(function initNavbar() {
  const nav  = document.getElementById('navbar');
  const ham  = document.getElementById('nav-hamburger');
  const links= document.getElementById('nav-links');
  const navLinks = document.querySelectorAll('.nav-link');

  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 40);
  }, { passive: true });

  if (ham && links) {
    ham.addEventListener('click', () => {
      links.classList.toggle('open');
    });
    links.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => links.classList.remove('open'));
    });
  }

  const sections = document.querySelectorAll('section[id]');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navLinks.forEach(l => l.classList.remove('active'));
        const active = document.querySelector(`.nav-link[href="#${entry.target.id}"]`);
        if (active) active.classList.add('active');
      }
    });
  }, { rootMargin: '-40% 0px -40% 0px' });

  sections.forEach(s => observer.observe(s));
})();

// ── 7. SCROLL REVEAL & COUNTERS ─────────────────────────────
(function initReveal() {
  document.querySelectorAll('.about-card, .product-card, .service-card, .why-item, .info-item, .contact-form').forEach(el => {
    el.classList.add('reveal');
  });

  const revealObs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -60px 0px' });

  document.querySelectorAll('.reveal').forEach(el => revealObs.observe(el));
})();

(function initCounters() {
  const counters = document.querySelectorAll('.stat-number[data-target]');
  if (!counters.length) return;

  function animateCounter(el) {
    const target = parseInt(el.dataset.target, 10);
    const duration = 1800;
    const step = target / (duration / 16);
    let current = 0;
    const timer = setInterval(() => {
      current = Math.min(current + step, target);
      el.textContent = Math.floor(current);
      if (current >= target) {
        el.textContent = target;
        clearInterval(timer);
      }
    }, 16);
  }

  const obs = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        animateCounter(e.target);
        obs.unobserve(e.target);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(c => obs.observe(c));
})();

// ── 8. CARD 3D TILT EFFECT ──────────────────────────────────
(function initTilt() {
  if ('ontouchstart' in window || navigator.maxTouchPoints > 0) return;
  document.querySelectorAll('.product-card, .service-card, .about-card').forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x    = (e.clientX - rect.left) / rect.width  - 0.5;
      const y    = (e.clientY - rect.top)  / rect.height - 0.5;
      card.style.transform = `translateY(-6px) rotateX(${-y * 8}deg) rotateY(${x * 8}deg)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
})();

// ── 9. CURSOR GLOW EFFECT ───────────────────────────────────
(function initCursorGlow() {
  const glow = document.createElement('div');
  glow.style.cssText = `
    position:fixed; pointer-events:none; z-index:9999;
    width:400px; height:400px; border-radius:50%;
    background:radial-gradient(circle, rgba(232,35,42,0.06) 0%, transparent 70%);
    transform:translate(-50%,-50%);
    transition:opacity 0.3s ease;
    top:0; left:0;
  `;
  document.body.appendChild(glow);

  let mx = 0, my = 0, gx = 0, gy = 0;
  document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; });

  function lerp(a, b, t) { return a + (b - a) * t; }
  function animate() {
    gx = lerp(gx, mx, 0.08); gy = lerp(gy, my, 0.08);
    glow.style.left = gx + 'px'; glow.style.top = gy + 'px';
    requestAnimationFrame(animate);
  }
  animate();

  document.addEventListener('mouseleave', () => { glow.style.opacity = '0'; });
  document.addEventListener('mouseenter', () => { glow.style.opacity = '1'; });
})();

// ── 10. CONTACT FORM ────────────────────────────────────────
(function initForm() {
  const form    = document.getElementById('contact-form');
  const success = document.getElementById('form-success');
  const btnText = document.getElementById('form-btn-text');
  const btn     = document.getElementById('form-submit-btn');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    btn.disabled = true;
    btnText.textContent = currentLang === 'ar' ? 'جاري الإرسال…' : 'Sending…';

    setTimeout(() => {
      form.reset();
      btn.disabled = false;
      btnText.textContent = I18N[currentLang].btn_send;
      success.classList.add('visible');
      setTimeout(() => success.classList.remove('visible'), 5000);
    }, 1500);
  });
})();

console.log('%c🔴 Enza Trade Co. — Fully Loaded 3D Rich Edition', 'color:#E8232A; font-size:14px; font-weight:bold;');
