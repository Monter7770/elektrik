/* Вольт 42 — скрипт страницы.
   Собрано из частей 1-7: починены шаблонные строки (Telegram съел обратные
   кавычки), SVG обёрнуты в кавычки, склеен разорванный sumLinesEl. */

/* 1. Mobile Menu */
const burgerBtn = document.getElementById('burgerBtn');
const mobileMenu = document.getElementById('mobileMenu');
if (burgerBtn && mobileMenu) {
  burgerBtn.addEventListener('click', () => mobileMenu.classList.toggle('open'));
  mobileMenu.querySelectorAll('a').forEach((a) =>
    a.addEventListener('click', () => mobileMenu.classList.remove('open'))
  );
}

/* 2. Spotlight Hover Effect on HUD Cards */
document.querySelectorAll('.hud-card').forEach((card) => {
  card.addEventListener('mousemove', (e) => {
    const rect = card.getBoundingClientRect();
    card.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
    card.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
  });
});

/* 3. Animated Circuit Canvas Background */
const canvas = document.getElementById('circuit-canvas');
const ctx = canvas ? canvas.getContext('2d') : null;
let nodes = [];
let pulses = [];

function resizeCanvas() {
  if (!canvas) return;
  canvas.width = canvas.offsetWidth;
  canvas.height = canvas.offsetHeight;
  initCircuit();
}

function initCircuit() {
  nodes = [];
  pulses = [];
  const cols = Math.floor(canvas.width / 110);
  const rows = Math.floor(canvas.height / 110);
  for (let i = 0; i <= cols; i++) {
    for (let j = 0; j <= rows; j++) {
      if (Math.random() > 0.45) {
        nodes.push({
          x: i * 110 + (Math.random() * 24 - 12),
          y: j * 110 + (Math.random() * 24 - 12),
        });
      }
    }
  }
  for (let i = 0; i < 24; i++) spawnPulse();
}

function spawnPulse() {
  if (nodes.length < 2) return;
  const a = nodes[Math.floor(Math.random() * nodes.length)];
  const candidates = nodes.filter((n) => n !== a && Math.hypot(n.x - a.x, n.y - a.y) < 170);
  if (!candidates.length) return;
  const b = candidates[Math.floor(Math.random() * candidates.length)];
  pulses.push({
    ax: a.x,
    ay: a.y,
    bx: b.x,
    by: b.y,
    t: Math.random(),
    speed: 0.008 + Math.random() * 0.015,
    color: Math.random() > 0.25 ? '#00f0ff' : '#ffb800',
  });
}

function drawCircuit() {
  if (!ctx) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = 'rgba(0, 240, 255, 0.09)';
  ctx.lineWidth = 1;
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      const d = Math.hypot(nodes[i].x - nodes[j].x, nodes[i].y - nodes[j].y);
      if (d < 150) {
        ctx.beginPath();
        ctx.moveTo(nodes[i].x, nodes[i].y);
        ctx.lineTo(nodes[j].x, nodes[i].y);
        ctx.lineTo(nodes[j].x, nodes[j].y);
        ctx.stroke();
      }
    }
  }

  ctx.fillStyle = 'rgba(0, 240, 255, 0.28)';
  nodes.forEach((n) => {
    ctx.beginPath();
    ctx.arc(n.x, n.y, 2.2, 0, Math.PI * 2);
    ctx.fill();
  });

  pulses.forEach((p, idx) => {
    p.t += p.speed;
    if (p.t >= 1) {
      pulses.splice(idx, 1);
      spawnPulse();
      return;
    }
    const x = p.t < 0.5 ? p.ax + (p.bx - p.ax) * (p.t * 2) : p.bx;
    const y = p.t < 0.5 ? p.ay : p.ay + (p.by - p.ay) * ((p.t - 0.5) * 2);

    ctx.shadowBlur = 12;
    ctx.shadowColor = p.color;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(x, y, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
  });

  requestAnimationFrame(drawCircuit);
}

if (canvas) {
  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();
  drawCircuit();
}

