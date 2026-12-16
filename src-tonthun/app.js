{
const KEY = 'educo-cost-v1', RKEY = 'educo-cost-rec-v1';
const clone = o => JSON.parse(JSON.stringify(o));
const N = v => { const x = parseFloat(String(v ?? '').replace(/,/g, '')); return isFinite(x) ? x : 0; };
const has = v => v !== '' && v != null && isFinite(parseFloat(String(v).replace(/,/g, '')));
const fm = (x, d = 2) => isFinite(x) ? (Math.abs(x) < .5 * 10 ** -d ? 0 : x).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }) : '-';
const fu = x => isFinite(x) ? (+x).toLocaleString('en-US', { maximumFractionDigits: 2 }) : '-';
const B = (x, d = 2) => fm(x, d) + ' บาท';
const MV = x => x === '' || x == null ? '' : fu(N(x));
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const $ = id => document.getElementById(id);
let seq = Date.now() % 100000;
const uid = () => 'i' + (seq++).toString(36);

/* ---------- units ---------- */
const UNITS = { 'กรัม': ['m', .001], 'ขีด': ['m', .1], 'กก.': ['m', 1], 'มล.': ['v', .001], 'ลิตร': ['v', 1], 'ซม.': ['l', .01], 'เมตร': ['l', 1], 'หลา': ['l', .9144] };
const UNIT_LIST = ['กก.', 'กรัม', 'ขีด', 'ลิตร', 'มล.', 'เมตร', 'ซม.', 'หลา', 'ชิ้น', 'ฟอง', 'ใบ', 'แพ็ก', 'ถุง', 'กล่อง', 'ขวด', 'ม้วน', 'แผ่น', 'ไม้'];
const conv = (q, from, to) => { if (from === to) return q; const a = UNITS[from], b = UNITS[to]; if (a && b && a[0] === b[0]) return q * a[1] / b[1]; return q; };
const compat = u => UNITS[u] ? Object.keys(UNITS).filter(k => UNITS[k][0] === UNITS[u][0]) : [u];
const kgOf = (q, u, kgPer) => UNITS[u] && UNITS[u][0] === 'm' ? q * UNITS[u][1] : q * N(kgPer);

/* ---------- examples ---------- */
const lot = (n, q, amt, beg = false) => ({ n, q, amt, beg });
const mat = (name, dept, buyU, lots, use, useU, add = { type: 'start', pts: [] }, kg = '') => ({ id: uid(), name, dept, buyU, useU: useU || buyU, lots, use, add, kg });
const lab = (o) => Object.assign({ id: uid(), name: '', dept: '', kind: 'd', plan: 'hour', hours: '', rate: '', pieces: '', prate: '', days: '', minDay: '', excess: '', bonus: '', otRate: '', ot: [], ss: true }, o);
const blankWip = () => ({ u: '', pr: '', ov: {}, cost: {} });
const dpt = (o) => Object.assign({ id: uid(), name: '', unit: 'ชิ้น', cx: 1, cy: 1, started: '', incOn: false, inc: '', mh: '', bw: blankWip(), ew: blankWip(), sp: { mode: 'pct', total: '', pct: '', ns: '', abn: '', ip: 100, salvage: '' } }, o);

function exSimple() {
  const d = dpt({ name: 'ทำคุกกี้ (ผสม อบ บรรจุ)', unit: 'กล่อง', started: 104 });
  d.sp = { mode: 'pct', total: 4, pct: 3, ns: '', abn: '', ip: 100, salvage: 20 };
  return {
    v: 1, ex: 'simple', name: 'คุกกี้ช็อกชิปเนยสด กล่อง 12 ชิ้น', mode: 'batch', method: 'avg', round: 'book', nsMethod: 'compute',
    depts: [d],
    mats: [
      mat('แป้งสาลีอเนกประสงค์', d.id, 'กก.', [lot('ยกมาจากรอบก่อน', 5, 175, true), lot('ซื้อ 3 ธ.ค.', 10, 380)], 8),
      mat('เนยสด', d.id, 'กก.', [lot('ยกมาจากรอบก่อน', 2, 640, true), lot('ซื้อ 3 ธ.ค.', 5, 1750)], 6),
      mat('น้ำตาลทรายแดง', d.id, 'กก.', [lot('ซื้อ 3 ธ.ค.', 5, 150)], 3500, 'กรัม'),
      mat('ไข่ไก่', d.id, 'ฟอง', [lot('ซื้อ 3 ธ.ค.', 60, 270)], 40),
      mat('ช็อกโกแลตชิป', d.id, 'กก.', [lot('ซื้อ 3 ธ.ค.', 6, 2700)], 5.5),
      mat('กล่องพร้อมสติกเกอร์', d.id, 'ใบ', [lot('ซื้อ 3 ธ.ค.', 150, 3300)], 104, 'ใบ', { type: 'end', pts: [] })
    ],
    freight: { amt: 120, by: 'value' },
    labor: [lab({ name: 'ผู้ช่วยในครัว', dept: d.id, plan: 'hour', hours: 8, rate: 50, ss: true })],
    ssRate: 5, ssCap: 875,
    own: { hours: 10, rate: 100, dept: d.id },
    oh: { mode: 'plant', plant: { basis: 'mh', normal: 120 }, per: {}, items: [
      { id: uid(), name: 'ค่าเช่าครัว', amt: 6000, dept: '' }, { id: uid(), name: 'ค่าไฟ', amt: 2500, dept: '' },
      { id: uid(), name: 'ค่าแก๊ส', amt: 1500, dept: '' }, { id: uid(), name: 'ค่าเสื่อมราคาเตาอบและอุปกรณ์', amt: 2000, dept: '' }] },
    mh: { [d.id]: 10 },
    scrap: { amt: '', how: 'reduce', dept: d.id }, rework: { amt: '', cause: 'normal', dept: d.id },
    job: { name: '', qty: '', ns: '', abn: '', salvage: '', spMethod: 'moh' },
    joint: { on: false, method: 'sales', byHow: 'deduct', items: [] }
  };
}
function exFull() {
  const d1 = dpt({ name: 'ผสมแป้ง', unit: 'กก.', started: 200 });
  const d2 = dpt({ name: 'ใส่ช็อกชิปและอัลมอนด์', unit: 'กก.', incOn: true, inc: 50 });
  const d3 = dpt({ name: 'ปั้นและอบ', unit: 'ชิ้น', cx: 1, cy: 50 });
  const d4 = dpt({ name: 'บรรจุกล่อง', unit: 'กล่อง', cx: 12, cy: 1 });
  d1.ew = { u: 10, pr: 50, ov: {}, cost: {} };
  d2.bw = { u: 20, pr: 40, ov: {}, cost: { trin: 1720, dl: 60, moh: 70 } }; d2.ew = { u: 30, pr: 50, ov: {}, cost: {} };
  d2.bw.cost['dm:start'] = 3200;
  d3.bw = { u: 600, pr: 60, ov: {}, cost: { trin: 2460, dl: 290, moh: 520 } }; d3.ew = { u: 500, pr: 30, ov: {}, cost: {} };
  d3.sp = { mode: 'pct', total: 332, pct: 2.5, ns: '', abn: '', ip: 100, salvage: 1 };
  d4.bw = { u: 40, pr: 50, ov: {}, cost: { trin: 2010, dl: 60, moh: 20 } }; d4.ew = { u: 30, pr: 50, ov: {}, cost: {} };
  d4.bw.cost['dm:start'] = 520;
  const S = exSimple();
  Object.assign(S, { ex: 'full', name: 'คุกกี้ช็อกชิปเนยสด กล่อง 12 ชิ้น (ผลิตทั้งเดือน)', mode: 'process', method: 'fifo', depts: [d1, d2, d3, d4] });
  S.mats = [
    mat('แป้งสาลีอเนกประสงค์', d1.id, 'กก.', [lot('ยกมาจากเดือนก่อน', 20, 700, true), lot('ซื้อ 2 ธ.ค.', 50, 1900), lot('ซื้อ 16 ธ.ค.', 30, 1170)], 95),
    mat('เนยสด', d1.id, 'กก.', [lot('ยกมาจากเดือนก่อน', 10, 3200, true), lot('ซื้อ 2 ธ.ค.', 40, 14000), lot('ซื้อ 16 ธ.ค.', 25, 9250)], 45),
    mat('น้ำตาลทรายแดง', d1.id, 'กก.', [lot('ซื้อ 2 ธ.ค.', 50, 1500)], 40),
    mat('ไข่ไก่', d1.id, 'ฟอง', [lot('ซื้อทั้งเดือน', 600, 2700)], 500, 'ฟอง', { type: 'start', pts: [] }, .06),
    mat('ช็อกโกแลตชิป', d2.id, 'กก.', [lot('ยกมาจากเดือนก่อน', 5, 2150, true), lot('ซื้อ 2 ธ.ค.', 30, 13200)], 25),
    mat('อัลมอนด์อบ', d2.id, 'กก.', [lot('ซื้อ 2 ธ.ค.', 20, 7600)], 8),
    mat('กล่อง', d4.id, 'ใบ', [lot('ยกมาจากเดือนก่อน', 100, 950, true), lot('ซื้อ 5 ธ.ค.', 900, 9000)], 950),
    mat('สติกเกอร์ปิดกล่อง', d4.id, 'แผ่น', [lot('ซื้อ 5 ธ.ค.', 1000, 1000)], 950, 'แผ่น', { type: 'end', pts: [] })
  ];
  S.freight = { amt: 1500, by: 'value' };
  S.labor = [
    lab({ name: 'คนผสมแป้ง', dept: d1.id, plan: 'hour', hours: 88, rate: 50 }),
    lab({ name: 'คนผสมไส้', dept: d2.id, plan: 'hour', hours: 44, rate: 50 }),
    lab({ name: 'คนอบ', dept: d3.id, plan: 'hour', hours: 160, rate: 55, otRate: 55, ot: [{ h: 10, mult: 1.5, cause: 'gen' }, { h: 4, mult: 3, cause: 'err' }] }),
    lab({ name: 'คนแพ็ก', dept: d4.id, plan: 'mod', days: 20, minDay: 330, excess: 300, bonus: 2, hours: 160 }),
    lab({ name: 'คนล้างอุปกรณ์', dept: d3.id, kind: 'i', plan: 'hour', hours: 44, rate: 45 })
  ];
  S.own = { hours: 60, rate: 100, dept: d3.id };
  S.oh = { mode: 'dept', plant: { basis: 'mh', normal: 200 }, per: { [d1.id]: { basis: 'mh', normal: 50 }, [d2.id]: { basis: 'dlh', normal: 40 }, [d3.id]: { basis: 'mh', normal: 180 }, [d4.id]: { basis: 'units', normal: 1000 } }, items: [
    { id: uid(), name: 'ค่าไฟเครื่องผสม', amt: 1500, dept: d1.id }, { id: uid(), name: 'ค่าเสื่อมเครื่องผสม', amt: 1000, dept: d1.id },
    { id: uid(), name: 'ค่าเช่าพื้นที่ส่วนใส่ไส้', amt: 1200, dept: d2.id },
    { id: uid(), name: 'ค่าเช่าครัว', amt: 6000, dept: d3.id }, { id: uid(), name: 'ค่าแก๊สและไฟเตาอบ', amt: 4000, dept: d3.id }, { id: uid(), name: 'ค่าเสื่อมเตาอบ', amt: 2000, dept: d3.id },
    { id: uid(), name: 'ค่าเช่าพื้นที่แพ็ก', amt: 1500, dept: d4.id }] };
  S.mh = { [d1.id]: 48, [d3.id]: 170 };
    S.scrap = { amt: 300, how: 'reduce', dept: d3.id }; S.rework = { amt: 250, cause: 'normal', dept: d4.id };
  return S;
}
function exJoint() {
  const S = exSimple();
  S.ex = 'joint'; S.name = 'คุกกี้อบรอบเดียว ได้ชิ้นสวย ไซส์มินิ และเศษคุกกี้';
  S.depts[0].unit = 'ชิ้น'; S.depts[0].name = 'ผสมและอบ'; S.depts[0].started = 1300;
  S.depts[0].sp = { mode: 'pct', total: 20, pct: 2, ns: '', abn: '', ip: 100, salvage: '' };
  S.mats = S.mats.filter(m => !/กล่อง/.test(m.name));
  S.joint = { on: true, method: 'nrv', byHow: 'deduct', items: [
    { id: uid(), name: 'คุกกี้ชิ้นสวย (ขายกล่อง 12 ชิ้น)', qty: 1000, unit: 'ชิ้น', price: 15, further: 1800, by: false },
    { id: uid(), name: 'คุกกี้ไซส์มินิ (ขายถุง)', qty: 200, unit: 'ชิ้น', price: 6, further: 150, by: false },
    { id: uid(), name: 'เศษคุกกี้ (ขายเป็นท็อปปิ้ง)', qty: 80, unit: 'ชิ้น', price: 2, further: 0, by: true }] };
  return S;
}
function exJob() {
  const S = exSimple();
  const d1 = dpt({ name: 'อบคุกกี้', unit: 'กล่อง' }), d2 = dpt({ name: 'พิมพ์โลโก้และแพ็ก', unit: 'กล่อง' });
  Object.assign(S, { ex: 'job', mode: 'job', name: 'ของชำร่วยงานแต่งงาน คุกกี้ 300 กล่อง พิมพ์โลโก้', depts: [d1, d2] });
  S.job = { name: 'งานแต่งคุณเอ 14 ก.พ.', qty: 310, ns: 6, abn: 4, salvage: 25, spMethod: 'moh' };
  S.mats = [
    mat('แป้งสาลีอเนกประสงค์', d1.id, 'กก.', [lot('ซื้อสำหรับงานนี้', 25, 950)], 24),
    mat('เนยสด', d1.id, 'กก.', [lot('ยกมาจากรอบก่อน', 2, 640, true), lot('ซื้อสำหรับงานนี้', 15, 5250)], 15),
    mat('น้ำตาลทรายแดง', d1.id, 'กก.', [lot('ซื้อสำหรับงานนี้', 10, 300)], 10),
    mat('ไข่ไก่', d1.id, 'ฟอง', [lot('ซื้อสำหรับงานนี้', 150, 675)], 125),
    mat('ช็อกโกแลตชิป', d1.id, 'กก.', [lot('ซื้อสำหรับงานนี้', 12, 5400)], 12),
    mat('กล่องพิมพ์ชื่อบ่าวสาว', d2.id, 'ใบ', [lot('สั่งพิมพ์', 310, 7750)], 310),
    mat('ริบบิ้นและการ์ดขอบคุณ', d2.id, 'ชุด', [lot('ซื้อ', 310, 1550)], 310)
  ];
  S.freight = { amt: 300, by: 'value' };
  S.labor = [lab({ name: 'ผู้ช่วยในครัว', dept: d1.id, plan: 'hour', hours: 24, rate: 50, otRate: 50, ot: [{ h: 6, mult: 1.5, cause: 'job' }] }),
    lab({ name: 'คนแพ็ก (จ้างรายกล่อง)', dept: d2.id, plan: 'piece', pieces: 310, prate: 5, hours: 20, ss: false })];
  S.own = { hours: 20, rate: 100, dept: d1.id };
  S.oh = { mode: 'dept', plant: { basis: 'mh', normal: 120 }, per: { [d1.id]: { basis: 'mh', normal: 120 }, [d2.id]: { basis: 'dl', normal: 8000 } }, items: [
    { id: uid(), name: 'ค่าเช่าครัว ค่าไฟ ค่าแก๊ส ค่าเสื่อมเตา', amt: 12000, dept: d1.id }, { id: uid(), name: 'ค่าเสื่อมเครื่องพิมพ์และโต๊ะแพ็ก', amt: 1200, dept: d2.id }] };
  S.mh = { [d1.id]: 30 };
  S.rework = { amt: 180, cause: 'job', dept: d2.id };
  return S;
}
const EXAMPLES = { simple: ['ตัวอย่างแบบง่าย (ผลิตเป็นรอบ ขั้นตอนเดียว)', exSimple], full: ['ตัวอย่างแบบละเอียด (ผลิตทั้งเดือน 4 ขั้นตอน มีของค้าง หน่วยเพิ่ม ของเสีย)', exFull], joint: ['ตัวอย่างผลิตรอบเดียวได้หลายอย่าง (ผลิตภัณฑ์ร่วม)', exJoint], job: ['ตัวอย่างงานสั่งทำ (ของชำร่วย 300 กล่อง)', exJob] };

function blankState() {
  const d = dpt({ name: 'ขั้นตอนที่ 1', unit: 'ชิ้น' });
  return { v: 1, ex: '', name: '', mode: 'batch', method: 'avg', round: 'book', nsMethod: 'compute', depts: [d], mats: [mat('', d.id, 'กก.', [lot('', '', '')], '')],
    freight: { amt: '', by: 'value' }, labor: [lab({ dept: d.id })], ssRate: 5, ssCap: 875, own: { hours: '', rate: '', dept: d.id },
    oh: { mode: 'plant', plant: { basis: 'units', normal: '' }, per: {}, items: [{ id: uid(), name: '', amt: '', dept: '' }] }, mh: {},
    scrap: { amt: '', how: 'reduce', dept: d.id }, rework: { amt: '', cause: 'normal', dept: d.id },
    job: { name: '', qty: '', ns: '', abn: '', salvage: '', spMethod: 'moh' }, joint: { on: false, method: 'sales', byHow: 'deduct', items: [] } };
}

let S;
try { const v = JSON.parse(localStorage.getItem(KEY)); if (v && v.v === 1 && v.depts) S = v; } catch (e) {}
if (!S) S = exSimple();
let TAB = 0, M = null, M0 = null, REPOWN = true;
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

/* ---------- compute ---------- */
const BASES = { units: ['จำนวนหน่วยที่ผลิตเสร็จ', 'หน่วย', 'บาท ต่อหน่วย'], dm: ['ต้นทุนวัตถุดิบทางตรง', 'บาท', '% ของวัตถุดิบทางตรง'], dl: ['ค่าแรงงานทางตรง', 'บาท', '% ของค่าแรงงานทางตรง'], dlh: ['ชั่วโมงแรงงานทางตรง', 'ชั่วโมง', 'บาท ต่อชั่วโมงแรงงาน'], mh: ['ชั่วโมงเครื่องจักรหรือเตา', 'ชั่วโมง', 'บาท ต่อชั่วโมงเครื่อง'] };
const ADD_T = { start: 'ใส่ตอนเริ่ม', grad: 'ทยอยใส่ตามงาน', end: 'ใส่ตอนท้าย', pts: 'ใส่หลายจุด' };
const sig = a => a.type === 'pts' ? 'pts:' + (a.pts || []).map(p => N(p.p) + '@' + N(p.at)).join(',') : a.type;
const sigLabel = a => a.type === 'pts' ? 'ใส่หลายจุด (' + (a.pts || []).map(p => fu(N(p.p)) + '% ตอน ' + fu(N(p.at)) + '%').join(' / ') + ')' : ADD_T[a.type];
function pctAt(a, pr) {
  pr = N(pr);
  if (a.type === 'start') return 100;
  if (a.type === 'end') return pr >= 100 ? 100 : 0;
  if (a.type === 'grad') return Math.min(100, pr);
  return Math.min(100, (a.pts || []).reduce((s, p) => s + (N(p.at) <= pr + 1e-9 ? N(p.p) : 0), 0));
}
const isJob = () => S.mode === 'job';
const isProc = () => S.mode === 'process';

