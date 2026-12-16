// ทดสอบแอปต้นทุนผลิตต่อชิ้น  วิธีใช้: node test.js  (ต้องได้ ALL PASS)
// ส่วน A: ส่วนคำนวณ (engine.js) กับโจทย์ที่คิดมือไว้ล่วงหน้า
// ส่วน B: ตัวอย่างคุกกี้ 4 แบบในแอป (app.js) ต้องได้ตัวเลขเดิม
const fs = require('fs'), vm = require('vm'), path = require('path');
const here = f => path.join(__dirname, f);

const ctx = {
  console, setTimeout, clearTimeout, confirm: () => true,
  localStorage: { getItem: () => null, setItem() {} },
  document: { getElementById: () => ({}), addEventListener() {}, querySelectorAll: () => [] },
  window: { addEventListener() {} },
};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(here('engine.js'), 'utf8') + ';globalThis.ENG = ENG;', ctx);
const appSrc = fs.readFileSync(here('app.js'), 'utf8');
const hooked = appSrc.replace(/\nrender\(\);\n\}\s*$/, '\nglobalThis.T = { EXAMPLES, compute, headPer, set: v => { S = v; } };\n}');
if (hooked === appSrc) { console.log('FAIL: หาบรรทัด render(); ท้าย app.js ไม่เจอ'); process.exit(1); }
vm.runInContext(hooked, ctx);
const { ENG, T } = ctx;

let pass = 0, fail = 0;
function eq(name, got, want, tol = 0.005) {
  if (Math.abs(got - want) <= tol) pass++;
  else { fail++; console.log(`FAIL ${name}: ได้ ${got} ควรได้ ${want}`); }
}

/* ---------- A1 ถัวเฉลี่ยถ่วงน้ำหนัก ปัดแบบตำรา ----------
   งานค้างต้น 200 (DM 100% conv 40%) ต้นทุน DM 4,000 conv 1,200
   เริ่มผลิต 1,000  งานค้างปลาย 300 (DM 100% conv 50%)  โอนออก 900
   ใส่เพิ่ม DM 20,000 conv 14,850
   EU DM 1,200 → 20.00  EU conv 1,050 → 16,050/1,050 = 15.29
   โอนออก 900 × 35.29 = 31,761 ปรับเศษ -4.50 → 31,756.50
   งานค้างปลาย 6,000 + 150 × 15.29 = 8,293.50 */
const cols = fifoAware => [
  { key: 'dm', label: 'DM', bwPct: 100, ewPct: 100, spPct: 100, bwCost: 4000, added: 20000, comp: { dm: 1 } },
  { key: 'cv', label: 'conv', bwPct: 40, ewPct: 50, spPct: 100, bwCost: 1200, added: 14850, comp: { dl: 1 } },
];
const base = { book: true, nsMethod: 'compute', b: 200, t: 1000, inc: 0, e: 300, ns: 0, abn: 0, ewPassed: false, salvage: 0 };
let r = ENG.dept({ ...base, method: 'avg', cols: cols() });
eq('A1 EU DM', r.cols[0].eu, 1200);
eq('A1 EU conv', r.cols[1].eu, 1050);
eq('A1 ต้นทุนต่อ EU DM', r.cols[0].rate, 20);
eq('A1 ต้นทุนต่อ EU conv', r.cols[1].rate, 15.29);
eq('A1 งานค้างปลาย', r.ewTotal, 8293.5);
eq('A1 โอนออก', r.trTotal, 31756.5);
eq('A1 ต้นทุนรวมลงตัว', r.trTotal + r.ewTotal, 40050);

/* ---------- A2 FIFO ข้อมูลเดียวกัน ----------
   ทำงานค้างต้นต่อ conv 200 × 60% = 120  เริ่มและเสร็จ 700
   EU DM 1,000 → 20.00  EU conv 970 → 14,850/970 = 15.31
   โอนออก 5,200 + 120 × 15.31 + 700 × 35.31 = 31,754.20 ปรับเศษ -0.70 → 31,753.50
   งานค้างปลาย 6,000 + 150 × 15.31 = 8,296.50 */
r = ENG.dept({ ...base, method: 'fifo', cols: cols() });
eq('A2 EU conv', r.cols[1].eu, 970);
eq('A2 ต้นทุนต่อ EU conv', r.cols[1].rate, 15.31);
eq('A2 งานค้างปลาย', r.ewTotal, 8296.5);
eq('A2 โอนออก', r.trTotal, 31753.5);
eq('A2 ต้นทุนรวมลงตัว', r.trTotal + r.ewTotal, 40050);

/* ---------- A3 ของเสียปกติ คิดละเอียด (ไม่ปัด) ----------
   เริ่ม 1,000 ไม่มีงานค้าง เสียปกติ 50 ที่จุดท้าย (100%) โอนออก 950
   DM 10,000 conv 5,000  EU 1,000 → ต้นทุน 15 ต่อหน่วย
   ของเสียปกติ 750 รวมเข้าโอนออก → 950 × 15 + 750 = 15,000 */