/* 4. Interactive Engineering Blueprints */
const layers = [
  {
    file: 'DOC_EOM_01_SINGLE_LINE.DWG',
    title: 'Однолинейная расчётная схема щита',
    text: 'Точный подбор номиналов автоматов, УЗО, дифавтоматов и сечения кабеля под каждую группу потребителей. Исключает перегрузки и ложные срабатывания.',
    svg: '<svg viewBox="0 0 600 220" fill="none"><line x1="40" y1="110" x2="560" y2="110" stroke="#00f0ff" stroke-width="2" class="flow-line"/><rect x="60" y="85" width="75" height="50" rx="6" fill="#091529" stroke="#ffb800" stroke-width="2"/><text x="97" y="114" fill="#ffb800" font-family="JetBrains Mono" font-size="11" text-anchor="middle">ВВОД 40A</text><rect x="175" y="85" width="85" height="50" rx="6" fill="#091529" stroke="#00f0ff" stroke-width="2"/><text x="217" y="114" fill="#00f0ff" font-family="JetBrains Mono" font-size="11" text-anchor="middle">РЕЛЕ U</text><line x1="320" y1="110" x2="320" y2="45" stroke="#00f0ff" stroke-width="1.8"/><line x1="320" y1="110" x2="320" y2="175" stroke="#00f0ff" stroke-width="1.8"/><line x1="320" y1="45" x2="490" y2="45" stroke="#00ff9d" stroke-width="1.8" class="flow-line"/><line x1="320" y1="175" x2="490" y2="175" stroke="#ffb800" stroke-width="1.8" class="flow-line"/><rect x="355" y="25" width="95" height="38" rx="5" fill="#091529" stroke="#00ff9d"/><text x="402" y="48" fill="#00ff9d" font-family="JetBrains Mono" font-size="10" text-anchor="middle">УЗО 30mA</text><rect x="355" y="156" width="95" height="38" rx="5" fill="#091529" stroke="#ffb800"/><text x="402" y="179" fill="#ffb800" font-family="JetBrains Mono" font-size="10" text-anchor="middle">ДИФ 16A</text><circle cx="510" cy="45" r="7" fill="#00ff9d"/><circle cx="510" cy="110" r="7" fill="#00f0ff"/><circle cx="510" cy="175" r="7" fill="#ffb800"/></svg>',
  },
  {
    file: 'DOC_EOM_02_CABLE_ROUTES.DWG',
    title: 'План кабельных трасс и привязок',
    text: 'Точные координаты каждой розетки, выключателя и вывода освещения. Вы всегда будете знать, где проходит кабель, чтобы не повредить его при монтаже мебели.',
    svg: '<svg viewBox="0 0 600 220" fill="none"><rect x="70" y="25" width="460" height="170" stroke="rgba(0,240,255,0.45)" stroke-width="2"/><line x1="280" y1="25" x2="280" y2="195" stroke="rgba(0,240,255,0.35)" stroke-width="2"/><path d="M90 110 H240 V55 H480" stroke="#00f0ff" stroke-width="2.2" class="flow-line"/><path d="M90 110 H240 V165 H480" stroke="#ffb800" stroke-width="2.2" class="flow-line"/><rect x="76" y="95" width="28" height="30" fill="#ffb800"/><circle cx="240" cy="110" r="6" fill="#00f0ff"/><circle cx="480" cy="55" r="7" stroke="#00f0ff" stroke-width="2" fill="#050912"/><circle cx="480" cy="165" r="7" stroke="#ffb800" stroke-width="2" fill="#050912"/><text x="155" y="48" fill="#8fa6c2" font-family="JetBrains Mono" font-size="10">ВВГнг-LS 3x2.5</text><text x="345" y="185" fill="#8fa6c2" font-family="JetBrains Mono" font-size="10">ВВГнг-LS 3x1.5</text></svg>',
  },
  {
    file: 'DOC_EOM_03_LOAD_BALANCE.XLSX',
    title: 'Расчёт мощностей и балансировка фаз',
    text: 'Равномерное распределение нагрузок по фазам L1 / L2 / L3 для 3-фазных вводов. Исключает перекос фаз и отключение вводного автомата.',
    svg: '<svg viewBox="0 0 600 220" fill="none"><text x="80" y="58" fill="#00f0ff" font-family="JetBrains Mono" font-size="12">L1: 4.8 кВт</text><rect x="190" y="42" width="320" height="22" rx="4" fill="#0b1528" stroke="rgba(0,240,255,0.3)"/><rect x="190" y="42" width="235" height="22" rx="4" fill="#00f0ff"/><text x="80" y="114" fill="#ffb800" font-family="JetBrains Mono" font-size="12">L2: 4.6 кВт</text><rect x="190" y="98" width="320" height="22" rx="4" fill="#0b1528" stroke="rgba(255,184,0,0.3)"/><rect x="190" y="98" width="225" height="22" rx="4" fill="#ffb800"/><text x="80" y="170" fill="#00ff9d" font-family="JetBrains Mono" font-size="12">L3: 4.9 кВт</text><rect x="190" y="154" width="320" height="22" rx="4" fill="#0b1528" stroke="rgba(0,255,157,0.3)"/><rect x="190" y="154" width="242" height="22" rx="4" fill="#00ff9d"/></svg>',
  },
  {
    file: 'DOC_EOM_04_AUTOMATION.JSON',
    title: 'Сценарии автоматизации и Умный дом',
    text: 'Проектирование слаботочных шин, датчиков протечки, мастер-выключателей и контроллеров для надежного управления без сбоев Wi-Fi.',
    svg: '<svg viewBox="0 0 600 220" fill="none"><rect x="235" y="75" width="130" height="70" rx="8" fill="#091529" stroke="#00f0ff" stroke-width="2"/><text x="300" y="106" fill="#00f0ff" font-family="JetBrains Mono" font-size="11" text-anchor="middle">PLC CONTROLLER</text><text x="300" y="124" fill="#00ff9d" font-family="JetBrains Mono" font-size="10" text-anchor="middle">RS-485 / MODBUS</text><line x1="115" y1="55" x2="235" y2="95" stroke="#00f0ff" stroke-width="1.8" class="flow-line"/><line x1="115" y1="165" x2="235" y2="125" stroke="#ffb800" stroke-width="1.8" class="flow-line"/><line x1="365" y1="95" x2="485" y2="55" stroke="#00ff9d" stroke-width="1.8" class="flow-line"/><line x1="365" y1="125" x2="485" y2="165" stroke="#00f0ff" stroke-width="1.8" class="flow-line"/><circle cx="105" cy="55" r="14" fill="#091529" stroke="#00f0ff"/><circle cx="105" cy="165" r="14" fill="#091529" stroke="#ffb800"/><circle cx="495" cy="55" r="14" fill="#091529" stroke="#00ff9d"/><circle cx="495" cy="165" r="14" fill="#091529" stroke="#00f0ff"/></svg>',
  },
];