function valueMats(method) {
  const out = {};
  const purch = []; // lots receiving freight
  for (const m of S.mats) m.lots.forEach((l, i) => { if (!l.beg && N(l.q) > 0) purch.push({ m, l, i }); });
  const by = S.freight.by, F = N(S.freight.amt);
  const base = x => by === 'weight' ? kgOf(N(x.l.q), x.m.buyU, x.m.kg) : N(x.l.amt);
  const tb = purch.reduce((s, x) => s + base(x), 0);
  const fr = new Map(); for (const x of purch) fr.set(x.l, tb ? F * base(x) / tb : 0);
  for (const m of S.mats) {
    const lots = m.lots.map(l => ({ q: N(l.q), amt: N(l.amt) + (fr.get(l) || 0), fr: fr.get(l) || 0, n: l.n }));
    const useBuy = conv(N(m.use), m.useU, m.buyU);
    const r = ENG.material(lots, useBuy, method);
    r.lots = lots; r.useBuy = useBuy; r.freight = lots.reduce((s, l) => s + l.fr, 0);
    out[m.id] = r;
  }
  out._fb = tb; out._F = F;
  return out;
}

function laborLines() {
  return S.labor.map(l => {
    const r = { id: l.id, l };
    if (l.plan === 'hour') r.reg = N(l.hours) * N(l.rate);
    else if (l.plan === 'piece') r.reg = N(l.pieces) * N(l.prate);
    else r.reg = N(l.days) * N(l.minDay) + N(l.excess) * N(l.bonus);
    const orate = has(l.otRate) ? N(l.otRate) : (l.plan === 'hour' ? N(l.rate) : 0);
    r.otBase = 0; r.premJob = 0; r.premGen = 0; r.premErr = 0; r.otH = 0;
    for (const o of l.ot || []) {
      const h = N(o.h), m = N(o.mult) || 1; r.otH += h;
      r.otBase += h * orate; const pr = h * orate * (m - 1);
      if (o.cause === 'job') r.premJob += pr; else if (o.cause === 'err') r.premErr += pr; else r.premGen += pr;
    }
    r.gross = r.reg + r.otBase + r.premJob + r.premGen + r.premErr;
    r.ss = l.ss ? Math.min(r.gross * N(S.ssRate) / 100, N(S.ssCap) || Infinity) : 0;
    if (l.kind === 'i') { r.toDL = 0; r.toMOH = r.reg + r.otBase + r.premJob + r.premGen + r.ss; }
    else { r.toDL = r.reg + r.otBase + r.premJob; r.toMOH = r.premGen + r.ss; }
    r.period = r.premErr;
    r.hours = (l.plan === 'hour' ? N(l.hours) : N(l.hours)) + r.otH;
    r.dlh = l.kind === 'i' ? 0 : r.hours;
    return r;
  });
}

function compute(withOwn) {
  const W = []; // warnings
  const book = S.round === 'book';
  const mv = valueMats(S.method), alt = valueMats(S.method === 'fifo' ? 'avg' : 'fifo');
  const LL = laborLines();
  const own = N(S.own.hours) * N(S.own.rate);
  const D = S.depts.map((d, i) => ({ d, i, dm: {}, dmTot: 0, dl: 0, dlNoOwn: 0, dlh: 0, mohX: 0, xLines: [], period: 0 }));
  const byId = Object.fromEntries(D.map(x => [x.d.id, x]));
  const first = D[0];
  const dOf = id => byId[id] || first;
  for (const m of S.mats) {
    const x = dOf(m.dept), k = 'dm:' + sig(m.add), c = mv[m.id].cost;
    if (!x.dm[k]) x.dm[k] = { key: k, add: m.add, cost: 0, names: [] };
    x.dm[k].cost += c; x.dm[k].names.push(m.name || 'วัตถุดิบ'); x.dmTot += c;
    if (mv[m.id].short > 1e-9) W.push(`วัตถุดิบ "${esc(m.name)}" ใช้ไปมากกว่าที่มีอยู่ ${fu(mv[m.id].short)} ${esc(m.buyU)} แอปคิดส่วนที่ขาดด้วยราคาล่าสุดให้ก่อน ควรเพิ่มรอบที่ซื้อให้ครบ`);
  }
  for (const r of LL) { const x = dOf(r.l.dept); x.dl += r.toDL; x.dlNoOwn += r.toDL; x.dlh += r.dlh; if (r.toMOH) x.xLines.push(['ค่าแรงที่เข้าค่าใช้จ่ายการผลิต: ' + (r.l.name || 'คนงาน') + (r.l.kind === 'i' ? ' (ค่าแรงทางอ้อม)' : r.premGen ? ' (ส่วนเพิ่ม OT งานล้นทั่วไป และประกันสังคม)' : ' (ประกันสังคมส่วนนายจ้าง)'), r.toMOH]); x.mohX += r.toMOH; x.period += r.period; }
  const ox = dOf(S.own.dept); ox.dlh += N(S.own.hours); ox.ownDL = own; if (withOwn) ox.dl += own;
  const ownBase = id => (dOf(id) === ox ? own : 0);
  // units first
  const units = []; let prevTR = 0;
  for (const x of D) {
    const d = x.d, wip = isProc();
    const b = wip ? N(d.bw.u) : 0, e = wip ? N(d.ew.u) : 0;
    const t = x.i === 0 ? N(d.started) : prevTR * (N(d.cy) || 1) / (N(d.cx) || 1);
    const inc = d.incOn ? N(d.inc) : 0;
    const ip = has(d.sp.ip) ? N(d.sp.ip) : 100;
    const ewPassed = e > 0 && N(d.ew.pr) >= ip;
    let ns, abn;
    if (d.sp.mode === 'units') { ns = N(d.sp.ns); abn = N(d.sp.abn); }
    else {
      const tot = N(d.sp.total), base = b + t + inc - tot - e + (ewPassed ? e : 0);
      ns = Math.min(tot, Math.round(N(d.sp.pct) / 100 * Math.max(0, base) + 1e-9)); abn = tot - ns;
    }
    if (isJob()) { ns = 0; abn = 0; }
    const TR = b + t + inc - ns - abn - e;
    units.push({ b, e, t, inc, ns, abn, ip, ewPassed, TR }); prevTR = TR;
    x.u = units[x.i];
  }
  // overhead
  const OH = { lines: [] };
  const actual = (x, basis) => basis === 'units' ? (isJob() ? N(S.job.qty) : x.u.TR) : basis === 'dm' ? x.dmTot : basis === 'dl' ? x.dlNoOwn + ownBase(x.d.id) : basis === 'dlh' ? x.dlh : N((S.mh || {})[x.d.id]);
  const pct = b => b === 'dm' || b === 'dl';
  if (S.oh.mode === 'plant') {
    const tot = S.oh.items.reduce((s, i) => s + N(i.amt), 0), nb = N(S.oh.plant.normal), basis = S.oh.plant.basis;
    const rate = nb ? tot / nb : 0;
    if (tot && !nb) W.push('ยังไม่ได้กรอกปริมาณงานปกติต่อเดือนในขั้นที่ 4 แอปจึงคิดค่าใช้จ่ายการผลิตเข้างานไม่ได้');
    OH.plant = { tot, nb, basis, rate };
    for (const x of D) { x.ohBasis = basis; x.ohRate = rate; x.ohAct = actual(x, basis); x.ohApplied = rate * x.ohAct; x.ohTot = tot; x.ohNormal = nb; }
  } else {
    for (const x of D) {
      const p = S.oh.per[x.d.id] || { basis: 'units', normal: '' };
      const tot = S.oh.items.filter(i => i.dept === x.d.id).reduce((s, i) => s + N(i.amt), 0), nb = N(p.normal);
      x.ohBasis = p.basis; x.ohTot = tot; x.ohNormal = nb; x.ohRate = nb ? tot / nb : 0; x.ohAct = actual(x, p.basis); x.ohApplied = x.ohRate * x.ohAct;
      if (tot && !nb) W.push(`ขั้นตอน "${esc(x.d.name)}" ยังไม่ได้กรอกปริมาณงานปกติต่อเดือน ค่าใช้จ่ายการผลิตของขั้นนี้จึงเป็น 0`);
    }
    if (S.oh.items.some(i => N(i.amt) && !byId[i.dept])) W.push('มีรายการค่าใช้จ่ายการผลิตที่ยังไม่ได้เลือกขั้นตอน รายการนั้นยังไม่ถูกนำไปคิด');
  }
  // rework & scrap
  const rw = N(S.rework.amt), sc = N(S.scrap.amt);
  let jobRework = 0, jobScrap = 0, scrapIncome = 0, reworkMoh = 0;
  if (rw) { if (isJob() && S.rework.cause === 'job') jobRework = rw; else if (isJob()) reworkMoh = rw; else { const x = dOf(S.rework.dept); x.mohX += rw; x.xLines.push(['ต้นทุนแก้ไขสินค้ามีตำหนิ (ตำหนิปกติ)', rw]); } }
  if (sc) { if (S.scrap.how === 'income') scrapIncome = sc; else if (isJob()) jobScrap = sc; else { const x = dOf(S.scrap.dept); x.mohX -= sc; x.xLines.push(['หัก เงินขายเศษวัสดุ', -sc]); } }
  const period = D.reduce((s, x) => s + x.period, 0);
  // costs per department
  let prev = null; const R = [];
  if (!isJob()) {
    for (const x of D) {
      const d = x.d, u = x.u, cols = [];
      const wpct = (w, key, auto) => has(w.ov && w.ov[key]) ? N(w.ov[key]) : auto;
      const mk = (key, label, autoFn, added, comp) => cols.push({ key, label, bwPct: x.i >= 0 ? wpct(d.bw, key, autoFn(d.bw.pr)) : 0, ewPct: wpct(d.ew, key, autoFn(d.ew.pr)), spPct: autoFn(u.ip), bwCost: isProc() ? N(d.bw.cost[key]) : 0, added, comp, auto: { bw: autoFn(d.bw.pr), ew: autoFn(d.ew.pr) } });
      if (x.i > 0) mk('trin', 'รับโอนจากขั้นก่อน (TR-in)', () => 100, prev.trTotal, prev.trv);
      const groups = Object.values(x.dm);
      groups.forEach(g => mk(g.key, groups.length > 1 ? 'วัตถุดิบ ' + sigLabel(g.add) : 'วัตถุดิบทางตรง (DM)', pr => pctAt(g.add, pr), g.cost, { dm: 1 }));
      if (!groups.length && N(d.bw.cost['dm:start'])) mk('dm:start', 'วัตถุดิบทางตรง (DM)', () => 100, 0, { dm: 1 });
      const prg = pr => Math.min(100, N(pr));
      mk('dl', 'ค่าแรงงานทางตรง (DL)', prg, x.dl, { dl: 1 });
      x.moh = x.ohApplied + x.mohX;
      mk('moh', 'ค่าใช้จ่ายการผลิต (MOH)', prg, x.moh, { moh: 1 });
      const res = ENG.dept({ method: S.method, book, nsMethod: S.nsMethod, b: u.b, t: u.t, inc: u.inc, e: u.e, ns: u.ns, abn: u.abn, ewPassed: u.ewPassed, salvage: (u.ns + u.abn) * N(d.sp.salvage), cols });
      res.d = d; res.x = x; res.u = u;
      for (const er of res.err) W.push(`ขั้นตอน "${esc(d.name)}": ${er}`);
      R.push(res); prev = res;
    }
  }
  // final
  const last = R[R.length - 1];
  let F;
  if (isJob()) {
    let v = ENG.zero();
    for (const x of D) { v.dm += x.dmTot; v.dl += x.dl; v.moh += x.ohApplied; }
    v.dm += 0; const extra = jobRework - jobScrap; v = ENG.add(v, { moh: extra });
    const j = ENG.job({ book, qty: S.job.qty, ns: S.job.ns, abn: S.job.abn, salvage: S.job.salvage, spMethod: S.job.spMethod, v });
    j.D = D; j.jobRework = jobRework; j.jobScrap = jobScrap; j.reworkMoh = reworkMoh;
    if (!N(S.job.qty)) W.push('ยังไม่ได้กรอกจำนวนที่ผลิตของงานนี้ในขั้นที่ 1');
    if (j.good <= 0 && N(S.job.qty)) W.push('จำนวนของเสียมากกว่าหรือเท่ากับจำนวนที่ผลิต');
    F = { units: j.good, cost: j.jobCost, v: j.v, unit: S.depts[S.depts.length - 1].unit || 'ชิ้น', abnLoss: j.abnLoss, job: j, spIn: S.job.spMethod === 'job' ? 0 : 0 };
  } else {
    F = { units: last.TR, cost: last.trTotal, v: last.trv, unit: last.d.unit || 'ชิ้น', abnLoss: R.reduce((s, r) => s + r.abnCost, 0), ewip: R.reduce((s, r) => s + r.ewTotal, 0) };
    if (last.TR <= 0 && !last.err.length) W.push('ขั้นตอนสุดท้ายยังไม่มีหน่วยที่ผลิตเสร็จ');
  }
  F.per = F.units > 0 ? F.cost / F.units : 0;
  F.pv = F.units > 0 ? ENG.scale(F.v, 1 / F.units) : ENG.zero();
  // joint
  let J = null;
  if (S.joint.on && S.joint.items.length) {
    J = ENG.joint({ C: F.cost, v: F.v, method: S.joint.method, byHow: S.joint.byHow, items: S.joint.items.map(i => ({ ...i, price: N(i.price), qty: N(i.qty), further: N(i.further) })) });
    if (!J.mains.length) W.push('ผลิตภัณฑ์ร่วมต้องมีผลิตภัณฑ์หลักอย่างน้อย 1 รายการ');
    if (J.B <= 0 && J.mains.length) W.push('เกณฑ์ปันส่วนต้นทุนร่วมรวมเป็น 0 ตรวจปริมาณหรือราคาขาย');
  }
  if (withOwn && !(N(S.own.hours) > 0)) W.push('ยังไม่ได้กรอกเวลาที่คุณลงมือผลิตเอง ต้นทุนนี้ยังไม่รวมค่าแรงของคุณ ถ้าคุณทำเองด้วย ให้กรอกในขั้นที่ 3');
  return { mv, alt, LL, D, R, F, J, W, OH, own, period, scrapIncome, reworkMoh, withOwn };
}

/* ---------- headline numbers ---------- */
const headPer = m => m.J && m.J.mains.length ? m.J.mains[0].per : m.F.per;
const headPV = m => { if (m.J && m.J.mains.length) { const i = m.J.mains[0]; const pv = ENG.scale(ENG.norm(m.F.v), i.alloc / (i.qty || 1)); pv.moh += i.further / (i.qty || 1); return pv; } return m.F.pv; };
const headUnit = m => m.J && m.J.mains.length ? (m.J.mains[0].unit || 'ชิ้น') : m.F.unit;

function recalc() { M = compute(true); M0 = compute(false); }

