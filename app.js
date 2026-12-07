{
const AR = document.documentElement.lang === 'ar';
const P = {std:1200, plus:1400};
/* Remises revendeurs : sur la quantité totale de seringues de la commande */
const TIERS = [{min:50, off:.10}, {min:10, off:.05}];
const T = AR ? {
  cur:'دج', std:'النسخة العادية', plus:'النسخة المعزّزة المضادة للميكروبات', none:'لم تختر أي حقنة بعد',
  errId:'أدخل اسمك ورقم هاتفك على الأقل.', errQty:'اختر حقنة واحدة على الأقل للطلبية.',
  hi:'السلام عليكم Dental WIN،', req:'الطلب', role:'الصفة', total:'المجموع', disc:'تخفيض',
  name:'الاسم', etab:'المؤسسة', tel:'الهاتف', wil:'الولاية', msg:'الرسالة',
  copied:'تم النسخ', cperr:'تعذّر النسخ', copy:'نسخ', subj:'Dental WIN – ',
  hint:(o,n)=>`تخفيض ${o}% مطبّق (${n} حقنة)`, next:(k,o)=>`أضف ${k} حقنة للحصول على تخفيض ${o}%`
} : {
  cur:'DA', std:'Version standard', plus:'Antimicrobien renforcé', none:'Aucune seringue choisie',
  errId:'Indiquez au moins votre nom et votre téléphone.', errQty:'Choisissez au moins une seringue pour une commande.',
  hi:'Bonjour Dental WIN,', req:'Demande', role:'Profil', total:'Total', disc:'Remise',
  name:'Nom', etab:'Établissement', tel:'Téléphone', wil:'Wilaya', msg:'Message',
  copied:'Copié', cperr:'Copie impossible', copy:'Copier', subj:'Dental WIN – ',
  hint:(o,n)=>`Remise revendeur de ${o} % appliquée (${n} seringues)`, next:(k,o)=>`Encore ${k} seringue${k>1?'s':''} pour obtenir −${o} %`
};
const fmt = n => (AR ? String(Math.round(n)) : Math.round(n).toLocaleString('fr-FR').replace(/[\u202f\u00a0]/g,' ')) + ' ' + T.cur;
const off = n => (TIERS.find(t => n >= t.min) || {off:0}).off;
const q = id => document.getElementById(id);

/* graphique des zones d'inhibition */
const DATA = [['Staphylococcus aureus',21,12,17],['Streptococcus sp.',17,12,17],['Escherichia coli',18.67,14,16],['Candida albicans',21.33,38.67,15]];
const col = ['var(--amber)','var(--teal)','#8aa0c4'];
q('bars').innerHTML = DATA.map(r => `<div class="row"><div class="n" dir="ltr" style="text-align:start"><em>${r[0]}</em></div>${[1,2,3].map(i => `<div class="bar"><span style="width:calc(${r[i]/40*100}% - 60px);background:${col[i-1]}"></span><em class="ltr">${String(r[i]).replace('.',',')} mm</em></div>`).join('')}</div>`).join('');

/* tableau des tarifs */
const rows = [{lbl:AR?'من 1 إلى 9 حقن':'1 à 9 seringues', o:0}, {lbl:AR?'من 10 إلى 49 حقنة':'10 à 49 seringues', o:.05}, {lbl:AR?'50 حقنة فأكثر':'50 seringues et plus', o:.10}];
q('tierbody').innerHTML = rows.map(r => `<tr><td>${r.lbl}${r.o?`<span class="off">−${r.o*100} %</span>`:''}</td><td class="n">${fmt(P.std*(1-r.o))}</td><td class="n">${fmt(P.plus*(1-r.o))}</td></tr>`).join('');

/* commande */
const val = k => Math.max(0, parseInt(q(k).value, 10) || 0);
function calc(){
  const s = val('std'), p = val('plus'), n = s + p, o = off(n);
  return {s, p, n, o, us:P.std*(1-o), up:P.plus*(1-o), tot:(s*P.std + p*P.plus)*(1-o)};
}
function upd(){
  const c = calc();
  q('tot').textContent = fmt(c.tot);
  q('lines').innerHTML = [['std',c.s,c.us],['plus',c.p,c.up]].filter(x => x[1]).map(([k,n,u]) => `<div><span>${n} × ${T[k]}</span><span class="ltr">${fmt(n*u)}</span></div>`).join('') || `<div><span>${T.none}</span><span></span></div>`;
  const nx = TIERS.slice().reverse().find(t => c.n < t.min);
  q('tierhint').textContent = c.o ? T.hint(c.o*100, c.n) : (c.n && nx ? T.next(nx.min - c.n, nx.off*100) : '');
}
document.querySelectorAll('.step button').forEach(b => b.addEventListener('click', () => { q(b.dataset.t).value = Math.max(0, val(b.dataset.t) + +b.dataset.d); upd(); }));
['std','plus'].forEach(k => q(k).addEventListener('input', upd));
document.querySelectorAll('[data-pick]').forEach(b => b.addEventListener('click', () => { const k = b.dataset.pick; if (!val(k)) q(k).value = 1; upd(); q('commander').scrollIntoView({behavior:'smooth'}); }));
upd();

q('f').addEventListener('submit', e => {
  e.preventDefault();
  const nom = q('nom').value.trim(), tel = q('tel').value.trim(), c = calc();
  const role = document.querySelector('[name=role]:checked').value, type = document.querySelector('[name=type]:checked');
  if (!nom || !tel) { q('err').textContent = T.errId; return; }
  if (type.dataset.order && !c.n) { q('err').textContent = T.errQty; return; }
  q('err').textContent = '';
  const L = [T.hi, '', `${T.req} : ${type.value}`, `${T.role} : ${role}`];
  if (c.s) L.push(`- ${c.s} × ${T.std} (${fmt(c.us)}) = ${fmt(c.s*c.us)}`);
  if (c.p) L.push(`- ${c.p} × ${T.plus} (${fmt(c.up)}) = ${fmt(c.p*c.up)}`);
  if (c.o) L.push(`${T.disc} : −${c.o*100} %`);
  if (c.n) L.push(`${T.total} : ${fmt(c.tot)}`);
  L.push('', `${T.name} : ${nom}`);
  if (q('etab').value.trim()) L.push(`${T.etab} : ${q('etab').value.trim()}`);
  L.push(`${T.tel} : ${tel}`);
  if (q('wil').value.trim()) L.push(`${T.wil} : ${q('wil').value.trim()}`);
  if (q('msg').value.trim()) L.push(`${T.msg} : ${q('msg').value.trim()}`);
  const t = L.join('\n');
  q('txt').textContent = t;
  q('wa').href = 'https://wa.me/213780473177?text=' + encodeURIComponent(t);
  q('em').href = 'mailto:boucharebedjihane@gmail.com?subject=' + encodeURIComponent(T.subj + type.value) + '&body=' + encodeURIComponent(t);
  q('out').classList.add('on');
  q('out').scrollIntoView({behavior:'smooth', block:'nearest'});
});
q('cp').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(q('txt').textContent); q('cp').textContent = T.copied; }
  catch (e) { q('cp').textContent = T.cperr; }
  setTimeout(() => q('cp').textContent = T.copy, 1800);
});
}