const engTabs = document.querySelectorAll('.eng-tab');

function renderLayer(idx) {
  const l = layers[idx];
  if (!l) return;
  document.getElementById('engFile').textContent = l.file;
  document.getElementById('engTitle').textContent = l.title;
  document.getElementById('engText').textContent = l.text;
  document.getElementById('blueprintStage').innerHTML = l.svg;
}

engTabs.forEach((tab) => {
  tab.addEventListener('click', () => {
    engTabs.forEach((t) => t.classList.remove('active'));
    tab.classList.add('active');
    renderLayer(Number(tab.dataset.layer));
  });
});

if (engTabs.length) renderLayer(0);

/* 5. Calculator Logic + Smooth Number Animation */
let currentObj = { type: 'apartment', rate: 980, name: 'Квартира' };
let displayedPrice = 73500;
let animFrame = null;

const areaRange = document.getElementById('areaRange');
const areaVal = document.getElementById('areaVal');
const totalPriceEl = document.getElementById('totalPrice');
const sumTypeEl = document.getElementById('sumType');
const sumDaysEl = document.getElementById('sumDays');
const sumPowerEl = document.getElementById('sumPower');
const sumLinesEl = document.getElementById('sumLines');
const selectedTypeLabel = document.getElementById('selectedTypeLabel');
const sumWorksEl = document.getElementById('sumWorks');
const sumMaterialsEl = document.getElementById('sumMaterials');