r = ENG.dept({ method: 'avg', book: false, nsMethod: 'compute', b: 0, t: 1000, inc: 0, e: 0, ns: 50, abn: 0, ewPassed: false, salvage: 0,
  cols: [{ key: 'dm', label: 'DM', bwPct: 0, ewPct: 0, spPct: 100, bwCost: 0, added: 10000 }, { key: 'cv', label: 'conv', bwPct: 0, ewPct: 0, spPct: 100, bwCost: 0, added: 5000, comp: { dl: 1 } }] });
eq('A3 ต้นทุนของเสียปกติ', r.nsCost, 750);
eq('A3 โอนออก', r.trTotal, 15000);
eq('A3 ต่อหน่วยดี', r.trTotal / r.TR, 15.7895, 0.0001);

/* ---------- A4 งานสั่งทำ ----------
   ต้นทุนงาน 12,000 (DM 6,000 DL 3,000 MOH 3,000) ผลิต 300 เสียปกติ 10 ขายเศษได้ชิ้นละ 5
   ต่อหน่วย 40.00
   ของเสียเข้า MOH: 12,000 − 400 = 11,600 ÷ 290 = 40.00  ขาดทุนเข้า MOH 10 × 35 = 350
   ของเสียเข้างาน: 12,000 − 50 = 11,950 ÷ 290 = 41.21 */
const v = { dm: 6000, dl: 3000, moh: 3000, sp: 0 };
let j = ENG.job({ book: true, qty: 300, ns: 10, abn: 0, salvage: 5, spMethod: 'moh', v });
eq('A4 ต่อหน่วย', j.unit, 40);
eq('A4 เข้า MOH ต้นทุนงาน', j.jobCost, 11600);
eq('A4 เข้า MOH ต่อชิ้นดี', j.per, 40);
eq('A4 ขาดทุนเข้า MOH', j.nsLossMoh, 350);
j = ENG.job({ book: true, qty: 300, ns: 10, abn: 0, salvage: 5, spMethod: 'job', v });
eq('A4 เข้างาน ต้นทุนงาน', j.jobCost, 11950);
eq('A4 เข้างาน ต่อชิ้นดี', j.per, 41.21);

/* ---------- A5 ผลิตภัณฑ์ร่วม มูลค่าขาย ณ จุดแยก ----------
   ต้นทุนร่วม 10,000  ผลพลอยได้ NRV 200 หักจากต้นทุนร่วม → 9,800
   ก 100 × 60 = 6,000  ข 200 × 20 = 4,000
   ก ได้ 5,880 → 58.80 ต่อชิ้น  ข ได้ 3,920 → 19.60 ต่อชิ้น */
const jitems = [{ name: 'ก', qty: 100, price: 60 }, { name: 'ข', qty: 200, price: 20 }, { name: 'ค', qty: 50, price: 4, by: true }];
let J = ENG.joint({ C: 10000, v: { dm: 1 }, method: 'sales', byHow: 'deduct', items: jitems });
eq('A5 ต้นทุนร่วมหลังหัก', J.C, 9800);
eq('A5 ก ต่อชิ้น', J.mains[0].per, 58.8);
eq('A5 ข ต่อชิ้น', J.mains[1].per, 19.6);
J = ENG.joint({ C: 10000, v: { dm: 1 }, method: 'phys', byHow: 'income', items: jitems });
eq('A5 ตามปริมาณ ก ต่อชิ้น', J.mains[0].per, 33.3333, 0.0001);

/* ---------- A6 วัตถุดิบ ----------
   ซื้อ 10 กก. 1,000 บาท และ 20 กก. 2,400 บาท ใช้ 15 กก.
   FIFO 1,000 + 5 × 120 = 1,600  ถัวเฉลี่ย 3,400 ÷ 30 × 15 = 1,700 */
eq('A6 FIFO', ENG.material([{ q: 10, amt: 1000 }, { q: 20, amt: 2400 }], 15, 'fifo').cost, 1600);
eq('A6 ถัวเฉลี่ย', ENG.material([{ q: 10, amt: 1000 }, { q: 20, amt: 2400 }], 15, 'avg').cost, 1700);

/* ---------- B ตัวอย่างคุกกี้ในแอป ----------
   รวมค่าแรงตัวเอง: ตัวเลขจากบันทึกส่งต่องาน
   ไม่รวมค่าแรงตัวเอง: ล็อกตามแอปวันที่ 16 ธ.ค. 2569 */
const want = { simple: [97.33, 87.42], full: [100.42, 94.40], job: [98.62, 92.17], joint: [8.72, 7.79] };
for (const [k, [withOwn, noOwn]] of Object.entries(want)) {
  T.set(T.EXAMPLES[k][1]());
  const a = T.compute(true), b = T.compute(false);
  eq(`B ${k} รวมค่าแรงตัวเอง`, Math.round(T.headPer(a) * 100) / 100, withOwn, 1e-9);
  eq(`B ${k} ไม่รวมค่าแรงตัวเอง`, Math.round(T.headPer(b) * 100) / 100, noOwn, 1e-9);
  if (a.W.length) { fail++; console.log(`FAIL B ${k}: มีคำเตือน ${a.W.length} ข้อ`); } else pass++;
}

console.log(fail ? `${fail} FAIL / ${pass} pass` : `ALL PASS (${pass} จุด)`);
process.exit(fail ? 1 : 0);