/* ---------- small html helpers ---------- */
const path = (o, p) => p.split('.').reduce((a, k) => a == null ? a : a[k], o);
function setPath(p, v) { const ks = p.split('.'); let o = S; for (let i = 0; i < ks.length - 1; i++) { if (o[ks[i]] == null) o[ks[i]] = {}; o = o[ks[i]]; } o[ks[ks.length - 1]] = v; }
const NI = (k, unit = '', ph = '') => `<div class="unit"><input class="n" type="text" inputmode="decimal" data-k="${k}" value="${esc(MV(path(S, k)))}" placeholder="${esc(ph)}" aria-label="${esc(ph || k)}">${unit ? `<em>${esc(unit)}</em>` : ''}</div>`;
const TI = (k, ph = '') => `<input type="text" data-k="${k}" data-t="s" value="${esc(path(S, k) ?? '')}" placeholder="${esc(ph)}">`;
const ROW = (label, small, inner) => `<div class="row"><label>${label}${small ? `<small>${small}</small>` : ''}</label>${inner}</div>`;
const SEL = (k, opts, ctl = true) => `<select data-k="${k}" data-t="s" ${ctl ? 'data-re="1"' : ''}>${opts.map(([v, l]) => `<option value="${esc(v)}" ${String(path(S, k)) === String(v) ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>`;
const SEG = (k, opts) => `<div class="seg" role="group">${opts.map(([v, l]) => `<button type="button" data-seg="${k}" data-v="${esc(v)}" aria-pressed="${String(path(S, k)) === String(v)}">${l}</button>`).join('')}</div>`;
const CHK = (k, label) => `<label class="chk"><input type="checkbox" data-k="${k}" data-t="b" data-re="1" ${path(S, k) ? 'checked' : ''}><span>${label}</span></label>`;
const WHY = (t, body) => `<details class="why"><summary>${t}</summary><div>${body}</div></details>`;
const LIVE = k => `<div data-live="${k}">${live(k)}</div>`;
const deptOpts = () => S.depts.map((d, i) => [d.id, (i + 1) + '. ' + (d.name || 'ขั้นตอนที่ ' + (i + 1))]);
const unitSel = (k, list = UNIT_LIST) => { const v = path(S, k); const l = list.includes(v) || !v ? list : [v, ...list]; return `<select data-k="${k}" data-t="s" data-re="1">${l.map(u => `<option ${u === v ? 'selected' : ''}>${esc(u)}</option>`).join('')}<option value="__other">พิมพ์หน่วยเอง…</option></select>`; };

/* ---------- tabs ---------- */
const TABS = ['แบบการผลิต', 'วัตถุดิบ', 'ค่าแรง', 'ค่าใช้จ่ายการผลิต', 'ของเสีย', 'ผลิตภัณฑ์ร่วม', 'ผลลัพธ์', 'รายงานการผลิต', 'บันทึกข้อมูล'];
function renderSteps() { $('steps').innerHTML = TABS.map((t, i) => `<button role="tab" data-tab="${i}" aria-selected="${i === TAB}"><i>${i + 1}</i>${t}</button>`).join(''); }
function nextBar() { return `<div class="next">${TAB > 0 ? `<button class="btn" data-tab="${TAB - 1}">← ย้อนกลับ</button>` : '<span></span>'}${TAB < TABS.length - 1 ? `<button class="btn pri" data-tab="${TAB + 1}">ไปขั้นต่อไป: ${TABS[TAB + 1]} →</button>` : ''}</div>`; }
function warnBox(filter) { const w = M.W.filter(filter || (() => true)); return w.map(t => `<div class="warn">${t}</div>`).join(''); }

/* tab 1: production type */
function t1() {
  let h = `<div class="wrap"><h2>ขั้นที่ 1 แบบการผลิต</h2><p class="lead">เลือกว่าผลิตแบบไหน แล้วแบ่งการผลิตเป็นขั้นตอน (แผนก) ถ้าทำเสร็จในขั้นเดียว ใช้ขั้นตอนเดียวก็พอ</p><div class="grid"><div>`;
  h += `<div class="card"><h3>เริ่มจากตัวอย่าง หรือเริ่มกรอกเอง</h3><p class="hint">ลองดูตัวอย่างก่อน แล้วค่อยล้างเพื่อกรอกของร้านคุณ ข้อมูลเดิมจะถูกแทนที่</p><div class="seg">${Object.entries(EXAMPLES).map(([k, [l]]) => `<button type="button" data-ex="${k}" aria-pressed="${S.ex === k}">${l}</button>`).join('')}</div><button class="btn" type="button" data-act="clearAll">ล้างทั้งหมด เริ่มกรอกเอง</button></div>`;
  h += `<div class="card"><h3>ชื่อสินค้าหรือชื่อรอบผลิต</h3>${TI('name', 'เช่น คุกกี้เนยสด รอบ ธ.ค.')}</div>`;
  h += `<div class="card"><h3>ผลิตแบบไหน</h3>${SEG('mode', [['batch', 'ผลิตเป็นรอบ ทำเสร็จในรอบ'], ['process', 'ผลิตต่อเนื่อง มีของทำค้าง'], ['job', 'สั่งทำตามออเดอร์']])}`;
  h += WHY('เลือกแบบไหนดี', `<p><b>ผลิตเป็นรอบ</b> เช่น อบคุกกี้ 1 รอบ ทำน้ำพริก 1 หม้อ ทุกชิ้นเสร็จในรอบ ไม่มีของค้างไปรอบหน้า</p><p><b>ผลิตต่อเนื่อง มีของทำค้าง</b> (ต้นทุนช่วง Process Costing) ผลิตของแบบเดียวกันจำนวนมากทั้งเดือน สิ้นเดือนมีของทำไม่เสร็จค้างอยู่ เช่น โดว์ที่นวดแล้วแต่ยังไม่อบ ผักดองที่ยังหมักไม่ครบ แอปจะคิดหน่วยเทียบเท่า (Equivalent Units) ให้</p><p><b>สั่งทำตามออเดอร์</b> (ต้นทุนงานสั่งทำ Job Order Costing) ลูกค้าสั่งเฉพาะงาน เช่น ของชำร่วย ชุดตัดตามตัว เค้กวันเกิด คิดต้นทุนแยกทีละงาน</p>`) + '</div>';
  h += `<div class="card"><h3>วิธีคิดราคาวัตถุดิบและของค้าง</h3>${SEG('method', [['avg', 'ถัวเฉลี่ยถ่วงน้ำหนัก'], ['fifo', 'เข้าก่อนออกก่อน (FIFO)']])}`;
  h += WHY('ต่างกันยังไง', `<p><b>ถัวเฉลี่ย</b> = "เทรวมกันแล้วหาราคาเฉลี่ย" เหมาะกับของที่เทรวมกันจริง เช่น แป้ง น้ำตาล</p><p><b>FIFO</b> = "ของเก่าออกก่อน" เหมาะกับของที่มีวันหมดอายุ เช่น เนย นม ต้นทุนจะใกล้ราคาซื้อล่าสุดมากกว่า</p><p>ปุ่มนี้ใช้ทั้งกับวัตถุดิบ (ขั้นที่ 2) และกับของทำค้างต้นงวดในรายงานการผลิต (ขั้นที่ 8) ในขั้นที่ 2 แอปจะบอกว่าถ้าเลือกอีกวิธี ต้นทุนต่างกันกี่บาท</p>`) + '</div>';
  h += `<div class="card"><h3>การปัดเศษ</h3>${SEG('round', [['book', 'ปัดแบบตำรา'], ['exact', 'คิดละเอียดไม่ปัด']])}`;
  h += WHY('ปัดแบบตำราคืออะไร', `<p><b>ปัดแบบตำรา</b> ต้นทุนต่อหน่วยเทียบเท่าปัดทศนิยม 2 ตำแหน่ง หน่วยเทียบเท่าปัดเป็นจำนวนเต็ม (ครึ่งขึ้นไปปัดขึ้น) แล้วยอดที่ต่างเพราะปัดเศษไปปรับที่บรรทัดสินค้าโอนออก ตรงกับวิธีทำในห้องเรียน</p><p><b>คิดละเอียด</b> ไม่ปัดระหว่างทาง ยอดรวมลงตัวเสมอ</p>`) + '</div></div><div>';
  if (isJob()) {
    h += `<div class="card deptcard"><h3>ข้อมูลงานสั่งทำ</h3>${ROW('ชื่องาน', 'เช่น ชื่อลูกค้าหรือเลขที่ออเดอร์', TI('job.name', 'งานแต่งคุณเอ'))}${ROW('จำนวนที่ผลิตทั้งหมด', 'รวมชิ้นที่อาจเสีย (ของดี + ของเสีย)', NI('job.qty', S.depts[S.depts.length - 1].unit))}<p class="hint">ของเสียของงานนี้กรอกในขั้นที่ 5</p></div>`;
  }
  h += `<h3 style="font-size:20px;margin:4px 0 8px">ขั้นตอนการผลิต (แผนก)</h3>`;
  S.depts.forEach((d, i) => { h += deptCard(d, i); });
  h += `<p><button class="btn" type="button" data-act="addDept">+ เพิ่มขั้นตอน</button></p>`;
  h += `</div></div>${nextBar()}</div>`;
  return h;
}
function deptCard(d, i) {
  const k = 'depts.' + i, prevU = i ? (S.depts[i - 1].unit || 'หน่วย') : '';
  let h = `<div class="card deptcard"><h3><span>ขั้นตอนที่ ${i + 1}</span>${S.depts.length > 1 ? `<button class="x" type="button" data-act="delDept" data-i="${i}" aria-label="ลบขั้นตอน">×</button>` : ''}</h3>`;
  h += ROW('ชื่อขั้นตอน', '', TI(k + '.name', 'เช่น ผสมแป้ง'));
  h += ROW('หน่วยนับของขั้นนี้', 'หน่วยของงานที่ออกจากขั้นนี้', unitSel(k + '.unit', ['ชิ้น', 'กล่อง', 'กก.', 'ลิตร', 'ขวด', 'ถุง', 'แพ็ก', 'ตัว', 'ไม้', 'เมตร']));
  if (i > 0) h += `<div class="row wide"><label>แปลงหน่วยจากขั้นก่อน<small>เช่น 1 กก. ปั้นได้ 50 ชิ้น / 12 ชิ้น = 1 กล่อง</small></label><div class="mini" style="grid-template-columns:1fr 1fr"><div>${NI(k + '.cx', prevU)}</div><div>${NI(k + '.cy', d.unit)}</div></div></div>`;
  if (isJob()) return h + '</div>';
  if (i === 0) h += ROW('จำนวนที่เริ่มผลิตในรอบนี้', 'รวมชิ้นที่อาจเสียด้วย', NI(k + '.started', d.unit));
  else h += `<div class="calc">รับโอนมาจากขั้นก่อน ${LIVE('trin:' + i)}</div>`;
  h += CHK(k + '.incOn', 'ขั้นนี้มีการเติมวัตถุดิบแล้วปริมาณเพิ่ม (หน่วยเพิ่ม)');
  if (d.incOn) h += ROW('ปริมาณที่เพิ่มขึ้น', 'เช่น เติมช็อกชิป 50 กก. โดว์หนักขึ้น 50 กก.', NI(k + '.inc', d.unit)) + WHY('หน่วยเพิ่มคืออะไร', '<p>บางสินค้าพอเติมวัตถุดิบแล้วปริมาณเพิ่ม เช่น เงาะกระป๋องเติมน้ำเชื่อม แชมพูเติมน้ำ โดว์เติมช็อกชิป ต้นทุนที่รับโอนมาจะถูกเฉลี่ยไปกับหน่วยที่มากขึ้น ต้นทุนต่อหน่วยจึงลดลง</p><p>ถ้าเลือก FIFO แอปถือว่าหน่วยที่เพิ่มเป็นของงานที่เพิ่งรับเข้ามาในงวดนี้ ไม่ใช่ของงานค้างต้นงวด</p>');
  if (isProc()) {
    h += `<h4>ของทำค้างต้นงวด (Beginning WIP)</h4>`;
    h += `<div class="mini"><div><label>จำนวน</label>${NI(k + '.bw.u', d.unit)}</div><div><label>ทำไปแล้ว</label>${NI(k + '.bw.pr', '%')}</div></div>`;
    h += LIVE('wipcols:' + i + ':bw');
    h += `<h4>ของทำค้างปลายงวด (Ending WIP)</h4>`;
    h += `<div class="mini"><div><label>จำนวน</label>${NI(k + '.ew.u', d.unit)}</div><div><label>ทำไปแล้ว</label>${NI(k + '.ew.pr', '%')}</div></div>`;
    h += LIVE('wipcols:' + i + ':ew');
    if (i === 0) h += WHY('"ทำไปแล้ว %" กรอกยังไง', '<p>ดูว่าของที่ค้างอยู่ทำไปแล้วประมาณกี่ % ของขั้นตอนนี้ เช่น นวดเสร็จแต่ยังไม่ได้พัก = 50%</p><p>แอปจะดูว่าวัตถุดิบแต่ละตัว "ใส่ตอนไหน" (ตั้งในขั้นที่ 2) แล้วคิด % ของวัตถุดิบให้เอง ค่าแรงและค่าใช้จ่ายการผลิตใช้ % เดียวกับที่ทำไปแล้ว</p><p>ถ้าโจทย์ให้ % มาแยกกัน เช่น DM 100% DL 45% MOH 55% ให้กรอกในช่อง "ใส่เอง" ของแต่ละคอลัมน์</p>');
  }
  return h + '</div>';
}

/* tab 2: materials */
function t2() {
  let h = `<div class="wrap"><h2>ขั้นที่ 2 วัตถุดิบ</h2><p class="lead">กรอกวัตถุดิบทุกตัวที่ใช้ในรอบนี้ ซื้อหลายครั้งราคาไม่เท่ากันให้กด "+ เพิ่มรอบที่ซื้อ" เรียงจากเก่าไปใหม่ ใส่ราคารวมที่จ่ายจริงต่อรอบ (ไม่รวม VAT ถ้าจด VAT และมีใบกำกับภาษี)</p>`;
  h += warnBox(t => t.includes('วัตถุดิบ'));
  h += `<div class="grid"><div class="card"><h3>ค่าขนส่งวัตถุดิบ (ค่าขนส่งเข้า)</h3>${ROW('ค่าส่งรวมของรอบนี้', 'แอปเฉลี่ยเข้าวัตถุดิบที่ซื้อใหม่ให้เอง', NI('freight.amt', 'บาท'))}${SEG('freight.by', [['value', 'เฉลี่ยตามมูลค่า'], ['weight', 'เฉลี่ยตามน้ำหนัก']])}${WHY('ทำไมต้องรวมค่าขนส่ง', '<p>ค่าขนส่งที่จ่ายเพื่อให้ได้วัตถุดิบมา เป็นส่วนหนึ่งของต้นทุนวัตถุดิบ ถ้าไม่รวม ต้นทุนจะต่ำกว่าจริง</p><p><b>ตามมูลค่า</b>: ของแพงรับค่าส่งมาก <b>ตามน้ำหนัก</b>: ของหนักรับค่าส่งมาก เหมาะกับของราคาถูกแต่หนัก เช่น แป้ง น้ำตาล</p><p>รอบที่ติ๊ก "ยกมา" ไม่รับค่าส่ง เพราะคิดค่าส่งไปแล้วตอนซื้อครั้งก่อน</p>')}${LIVE('freight')}</div>`;
  h += `<div class="card sub"><h3>สรุปต้นทุนวัตถุดิบ</h3>${LIVE('matsum')}</div></div>`;
  S.mats.forEach((m, i) => { h += matCard(m, i); });
  h += `<p><button class="btn" type="button" data-act="addMat">+ เพิ่มวัตถุดิบ</button></p>${nextBar()}</div>`;
  return h;
}
function matCard(m, i) {
  const k = 'mats.' + i;
  let h = `<div class="card"><h3><span>${i + 1}. ${esc(m.name || 'วัตถุดิบ')}</span><button class="x" type="button" data-act="delMat" data-i="${i}" aria-label="ลบวัตถุดิบ">×</button></h3><div class="grid" style="gap:0 18px"><div>`;
  h += ROW('ชื่อวัตถุดิบ', '', TI(k + '.name', 'เช่น เนยสด'));
  h += ROW(isJob() ? 'ใช้ในขั้นตอน' : 'ใส่ในขั้นตอน', '', SEL(k + '.dept', deptOpts()));
  h += ROW('หน่วยที่ซื้อ', '', unitSel(k + '.buyU'));
  if (S.freight.by === 'weight' && !(UNITS[m.buyU] && UNITS[m.buyU][0] === 'm')) h += ROW('น้ำหนักต่อ 1 ' + esc(m.buyU), 'ใช้เฉลี่ยค่าส่งตามน้ำหนัก', NI(k + '.kg', 'กก.'));
  h += `<div class="row wide"><label>ใช้ไปในรอบนี้<small>เลือกหน่วยที่ใช้ได้ แอปแปลงให้</small></label><div class="mini" style="grid-template-columns:1.3fr 1fr"><div>${NI(k + '.use')}</div><div>${unitSel(k + '.useU', compat(m.buyU))}</div></div></div>`;
  if (!isJob()) {
    h += ROW('ใส่ตอนไหนของขั้นตอน', 'มีผลกับของทำค้างและของเสีย', SEL(k + '.add.type', [['start', 'ใส่ตอนเริ่ม'], ['grad', 'ทยอยใส่ตามงาน'], ['end', 'ใส่ตอนท้าย'], ['pts', 'ใส่หลายจุด กำหนดเอง']]));
    if (m.add.type === 'pts') {
      h += `<table class="tbl"><tr><th>ใส่กี่ % ของวัตถุดิบนี้</th><th>เมื่องานทำไปแล้ว</th><th></th></tr>${(m.add.pts || []).map((p, j) => `<tr><td>${NI(`${k}.add.pts.${j}.p`, '%')}</td><td>${NI(`${k}.add.pts.${j}.at`, '%')}</td><td><button class="x" type="button" data-act="delPt" data-i="${i}" data-j="${j}" aria-label="ลบ">×</button></td></tr>`).join('')}</table><button class="btn sm" type="button" data-act="addPt" data-i="${i}">+ เพิ่มจุดที่ใส่</button>${LIVE('ptsum:' + i)}`;
    }
  }
  h += `</div><div><table class="tbl"><thead><tr><th>รอบที่ซื้อ</th><th class="r">ปริมาณ (${esc(m.buyU)})</th><th class="r">จ่ายรวม (บาท)</th><th title="ยกมาจากรอบก่อน">ยกมา</th><th></th></tr></thead><tbody>`;
  m.lots.forEach((l, j) => { h += `<tr><td>${TI(`${k}.lots.${j}.n`, 'เช่น ซื้อ 3 ธ.ค.')}</td><td>${NI(`${k}.lots.${j}.q`)}</td><td>${NI(`${k}.lots.${j}.amt`)}</td><td><input type="checkbox" data-k="${k}.lots.${j}.beg" data-t="b" data-re="1" ${l.beg ? 'checked' : ''} aria-label="ยกมา"></td><td>${m.lots.length > 1 ? `<button class="x" type="button" data-act="delLot" data-i="${i}" data-j="${j}" aria-label="ลบรอบ">×</button>` : ''}</td></tr>`; });
  h += `</tbody></table><button class="btn sm" type="button" data-act="addLot" data-i="${i}">+ เพิ่มรอบที่ซื้อ</button>${LIVE('mat:' + i)}</div></div></div>`;
  return h;
}

/* tab 3: labor */
function t3() {
  let h = `<div class="wrap"><h2>ขั้นที่ 3 ค่าแรง</h2><p class="lead">กรอกค่าแรงของรอบนี้ทีละคนหรือทีละกลุ่มงาน ค่าแรงของคนที่ลงมือผลิตเป็นค่าแรงทางตรง ส่วนคนที่ช่วยงานแต่ไม่ได้ลงมือผลิตโดยตรง เช่น คนล้างอุปกรณ์ หัวหน้าคุมงาน เป็นค่าแรงทางอ้อม แอปจะย้ายไปรวมกับค่าใช้จ่ายการผลิตให้</p>`;
  h += `<div class="grid"><div class="card" style="border:2px solid var(--org)"><h3>ค่าแรงของคุณเอง (เจ้าของ)</h3>${ROW('เวลาที่คุณลงมือผลิตเอง', 'เฉพาะเวลาผลิต เช่น นวด อบ บรรจุ', NI('own.hours', 'ชั่วโมง'))}${ROW('ค่าแรงที่ควรได้', 'เท่ากับที่ต้องจ้างคนอื่นมาทำแทน', NI('own.rate', 'บาท/ชม.'))}${ROW('ทำในขั้นตอน', '', SEL('own.dept', deptOpts()))}${LIVE('own')}`;
  h += WHY('ทำไมต้องคิดค่าแรงตัวเอง', '<p>แม่ค้าหลายคนทำเองแต่ไม่คิดค่าแรงตัวเอง ต้นทุนเลยดูต่ำ ตั้งราคาต่ำตาม สิ้นเดือนเห็นกำไร แต่จริงๆ คือค่าแรงตัวเองล้วนๆ</p><p>แอปจะโชว์ต้นทุน 2 ตัวเลขคู่กัน ให้ใช้ตัวเลข "รวมค่าแรงตัวเอง" ตั้งราคา</p><p>เวลาที่ตอบแชต แพ็กส่ง ทำบัญชี ไม่ใช่ต้นทุนผลิต ให้ไปใส่เป็นต้นทุนคงที่ในแอปจุดคุ้มทุนแทน</p><p><b>สำคัญ</b> ตัวเลขนี้ใช้ตั้งราคาเท่านั้น ไม่ใช่ตัวเลขลงบัญชี กิจการเจ้าของคนเดียวลงค่าแรงตัวเองเป็นค่าใช้จ่ายไม่ได้ เพราะเป็นการถอนใช้ส่วนตัว (Drawing)</p>') + '</div>';
  h += `<div class="card sub"><h3>ประกันสังคมส่วนนายจ้าง</h3>${ROW('อัตราที่นายจ้างจ่ายสมทบ', '', NI('ssRate', '%'))}${ROW('สมทบสูงสุดต่อคนต่อเดือน', 'ปี 2569 ถึง 2571 เพดานค่าจ้าง 17,500 บาท', NI('ssCap', 'บาท'))}<p class="hint">เงินสมทบส่วนนายจ้างของพนักงานผลิตเข้าค่าใช้จ่ายการผลิต ส่วนที่หักจากลูกจ้างไม่ใช่ต้นทุนเพิ่มของร้าน</p></div></div>`;
  S.labor.forEach((l, i) => { h += laborCard(l, i); });
  h += `<p><button class="btn" type="button" data-act="addLab">+ เพิ่มคนงานหรือกลุ่มงาน</button></p>${nextBar()}</div>`;
  return h;
}
function laborCard(l, i) {
  const k = 'labor.' + i;
  let h = `<div class="card"><h3><span>${i + 1}. ${esc(l.name || 'คนงาน')}</span><button class="x" type="button" data-act="delLab" data-i="${i}" aria-label="ลบ">×</button></h3><div class="grid" style="gap:0 18px"><div>`;
  h += ROW('ชื่อหรือหน้าที่', '', TI(k + '.name', 'เช่น คนอบ'));
  h += ROW('ทำในขั้นตอน', '', SEL(k + '.dept', deptOpts()));
  h += ROW('ประเภท', '', SEL(k + '.kind', [['d', 'ค่าแรงทางตรง (ลงมือผลิต)'], ['i', 'ค่าแรงทางอ้อม (ช่วยงาน)']]));
  h += `<label class="mut">วิธีจ่าย</label>${SEG(k + '.plan', [['hour', 'รายชั่วโมงหรือรายวัน'], ['piece', 'รายชิ้น'], ['mod', 'แบบประยุกต์']])}`;
  if (l.plan === 'hour') h += ROW('ชั่วโมงทำงานปกติ', 'จ่ายรายวันให้คิดเป็นชั่วโมง เช่น 400 บาท/วัน 8 ชม. = 50 บาท/ชม.', NI(k + '.hours', 'ชม.')) + ROW('ค่าแรงต่อชั่วโมง', '', NI(k + '.rate', 'บาท'));
  else if (l.plan === 'piece') h += ROW('จำนวนชิ้นที่ทำได้', '', NI(k + '.pieces', 'ชิ้น')) + ROW('ค่าแรงต่อชิ้น', '', NI(k + '.prate', 'บาท')) + ROW('ชั่วโมงทำงาน', 'ไม่บังคับ ใช้เป็นเกณฑ์ค่าใช้จ่ายการผลิต', NI(k + '.hours', 'ชม.'));
  else h += ROW('จำนวนวันทำงาน', '', NI(k + '.days', 'วัน')) + ROW('ค่าแรงขั้นต่ำที่รับรองต่อวัน', '', NI(k + '.minDay', 'บาท')) + ROW('ชิ้นที่ทำเกินเป้ารวมทุกวัน', 'นับเฉพาะวันที่ทำเกินเป้า', NI(k + '.excess', 'ชิ้น')) + ROW('เงินเพิ่มต่อชิ้นที่เกินเป้า', '', NI(k + '.bonus', 'บาท')) + ROW('ชั่วโมงทำงาน', 'ไม่บังคับ ใช้เป็นเกณฑ์ค่าใช้จ่ายการผลิต', NI(k + '.hours', 'ชม.'));
  h += CHK(k + '.ss', 'มีประกันสังคม (นายจ้างจ่ายสมทบ)');
  h += `</div><div><h4 style="margin-top:0">ค่าล่วงเวลา (OT)</h4>`;
  if (l.plan !== 'hour' || (l.ot || []).length) h += ROW('ค่าแรงปกติต่อชั่วโมงที่ใช้คิด OT', l.plan === 'hour' ? 'ว่างไว้ = ใช้ค่าแรงต่อชั่วโมงด้านซ้าย' : '', NI(k + '.otRate', 'บาท'));
  if ((l.ot || []).length) {
    h += `<table class="tbl"><thead><tr><th class="r">ชั่วโมง</th><th>อัตรา</th><th>เกิดจากอะไร</th><th></th></tr></thead><tbody>`;
    l.ot.forEach((o, j) => { h += `<tr><td style="width:6.5em">${NI(`${k}.ot.${j}.h`)}</td><td>${SEL(`${k}.ot.${j}.mult`, [['1.5', '1.5 เท่า วันทำงาน'], ['2', '2 เท่า วันหยุดในเวลาปกติ'], ['3', '3 เท่า วันหยุดนอกเวลา']], false)}</td><td>${SEL(`${k}.ot.${j}.cause`, [['job', 'งานนี้โดยเฉพาะ'], ['gen', 'งานล้นทั่วไป'], ['err', 'ความผิดพลาด']], false)}</td><td><button class="x" type="button" data-act="delOt" data-i="${i}" data-j="${j}" aria-label="ลบ">×</button></td></tr>`; });
    h += `</tbody></table>`;
  }
  h += `<button class="btn sm" type="button" data-act="addOt" data-i="${i}">+ เพิ่มค่าล่วงเวลา</button>`;
  h += WHY('OT คิดเข้าต้นทุนยังไง', '<p>ค่า OT แบ่งเป็น 2 ส่วน ส่วนแรกคือค่าแรงปกติของชั่วโมงนั้น เป็นค่าแรงทางตรงเสมอ ส่วนที่สองคือ "ส่วนเพิ่ม" ที่จ่ายเกินค่าแรงปกติ (0.5 / 1 / 2 เท่า) ขึ้นกับสาเหตุ</p><p><b>งานนี้โดยเฉพาะ</b> เช่น ลูกค้าสั่งด่วน → ส่วนเพิ่มรวมเข้าต้นทุนงานนี้</p><p><b>งานล้นทั่วไป</b> → ส่วนเพิ่มเฉลี่ยเข้าค่าใช้จ่ายการผลิต เพราะไม่ได้เกิดจากงานใดงานหนึ่ง</p><p><b>ความผิดพลาด</b> เช่น วางแผนผิด เครื่องเสีย → ส่วนเพิ่มเป็นค่าใช้จ่ายประจำงวด ไม่รวมในต้นทุน</p><p>อัตราตามกฎหมาย: OT วันทำงาน 1.5 เท่า ทำงานวันหยุดในเวลาปกติ 2 เท่า (ลูกจ้างรายวัน) OT วันหยุด 3 เท่า</p>');
  h += LIVE('lab:' + i) + '</div></div></div>';
  return h;
}

/* tab 4: overhead */
function t4() {
  const plant = S.oh.mode === 'plant';
  let h = `<div class="wrap"><h2>ขั้นที่ 4 ค่าใช้จ่ายการผลิต</h2><p class="lead">ค่าใช้จ่ายที่ช่วยให้ผลิตได้ แต่ระบุไม่ได้ว่าเป็นของชิ้นไหน เช่น ค่าเช่าครัว ค่าไฟ ค่าแก๊ส ค่าเสื่อมราคาเตาอบ กรอกเป็นยอดปกติต่อเดือน แล้วเลือกเกณฑ์ที่ใช้เฉลี่ยเข้าสินค้า</p>`;
  h += warnBox(t => t.includes('ค่าใช้จ่ายการผลิต') || t.includes('ปริมาณงานปกติ'));
  h += `<div class="grid"><div class="card"><h3>คิดอัตราแบบไหน</h3>${SEG('oh.mode', [['plant', 'อัตราเดียวทั้งโรงงาน'], ['dept', 'อัตราแยกแต่ละขั้นตอน']])}${WHY('เลือกแบบไหนดี', '<p><b>อัตราเดียวทั้งโรงงาน</b> (Plantwide rate) ง่าย เหมาะกับร้านที่ทำขั้นตอนเดียว หรือทุกขั้นตอนใช้ทรัพยากรคล้ายกัน</p><p><b>อัตราแยกขั้นตอน</b> (Departmental rate) แม่นกว่า เมื่อแต่ละขั้นตอนใช้ทรัพยากรต่างกัน เช่น ขั้นอบใช้เตาเยอะ ขั้นแพ็กใช้คนเป็นหลัก</p>')}`;
  h += `<h4>รายการค่าใช้จ่ายต่อเดือน</h4><table class="tbl"><thead><tr><th>รายการ</th><th class="r">บาท/เดือน</th>${plant ? '' : '<th>ขั้นตอน</th>'}<th></th></tr></thead><tbody>`;
  S.oh.items.forEach((it, i) => { h += `<tr><td>${TI(`oh.items.${i}.name`, 'เช่น ค่าเช่าครัว')}</td><td style="width:9em">${NI(`oh.items.${i}.amt`)}</td>${plant ? '' : `<td>${SEL(`oh.items.${i}.dept`, [['', 'เลือกขั้นตอน'], ...deptOpts()])}</td>`}<td><button class="x" type="button" data-act="delOh" data-i="${i}" aria-label="ลบ">×</button></td></tr>`; });
  h += `</tbody></table><button class="btn sm" type="button" data-act="addOh">+ เพิ่มรายการ</button><p class="hint" style="margin-top:8px">ค่าแรงทางอ้อมที่กรอกในขั้นที่ 3 แล้ว ไม่ต้องกรอกซ้ำที่นี่</p></div><div>`;
  const basisCtl = (k) => SEL(k + '.basis', Object.entries(BASES).map(([v, a]) => [v, a[0]]));
  const pb = b => BASES[b] || BASES.units;
  if (plant) {
    const b = S.oh.plant.basis;
    h += `<div class="card"><h3>เกณฑ์ที่ใช้เฉลี่ย</h3>${ROW('เกณฑ์', '', basisCtl('oh.plant'))}${ROW('ปริมาณงานปกติต่อเดือน', pb(b)[0] + 'ที่ทำได้ในเดือนปกติ', NI('oh.plant.normal', pb(b)[1]))}${b === 'mh' ? S.depts.map(d => ROW('ชั่วโมงเครื่องที่ใช้จริงในรอบนี้: ' + esc(d.name), '', NI('mh.' + d.id, 'ชม.'))).join('') : ''}${LIVE('ohplant')}</div>`;
  } else {
    S.depts.forEach((d, i) => {
      if (!S.oh.per[d.id]) S.oh.per[d.id] = { basis: 'units', normal: '' };
      const b = S.oh.per[d.id].basis;
      h += `<div class="card deptcard"><h3>${i + 1}. ${esc(d.name)}</h3>${ROW('เกณฑ์', '', basisCtl('oh.per.' + d.id))}${ROW('ปริมาณงานปกติต่อเดือน', '', NI('oh.per.' + d.id + '.normal', pb(b)[1]))}${b === 'mh' ? ROW('ชั่วโมงเครื่องที่ใช้จริงในรอบนี้', '', NI('mh.' + d.id, 'ชม.')) : ''}${LIVE('ohdept:' + i)}</div>`;
    });
  }
  h += WHY('เลือกเกณฑ์ยังไง และทำไมใช้ "ปริมาณงานปกติ"', `<p>เลือกเกณฑ์ที่ "สัมพันธ์กับค่าใช้จ่ายมากที่สุด" และ "นับง่าย"</p><p><b>จำนวนหน่วยที่ผลิต</b> เหมาะกับร้านที่ทำสินค้าชนิดเดียว · <b>ต้นทุนวัตถุดิบ</b> เมื่อค่าใช้จ่ายขึ้นกับมูลค่าวัตถุดิบ · <b>ค่าแรงงานทางตรง</b> หรือ <b>ชั่วโมงแรงงาน</b> เมื่อใช้คนเป็นหลัก · <b>ชั่วโมงเครื่องจักรหรือเตา</b> เมื่อใช้เครื่องเป็นหลัก เช่น ร้านขนมที่ใช้เตาอบ</p><p>อัตรา = ค่าใช้จ่ายต่อเดือน ÷ ปริมาณงานปกติต่อเดือน แล้วคิดเข้างาน = อัตรา × ปริมาณที่ใช้จริงในรอบนี้ (ระบบต้นทุนปกติ Normal Costing)</p><p>ที่ใช้ปริมาณปกติ ไม่ใช้ยอดเดือนนี้ เพราะเดือนที่ขายไม่ดี ค่าเช่าเท่าเดิมแต่ผลิตน้อย ต้นทุนต่อชิ้นจะพุ่ง แล้วจะตั้งราคาผิด</p>`);
  h += `<div class="card sub"><h3>รายการที่แอปเพิ่มเข้าค่าใช้จ่ายการผลิตให้เอง</h3>${LIVE('ohx')}</div></div></div>${nextBar()}</div>`;
  return h;
}

/* tab 5: spoilage */
function t5() {
  let h = `<div class="wrap"><h2>ขั้นที่ 5 ของเสีย เศษวัสดุ และของมีตำหนิ</h2><p class="lead">ของเสียปกติคือของเสียที่เลี่ยงไม่ได้ เช่น ไหม้ขอบ แตกตอนแกะ ชิมทดสอบ ต้นทุนรวมเข้าชิ้นที่ดี ส่วนของเสียเกินปกติ เช่น เตาเสีย ลืมตั้งเวลา เป็นขาดทุน ไม่ควรบวกเข้าราคาขาย</p>`;
  if (isJob()) {
    h += `<div class="grid"><div class="card"><h3>ของเสียของงานนี้</h3>${ROW('ของเสียปกติ', '', NI('job.ns', S.depts[S.depts.length - 1].unit))}${ROW('ของเสียเกินปกติ', '', NI('job.abn', S.depts[S.depts.length - 1].unit))}${ROW('ของเสียขายได้ต่อชิ้น', 'ว่างไว้ถ้าขายไม่ได้', NI('job.salvage', 'บาท'))}<label class="mut">ของเสียปกติเกิดจากอะไร</label>${SEG('job.spMethod', [['moh', 'กระบวนการผลิตปกติของร้าน'], ['job', 'งานนี้โดยเฉพาะ']])}${WHY('ต่างกันยังไง', '<p><b>กระบวนการผลิตปกติ</b> (Loss charged to MOH) ของเสียเกิดได้กับทุกงาน ต้นทุนของเสียสุทธิไปเข้าค่าใช้จ่ายการผลิตของร้าน งานนี้รับต้นทุนเฉพาะชิ้นที่ดี</p><p><b>งานนี้โดยเฉพาะ</b> (Loss absorbed by the job) เช่น ลูกค้าขอแบบยาก ต้นทุนของเสียสุทธิรวมอยู่ในงานนี้ ต้นทุนต่อชิ้นที่ดีจึงสูงขึ้น</p><p>ของเสียเกินปกติเป็นขาดทุนเสมอ</p>')}${LIVE('jobsp')}</div>`;
  } else {
    h += `<div class="card"><h3>คิดต้นทุนของเสียปกติแบบไหน</h3>${SEG('nsMethod', [['compute', 'คำนวณต้นทุนหน่วยเสียปกติ'], ['ignore', 'ไม่คำนวณต้นทุนหน่วยเสียปกติ']])}${WHY('ต่างกันยังไง', '<p><b>คำนวณต้นทุนหน่วยเสียปกติ</b> นับหน่วยเสียปกติในหน่วยเทียบเท่า หาต้นทุนของเสียปกติแยกให้เห็น แล้วโอนให้หน่วยที่ผ่านจุดตรวจสอบ (ถ้างานค้างปลายงวดยังไม่ถึงจุดตรวจ สินค้าโอนออกรับไปทั้งหมด) เห็นชัดว่าของเสียทำให้ต้นทุนเพิ่มเท่าไหร่</p><p><b>ไม่คำนวณ</b> ไม่นับหน่วยเสียปกติในหน่วยเทียบเท่า ต้นทุนจะกระจายเข้าหน่วยที่ดีเอง ผลรวมใกล้เคียงกัน แต่ไม่เห็นต้นทุนของเสียแยก</p>')}</div><div class="grid">`;
    S.depts.forEach((d, i) => {
      const k = 'depts.' + i + '.sp', u = d.unit || 'หน่วย';
      h += `<div class="card deptcard"><h3>${i + 1}. ${esc(d.name)}</h3>${SEG(k + '.mode', [['pct', 'กรอกของเสียรวม + % ปกติ'], ['units', 'กรอกจำนวนแยกเอง']])}`;
      if (d.sp.mode === 'units') h += ROW('ของเสียปกติ', '', NI(k + '.ns', u)) + ROW('ของเสียเกินปกติ', '', NI(k + '.abn', u));
      else h += ROW('ของเสียทั้งหมดในรอบนี้', '', NI(k + '.total', u)) + ROW('ของเสียปกติไม่เกิน', '% ของชิ้นดีที่ผ่านจุดตรวจสอบ', NI(k + '.pct', '%'));
      h += ROW('จุดตรวจสอบ', 'ตรวจเจอของเสียตอนทำไปแล้วกี่ % (ตอนท้าย = 100)', NI(k + '.ip', '%'));
      h += ROW('ของเสียขายได้ต่อหน่วย', 'ว่างไว้ถ้าขายไม่ได้', NI('depts.' + i + '.sp.salvage', 'บาท'));
      h += LIVE('sp:' + i) + '</div>';
    });
    h += `</div>`;
    h += `<div class="grid">`;
  }
  h += `<div class="card"><h3>เศษวัสดุ (Scrap)</h3><p class="hint">เศษที่เหลือจากการผลิตแล้วขายได้ เช่น เศษผ้า เศษแป้งอบขายเป็นท็อปปิ้ง</p>${ROW('เงินที่ขายเศษได้ในรอบนี้', '', NI('scrap.amt', 'บาท'))}${SEG('scrap.how', [['reduce', 'นำไปลดต้นทุน'], ['income', 'บันทึกเป็นรายได้อื่น']])}${!isJob() && S.scrap.how === 'reduce' ? ROW('เศษเกิดในขั้นตอน', '', SEL('scrap.dept', deptOpts())) : ''}${WHY('เลือกแบบไหน', '<p>เศษมูลค่าต่ำ หรือไม่อยากยุ่งยาก → <b>รายได้อื่น</b> ต้นทุนไม่เปลี่ยน</p><p>อยากให้ต้นทุนสะท้อนเงินที่ได้คืน → <b>นำไปลดต้นทุน</b> ถ้ารู้ว่าเป็นเศษของงานไหนลดที่งานนั้น ถ้าไม่รู้ลดที่ค่าใช้จ่ายการผลิตของขั้นตอนที่เกิด</p>')}</div>`;
  h += `<div class="card"><h3>สินค้ามีตำหนิที่แก้ไขได้ (Defective)</h3><p class="hint">ของที่ไม่ได้มาตรฐานแต่แก้แล้วขายเป็นของดีได้ กรอกต้นทุนที่ใช้แก้ไข (วัตถุดิบ ค่าแรง ค่าใช้จ่าย)</p>${ROW('ต้นทุนการแก้ไขรวม', '', NI('rework.amt', 'บาท'))}${SEG('rework.cause', [['normal', 'เกิดจากกระบวนการปกติ'], ['job', 'เกิดจากงานนี้โดยเฉพาะ']])}${!isJob() ? ROW('แก้ไขในขั้นตอน', '', SEL('rework.dept', deptOpts())) : ''}${WHY('ต่างกันยังไง', '<p><b>กระบวนการปกติ</b> → ต้นทุนแก้ไขเข้าค่าใช้จ่ายการผลิต เฉลี่ยให้ทุกชิ้น</p><p><b>งานนี้โดยเฉพาะ</b> เช่น ลูกค้าขอแบบที่แก้ยาก → รวมเข้าต้นทุนงานนี้</p><p>ถ้าเป็นตำหนิเกินปกติ ต้นทุนแก้ไขเป็นขาดทุน ไม่ควรกรอกที่นี่</p>')}</div></div>`;
  h += nextBar() + '</div>';
  return h;
}

/* tab 6: joint */
function t6() {
  const J = S.joint;
  let h = `<div class="wrap"><h2>ขั้นที่ 6 ผลิตรอบเดียวได้หลายอย่าง (ผลิตภัณฑ์ร่วม)</h2><p class="lead">บางการผลิตได้สินค้าหลายอย่างพร้อมกันจากต้นทุนก้อนเดียว เช่น อบคุกกี้ได้ชิ้นสวยกับไซส์มินิ นมดิบแยกเป็นนมกับครีม หมู 1 ตัวได้หลายส่วน ต้นทุนก้อนนี้เรียกว่า "ต้นทุนร่วม" (Joint cost) ต้องปันส่วนให้แต่ละสินค้า ถ้าไม่ใช่กรณีนี้ ข้ามขั้นนี้ได้เลย</p>`;
  h += `<div class="card">${CHK('joint.on', '<b>ผลิตครั้งเดียวได้หลายอย่าง</b> ใช้ต้นทุนของขั้นตอนสุดท้ายเป็นต้นทุนร่วม')}`;
  if (J.on) {
    h += `<div class="grid"><div><label class="mut">ปันส่วนต้นทุนร่วมตาม</label>${SEG('joint.method', [['phys', 'ปริมาณ'], ['sales', 'มูลค่าขาย ณ จุดแยก'], ['nrv', 'มูลค่าสุทธิที่คาดว่าจะได้รับ (NRV)']])}${WHY('เลือกแบบไหน', '<p><b>ปริมาณ</b> (Physical) ง่าย แต่สินค้าราคาถูกจะรับต้นทุนเท่าสินค้าราคาแพง อาจทำให้ดูเหมือนขาดทุน</p><p><b>มูลค่าขาย ณ จุดแยก</b> (Sales value at split-off) ใช้เมื่อขายได้ทันทีที่แยกออกมา สินค้าแพงรับต้นทุนมาก</p><p><b>NRV</b> (Net realizable value) ใช้เมื่อต้องผลิตต่อหลังจุดแยก = มูลค่าขายสุดท้าย − ต้นทุนผลิตต่อ</p>')}</div>`;
    h += `<div><label class="mut">ผลพลอยได้ (สินค้ามูลค่าน้อย) คิดแบบไหน</label>${SEG('joint.byHow', [['deduct', 'หักออกจากต้นทุนร่วม'], ['income', 'บันทึกเป็นรายได้อื่น']])}${WHY('ต่างกันยังไง', '<p><b>หักออกจากต้นทุนร่วม</b> (NRV method) นำมูลค่าสุทธิของผลพลอยได้ไปลดต้นทุนร่วมก่อนปันส่วน สินค้าหลักจึงต้นทุนต่ำลง</p><p><b>บันทึกเป็นรายได้อื่น</b> (Other income) ไม่ยุ่งกับต้นทุน ผลพลอยได้ต้นทุนเป็น 0 เงินที่ขายได้เป็นรายได้อื่น</p>')}</div></div>`;
    const pl = J.method === 'sales' ? 'ราคาขาย ณ จุดแยก/หน่วย' : 'ราคาขายสุดท้าย/หน่วย';
    h += `<div class="scroll"><table class="tbl" style="min-width:760px"><thead><tr><th>สินค้า</th><th class="r">ปริมาณ</th><th>หน่วย</th><th class="r">${pl}</th>${J.method === 'nrv' ? '<th class="r">ต้นทุนผลิตต่อหลังจุดแยก (รวม)</th>' : ''}<th>ผลพลอยได้</th><th></th></tr></thead><tbody>`;
    J.items.forEach((it, i) => { const k = 'joint.items.' + i; h += `<tr><td>${TI(k + '.name', 'ชื่อสินค้า')}</td><td>${NI(k + '.qty')}</td><td style="width:7em">${TI(k + '.unit', 'ชิ้น')}</td><td>${NI(k + '.price')}</td>${J.method === 'nrv' ? `<td>${NI(k + '.further')}</td>` : ''}<td style="text-align:center"><input type="checkbox" data-k="${k}.by" data-t="b" data-re="1" ${it.by ? 'checked' : ''} aria-label="ผลพลอยได้"></td><td><button class="x" type="button" data-act="delJ" data-i="${i}" aria-label="ลบ">×</button></td></tr>`; });
    h += `</tbody></table></div><button class="btn sm" type="button" data-act="addJ">+ เพิ่มสินค้า</button>${LIVE('joint')}`;
  }
  h += `</div>${nextBar()}</div>`;
  return h;
}

/* tab 7: results */
const COLORS = { dm: 'var(--good)', dl: 'var(--brn)', moh: 'var(--lim)', sp: 'var(--org)' };
const ELN = { dm: 'วัตถุดิบ', dl: 'ค่าแรง', moh: 'ค่าใช้จ่ายการผลิต', sp: 'ของเสียปกติ' };
function t7() {
  const F = M.F, u = headUnit(M), per = headPer(M), per0 = headPer(M0);
  const pv = headPV(M);
  const own = per - per0;
  let h = `<div class="wrap"><h2>ขั้นที่ 7 ผลลัพธ์</h2>`;
  h += warnBox();
  h += `<div class="two"><div class="card"><div class="mut">ต้นทุนต่อ ${esc(u)} รวมค่าแรงตัวเอง ← ใช้ตัวนี้ตั้งราคา</div><div class="big num">${fm(per)}</div><div>บาท ต่อ ${esc(u)}${M.J && M.J.mains.length ? ' · ' + esc(M.J.mains[0].name) : ''}</div>`;
  const parts = ['dm', 'dl', 'moh', 'sp'].map(e => [e, pv[e] || 0]);
  const T = parts.reduce((s, p) => s + Math.max(0, p[1]), 0) || 1;
  h += `<div class="stack">${parts.map(([e, v]) => v > 0 ? `<i style="width:${v / T * 100}%;background:${COLORS[e]}" title="${ELN[e]}"></i>` : '').join('')}</div>`;
  h += `<div class="keys">${parts.map(([e, v]) => `<span><b style="background:${COLORS[e]}"></b>${ELN[e]}${e === 'dl' && own > 0 ? ` <small class="mut">(ค่าแรงคุณ ${fm(own)})</small>` : ''}</span><span class="num">${fm(v)}</span><span class="num mut">${fm(v / T * 100, 1)}%</span>`).join('')}<span class="ks">รวม</span><span class="ks num">${fm(per)}</span><span class="ks num">100%</span></div>`;
  const top = parts.slice().sort((a, b) => b[1] - a[1])[0];
  h += `<p style="margin-top:12px">ส่วนที่แพงที่สุดคือ <b>${ELN[top[0]]}</b> ${fm(top[1] / T * 100, 0)}% ของต้นทุน ${top[0] === 'dm' ? biggestMat() : ''} ถ้าจะลดต้นทุน เริ่มดูที่ส่วนนี้ก่อน</p>`;
  if (S.nsMethod === 'ignore' && !isJob()) h += `<p class="hint">เลือก "ไม่คำนวณต้นทุนหน่วยเสียปกติ" ต้นทุนของเสียปกติจึงกระจายอยู่ในส่วนอื่น ไม่แสดงแยก</p>`;
  h += `</div><div><div class="card"><div class="mut">ต้นทุนต่อ ${esc(u)} ถ้าไม่รวมค่าแรงตัวเอง</div><div style="font:600 36px Prompt;margin:4px 0">${fm(per0)} <span style="font-size:16px">บาท</span></div>${N(S.own.hours) > 0 ? `<p class="hint">ต่างกัน ${fm(own)} บาทต่อ ${esc(u)} คือค่าแรงของคุณ ถ้าตั้งราคาจากตัวเลขนี้ กำไรที่เห็นจะรวมค่าแรงตัวเองอยู่ด้วย</p>` : `<div class="warn">ยังไม่ได้กรอกเวลาที่คุณลงมือผลิตเอง (ขั้นที่ 3)</div>`}<p class="hint">ใช้ตั้งราคาเท่านั้น ไม่ใช่ตัวเลขลงบัญชี</p></div>`;
  h += `<div class="card"><h3>สรุปรอบนี้</h3><div class="kv">${sumLines(M).map(([a, b, c]) => `<span class="${c || ''}">${a}</span><span class="num ${c || ''}">${b}</span>`).join('')}</div><button class="btn pri" type="button" data-act="copy" style="margin-top:12px">คัดลอกผลลัพธ์</button></div></div></div>`;
  if (M.J) h += jointTable(M.J);
  h += `<div class="card"><h3>เอาไปใช้ต่อ</h3><p>นำต้นทุนต่อ ${esc(u)} <b>${fm(per)} บาท</b> ไปกรอกในช่อง "ต้นทุนสินค้า" ของแอป <b>จุดคุ้มทุนและการตั้งราคา by EDUCO ACCOUNTING</b> เพื่อหาว่าต้องขายกี่ชิ้นถึงไม่ขาดทุน และควรตั้งราคาเท่าไหร่</p></div>`;
  h += `<details class="card stepbox" open><summary style="cursor:pointer;font:600 19px Prompt">ดูวิธีคิดทีละขั้น</summary>${howTo()}</details>`;
  h += nextBar() + '</div>';
  return h;
}
function biggestMat() {
  let best = null;
  for (const m of S.mats) { const c = M.mv[m.id].cost; if (!best || c > best[1]) best = [m.name, c]; }
  const tot = S.mats.reduce((s, m) => s + M.mv[m.id].cost, 0);
  return best && tot ? `(ตัวที่แพงสุดคือ ${esc(best[0])} ${fm(best[1] / tot * 100, 0)}% ของค่าวัตถุดิบ)` : '';
}
function sumLines(m) {
  const F = m.F, u = F.unit, L = [];
  L.push([isJob() ? 'ชิ้นดีที่ได้' : 'ผลิตเสร็จ', fu(F.units) + ' ' + esc(u)]);
  L.push(['ต้นทุนการผลิตของชิ้นที่เสร็จ', B(F.cost)]);
  if (!isJob() && F.ewip > 0) L.push(['ต้นทุนของทำค้างปลายงวด (ยกไปรอบหน้า)', B(F.ewip)]);
  if (F.abnLoss > 0) L.push(['ขาดทุนจากของเสียเกินปกติ (ห้ามบวกเข้าราคา)', B(F.abnLoss), 'neg']);
  if (m.period > 0) L.push(['ส่วนเพิ่ม OT จากความผิดพลาด (ค่าใช้จ่ายประจำงวด ไม่รวมในต้นทุน)', B(m.period), 'neg']);
  if (isJob() && F.job.nsLossMoh > 0) L.push(['ขาดทุนสุทธิจากของเสียปกติ เข้าค่าใช้จ่ายการผลิตของร้าน', B(F.job.nsLossMoh)]);
  if (isJob() && m.reworkMoh > 0) L.push(['ต้นทุนแก้ไขของตำหนิ เข้าค่าใช้จ่ายการผลิตของร้าน', B(m.reworkMoh)]);
  if (m.scrapIncome > 0) L.push(['รายได้อื่นจากขายเศษวัสดุ', B(m.scrapIncome)]);
  const sv = isJob() ? F.job.spoiledInv : m.R.reduce((s, r) => s + r.S, 0);
  if (sv > 0) L.push(['ของเสียรอขาย (มูลค่าที่คาดว่าจะขายได้)', B(sv)]);
  if (m.J && m.J.bys.some(b => b.income > 0)) L.push(['รายได้อื่นจากผลพลอยได้', B(m.J.bys.reduce((s, b) => s + (b.income || 0), 0))]);
  return L;
}
function jointTable(J) {
  let h = `<div class="card"><h3>ต้นทุนแต่ละสินค้า (ผลิตภัณฑ์ร่วม)</h3><div class="scroll"><table class="tbl" style="min-width:720px"><thead><tr><th>สินค้า</th><th class="r">ปริมาณ</th><th class="r">เกณฑ์ปันส่วน</th><th class="r">สัดส่วน</th><th class="r">ต้นทุนร่วมที่ได้รับ</th><th class="r">ต้นทุนผลิตต่อ</th><th class="r">ต้นทุนรวม</th><th class="r">ต้นทุนต่อหน่วย</th></tr></thead><tbody>`;
  for (const i of J.mains) h += `<tr><td>${esc(i.name)}</td><td class="r">${fu(i.qty)} ${esc(i.unit || '')}</td><td class="r">${fm(i.basis)}</td><td class="r">${fm(i.share * 100, 2)}%</td><td class="r">${fm(i.alloc)}</td><td class="r">${fm(i.further)}</td><td class="r">${fm(i.total)}</td><td class="r"><b>${fm(i.per)}</b></td></tr>`;
  for (const i of J.bys) h += `<tr><td>${esc(i.name)} <span class="pill">ผลพลอยได้</span></td><td class="r">${fu(i.qty)} ${esc(i.unit || '')}</td><td class="r">-</td><td class="r">-</td><td class="r">${fm(i.alloc)}</td><td class="r">${fm(J.deduct ? i.further : 0)}</td><td class="r">${fm(i.total)}</td><td class="r">${fm(i.per)}</td></tr>`;
  h += `</tbody></table></div><p class="hint">ต้นทุนร่วม ${B(M.F.cost)}${J.bys.length && J.deduct ? ` หัก มูลค่าสุทธิของผลพลอยได้ ${B(J.byNRV)} เหลือปันส่วน ${B(J.C)}` : ''}</p></div>`;
  return h;
}
function howTo() {
  const m = M; let h = '';
  h += `<h4>Step 1 ต้นทุนวัตถุดิบ (${S.method === 'fifo' ? 'FIFO' : 'ถัวเฉลี่ยถ่วงน้ำหนัก'})</h4><ol>`;
  for (const mt of S.mats) h += `<li>${matHow(mt)}</li>`;
  h += `</ol><h4>Step 2 ค่าแรง</h4><ol>`;
  for (const r of m.LL) h += `<li>${labHow(r)}</li>`;
  if (m.own) h += `<li>ค่าแรงของคุณ = ${fu(N(S.own.hours))} ชม. × ${fm(N(S.own.rate))} = <b>${fm(m.own)}</b> บาท (เป็นค่าแรงทางตรง รวมเฉพาะตัวเลข "รวมค่าแรงตัวเอง")</li>`;
  h += `</ol><h4>Step 3 ค่าใช้จ่ายการผลิตคิดเข้างาน</h4><ol>`;
  for (const x of m.D) if (x.ohTot || x.ohApplied || x.mohX) h += `<li>${esc(x.d.name)}: อัตรา = ${fm(x.ohTot)} ÷ ${fu(x.ohNormal)} ${BASES[x.ohBasis][1]} = ${rateTxt(x)} → คิดเข้างาน = ${rateTxt(x)} × ${fu(x.ohAct)} ${BASES[x.ohBasis][1]} = <b>${fm(x.ohApplied)}</b>${x.mohX ? ` บวกรายการที่แอปเพิ่มให้ ${fm(x.mohX)} รวม <b>${fm(x.ohApplied + x.mohX)}</b>` : ''}</li>`;
  h += `</ol>`;
  if (isJob()) {
    const j = m.F.job;
    h += `<h4>Step 4 ต้นทุนงานสั่งทำ</h4><ol><li>ต้นทุนรวมของงาน = วัตถุดิบ + ค่าแรง + ค่าใช้จ่ายการผลิต${j.jobRework ? ' + ต้นทุนแก้ไขของตำหนิ' : ''}${j.jobScrap ? ' − เงินขายเศษวัสดุ' : ''} = <b>${fm(j.T)}</b></li><li>ต้นทุนต่อชิ้นก่อนแยกของเสีย = ${fm(j.T)} ÷ ${fu(j.Q)} = ${fm(j.unit)}</li>`;
    if (j.ns) h += S.job.spMethod === 'job' ? `<li>ของเสียปกติรวมอยู่ในงานนี้ หักเฉพาะมูลค่าที่ขายได้ ${fu(j.ns)} × ${fm(N(S.job.salvage))} = ${fm(j.ns * N(S.job.salvage))}</li>` : `<li>ย้ายต้นทุนของเสียปกติออกจากงาน ${fu(j.ns)} × ${fm(j.unit)} = ${fm(j.ns * j.unit)} (ขาดทุนสุทธิหลังหักมูลค่าขายได้ ${fm(j.nsLossMoh)} เข้าค่าใช้จ่ายการผลิตของร้าน)</li>`;
    if (j.abn) h += `<li>ของเสียเกินปกติ ${fu(j.abn)} × ${fm(j.unit)} = ${fm(j.abnCost)} เป็นขาดทุน</li>`;
    h += `<li>ต้นทุนงานสุทธิ ${fm(j.jobCost)} ÷ ชิ้นดี ${fu(j.good)} = <b>${fm(j.per)}</b> บาทต่อชิ้น</li></ol>`;
  } else {
    h += `<h4>Step 4 หน่วยเทียบเท่าและต้นทุนต่อหน่วย (ดูตารางเต็มในขั้นที่ 8)</h4><ol>`;
    for (const r of m.R) h += `<li>${esc(r.d.name)}: ต้นทุนต่อหน่วยเทียบเท่ารวม <b>${fm(r.rateSum)}</b> บาท (${r.cols.map(c => esc(c.label) + ' ' + fm(c.rate)).join(' + ')}) → สินค้าโอนออก ${fu(r.TR)} ${esc(r.d.unit)} ต้นทุน <b>${fm(r.trTotal)}</b></li>`;
    h += `</ol>`;
  }
  h += `<h4>Step ${isJob() ? 5 : 5} ต้นทุนต่อชิ้น</h4><p>${m.J ? 'ต้นทุนร่วมปันส่วนให้แต่ละสินค้าตามตารางด้านบน' : `${fm(m.F.cost)} ÷ ${fu(m.F.units)} ${esc(m.F.unit)} = <b>${fm(m.F.per)}</b> บาท`}</p>`;
  return h;
}
const rateTxt = x => (x.ohBasis === 'dm' || x.ohBasis === 'dl') ? fm(x.ohRate * 100) + '%' : fm(x.ohRate) + ' บาท/' + BASES[x.ohBasis][1];
function matHow(mt) {
  const r = M.mv[mt.id], nm = esc(mt.name || 'วัตถุดิบ'), u = esc(mt.buyU);
  let s = `<b>${nm}</b> ใช้ ${fu(N(mt.use))} ${esc(mt.useU)}${mt.useU !== mt.buyU ? ` = ${fu(r.useBuy)} ${u}` : ''}`;
  if (S.method === 'fifo') s += ': ' + r.steps.map(st => `${fu(st.q)} × ${fm(st.uc)}${st.short ? ' (ส่วนที่ขาด ใช้ราคาล่าสุด)' : ''}`).join(' + ') + ` = <b>${fm(r.cost)}</b>`;
  else s += `: ราคาเฉลี่ย = ${fm(r.A)} ÷ ${fu(r.Q)} = ${fm(r.avg, 4)} → ${fu(r.useBuy)} × ${fm(r.avg, 4)} = <b>${fm(r.cost)}</b>`;
  if (r.freight) s += ` <span class="mut">(รวมค่าส่ง ${fm(r.freight)})</span>`;
  return s;
}
function labHow(r) {
  const l = r.l; let s = `<b>${esc(l.name || 'คนงาน')}</b>: `;
  s += l.plan === 'hour' ? `${fu(N(l.hours))} ชม. × ${fm(N(l.rate))}` : l.plan === 'piece' ? `${fu(N(l.pieces))} ชิ้น × ${fm(N(l.prate))}` : `${fu(N(l.days))} วัน × ${fm(N(l.minDay))} + เกินเป้า ${fu(N(l.excess))} ชิ้น × ${fm(N(l.bonus))}`;
  s += ` = ${fm(r.reg)}`;
  if (r.otH) s += ` · OT ${fu(r.otH)} ชม. ค่าแรงปกติ ${fm(r.otBase)} ส่วนเพิ่ม ${fm(r.premJob + r.premGen + r.premErr)}`;
  if (r.ss) s += ` · ประกันสังคมนายจ้าง ${fm(r.ss)}`;
  s += ` → ค่าแรงทางตรง <b>${fm(r.toDL)}</b>${r.toMOH ? ` · เข้าค่าใช้จ่ายการผลิต ${fm(r.toMOH)}` : ''}${r.period ? ` · ค่าใช้จ่ายประจำงวด ${fm(r.period)}` : ''}`;
  return s;
}

/* tab 8: production report */
function t8() {
  const m = REPOWN ? M : M0;
  let h = `<div class="wrap"><h2>ขั้นที่ 8 ${isJob() ? 'บัตรต้นทุนงานสั่งทำ (Job Cost Sheet)' : 'รายงานการผลิต (Cost of Production Report)'}</h2><p class="lead">แอปเติมตัวเลขให้ทุกช่อง ${isJob() ? '' : `วิธี${S.method === 'fifo' ? 'เข้าก่อนออกก่อน (FIFO)' : 'ถัวเฉลี่ยถ่วงน้ำหนัก (Weighted average)'} · ${S.round === 'book' ? 'ปัดเศษแบบตำรา' : 'คิดละเอียดไม่ปัด'} · ${S.nsMethod === 'ignore' ? 'ไม่คำนวณต้นทุนหน่วยเสียปกติ' : 'คำนวณต้นทุนหน่วยเสียปกติ'}`}</p>`;
  h += `<div class="seg"><button type="button" data-repown="1" aria-pressed="${REPOWN}">รวมค่าแรงตัวเอง</button><button type="button" data-repown="0" aria-pressed="${!REPOWN}">ไม่รวมค่าแรงตัวเอง</button></div>`;
  h += warnBox(t => t.includes('ขั้นตอน "'));
  if (isJob()) h += jobSheet(m); else m.R.forEach((r, i) => { h += `<div class="scroll">${report(r, i)}</div>`; });
  h += `<p><button class="btn" type="button" onclick="window.print()">พิมพ์หน้านี้</button></p>${nextBar()}</div>`;
  return h;
}
function report(r, i) {
  const fifo = r.fifo, u = esc(r.d.unit), C = r.cols, n = C.length;
  const td = (v, cls = '') => `<td class="${cls}">${v}</td>`;
  const blank = k => Array(k).fill('<td></td>').join('');
  const row = (label, phys, vals, cls = '') => `<tr class="${cls}"><td>${label}</td><td>${phys}</td>${vals ? vals.map(v => td(v)).join('') : blank(n)}</tr>`;
  const pctTxt = w => C.filter(c => c.key !== 'trin').map(c => `${shortLbl(c)} ${fu(w(c))}%`).join(' ');
  let h = `<table class="rep"><caption>ขั้นตอนที่ ${i + 1} ${esc(r.d.name)} <small>(${u})</small></caption><thead><tr><th></th><th>หน่วยนับได้<br>(Physical units)</th>${C.map(c => `<th>${esc(shortLbl(c))}</th>`).join('')}</tr></thead><tbody>`;
  h += `<tr class="hd"><td colspan="${n + 2}">หน่วยสินค้า (Units)</td></tr>`;
  h += row(`งานระหว่างทำต้นงวด (Beginning WIP)${r.b ? `<br><small>${pctTxt(c => c.bw * 100)}</small>` : ''}`, fu(r.b), null, 'ind');
  h += row(i === 0 ? 'หน่วยที่เริ่มผลิตในงวด (Started)' : 'หน่วยที่รับโอนจากขั้นก่อน (Transferred in)', fu(r.t), null, 'ind');
  if (r.inc) h += row('หน่วยเพิ่ม (Increase in units)', fu(r.inc), null, 'ind');
  h += row('รวมหน่วยสินค้าเพื่อการผลิต', fu(r.U), null, 'tot');
  h += `<tr><td colspan="${n + 2}" style="color:var(--mut);font-size:13px">หน่วยเทียบเท่า (Equivalent units)</td></tr>`;
  if (fifo) {
    h += row('สินค้าที่ผลิตเสร็จและโอนออก: จากงานระหว่างทำต้นงวด (From beginning WIP)<br><small>ใส่เพิ่มให้เสร็จ</small>', fu(r.b), C.map(c => fu(c.euFromB)), 'ind');
    h += row('สินค้าที่ผลิตเสร็จและโอนออก: เริ่มผลิตและเสร็จในงวด (Started and completed)', fu(r.SC), C.map(c => fu(c.euSC)), 'ind');
  } else h += row(`สินค้าที่ผลิตเสร็จและโอนออก (Transferred out${i === M.R.length - 1 ? ' to finished goods' : ' to next department'})`, fu(r.TR), C.map(() => fu(r.TR)), 'ind');
  if (r.ns || r.abn) {
    h += row('หน่วยเสียปกติ (Normal spoilage units)', fu(r.ns), C.map(c => r.comp ? fu(c.euNs) : '-'), 'ind');
    h += row('หน่วยเสียเกินปกติ (Abnormal spoilage units)', fu(r.abn), C.map(c => fu(c.euAb)), 'ind');
  }
  h += row(`งานระหว่างทำปลายงวด (Ending WIP)${r.e ? `<br><small>${pctTxt(c => c.ew * 100)}</small>` : ''}`, fu(r.e), C.map(c => fu(c.euE)), 'ind');
  h += row('รวมหน่วยสินค้าผลผลิต', fu(r.TR + r.ns + r.abn + r.e), C.map(c => fu(c.eu)), 'tot');
  h += `<tr class="hd"><td colspan="${n + 2}">ต้นทุนเพื่อการผลิต (Unit costs)</td></tr>`;
  const bwT = C.reduce((s, c) => s + (+c.bwCost || 0), 0), adT = C.reduce((s, c) => s + (+c.added || 0), 0);
  h += row('งานระหว่างทำต้นงวด (Beginning WIP)', fm(bwT), fifo ? C.map(() => '') : C.map(c => fm(+c.bwCost || 0)), 'ind');
  h += row('ต้นทุนที่เกิดขึ้นในงวด (Cost incurred in current period)', fm(adT), C.map(c => fm(+c.added || 0)), 'ind');
  h += row('รวมต้นทุนเพื่อการผลิต (Total cost)', fm(bwT + adT), C.map(c => fm(fifo ? (+c.added || 0) : (+c.bwCost || 0) + (+c.added || 0))), 'tot');
  if (r.S) { h += row('หัก สินค้าเสียที่คาดว่าจะขายได้', '(' + fm(r.S) + ')', C.map(c => '(' + fm(c.ded) + ')'), 'ind'); h += row('รวมต้นทุนเพื่อการผลิตสุทธิ', fm(bwT + adT - r.S), C.map(c => fm(c.net)), 'tot'); }
  h += row(fifo ? 'หน่วยเทียบเท่าของงานที่ทำในงวดนี้ (EU)' : 'หน่วยเทียบเท่า (EU)', '', C.map(c => fu(c.eu)), 'ind');
  h += row('ต้นทุนต่อหน่วยเทียบเท่า (Cost per EU)', fm(r.rateSum), C.map(c => fm(c.rate)), 'rate');
  h += `<tr class="hd"><td colspan="${n + 2}">ต้นทุนของผลผลิต (Costs)</td></tr>`;
  const line = (label, v, how = '', cls = 'ind') => `<tr class="${cls}"><td>${label}</td><td>${v}</td><td colspan="${n}" style="text-align:left;color:var(--mut);font-size:13px">${how}</td></tr>`;
  h += line('<b>ต้นทุนสินค้าที่ผลิตเสร็จและโอนออก</b>', '', '', '');
  if (fifo) {
    h += line('งานระหว่างทำต้นงวด ยอดยกมา', fm(r.trB), '', 'ind2');
    C.forEach(c => { if (c.euFromB) h += line('ต้นทุนที่ใส่เพิ่มในงวดนี้: ' + esc(shortLbl(c)), fm(c.toComp), `${fu(c.euFromB)} × ${fm(c.rate)}`, 'ind2'); });
    h += line('ต้นทุนที่เริ่มผลิตและเสร็จในงวดปัจจุบัน', fm(r.trSC), `${fu(r.SC)} × ${fm(r.rateSum)}${r.plug ? ` ปรับเศษ ${fm(r.plug)}` : ''}`, 'ind2');
  } else h += line('สินค้าโอนออก', fm(r.trSC), `${fu(r.TR)} × ${fm(r.rateSum)}${r.plug ? ` ปรับเศษ ${fm(r.plug)}` : ''}`, 'ind2');
  if (r.nsToTR) h += line('ต้นทุนสินค้าเสียปกติ', fm(r.nsToTR), r.nsToE ? `ส่วนของสินค้าโอนออก (ปันตามหน่วย ${fu(r.TR)} : ${fu(r.e)})` : `${fu(r.ns)} หน่วย ทั้งหมดเป็นของสินค้าโอนออก`, 'ind2');
  h += line('รวมต้นทุนสินค้าที่ผลิตเสร็จและโอนออก', `<b>${fm(r.trTotal)}</b>`, r.TR ? `ต่อหน่วย ${fm(r.trTotal / r.TR, 4)} บาท` : '', 'tot');
  h += line('<b>งานระหว่างทำปลายงวด (Ending WIP)</b>', '', '', '');
  C.forEach(c => { h += line(esc(shortLbl(c)), fm(c.ewCost), `${fu(c.euE)} × ${fm(c.rate)}`, 'ind2'); });
  if (r.nsToE) h += line('ต้นทุนสินค้าเสียปกติ', fm(r.nsToE), 'ส่วนของงานค้างที่ผ่านจุดตรวจสอบแล้ว', 'ind2');
  h += line('รวมงานระหว่างทำปลายงวด', fm(r.ewTotal), '', 'tot');
  if (r.abnCost) h += line('ต้นทุนสินค้าเสียเกินปกติ (ขาดทุน)', fm(r.abnCost), `${fu(r.abn)} หน่วย`, 'loss');
  const grand = r.trTotal + r.ewTotal + r.abnCost;
  h += line('<b>รวมต้นทุนของผลผลิต (Total cost)</b>', `<b>${fm(grand)}</b>`, Math.abs(grand - r.netTotal) < .01 ? '✓ เท่ากับรวมต้นทุนเพื่อการผลิต' + (r.S ? 'สุทธิ' : '') : '⚠ ไม่เท่ากับรวมต้นทุน ต่าง ' + fm(grand - r.netTotal), 'tot');
  return h + '</tbody></table>';
}
const shortLbl = c => c.key === 'trin' ? 'TR-in' : c.key === 'dl' ? 'DL' : c.key === 'moh' ? 'MOH' : (c.label === 'วัตถุดิบทางตรง (DM)' ? 'DM' : 'DM ' + c.label.replace('วัตถุดิบ ', ''));
function jobSheet(m) {
  const j = m.F.job, D = j.D;
  let h = `<div class="scroll"><table class="rep"><caption>บัตรต้นทุนงานสั่งทำ: ${esc(S.job.name || S.name)}</caption><thead><tr><th>รายการ</th><th>ต้นทุนรวม</th><th>ต้นทุนต่อหน่วย (${fu(j.Q)} หน่วย)</th></tr></thead><tbody>`;
  const r = (a, v, cls = 'ind') => `<tr class="${cls}"><td>${a}</td><td>${fm(v)}</td><td>${j.Q ? fm(v / j.Q) : '-'}</td></tr>`;
  h += `<tr class="hd"><td colspan="3">ต้นทุนการผลิต</td></tr>`;
  D.forEach(x => { if (x.dmTot) h += r('ต้นทุนวัตถุดิบทางตรง (DMC) - ' + esc(x.d.name), x.dmTot); });
  D.forEach(x => { if (x.dl) h += r('ค่าแรงงานทางตรง (DLC) - ' + esc(x.d.name), x.dl); });
  D.forEach(x => { if (x.ohApplied) h += r(`ค่าใช้จ่ายการผลิตจัดสรร (Applied MOH) - ${esc(x.d.name)} <small>${rateTxt(x)} × ${fu(x.ohAct)}</small>`, x.ohApplied); });
  if (j.jobRework) h += r('ต้นทุนการแก้ไขสินค้ามีตำหนิ (Rework cost)', j.jobRework);
  if (j.jobScrap) h += r('หัก เงินขายเศษวัสดุ', -j.jobScrap);
  h += r('รวมต้นทุนการผลิต', j.T, 'tot');
  const r0 = (a, v, cls = 'ind') => `<tr class="${cls}"><td>${a}</td><td>${fm(v)}</td><td></td></tr>`;
  if (j.ns && S.job.spMethod !== 'job') h += r0(`หัก ต้นทุนสินค้าเสียปกติ ${fu(j.ns)} หน่วย × ${fm(j.unit)} ย้ายไปค่าใช้จ่ายการผลิต<br><small>หักมูลค่าที่ขายได้แล้ว เป็นขาดทุนสุทธิเข้าค่าใช้จ่ายการผลิตของร้าน ${fm(j.nsLossMoh)}</small>`, -j.ns * j.unit);
  if (j.ns && S.job.spMethod === 'job') h += r0(`หัก มูลค่าสินค้าเสียปกติที่คาดว่าจะขายได้ ${fu(j.ns)} × ${fm(N(S.job.salvage))}`, -j.ns * N(S.job.salvage));
  if (j.abn) h += r0(`หัก ต้นทุนสินค้าเสียเกินปกติ ${fu(j.abn)} หน่วย × ${fm(j.unit)}<br><small>หักมูลค่าที่ขายได้แล้ว เป็นขาดทุนสุทธิ ${fm(j.abnLoss)}</small>`, -j.abnCost, 'loss ind');
  h += `<tr class="tot"><td>ต้นทุนงานสุทธิ สำหรับชิ้นดี ${fu(j.good)} หน่วย</td><td>${fm(j.jobCost)}</td><td>${fm(j.per)}</td></tr>`;
  return h + '</tbody></table></div>';
}

/* tab 9: records */
let RECS = [];
try { RECS = JSON.parse(localStorage.getItem(RKEY)) || []; } catch (e) { RECS = []; }
const saveRecs = () => { try { localStorage.setItem(RKEY, JSON.stringify(RECS)); return true; } catch (e) { toast('บันทึกไม่ได้ พื้นที่ในเครื่องเต็ม ให้ดาวน์โหลดไฟล์สำรองแล้วลบรายการเก่า'); return false; } };
let RF = { q: '', prod: '', month: '', sort: 'date', dir: -1, open: '' };
const COLS = [['date', 'วันที่บันทึก'], ['name', 'ชื่อสินค้า / ชื่อรอบ'], ['mode', 'แบบการผลิต'], ['method', 'วิธีตีราคา'], ['units', 'ผลิตเสร็จ'], ['sp', 'ของเสีย ปกติ / เกินปกติ'], ['dm', 'วัตถุดิบต่อหน่วย'], ['dl', 'ค่าแรงต่อหน่วย'], ['moh', 'ค่าใช้จ่ายผลิตต่อหน่วย'], ['per0', 'ต้นทุน/หน่วย ไม่รวมค่าแรงตัวเอง'], ['per', 'ต้นทุน/หน่วย รวมค่าแรงตัวเอง'], ['abn', 'ขาดทุนของเสียเกินปกติ'], ['ewip', 'งานระหว่างทำปลายงวด'], ['chg', 'เทียบครั้งก่อน'], ['top', 'ส่วนที่แพงสุด'], ['note', 'หมายเหตุ']];
const MODE_T = { batch: 'ผลิตเป็นรอบ', process: 'ผลิตต่อเนื่อง', job: 'สั่งทำ' };
function snapshot(title, note) {
  const F = M.F, pv = headPV(M), per = headPer(M), per0 = headPer(M0);
  const sp = isJob() ? [N(S.job.ns), N(S.job.abn)] : M.R.reduce((a, r) => [a[0] + r.ns, a[1] + r.abn], [0, 0]);
  let top = '';
  { let best = null, tot = 0; for (const m of S.mats) { const c = M.mv[m.id].cost; tot += c; if (!best || c > best[1]) best = [m.name, c]; } const T = ENG.tot(F.v) || 1; if (best && tot) top = `${best[0]} ${fm(best[1] / T * 100, 0)}% ของต้นทุน`; }
  const old = currentTab; TAB = 7; const rep = t8body(); TAB = old;
  return { id: uid(), date: new Date().toISOString(), name: title || S.name || 'ไม่มีชื่อ', prod: S.name || title, mode: MODE_T[S.mode] + (isProc() ? ' ' + S.depts.length + ' ขั้นตอน' : ''), method: S.method === 'fifo' ? 'FIFO' : 'ถัวเฉลี่ย', unit: headUnit(M), units: F.units, sp, dm: pv.dm, dl: pv.dl, moh: pv.moh, spc: pv.sp, per, per0, abn: F.abnLoss, ewip: F.ewip || 0, top, note: note || '', state: clone(S), detail: detailHTML() + rep };
}
let currentTab = 0;
function t8body() { const keep = REPOWN; REPOWN = true; const h = isJob() ? jobSheet(M) : M.R.map((r, i) => `<div class="scroll">${report(r, i)}</div>`).join(''); REPOWN = keep; return `<h4>${isJob() ? 'บัตรต้นทุนงานสั่งทำ' : 'รายงานการผลิตฉบับเต็ม'}</h4>` + h; }
function detailHTML() {
  let h = `<div class="two"><div><h4 style="margin-top:0">วัตถุดิบ (${S.method === 'fifo' ? 'FIFO' : 'ถัวเฉลี่ย'} · ค่าส่ง ${B(N(S.freight.amt))} เฉลี่ยตาม${S.freight.by === 'weight' ? 'น้ำหนัก' : 'มูลค่า'})</h4><ol>`;
  for (const m of S.mats) h += `<li>${matHow(m)} <span class="mut">· รอบที่ซื้อ: ${m.lots.map(l => `${esc(l.n || '-')} ${fu(N(l.q))} ${esc(m.buyU)} ${fm(N(l.amt))} บาท${l.beg ? ' (ยกมา)' : ''}`).join(' / ')} · ใส่ในขั้นตอน ${esc((S.depts.find(d => d.id === m.dept) || S.depts[0]).name)} ${isJob() ? '' : sigLabel(m.add)}</span></li>`;
  h += `</ol><h4>ค่าแรง</h4><ol>${M.LL.map(r => `<li>${labHow(r)}</li>`).join('')}${M.own ? `<li>ค่าแรงของคุณ ${fu(N(S.own.hours))} ชม. × ${fm(N(S.own.rate))} = ${fm(M.own)}</li>` : ''}</ol></div><div>`;
  h += `<h4 style="margin-top:0">ค่าใช้จ่ายการผลิต (${S.oh.mode === 'plant' ? 'อัตราเดียวทั้งโรงงาน' : 'อัตราแยกขั้นตอน'})</h4><ol>${S.oh.items.map(i => `<li>${esc(i.name)} ${fm(N(i.amt))} บาท/เดือน</li>`).join('')}</ol><ol>`;
  for (const x of M.D) h += `<li>${esc(x.d.name)}: เกณฑ์ ${BASES[x.ohBasis][0]} อัตรา ${rateTxt(x)} × ${fu(x.ohAct)} = ${fm(x.ohApplied)}${x.xLines.length ? ' · ' + x.xLines.map(l => esc(l[0]) + ' ' + fm(l[1])).join(' · ') : ''}</li>`;
  h += `</ol><h4>ของเสีย เศษวัสดุ ของตำหนิ หน่วยเพิ่ม</h4><ul>`;
  if (isJob()) h += `<li>ของเสียปกติ ${fu(N(S.job.ns))} เกินปกติ ${fu(N(S.job.abn))} ขายได้ ${fm(N(S.job.salvage))} บาท/ชิ้น · ${S.job.spMethod === 'job' ? 'รวมในงานนี้' : 'เข้าค่าใช้จ่ายการผลิต'}</li>`;
  else M.R.forEach(r => { h += `<li>${esc(r.d.name)}: เสียปกติ ${fu(r.ns)} เกินปกติ ${fu(r.abn)} จุดตรวจ ${fu(r.u.ip)}%${r.inc ? ` · หน่วยเพิ่ม ${fu(r.inc)}` : ''}${r.b ? ` · งานค้างต้นงวด ${fu(r.b)}` : ''}${r.e ? ` · งานค้างปลายงวด ${fu(r.e)}` : ''}</li>`; });
  if (N(S.scrap.amt)) h += `<li>เศษวัสดุขายได้ ${fm(N(S.scrap.amt))} บาท ${S.scrap.how === 'income' ? 'เป็นรายได้อื่น' : 'นำไปลดต้นทุน'}</li>`;
  if (N(S.rework.amt)) h += `<li>ต้นทุนแก้ไขของตำหนิ ${fm(N(S.rework.amt))} บาท ${S.rework.cause === 'job' ? 'รวมในงานนี้' : 'เข้าค่าใช้จ่ายการผลิต'}</li>`;
  h += `</ul></div></div>`;
  if (M.J) h += jointTable(M.J);
  return h;
}
function recRows() {
  let L = RECS.slice();
  const q = RF.q.trim().toLowerCase();
  if (q) L = L.filter(r => (r.name + ' ' + r.note + ' ' + r.prod).toLowerCase().includes(q));
  if (RF.prod) L = L.filter(r => r.prod === RF.prod);
  if (RF.month) L = L.filter(r => r.date.slice(0, 7) === RF.month);
  // change vs previous of same product (by date)
  const byP = {}; RECS.slice().sort((a, b) => a.date.localeCompare(b.date)).forEach(r => { const p = byP[r.prod]; r._chg = p && p.per ? (r.per - p.per) / p.per : null; byP[r.prod] = r; });
  const key = RF.sort, dir = RF.dir;
  L.sort((a, b) => { const x = key === 'chg' ? a._chg : key === 'sp' ? a.sp[0] + a.sp[1] : a[key], y = key === 'chg' ? b._chg : key === 'sp' ? b.sp[0] + b.sp[1] : b[key]; return (x > y ? 1 : x < y ? -1 : 0) * dir; });
  return L;
}
const thMonth = d => { const t = new Date(d); return t.toLocaleDateString('th-TH', { year: 'numeric', month: 'short' }); };
const thDate = d => new Date(d).toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: '2-digit' });
function t9() {
  let h = `<div class="wrap"><h2>ขั้นที่ 9 บันทึกข้อมูล</h2><p class="lead">กดบันทึกทุกครั้งที่คำนวณเสร็จ ข้อมูลที่บันทึกจะถูกล็อกไว้ตามวันนั้น กลับมาดูทีหลังได้ครบโดยไม่ต้องเปิดแท็บอื่น กดแถวเพื่อดูรายละเอียดทั้งหมด</p>`;
  h += `<div class="card"><h3>บันทึกผลรอบนี้</h3><div class="grid" style="gap:8px 14px"><div><label class="mut">ชื่อรายการ</label><input type="text" id="recName" value="${esc(S.name)}"></div><div><label class="mut">หมายเหตุ</label><input type="text" id="recNote" placeholder="เช่น เนยขึ้นราคา"></div></div><p style="margin-top:10px"><button class="btn pri" type="button" data-act="saveRec">บันทึก (ต้นทุน ${fm(headPer(M))} บาท/${esc(headUnit(M))})</button></p></div>`;
  const prods = [...new Set(RECS.map(r => r.prod))], months = [...new Set(RECS.map(r => r.date.slice(0, 7)))].sort().reverse();
  h += `<div class="filters"><div style="flex:1"><label for="rq">ค้นหา</label><input type="search" id="rq" value="${esc(RF.q)}" placeholder="ชื่อหรือหมายเหตุ"></div><div><label for="rp">สินค้า</label><select id="rp"><option value="">ทั้งหมด</option>${prods.map(p => `<option ${RF.prod === p ? 'selected' : ''}>${esc(p)}</option>`).join('')}</select></div><div><label for="rm">เดือน</label><select id="rm"><option value="">ทั้งหมด</option>${months.map(m => `<option value="${m}" ${RF.month === m ? 'selected' : ''}>${thMonth(m + '-01')}</option>`).join('')}</select></div><button class="btn" type="button" data-act="xlsx">ดาวน์โหลดเป็น Excel</button><button class="btn" type="button" data-act="backup">สำรองข้อมูล</button><button class="btn" type="button" data-act="import">นำเข้าไฟล์สำรอง</button></div>`;
  const L = recRows();
  if (!RECS.length) h += `<div class="card sub">ยังไม่มีรายการที่บันทึก</div>`;
  else {
    h += `<div class="recwrap"><table class="rec"><thead><tr><th style="width:36px"></th>${COLS.map(([k, l]) => `<th data-sort="${k}">${l}${RF.sort === k ? (RF.dir > 0 ? ' ▲' : ' ▼') : ''}</th>`).join('')}<th>จัดการ</th></tr></thead><tbody>`;
    for (const r of L) {
      const open = RF.open === r.id;
      h += `<tr class="mainrow ${open ? 'open' : ''}" data-open="${r.id}"><td>${open ? '▾' : '▸'}</td><td>${thDate(r.date)}</td><td>${esc(r.name)}</td><td>${esc(r.mode)}</td><td>${esc(r.method)}</td><td>${fu(r.units)} ${esc(r.unit)}</td><td>${fu(r.sp[0])} / ${fu(r.sp[1])}</td><td>${fm(r.dm)}</td><td>${fm(r.dl)}</td><td>${fm(r.moh)}</td><td>${fm(r.per0)}</td><td><b>${fm(r.per)}</b></td><td class="${r.abn ? 'neg' : ''}">${fm(r.abn)}</td><td>${fm(r.ewip)}</td><td class="${r._chg > 0 ? 'neg' : ''}">${r._chg == null ? '-' : (r._chg > 0 ? '▲ ' : r._chg < 0 ? '▼ ' : '') + fm(Math.abs(r._chg) * 100, 1) + '%'}</td><td>${esc(r.top)}</td><td><input type="text" data-note="${r.id}" value="${esc(r.note)}" aria-label="หมายเหตุ" style="min-height:34px;padding:4px 8px;min-width:12em"></td><td><button class="btn sm" type="button" data-act="openRec" data-id="${r.id}">เปิดมาแก้</button> <button class="btn sm" type="button" data-act="dupRec" data-id="${r.id}">ทำสำเนา</button> <button class="x" type="button" data-act="delRec" data-id="${r.id}" aria-label="ลบ">×</button></td></tr>`;
    }
    const av = k => L.length ? L.reduce((s, r) => s + (r[k] || 0), 0) / L.length : 0;
    h += `</tbody><tfoot><tr><td></td><td colspan="4">เฉลี่ย ${L.length} รายการที่แสดง</td><td>${fu(L.reduce((s, r) => s + r.units, 0))}</td><td>${fu(L.reduce((s, r) => s + r.sp[0], 0))} / ${fu(L.reduce((s, r) => s + r.sp[1], 0))}</td><td>${fm(av('dm'))}</td><td>${fm(av('dl'))}</td><td>${fm(av('moh'))}</td><td>${fm(av('per0'))}</td><td>${fm(av('per'))}</td><td>${fm(L.reduce((s, r) => s + r.abn, 0))}</td><td colspan="5"></td></tr></tfoot></table></div>`;
    const or = RECS.find(r => r.id === RF.open);
    if (or) h += `<div class="card" id="recDetail" style="margin-top:14px;border:2px solid var(--sky)"><h3><span>รายละเอียด: ${esc(or.name)} <small class="mut">บันทึก ${thDate(or.date)}</small></span><button class="x" type="button" data-open="${or.id}" aria-label="ปิด">×</button></h3><div class="kv" style="max-width:560px;margin-bottom:10px"><span>ต้นทุนต่อ ${esc(or.unit)} รวมค่าแรงตัวเอง</span><span><b>${fm(or.per)}</b> บาท</span><span>ไม่รวมค่าแรงตัวเอง</span><span>${fm(or.per0)} บาท</span><span>ผลิตเสร็จ</span><span>${fu(or.units)} ${esc(or.unit)}</span>${or.note ? `<span>หมายเหตุ</span><span>${esc(or.note)}</span>` : ''}</div>${or.detail}</div>`;
    h += `<p class="hint">กดแถวเพื่อดูรายละเอียดด้านล่างตาราง · กดหัวคอลัมน์เพื่อเรียงลำดับ · แถวสรุปด้านล่าง: ผลิตเสร็จ ของเสีย และขาดทุนเป็นผลรวม ต้นทุนต่อหน่วยเป็นค่าเฉลี่ย</p>`;
  }
  h += `<div class="warn">ข้อมูลเก็บอยู่ในเครื่องและเบราว์เซอร์นี้เท่านั้น ถ้าล้างประวัติเบราว์เซอร์ข้อมูลจะหาย กด "สำรองข้อมูล" เก็บไฟล์ไว้เสมอ และใช้ไฟล์นี้ย้ายข้อมูลไปเครื่องอื่นได้</div>`;
  return h + nextBar() + '</div>';
}

/* ---------- live bits ---------- */
function live(k) {
  if (!M) return '';
  const [a, b, c] = k.split(':');
  if (a === 'trin') { const r = M.R[+b - 1]; if (!r) return ''; const d = S.depts[+b]; const t = r.TR * (N(d.cy) || 1) / (N(d.cx) || 1); return `<b>${fu(r.TR)} ${esc(r.d.unit)}</b>${t !== r.TR || r.d.unit !== d.unit ? ` = ${fu(t)} ${esc(d.unit)}` : ''} ต้นทุน <b>${fm(r.trTotal)}</b> บาท`; }
  if (a === 'wipcols') {
    const i = +b, w = c, d = S.depts[i], r = M.R[i]; if (!r) return '';
    const cols = r.cols;
    let h = `<table class="tbl" style="margin:6px 0 10px"><thead><tr><th>ต้นทุน</th><th class="r">% อัตโนมัติ</th><th class="r">% ใส่เอง</th>${w === 'bw' ? '<th class="r">ต้นทุนยกมา (บาท)</th>' : ''}</tr></thead><tbody>`;
    for (const col of cols) {
      const auto = col.auto[w];
      h += `<tr><td>${esc(col.label)}</td><td class="r">${col.key === 'trin' ? '100' : fu(auto)}%</td><td style="width:7em">${col.key === 'trin' ? '' : `<div class="unit"><input class="n" type="text" inputmode="decimal" data-k="depts.${i}.${w}.ov.${col.key}" value="${esc(MV(d[w].ov[col.key]))}" placeholder="${fu(auto)}" aria-label="% ใส่เอง"><em>%</em></div>`}</td>${w === 'bw' ? `<td style="width:9em">${NI(`depts.${i}.bw.cost.${col.key}`)}</td>` : ''}</tr>`;
    }
    return h + '</tbody></table>';
  }
  if (a === 'freight') { const F = N(S.freight.amt); return F ? `<div class="calc">เฉลี่ยค่าส่ง ${B(F)} เข้าวัตถุดิบที่ซื้อใหม่ตาม${S.freight.by === 'weight' ? 'น้ำหนักรวม ' + fu(M.mv._fb) + ' กก.' : 'มูลค่ารวม ' + B(M.mv._fb)} = ${S.freight.by === 'weight' ? fm(M.mv._fb ? F / M.mv._fb : 0) + ' บาท/กก.' : fm(M.mv._fb ? F / M.mv._fb * 100 : 0) + '% ของมูลค่า'}</div>` : ''; }
  if (a === 'matsum') {
    const tot = S.mats.reduce((s, m) => s + M.mv[m.id].cost, 0), alt = S.mats.reduce((s, m) => s + M.alt[m.id].cost, 0);
    const left = S.mats.reduce((s, m) => s + M.mv[m.id].left, 0);
    return `<div class="kv"><span>ต้นทุนวัตถุดิบที่ใช้ไปรอบนี้ (${S.method === 'fifo' ? 'FIFO' : 'ถัวเฉลี่ย'})</span><span class="num"><b>${B(tot)}</b></span><span>ถ้าใช้${S.method === 'fifo' ? 'ถัวเฉลี่ย' : ' FIFO'}</span><span class="num">${B(alt)}</span><span>ต่างกัน</span><span class="num">${B(alt - tot)}</span><span>วัตถุดิบเหลือยกไปรอบหน้า</span><span class="num">${B(left)}</span></div><p class="hint" style="margin-top:8px">${Math.abs(alt - tot) < .01 ? 'สองวิธีให้ผลเท่ากัน เพราะราคาซื้อแต่ละรอบเท่ากัน หรือใช้หมดทุกรอบ' : alt > tot ? `วิธีที่เลือกได้ต้นทุนต่ำกว่า ${B(alt - tot)}` : `วิธีที่เลือกได้ต้นทุนสูงกว่า ${B(tot - alt)}`} ส่วนต่างนี้ไม่ได้หายไปไหน แต่ไปอยู่ในมูลค่าวัตถุดิบที่เหลือ</p>`;
  }
  if (a === 'mat') {
    const m = S.mats[+b]; if (!m) return ''; const r = M.mv[m.id], al = M.alt[m.id];
    let h = `<div class="calc">ใช้ไป ${fu(r.useBuy)} ${esc(m.buyU)} ต้นทุน <b>${B(r.cost)}</b>${r.useBuy ? ` (${fm(r.cost / r.useBuy)} บาท/${esc(m.buyU)})` : ''}<br>เหลือ ${fu(r.leftQ)} ${esc(m.buyU)} มูลค่า ${B(r.left)}${r.freight ? ` · รวมค่าส่ง ${fm(r.freight)}` : ''}${Math.abs(al.cost - r.cost) > .005 ? `<br>ถ้าใช้${S.method === 'fifo' ? 'ถัวเฉลี่ย' : ' FIFO'} = ${B(al.cost)} (ต่าง ${fm(al.cost - r.cost)})` : ''}</div>`;
    if (r.short > 1e-9) h += `<div class="warn">ใช้ไปมากกว่าที่มี ${fu(r.short)} ${esc(m.buyU)} เพิ่มรอบที่ซื้อให้ครบ</div>`;
    return h;
  }
  if (a === 'ptsum') { const m = S.mats[+b]; const t = (m.add.pts || []).reduce((s, p) => s + N(p.p), 0); return Math.abs(t - 100) > .01 ? `<div class="warn">รวมทุกจุดได้ ${fu(t)}% ควรรวมเป็น 100%</div>` : `<div class="ok">รวม 100% ครบแล้ว</div>`; }
  if (a === 'own') return M.own ? `<div class="calc">ค่าแรงของคุณรอบนี้ = <b>${B(M.own)}</b></div>` : `<div class="warn">ยังไม่ได้กรอก ต้นทุนจะยังไม่รวมค่าแรงของคุณ</div>`;
  if (a === 'lab') { const r = M.LL[+b]; return r ? `<div class="calc">${labHow(r)}</div>` : ''; }
  if (a === 'ohplant') { const x = M.D[0]; const p = M.OH.plant; return `<div class="calc">อัตรา = ${fm(p.tot)} ÷ ${fu(p.nb)} ${BASES[p.basis][1]} = <b>${rateTxt(x)}</b><br>${M.D.map(x => `${esc(x.d.name)}: ${rateTxt(x)} × ${fu(x.ohAct)} = <b>${fm(x.ohApplied)}</b>`).join('<br>')}</div>`; }
  if (a === 'ohdept') { const x = M.D[+b]; return x ? `<div class="calc">ค่าใช้จ่ายของขั้นนี้ ${fm(x.ohTot)}/เดือน ÷ ${fu(x.ohNormal)} = <b>${rateTxt(x)}</b><br>คิดเข้างาน = ${rateTxt(x)} × ${fu(x.ohAct)} ${BASES[x.ohBasis][1]} = <b>${fm(x.ohApplied)}</b></div>` : ''; }
  if (a === 'ohx') { const L = M.D.flatMap(x => x.xLines.map(l => [x.d.name, ...l])); return L.length ? `<table class="tbl">${L.map(l => `<tr><td>${esc(l[0])}</td><td>${esc(l[1])}</td><td class="r">${fm(l[2])}</td></tr>`).join('')}</table><p class="hint">รายการเหล่านี้เกิดในรอบนี้ แอปบวกเข้าค่าใช้จ่ายการผลิตของขั้นตอนนั้นโดยตรง</p>` : '<p class="hint">ยังไม่มี (เช่น ค่าแรงทางอ้อม ประกันสังคมส่วนนายจ้าง ส่วนเพิ่ม OT งานล้นทั่วไป ต้นทุนแก้ไขของตำหนิ เศษวัสดุ)</p>'; }
  if (a === 'sp') { const r = M.R[+b]; if (!r) return ''; return `<div class="calc">ของเสียปกติ <b>${fu(r.ns)}</b> · ของเสียเกินปกติ <b>${fu(r.abn)}</b> ${esc(r.d.unit)}${r.nsCost ? `<br>ต้นทุนของเสียปกติ ${B(r.nsCost)} รวมเข้าชิ้นที่ดี` : ''}${r.abnCost ? `<br><span class="neg">ขาดทุนจากของเสียเกินปกติ ${B(r.abnCost)} ห้ามบวกเข้าราคา ต้องไปแก้ที่กระบวนการผลิต</span>` : ''}${r.S ? `<br>ของเสียขายได้ ${B(r.S)} นำไปหักต้นทุน` : ''}</div>`; }
  if (a === 'jobsp') { const j = M.F.job; return j ? `<div class="calc">ชิ้นดี ${fu(j.good)} · ต้นทุนต่อชิ้นดี <b>${fm(j.per)}</b>${j.abnLoss ? `<br><span class="neg">ขาดทุนของเสียเกินปกติ ${B(j.abnLoss)}</span>` : ''}</div>` : ''; }
  if (a === 'joint') return M.J ? jointTable(M.J) : '';
  return '';
}
function liveUpdate() { document.querySelectorAll('[data-live]').forEach(el => { const h = live(el.dataset.live); if (el._h !== h) { if (!el.contains(document.activeElement)) { el.innerHTML = h; el._h = h; } } }); }

/* ---------- header ---------- */
function renderHead() {
  const u = headUnit(M), per = headPer(M), per0 = headPer(M0);
  $('headline').textContent = 'ต้นทุนผลิตต่อชิ้น' + (S.name ? ': ' + S.name : '');
  $('kpis').innerHTML = `<div class="kpi hot"><span>ต้นทุนต่อ ${esc(u)} รวมค่าแรงตัวเอง</span><strong class="num">${fm(per)}</strong><small>บาท ใช้ตัวนี้ตั้งราคา</small></div><div class="kpi"><span>ไม่รวมค่าแรงตัวเอง</span><strong class="num">${fm(per0)}</strong><small>บาท ต่อ ${esc(u)}</small></div><div class="kpi"><span>${isJob() ? 'ชิ้นดีที่ได้' : 'ผลิตเสร็จ'}</span><strong class="num">${fu(M.F.units)}</strong><small>${esc(M.F.unit)}</small></div><div class="kpi"><span>ขาดทุนของเสียเกินปกติ</span><strong class="num ${M.F.abnLoss ? 'neg' : ''}">${fm(M.F.abnLoss)}</strong><small>บาท ห้ามบวกเข้าราคา</small></div>`;
  $('sampleNote').textContent = S.ex ? 'ตอนนี้เป็นตัวเลขตัวอย่าง แก้ได้ทุกช่อง หรือกด "ล้างทั้งหมด" ในขั้นที่ 1 เพื่อกรอกของคุณ ระบบจำค่าล่าสุดไว้ในเครื่องนี้' : 'ระบบจำค่าล่าสุดไว้ในเครื่องนี้ อย่าลืมกดบันทึกในขั้นที่ 9';
}
const PAGES = [t1, t2, t3, t4, t5, t6, t7, t8, t9];
function render(keepScroll) {
  recalc(); renderSteps(); renderHead();
  const y = window.scrollY;
  currentTab = TAB;
  $('page').innerHTML = PAGES[TAB]();
  document.querySelectorAll('[data-live]').forEach(el => el._h = el.innerHTML);
  if (keepScroll) window.scrollTo(0, y);
}
function soft() { recalc(); renderHead(); liveUpdate(); if (TAB >= 6 && TAB <= 7) { const y = window.scrollY; $('page').innerHTML = PAGES[TAB](); window.scrollTo(0, y); } }

/* ---------- events ---------- */
let saveT;
const later = () => { clearTimeout(saveT); saveT = setTimeout(save, 250); };
document.addEventListener('input', e => {
  const t = e.target;
  if (t.dataset.note) { const r = RECS.find(x => x.id === t.dataset.note); if (r) { r.note = t.value; saveRecs(); } return; }
  if (t.id === 'rq') { RF.q = t.value; const p = t.selectionStart; render(true); const n = $('rq'); n.focus(); n.setSelectionRange(p, p); return; }
  if (!t.dataset.k || t.dataset.re) return;
  const k = t.dataset.k;
  setPath(k, t.dataset.t === 's' ? t.value : (t.value.trim() === '' ? '' : (has(t.value) ? N(t.value) : t.value)));
  S.ex = S.ex && k !== 'name' ? S.ex : S.ex;
  later(); soft();
});
document.addEventListener('change', e => {
  const t = e.target;
  if (t.id === 'rp') { RF.prod = t.value; render(true); return; }
  if (t.id === 'rm') { RF.month = t.value; render(true); return; }
  if (t.id === 'importFile') { importFile(t.files[0]); t.value = ''; return; }
  if (!t.dataset.k) return;
  if (t.dataset.t === 'b') setPath(t.dataset.k, t.checked);
  else if (t.tagName === 'SELECT') {
    let v = t.value;
    if (v === '__other') { const u = prompt('พิมพ์หน่วยที่ต้องการ', ''); if (!u) { render(true); return; } v = u.trim(); }
    setPath(t.dataset.k, /\.(mult)$/.test(t.dataset.k) ? +v : v);
    if (/^mats\.\d+\.buyU$/.test(t.dataset.k)) { const m = path(S, t.dataset.k.replace('.buyU', '')); if (!compat(v).includes(m.useU)) m.useU = v; }
  } else if (t.classList.contains('n') && has(t.value)) t.value = MV(t.value);
  save();
  if (t.dataset.re || t.tagName === 'SELECT') render(true); else soft();
});
document.addEventListener('focusout', e => { const t = e.target; if (t.classList && t.classList.contains('n') && has(t.value)) t.value = MV(t.value); setTimeout(liveUpdate, 0); });
document.addEventListener('click', e => {
  const t = e.target.closest('button,[data-open],th[data-sort]');
  if (!t) return;
  if (t.dataset.tab != null) { TAB = +t.dataset.tab; render(); window.scrollTo({ top: document.querySelector('.steps').getBoundingClientRect().top + window.scrollY - 10 }); return; }
  if (t.dataset.seg) { const k = t.dataset.seg; let v = t.dataset.v; setPath(k, v); if (k === 'mode') onMode(); save(); render(true); return; }
  if (t.dataset.ex) { if (S.ex !== t.dataset.ex && !confirmReplace()) return; S = EXAMPLES[t.dataset.ex][1](); save(); render(true); toast('ใส่' + EXAMPLES[t.dataset.ex][0] + 'แล้ว'); return; }
  if (t.dataset.repown != null) { REPOWN = t.dataset.repown === '1'; render(true); return; }
  if (t.dataset.sort) { if (RF.sort === t.dataset.sort) RF.dir *= -1; else { RF.sort = t.dataset.sort; RF.dir = 1; } render(true); return; }
  if (t.dataset.open && (t.tagName === 'BUTTON' || !e.target.closest('button,input'))) { RF.open = RF.open === t.dataset.open ? '' : t.dataset.open; render(true); const dd = $('recDetail'); if (dd) dd.scrollIntoView({ block: 'start', behavior: 'smooth' }); return; }
  const a = t.dataset.act; if (!a) return;
  const i = +t.dataset.i, j = +t.dataset.j;
  const D0 = () => S.depts[0].id;
  const A = {
    clearAll() { if (!confirm('ล้างข้อมูลทั้งหมดเพื่อเริ่มกรอกเอง? (รายการที่บันทึกในขั้นที่ 9 ไม่หาย)')) return false; S = blankState(); },
    addDept() { const d = dpt({ name: 'ขั้นตอนที่ ' + (S.depts.length + 1), unit: S.depts[S.depts.length - 1].unit }); S.depts.push(d); },
    delDept() { if (!confirm('ลบขั้นตอนนี้? วัตถุดิบและค่าแรงของขั้นนี้จะย้ายไปขั้นตอนที่ 1')) return false; const id = S.depts[i].id; S.depts.splice(i, 1); const f = S.depts[0].id; S.mats.forEach(m => { if (m.dept === id) m.dept = f; }); S.labor.forEach(l => { if (l.dept === id) l.dept = f; }); if (S.own.dept === id) S.own.dept = f; S.oh.items.forEach(x => { if (x.dept === id) x.dept = ''; }); },
    addMat() { S.mats.push(mat('', S.depts[S.depts.length > 0 ? 0 : 0].id, 'กก.', [lot('', '', '')], '')); },
    delMat() { S.mats.splice(i, 1); },
    addLot() { S.mats[i].lots.push(lot('', '', '')); },
    delLot() { S.mats[i].lots.splice(j, 1); },
    addPt() { (S.mats[i].add.pts = S.mats[i].add.pts || []).push({ p: '', at: '' }); },
    delPt() { S.mats[i].add.pts.splice(j, 1); },
    addLab() { S.labor.push(lab({ dept: D0() })); },
    delLab() { S.labor.splice(i, 1); },
    addOt() { (S.labor[i].ot = S.labor[i].ot || []).push({ h: '', mult: 1.5, cause: 'gen' }); },
    delOt() { S.labor[i].ot.splice(j, 1); },
    addOh() { S.oh.items.push({ id: uid(), name: '', amt: '', dept: '' }); },
    delOh() { S.oh.items.splice(i, 1); },
    addJ() { S.joint.items.push({ id: uid(), name: '', qty: '', unit: M.F.unit, price: '', further: '', by: false }); },
    delJ() { S.joint.items.splice(i, 1); },
    copy() { copyResult(); return false; },
    saveRec() { const r = snapshot($('recName').value.trim(), $('recNote').value.trim()); RECS.push(r); if (!saveRecs()) { RECS.pop(); return false; } toast('บันทึกแล้ว'); if (RECS.length % 5 === 0) setTimeout(() => toast('บันทึกครบ ' + RECS.length + ' รายการแล้ว อย่าลืมกด "สำรองข้อมูล" เก็บไฟล์ไว้'), 2400); TAB = 8; },
    openRec() { const r = RECS.find(x => x.id === t.dataset.id); if (!r || !confirmReplace()) return false; S = clone(r.state); S.ex = ''; TAB = 0; toast('เปิดข้อมูลมาแก้แล้ว แก้เสร็จกดบันทึกเป็นรายการใหม่ในขั้นที่ 9'); },
    dupRec() { const r = RECS.find(x => x.id === t.dataset.id); if (!r || !confirmReplace()) return false; S = clone(r.state); S.ex = ''; S.name = (S.name || '') + ' (สำเนา)'; TAB = 1; toast('ทำสำเนาแล้ว แก้ราคาวัตถุดิบหรือตัวเลขที่เปลี่ยน แล้วบันทึกเป็นรายการใหม่'); },
    delRec() { if (!confirm('ลบรายการนี้?')) return false; RECS = RECS.filter(x => x.id !== t.dataset.id); saveRecs(); },
    xlsx() { exportXlsx(); return false; },
    backup() { download('สำรองข้อมูลต้นทุนผลิต ' + new Date().toISOString().slice(0, 10) + '.json', new Blob([JSON.stringify({ app: 'educo-cost', v: 1, current: S, records: RECS })], { type: 'application/json' })); return false; },
    import() { $('importFile').click(); return false; }
  };
  if (A[a] && A[a]() !== false) { save(); render(true); }
});
function confirmReplace() { return S.ex || confirm('ข้อมูลที่กรอกอยู่ตอนนี้จะถูกแทนที่ ถ้ายังไม่ได้บันทึกในขั้นที่ 9 จะหายไป ทำต่อไหม?'); }
function onMode() {
  if (S.mode === 'job') { S.depts.forEach(d => d.incOn = false); }
}
function toast(t) { const n = $('toast'); n.textContent = t; n.hidden = false; clearTimeout(toast.h); toast.h = setTimeout(() => n.hidden = true, 2600); }
function copyResult() {
  const u = headUnit(M);
  const L = [`สรุปต้นทุนผลิตจากเครื่องมือของเพจ EDUCO ACCOUNTING`, `${S.name || 'สินค้า'}`, `แบบการผลิต: ${MODE_T[S.mode]} · ${S.method === 'fifo' ? 'FIFO' : 'ถัวเฉลี่ย'}`, `ต้นทุนต่อ${u} (รวมค่าแรงตัวเอง): ${fm(headPer(M))} บาท`, `ต้นทุนต่อ${u} (ไม่รวมค่าแรงตัวเอง): ${fm(headPer(M0))} บาท`];
  const pv = M.F.pv; L.push(`แยกเป็น วัตถุดิบ ${fm(pv.dm)} · ค่าแรง ${fm(pv.dl)} · ค่าใช้จ่ายการผลิต ${fm(pv.moh)}${pv.sp ? ' · ของเสียปกติ ' + fm(pv.sp) : ''}`);
  for (const [a, b] of sumLines(M)) L.push(`${a}: ${b}`.replace(/<[^>]+>/g, ''));
  const txt = L.join('\n');
  const fallback = () => { $('copyText').value = txt; $('copyArea').hidden = false; $('copyText').select(); };
  if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(txt).then(() => toast('คัดลอกแล้ว วางในแชต LINE ได้เลย'), fallback); else fallback();
}
$('copyClose').onclick = () => $('copyArea').hidden = true;
function download(name, blob) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000); toast('ดาวน์โหลดแล้ว: ' + name); }
function importFile(f) {
  if (!f) return;
  const rd = new FileReader();
  rd.onload = () => { try { const o = JSON.parse(rd.result); if (o.app !== 'educo-cost') throw 0; const ids = new Set(RECS.map(r => r.id)); let n = 0; for (const r of o.records || []) if (!ids.has(r.id)) { RECS.push(r); n++; } saveRecs(); if (o.current && confirm('นำข้อมูลที่กรอกล่าสุดจากไฟล์มาใช้ด้วยไหม? (ข้อมูลที่กรอกอยู่ตอนนี้จะถูกแทนที่)')) S = o.current; save(); render(true); toast('นำเข้า ' + n + ' รายการแล้ว'); } catch (e) { toast('ไฟล์นี้ไม่ใช่ไฟล์สำรองของแอปนี้'); } };
  rd.readAsText(f);
}

/* ---------- xlsx writer (no library) ---------- */
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return b => { let c = 0xFFFFFFFF; for (let i = 0; i < b.length; i++) c = t[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }; })();
function zip(files) {
  const enc = new TextEncoder(), parts = [], cen = []; let off = 0;
  for (const [name, str] of files) {
    const nb = enc.encode(name), data = enc.encode(str), crc = CRC(data);
    const h = new DataView(new ArrayBuffer(30)); h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint32(14, crc, true); h.setUint32(18, data.length, true); h.setUint32(22, data.length, true); h.setUint16(26, nb.length, true);
    parts.push(new Uint8Array(h.buffer), nb, data);
    const c = new DataView(new ArrayBuffer(46)); c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint32(16, crc, true); c.setUint32(20, data.length, true); c.setUint32(24, data.length, true); c.setUint16(28, nb.length, true); c.setUint32(42, off, true);
    cen.push(new Uint8Array(c.buffer), nb); off += 30 + nb.length + data.length;
  }
  const cs = cen.reduce((s, a) => s + a.length, 0), e = new DataView(new ArrayBuffer(22));
  e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, cs, true); e.setUint32(16, off, true);
  return new Blob([...parts, ...cen, new Uint8Array(e.buffer)], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}
const xe = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '');
const colL = n => { let s = ''; n++; while (n) { const m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = (n - m - 1) / 26; } return s; };
function sheetXml(rows, widths) {
  const body = rows.map((r, i) => `<row r="${i + 1}">${r.map((v, j) => { const ref = colL(j) + (i + 1); if (v == null || v === '') return ''; if (typeof v === 'number' && isFinite(v)) return `<c r="${ref}" s="${Math.abs(v % 1) > 1e-9 || j > 4 ? 1 : 0}"><v>${v}</v></c>`; if (typeof v === 'object' && v.b) return `<c r="${ref}" t="inlineStr" s="2"><is><t xml:space="preserve">${xe(v.b)}</t></is></c>`; return `<c r="${ref}" t="inlineStr"><is><t xml:space="preserve">${xe(v)}</t></is></c>`; }).join('')}</row>`).join('');
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>${widths ? `<cols>${widths.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join('')}</cols>` : ''}<sheetData>${body}</sheetData></worksheet>`;
}
function htmlToRows(html) {
  const div = document.createElement('div'); div.innerHTML = html; const rows = [];
  div.querySelectorAll('h4,li,table.rep tr,table.tbl tr,caption').forEach(el => {
    if (el.tagName === 'TR') rows.push([...el.children].map(c => { const t = c.textContent.trim(); const n = t.replace(/[,()]/g, ''); return /^-?\d+(\.\d+)?$/.test(n) ? (t.startsWith('(') ? -N(n) : N(n)) : t; }));
    else rows.push([{ b: el.textContent.trim() }]);
  });
  return rows;
}
function exportXlsx() {
  const L = recRows(); if (!L.length) { toast('ยังไม่มีรายการให้ดาวน์โหลด'); return; }
  const head = ['วันที่บันทึก', 'ชื่อสินค้า / ชื่อรอบ', 'แบบการผลิต', 'วิธีตีราคา', 'ผลิตเสร็จ', 'หน่วย', 'ของเสียปกติ', 'ของเสียเกินปกติ', 'วัตถุดิบต่อหน่วย', 'ค่าแรงต่อหน่วย', 'ค่าใช้จ่ายผลิตต่อหน่วย', 'ของเสียปกติต่อหน่วย', 'ต้นทุน/หน่วย ไม่รวมค่าแรงตัวเอง', 'ต้นทุน/หน่วย รวมค่าแรงตัวเอง', 'ขาดทุนของเสียเกินปกติ', 'งานระหว่างทำปลายงวด', 'เทียบครั้งก่อน %', 'ส่วนที่แพงสุด', 'หมายเหตุ'];
  const rows = [head.map(h => ({ b: h }))].concat(L.map(r => [thDate(r.date), r.name, r.mode, r.method, r.units, r.unit, r.sp[0], r.sp[1], ENG.r2(r.dm), ENG.r2(r.dl), ENG.r2(r.moh), ENG.r2(r.spc || 0), ENG.r2(r.per0), ENG.r2(r.per), ENG.r2(r.abn), ENG.r2(r.ewip), r._chg == null ? '' : ENG.r2(r._chg * 100), r.top, r.note]));
  const sheets = [['สรุป', sheetXml(rows, [12, 34, 18, 10, 10, 8, 10, 10, 12, 12, 12, 12, 14, 14, 14, 14, 10, 24, 24])]];
  L.forEach((r, i) => sheets.push([(i + 1) + ' ' + r.name.replace(/[\\/?*\[\]:]/g, ' ').slice(0, 26), sheetXml([[{ b: r.name }], ['วันที่บันทึก', thDate(r.date)], ['ต้นทุน/หน่วย รวมค่าแรงตัวเอง', ENG.r2(r.per)], ['ต้นทุน/หน่วย ไม่รวมค่าแรงตัวเอง', ENG.r2(r.per0)], ['หมายเหตุ', r.note], []].concat(htmlToRows(r.detail)), [46, 16, 16, 16, 16, 16, 16])]));
  const names = new Set(); sheets.forEach(s => { let n = s[0], k = 2; while (names.has(n)) n = s[0].slice(0, 28) + ' ' + k++; names.add(n); s[0] = n; });
  const files = [
    ['[Content_Types].xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${sheets.map((s, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`],
    ['_rels/.rels', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
    ['xl/workbook.xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>${sheets.map((s, i) => `<sheet name="${xe(s[0])}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets></workbook>`],
    ['xl/_rels/workbook.xml.rels', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${sheets.map((s, i) => `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}<Relationship Id="rId${sheets.length + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`],
    ['xl/styles.xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><numFmts count="1"><numFmt numFmtId="164" formatCode="#,##0.00"/></numFmts><fonts count="2"><font><sz val="11"/><name val="Tahoma"/></font><font><b/><sz val="11"/><name val="Tahoma"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="3"><xf numFmtId="3" applyNumberFormat="1"/><xf numFmtId="164" applyNumberFormat="1"/><xf fontId="1" applyFont="1"/></cellXfs></styleSheet>`]
  ].concat(sheets.map((s, i) => ['xl/worksheets/sheet' + (i + 1) + '.xml', s[1]]));
  download('บันทึกต้นทุนผลิต ' + new Date().toISOString().slice(0, 10) + '.xlsx', zip(files));
}

render();
}