function animatePrice(target) {
  if (!totalPriceEl) return;
  if (animFrame) cancelAnimationFrame(animFrame);
  const start = displayedPrice;
  const diff = target - start;
  const startTime = performance.now();
  const duration = 320;

  function step(now) {
    const progress = Math.min((now - startTime) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    displayedPrice = Math.round(start + diff * eased);
    totalPriceEl.textContent = displayedPrice.toLocaleString('ru-RU') + ' ₽';
    if (progress < 1) animFrame = requestAnimationFrame(step);
  }
  animFrame = requestAnimationFrame(step);
}

// ── Материалы: ориентировочные розничные цены, ₽ ────────────────────────
// Меняются в одном месте. Точные суммы фиксируются по факту закупки.
const MATERIAL_PRICES = {
  cable25: 110,     // ВВГнг-LS 3x2.5, ₽/м
  cable15: 70,      // ВВГнг-LS 3x1.5, ₽/м
  conduit: 25,      // гофра ПВХ 20 мм, ₽/м
  backbox: 60,      // подрозетник, ₽/шт
  breaker: 400,     // автомат 1P, ₽/шт
  rcd: 1700,        // УЗО 40А/30мА, ₽/шт
  panel: 2300,      // щит 24 модуля, ₽/шт
  clip: 2.5,        // клипса, ₽/шт
};

function estimateMaterials(area, type, lines) {
  if (type === 'shield') {
    const breakers = Math.max(6, lines);
    return {
      items: [
        ['автоматы', breakers, MATERIAL_PRICES.breaker],
        ['УЗО', 2, MATERIAL_PRICES.rcd],
        ['щит', 1, MATERIAL_PRICES.panel],
      ],
      total: breakers * MATERIAL_PRICES.breaker + 2 * MATERIAL_PRICES.rcd + MATERIAL_PRICES.panel,
    };
  }
  const perM2 = type === 'house' ? 4.0 : type === 'commercial' ? 3.2 : 3.0;
  const c25 = Math.round(area * perM2);
  const c15 = Math.round(area * 1.6);
  const conduit = Math.round((c25 + c15) * 0.55);
  const backboxes = Math.round(lines * 1.2);
  const breakers = lines;
  const rcd = type === 'house' ? 3 : 2;
  const clips = Math.round((c25 + c15) / 0.5);
  const items = [
    ['кабель 3x2.5', c25, MATERIAL_PRICES.cable25],
    ['кабель 3x1.5', c15, MATERIAL_PRICES.cable15],
    ['гофра', conduit, MATERIAL_PRICES.conduit],
    ['подрозетники', backboxes, MATERIAL_PRICES.backbox],
    ['автоматы', breakers, MATERIAL_PRICES.breaker],
    ['УЗО', rcd, MATERIAL_PRICES.rcd],
    ['щит', 1, MATERIAL_PRICES.panel],
    ['клипсы', clips, MATERIAL_PRICES.clip],
  ];
  return { items, total: Math.round(items.reduce((s, [, q, p]) => s + q * p, 0)) };
}

function calculate() {
  if (!areaRange) return { total: 0, area: 0, days: 0, power: 0, lines: 0 };

  const area = Number(areaRange.value);
  areaVal.textContent = area;

  const base = currentObj.type === 'shield' ? 8400 + area * 84 : area * currentObj.rate;
  let extraCost = 0;
  let extraDays = 0;
  let extraKw = 0;

  const activeBreakers = document.querySelectorAll('.breaker-item.on');
  activeBreakers.forEach((item) => {
    extraCost += Number(item.dataset.cost);
    extraDays += Number(item.dataset.days);
    extraKw += Number(item.dataset.kw);
  });

  const works = Math.round(base + extraCost);
  const baseDays = currentObj.type === 'shield' ? 1 : Math.max(2, Math.round(area / 22));
  const days = baseDays + extraDays;
  const power = (Math.max(7, area * 0.14) + extraKw).toFixed(1);
  const lines = Math.max(8, Math.round(area / 5.5) + activeBreakers.length * 2);

  const mats = estimateMaterials(area, currentObj.type, lines);
  const total = works + mats.total;

  animatePrice(total);
  sumTypeEl.textContent = `${currentObj.name}, ${area} м²`;
  sumDaysEl.textContent = `~${days} дн.`;
  sumPowerEl.textContent = `${power} кВт`;
  sumLinesEl.textContent = `${lines} линий`;
  if (sumWorksEl) sumWorksEl.textContent = works.toLocaleString('ru-RU') + ' ₽';
  if (sumMaterialsEl) sumMaterialsEl.textContent = mats.total.toLocaleString('ru-RU') + ' ₽';
  if (selectedTypeLabel) selectedTypeLabel.textContent = currentObj.name.toUpperCase();

  return { total, works, materials: mats.total, area, days, power, lines };
}

document.querySelectorAll('.obj-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.obj-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    currentObj = {
      type: btn.dataset.type,
      rate: Number(btn.dataset.rate),
      name: btn.dataset.name,
    };
    calculate();
  });
});

