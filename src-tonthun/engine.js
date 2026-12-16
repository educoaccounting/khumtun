/* EDUCO cost engine: process costing (avg / FIFO), spoilage, increase in units,
   job order, joint products. Pure functions, no DOM. */
const ENG = (() => {
const r2 = x => Math.round((x + (x >= 0 ? 1e-9 : -1e-9)) * 100) / 100;
const EL = ['dm', 'dl', 'moh', 'sp'];
const zero = () => ({ dm: 0, dl: 0, moh: 0, sp: 0 });
const scale = (v, k) => { const o = zero(); for (const e of EL) o[e] = (v[e] || 0) * k; return o; };
const add = (a, b) => { const o = zero(); for (const e of EL) o[e] = (a[e] || 0) + (b[e] || 0); return o; };
const tot = v => EL.reduce((s, e) => s + (v[e] || 0), 0);
const norm = v => { const t = tot(v); return t ? scale(v, 1 / t) : { dm: 1, dl: 0, moh: 0, sp: 0 }; };

/* one department, one period
 p = {method:'avg'|'fifo', book:bool, nsMethod:'compute'|'ignore',
      b,t,inc,e,ns,abn, ewPassed:bool, salvage (baht total),
      cols:[{key,label,bwPct,ewPct,spPct,bwCost,added,comp}] } */
function dept(p) {
  const fifo = p.method === 'fifo', book = !!p.book, comp = p.nsMethod !== 'ignore';
  const R = x => book ? r2(x) : x;
  const EU = x => book ? Math.round(x + 1e-9) : x;
  const b = +p.b || 0, t = +p.t || 0, inc = +p.inc || 0, e = +p.e || 0, ns = +p.ns || 0, abn = +p.abn || 0;
  const U = b + t + inc, TR = U - ns - abn - e, SC = TR - b;
  const err = [];
  if (TR < -1e-9) err.push('หน่วยที่ออกจากขั้นนี้มากกว่าหน่วยที่เข้ามา ตรวจจำนวนงานค้างปลายงวดและของเสีย');
  if (fifo && SC < -1e-9 && TR >= 0) err.push('FIFO: หน่วยที่ผลิตเสร็จน้อยกว่างานค้างต้นงวด ตรวจจำนวนอีกครั้ง');
  const cols = p.cols.map(c => {
    const bw = (+c.bwPct || 0) / 100, ew = (+c.ewPct || 0) / 100, sp = (+c.spPct || 0) / 100;
    const o = { ...c, bw, ew, sp };
    o.euFromB = fifo ? EU(b * (1 - bw)) : 0;
    o.euTR = fifo ? o.euFromB + SC : TR;
    o.euSC = fifo ? SC : 0;
    o.euE = EU(e * ew);
    o.euAb = EU(abn * sp);
    o.euNs = comp ? EU(ns * sp) : 0;
    o.eu = o.euTR + o.euE + o.euAb + o.euNs;
    o.pool = fifo ? (+c.added || 0) : (+c.bwCost || 0) + (+c.added || 0);
    return o;
  });
  const S = +p.salvage || 0;
  const poolSum = cols.reduce((s, c) => s + c.pool, 0);
  for (const c of cols) {
    c.ded = poolSum ? S * c.pool / poolSum : 0;
    c.net = c.pool - c.ded;
    c.rate = c.eu > 0 ? R(c.net / c.eu) : 0;
    if (c.eu <= 0 && Math.abs(c.net) > 0.005) err.push('มีต้นทุน "' + c.label + '" แต่ไม่มีหน่วยเทียบเท่ารับต้นทุนนี้ ตรวจ % ของงานค้าง');
    c.comp = c.comp || { dm: 1 };
  }
  const rateSum = R(cols.reduce((s, c) => s + c.rate, 0));
  const vec = f => cols.reduce((v, c) => add(v, scale(norm(c.comp), f(c))), zero());
  const bwTot = cols.reduce((s, c) => s + (+c.bwCost || 0), 0);
  const out = { TR, SC, U, b, t, inc, e, ns, abn, cols, rateSum, err, fifo, comp, S, poolSum, bwTot };
  // transferred out
  if (fifo) {
    out.trB = bwTot; out.trBv = vec(c => +c.bwCost || 0);
    for (const c of cols) c.toComp = R(c.euFromB * c.rate);
    out.trComp = cols.reduce((s, c) => s + c.toComp, 0); out.trCompv = vec(c => c.toComp);
    out.trSC = R(SC * rateSum); out.trSCv = vec(c => SC * c.rate);
  } else {
    out.trSC = R(TR * rateSum); out.trSCv = vec(c => TR * c.rate);
    out.trB = 0; out.trBv = zero(); out.trComp = 0; out.trCompv = zero();
  }
  for (const c of cols) { c.ewCost = R(c.euE * c.rate); c.abCost = R(c.euAb * c.rate); c.nsCost = R(c.euNs * c.rate); }
  out.ew = cols.reduce((s, c) => s + c.ewCost, 0); out.ewv = vec(c => c.ewCost);
  out.abnCost = R(cols.reduce((s, c) => s + c.abCost, 0)); out.abnv = vec(c => c.abCost);
  out.nsCost = R(cols.reduce((s, c) => s + c.nsCost, 0));
  const passed = comp && ns > 0 && p.ewPassed && e > 0;
  out.nsToE = passed ? R(out.nsCost * e / (TR + e)) : 0;
  out.nsToTR = out.nsCost - out.nsToE;
  out.netTotal = (fifo ? bwTot : 0) + poolSum - S;
  const assigned = out.trB + out.trComp + out.trSC + out.nsToTR + out.ew + out.nsToE + out.abnCost;
  out.plug = book ? r2(out.netTotal - assigned) : 0;
  if (!book) out.plug = 0;
  out.trSC += out.plug;
  out.trTotal = out.trB + out.trComp + out.trSC + out.nsToTR;
  out.ewTotal = out.ew + out.nsToE;
  // composition (normal spoilage shown as its own element)
  const sumv = add(add(out.trBv, out.trCompv), out.trSCv);
  const plugv = scale(norm(sumv), out.plug);
  out.trv = add(add(sumv, plugv), { sp: out.nsToTR });
  out.ewv2 = add(out.ewv, { sp: out.nsToE });
  out.check = (book ? 0 : 0) + out.netTotal - (out.trTotal + out.ewTotal + out.abnCost);
  return out;
}

/* job order */
function job(p) {
  const book = !!p.book, R = x => book ? r2(x) : x;
  const Q = +p.qty || 0, ns = +p.ns || 0, abn = +p.abn || 0, sv = +p.salvage || 0;
  const T = tot(p.v);
  const unit = Q ? R(T / Q) : 0;
  const good = Q - ns - abn;
  const abnCost = R(abn * unit), abnLoss = R(abn * (unit - sv));
  let jobCost, nsLossMoh = 0, spoiledInv = (ns + abn) * sv, v = p.v;
  if (p.spMethod === 'job') {
    jobCost = T - ns * sv - abnCost;
    v = add(scale(v, (T - abnCost) / (T || 1)), { dm: -ns * sv });
  } else {
    jobCost = T - R(ns * unit) - abnCost;
    nsLossMoh = R(ns * (unit - sv));
    v = scale(v, jobCost / (T || 1));
  }
  const per = good > 0 ? R(jobCost / good) : 0;
  return { Q, ns, abn, good, T, unit, jobCost, per, abnCost, abnLoss, nsLossMoh, spoiledInv, v };
}

/* joint products: C = joint cost, v = composition, items=[{name,qty,price,further,by}] */
function joint(p) {
  const items = p.items.map(i => ({ ...i, qty: +i.qty || 0, price: +i.price || 0, further: +i.further || 0 }));
  const mains = items.filter(i => !i.by), bys = items.filter(i => i.by);
  for (const i of items) { i.sales = i.qty * i.price; i.nrv = i.sales - i.further; }
  let C = +p.C || 0;
  const byNRV = bys.reduce((s, i) => s + i.nrv, 0);
  const deduct = p.byHow !== 'income';
  if (deduct) C -= byNRV;
  const basis = i => p.method === 'phys' ? i.qty : p.method === 'sales' ? i.sales : i.nrv;
  const B = mains.reduce((s, i) => s + basis(i), 0);
  const vn = norm(p.v || { dm: 1 });
  for (const i of mains) {
    i.basis = basis(i); i.share = B ? i.basis / B : 0; i.alloc = C * i.share;
    i.total = i.alloc + i.further; i.per = i.qty ? i.total / i.qty : 0;
    i.v = add(scale(vn, i.alloc), { moh: 0 }); i.furtherCost = i.further;
  }
  for (const i of bys) {
    i.alloc = deduct ? i.nrv : 0; i.total = i.alloc + (deduct ? i.further : 0);
    i.per = i.qty ? i.total / i.qty : 0; i.income = deduct ? 0 : i.nrv;
  }
  return { items, mains, bys, C, byNRV, deduct, B };
}

/* material valuation: lots=[{q,amt,beg}] in buy unit (amt already incl. freight), use in buy unit */
function material(lots, use, method) {
  const L = lots.map(l => ({ q: +l.q || 0, amt: +l.amt || 0 })).filter(l => l.q > 0);
  const Q = L.reduce((s, l) => s + l.q, 0), A = L.reduce((s, l) => s + l.amt, 0);
  const res = { Q, A, use, steps: [], short: 0 };
  if (!use) { res.cost = 0; res.left = A; res.leftQ = Q; res.avg = Q ? A / Q : 0; return res; }
  if (method === 'fifo') {
    let need = use, cost = 0;
    for (const l of L) {
      if (need <= 0) break;
      const take = Math.min(need, l.q), uc = l.amt / l.q;
      cost += take * uc; need -= take; res.steps.push({ q: take, uc, c: take * uc });
    }
    if (need > 1e-9) { const last = L[L.length - 1]; const uc = last ? last.amt / last.q : 0; res.short = need; cost += need * uc; res.steps.push({ q: need, uc, c: need * uc, short: 1 }); }
    res.cost = cost;
  } else {
    res.avg = Q ? A / Q : 0; res.cost = use * res.avg;
    if (use > Q + 1e-9) res.short = use - Q;
  }
  res.left = A - res.cost; res.leftQ = Q - use;
  return res;
}

return { r2, dept, job, joint, material, zero, add, scale, tot, norm, EL };
})();