if (areaRange) areaRange.addEventListener('input', calculate);

document.querySelectorAll('.breaker-item').forEach((item) => {
  item.addEventListener('click', () => {
    item.classList.toggle('on');
    calculate();
  });
});

function selectAndScroll(type) {
  const btn = document.querySelector(`.obj-btn[data-type="${type}"]`);
  if (btn) btn.click();
  const target = document.getElementById('calculator');
  if (target) target.scrollIntoView({ behavior: 'smooth' });
}

calculate();

/* 6. Modal & Forms */
const modalBackdrop = document.getElementById('modalBackdrop');
const modalTitle = document.getElementById('modalTitle');
const modalSummary = document.getElementById('modalSummary');
const modalStatus = document.getElementById('modalStatus');

function openModal(title, summaryText = '') {
  if (!modalBackdrop) return;
  modalTitle.textContent = title;
  if (modalStatus) modalStatus.style.display = 'none';
  if (summaryText) {
    modalSummary.textContent = summaryText;
    modalSummary.style.display = 'block';
  } else {
    modalSummary.style.display = 'none';
  }
  modalBackdrop.classList.add('open');
}

function openCalcModal() {
  const res = calculate();
  const opts =
    Array.from(document.querySelectorAll('.breaker-item.on strong'))
      .map((el) => el.textContent)
      .join(', ') || 'Базовый пакет';
  const summary =
    `Объект: ${currentObj.name} (${res.area} м²)\n` +
    `Опции: ${opts}\n` +
    `Работы: ${res.works.toLocaleString('ru-RU')} ₽ · материалы (ориентир): ${res.materials.toLocaleString('ru-RU')} ₽\n` +
    `Предварительно: ${res.total.toLocaleString('ru-RU')} ₽ | Срок: ~${res.days} дн. | ${res.power} кВт`;
  openModal('Точная смета по вашему расчету', summary);
}

function closeModal() {
  if (modalBackdrop) modalBackdrop.classList.remove('open');
}

if (modalBackdrop) {
  modalBackdrop.addEventListener('click', (e) => {
    if (e.target === modalBackdrop) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });
}

// ── заявки уходят в Telegram ─────────────────────────────────────────────
// Логин владельца в Telegram (без @). Если пусто — используется ссылка по номеру.
const TG_USER = '';
const TG_PHONE = '+79956992402';

function tgTarget() {
  return TG_USER ? 'https://t.me/' + TG_USER : 'https://t.me/' + TG_PHONE;
}

function buildLead(form, service) {
  const get = (id) => (document.getElementById(id) || {}).value || '';
  const parts = [
    'Заявка с сайта Вольт 42',
    service ? 'Услуга: ' + service : '',
    get('cName') || get('mName') ? 'Имя: ' + (get('cName') || get('mName')) : '',
    get('cPhone') || get('mPhone') ? 'Телефон: ' + (get('cPhone') || get('mPhone')) : '',
    get('cMsg') ? 'Сообщение: ' + get('cMsg') : '',
    'Страница: ' + location.href
  ];
  return parts.filter(Boolean).join('\n');
}

function sendToTelegram(text) {
  const url = tgTarget() + '?text=' + encodeURIComponent(text);
  window.open(url, '_blank', 'noopener');
}

const modalForm = document.getElementById('modalForm');
if (modalForm) {
  modalForm.addEventListener('submit', (e) => {
    e.preventDefault();
    sendToTelegram(buildLead(modalForm, modalForm.dataset.service || ''));
    if (modalStatus) modalStatus.style.display = 'block';
    e.target.reset();
    setTimeout(closeModal, 2000);
  });
}

const contactForm = document.getElementById('contactForm');
if (contactForm) {
  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    sendToTelegram(buildLead(contactForm, ''));
    const status = document.getElementById('contactStatus');
    if (status) status.style.display = 'block';
    e.target.reset();
  });
}
