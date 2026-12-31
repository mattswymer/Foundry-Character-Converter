import { resolveEnrichers, spellcastingText, LANGUAGE_NAMES, ABILITY_NAMES } from './enrichers.js';
export { resolveEnrichers };

export const AB = ['str','dex','con','int','wis','cha'];
const FULL = {str:'Strength',dex:'Dexterity',con:'Constitution',int:'Intelligence',wis:'Wisdom',cha:'Charisma'};
export const SECTIONS = {traits:'Traits',features:'Features',actions:'Actions',bonus:'Bonus Actions',reactions:'Reactions',legendary:'Legendary Actions',lair:'Lair Actions',regional:'Regional Effects'};
const SIZES = {tiny:'Tiny',sm:'Small',med:'Medium',lg:'Large',huge:'Huge',grg:'Gargantuan'};
const SKILLS = Object.fromEntries('acr:Acrobatics:dex,ani:Animal Handling:wis,arc:Arcana:int,ath:Athletics:str,dec:Deception:cha,his:History:int,ins:Insight:wis,itm:Intimidation:cha,inv:Investigation:int,med:Medicine:wis,nat:Nature:int,prc:Perception:wis,prf:Performance:cha,per:Persuasion:cha,rel:Religion:int,slt:Sleight of Hand:dex,ste:Stealth:dex,sur:Survival:wis'.split(',').map(s=>{const [k,n,a]=s.split(':');return [k,[n,a]]}));
const XP = [200,450,700,1100,1800,2300,2900,3900,5000,5900,7200,8400,10000,11500,13000,15000,18000,20000,22000,25000,33000,41000,50000,62000,75000,90000,105000,120000,135000,155000];

export const mod = n => Math.floor((n-10)/2);
export const sign = n => (n>=0?'+':'')+n;
export const crNum = cr => { const [a,b] = String(cr).split('/'); return b ? a/b : Number(a)||0; };
export const pb = cr => Math.max(2, 2+Math.floor((crNum(cr)-1)/4));
export const xp = cr => { const n=crNum(cr); return (n>=1 ? XP[n-1]??0 : {0:10,0.125:25,0.25:50,0.5:100}[n]??0).toLocaleString('en-US'); };
export const cap = s => String(s||'').replace(/^\w/,c=>c.toUpperCase());

export const blank = () => ({name:'New Creature',size:'Medium',type:'humanoid',alignment:'unaligned',ac:10,armor:'',hp:4,hd:'1d8',speed:'30 ft.',
  abil:Object.fromEntries(AB.map(k=>[k,10])),saves:'',skills:'',vuln:'',resist:'',immune:'',cimmune:'',senses:'passive Perception 10',languages:'',cr:'0',
  traits:[],features:[],actions:[],bonus:[],reactions:[],legendary:[],lair:[],regional:[],notes:'',warnings:[]});

/* ---------- Foundry enrichers ---------- */
function htmlText(html, actor, ownerItem) {
  const doc=new DOMParser().parseFromString(resolveEnrichers(html,actor,ownerItem),"text/html");
  doc.querySelectorAll(".ve-rd__h,section.secret").forEach(e=>e.remove());
  doc.querySelectorAll("br,p,li,div,tr,h1,h2,h3,h4").forEach(e=>e.append("\n"));
  return doc.body.textContent.replace(/[ \t\u00a0]+/g," ").replace(/ ?\n ?/g,"\n").replace(/\n{2,}/g,"\n").trim();
}

export function fromFoundry(a) {
  const s=a.system, c=blank(), items=a.items||[], at=s.attributes||{}, tr=s.traits||{}, det=s.details||{};
  c.name=a.name; c.cr=String(det.cr??0); if(c.cr==='0.125')c.cr='1/8'; if(c.cr==='0.25')c.cr='1/4'; if(c.cr==='0.5')c.cr='1/2';
  const P=pb(c.cr);
  AB.forEach(k=>c.abil[k]=s.abilities?.[k]?.value??10);
  c.size=SIZES[tr.size]||'Medium';
  c.type=(det.type?.value||det.type?.custom||'creature')+(det.type?.subtype?` (${det.type.subtype})`:'');
  c.alignment=(det.alignment||'unaligned').toLowerCase();
  c.saves=AB.filter(k=>s.abilities?.[k]?.proficient).map(k=>`${cap(k)} ${sign(mod(c.abil[k])+Math.floor(P*s.abilities[k].proficient))}`).join(', ');
  const bonus=(k)=>{const v=s.skills?.[k]||{};return mod(c.abil[v.ability||SKILLS[k][1]])+Math.floor(P*(v.value||0))+Number(v.bonuses?.check||0)};
  c.skills=Object.keys(SKILLS).filter(k=>s.skills?.[k]?.value).map(k=>`${SKILLS[k][0]} ${sign(bonus(k))}`).join(', ');

  const worn=items.filter(i=>i.type==='equipment'&&i.system.equipped&&['light','medium','heavy','shield','natural'].includes(i.system.type?.value));
  const body=worn.find(i=>i.system.type.value!=='shield'), shield=worn.find(i=>i.system.type.value==='shield');
  const dex=mod(c.abil.dex), ar=body?.system.armor;
  let ac=10+dex;
  if(ar) ac=ar.value+(body.system.type.value==='heavy'?0:body.system.type.value==='medium'?Math.min(dex,2):dex);
  if(shield) ac+=shield.system.armor?.value??2;
  c.ac=at.ac?.override||at.ac?.flat||ac;
  c.armor=worn.map(i=>i.name.toLowerCase()).join(', ');
  c.hp=at.hp?.max??at.hp?.value??0; c.hd=at.hp?.formula||'';

  const mv=at.movement||{}, sp=mv.speeds||mv;
  c.speed=[`${Number(sp.walk)||0} ft.`,...['burrow','climb','fly','swim'].filter(k=>Number(sp[k])).map(k=>`${k} ${sp[k]} ft.`)].join(', ')+(mv.hover?' (hover)':'');
  const sn=at.senses||tr.senses||{}, rg=sn.ranges||sn;
  const passive=10+bonus('prc')+(Number(s.skills?.prc?.bonuses?.passive)||0);
  c.senses=[...['blindsight','darkvision','tremorsense','truesight'].filter(k=>Number(rg[k])).map(k=>`${k} ${rg[k]} ft.`),
    String(sn.special||'').replace(/,?\s*passive Perception \d+/i,''),`passive Perception ${passive}`].filter(Boolean).join(', ');
  const list=(t,f=x=>x)=>{const values=Array.isArray(t?.value)?t.value:typeof t?.value==='string'?t.value.split(','):[];const custom=Array.isArray(t?.custom)?t.custom:typeof t?.custom==='string'?t.custom.split(','):[];return [...values,...custom].map(x=>f(String(x).trim())).filter(Boolean).join(', ')};
  c.vuln=list(tr.dv); c.resist=list(tr.dr); c.immune=list(tr.di); c.cimmune=list(tr.ci); c.languages=list(tr.languages,v=>LANGUAGE_NAMES[String(v).toLowerCase()]||cap(v));

  const own=items.filter(i=>!i.flags?.dnd5e?.cachedFor);
  own.filter(i=>['feat','weapon'].includes(i.type)).forEach(i=>{
    const y=i.system, act=Object.values(y.activities||{})[0]?.activation?.type||y.activation?.type;
    const sec=i.flags?.['foundry-character-converter']?.section||({action:'actions',bonus:'bonus',reaction:'reactions',legendary:'legendary',lair:'lair',regional:'regional',trait:'traits',feature:'features'}[act]||(i.type==='weapon'?'actions':'traits'));
    const r=y.uses?.recovery?.[0]; let name=i.name;
    if(r?.period==='recharge'&&!/\(Recharge\s+\d+(?:–\d+)?\)$/i.test(name)) name+=` (Recharge ${r.formula<6?r.formula+'–6':6})`;
    else if(r?.period==='day'&&y.uses.max&&!new RegExp(`\\(${String(y.uses.max).replace(/[.*+?^${}()|[\\]\\]/g,'\\\\if(r?.period==='recharge') name+=` (Recharge ${r.formula<6?r.formula+'–6':6})`;
    else if(r?.period==='day'&&y.uses.max) name+=` (${y.uses.max}/Day)`;')}\\s*\\/\\s*Day\\)import { resolveEnrichers, spellcastingText, LANGUAGE_NAMES, ABILITY_NAMES } from './enrichers.js';
export { resolveEnrichers };

export const AB = ['str','dex','con','int','wis','cha'];
const FULL = {str:'Strength',dex:'Dexterity',con:'Constitution',int:'Intelligence',wis:'Wisdom',cha:'Charisma'};
export const SECTIONS = {traits:'Traits',features:'Features',actions:'Actions',bonus:'Bonus Actions',reactions:'Reactions',legendary:'Legendary Actions',lair:'Lair Actions',regional:'Regional Effects'};
const SIZES = {tiny:'Tiny',sm:'Small',med:'Medium',lg:'Large',huge:'Huge',grg:'Gargantuan'};
const SKILLS = Object.fromEntries('acr:Acrobatics:dex,ani:Animal Handling:wis,arc:Arcana:int,ath:Athletics:str,dec:Deception:cha,his:History:int,ins:Insight:wis,itm:Intimidation:cha,inv:Investigation:int,med:Medicine:wis,nat:Nature:int,prc:Perception:wis,prf:Performance:cha,per:Persuasion:cha,rel:Religion:int,slt:Sleight of Hand:dex,ste:Stealth:dex,sur:Survival:wis'.split(',').map(s=>{const [k,n,a]=s.split(':');return [k,[n,a]]}));
const XP = [200,450,700,1100,1800,2300,2900,3900,5000,5900,7200,8400,10000,11500,13000,15000,18000,20000,22000,25000,33000,41000,50000,62000,75000,90000,105000,120000,135000,155000];

export const mod = n => Math.floor((n-10)/2);
export const sign = n => (n>=0?'+':'')+n;
export const crNum = cr => { const [a,b] = String(cr).split('/'); return b ? a/b : Number(a)||0; };
export const pb = cr => Math.max(2, 2+Math.floor((crNum(cr)-1)/4));
export const xp = cr => { const n=crNum(cr); return (n>=1 ? XP[n-1]??0 : {0:10,0.125:25,0.25:50,0.5:100}[n]??0).toLocaleString('en-US'); };
export const cap = s => String(s||'').replace(/^\w/,c=>c.toUpperCase());

export const blank = () => ({name:'New Creature',size:'Medium',type:'humanoid',alignment:'unaligned',ac:10,armor:'',hp:4,hd:'1d8',speed:'30 ft.',
  abil:Object.fromEntries(AB.map(k=>[k,10])),saves:'',skills:'',vuln:'',resist:'',immune:'',cimmune:'',senses:'passive Perception 10',languages:'',cr:'0',
  traits:[],features:[],actions:[],bonus:[],reactions:[],legendary:[],lair:[],regional:[],notes:'',warnings:[]});

/* ---------- Foundry enrichers ---------- */
function htmlText(html, actor, ownerItem) {
  const doc=new DOMParser().parseFromString(resolveEnrichers(html,actor,ownerItem),"text/html");
  doc.querySelectorAll(".ve-rd__h,section.secret").forEach(e=>e.remove());
  doc.querySelectorAll("br,p,li,div,tr,h1,h2,h3,h4").forEach(e=>e.append("\n"));
  return doc.body.textContent.replace(/[ \t\u00a0]+/g," ").replace(/ ?\n ?/g,"\n").replace(/\n{2,}/g,"\n").trim();
}

export function fromFoundry(a) {
  const s=a.system, c=blank(), items=a.items||[], at=s.attributes||{}, tr=s.traits||{}, det=s.details||{};
  c.name=a.name; c.cr=String(det.cr??0); if(c.cr==='0.125')c.cr='1/8'; if(c.cr==='0.25')c.cr='1/4'; if(c.cr==='0.5')c.cr='1/2';
  const P=pb(c.cr);
  AB.forEach(k=>c.abil[k]=s.abilities?.[k]?.value??10);
  c.size=SIZES[tr.size]||'Medium';
  c.type=(det.type?.value||det.type?.custom||'creature')+(det.type?.subtype?` (${det.type.subtype})`:'');
  c.alignment=(det.alignment||'unaligned').toLowerCase();
  c.saves=AB.filter(k=>s.abilities?.[k]?.proficient).map(k=>`${cap(k)} ${sign(mod(c.abil[k])+Math.floor(P*s.abilities[k].proficient))}`).join(', ');
  const bonus=(k)=>{const v=s.skills?.[k]||{};return mod(c.abil[v.ability||SKILLS[k][1]])+Math.floor(P*(v.value||0))+Number(v.bonuses?.check||0)};
  c.skills=Object.keys(SKILLS).filter(k=>s.skills?.[k]?.value).map(k=>`${SKILLS[k][0]} ${sign(bonus(k))}`).join(', ');

  const worn=items.filter(i=>i.type==='equipment'&&i.system.equipped&&['light','medium','heavy','shield','natural'].includes(i.system.type?.value));
  const body=worn.find(i=>i.system.type.value!=='shield'), shield=worn.find(i=>i.system.type.value==='shield');
  const dex=mod(c.abil.dex), ar=body?.system.armor;
  let ac=10+dex;
  if(ar) ac=ar.value+(body.system.type.value==='heavy'?0:body.system.type.value==='medium'?Math.min(dex,2):dex);
  if(shield) ac+=shield.system.armor?.value??2;
  c.ac=at.ac?.override||at.ac?.flat||ac;
  c.armor=worn.map(i=>i.name.toLowerCase()).join(', ');
  c.hp=at.hp?.max??at.hp?.value??0; c.hd=at.hp?.formula||'';

  const mv=at.movement||{}, sp=mv.speeds||mv;
  c.speed=[`${Number(sp.walk)||0} ft.`,...['burrow','climb','fly','swim'].filter(k=>Number(sp[k])).map(k=>`${k} ${sp[k]} ft.`)].join(', ')+(mv.hover?' (hover)':'');
  const sn=at.senses||tr.senses||{}, rg=sn.ranges||sn;
  const passive=10+bonus('prc')+(Number(s.skills?.prc?.bonuses?.passive)||0);
  c.senses=[...['blindsight','darkvision','tremorsense','truesight'].filter(k=>Number(rg[k])).map(k=>`${k} ${rg[k]} ft.`),
    String(sn.special||'').replace(/,?\s*passive Perception \d+/i,''),`passive Perception ${passive}`].filter(Boolean).join(', ');
  const list=(t,f=x=>x)=>{const values=Array.isArray(t?.value)?t.value:typeof t?.value==='string'?t.value.split(','):[];const custom=Array.isArray(t?.custom)?t.custom:typeof t?.custom==='string'?t.custom.split(','):[];return [...values,...custom].map(x=>f(String(x).trim())).filter(Boolean).join(', ')};
  c.vuln=list(tr.dv); c.resist=list(tr.dr); c.immune=list(tr.di); c.cimmune=list(tr.ci); c.languages=list(tr.languages,v=>LANGUAGE_NAMES[String(v).toLowerCase()]||cap(v));

  const own=items.filter(i=>!i.flags?.dnd5e?.cachedFor);
  own.filter(i=>['feat','weapon'].includes(i.type)).forEach(i=>{
    const y=i.system, act=Object.values(y.activities||{})[0]?.activation?.type||y.activation?.type;
    const sec=i.flags?.['foundry-character-converter']?.section||({action:'actions',bonus:'bonus',reaction:'reactions',legendary:'legendary',lair:'lair',regional:'regional',trait:'traits',feature:'features'}[act]||(i.type==='weapon'?'actions':'traits'));
    const r=y.uses?.recovery?.[0]; let name=i.name;
    ,'i').test(name)) name+=` (${y.uses.max}/Day)`;
    const text=htmlText(y.description?.value,a,i).replace(new RegExp(`^${i.name.replace(/\W/g,'\\$&')}\\.\\s*`),'');
    c[sec][/^multiattack/i.test(name)?'unshift':'push']({name,text});
  });
  const spells=items.filter(i=>i.type==='spell');
  if(spells.length&&!own.some(i=>/spellcasting/i.test(i.name))){
    const generated=spellcastingText(a);
    c.traits.push({name:'Spellcasting',text:generated||spells.map(i=>i.name).join(', ')});
    c.warnings.push('Spellcasting was generated from the spell list. Review the calculated ability, save DC, attack bonus, and spell usage groups.');
  }
  c.notes=htmlText(det.biography?.value,a);
  const gear=own.filter(i=>['equipment','consumable','loot'].includes(i.type)&&!worn.includes(i)).map(i=>i.name);
  if(gear.length) c.warnings.push(`Magic item bonuses are not applied to AC or saves. Check: ${gear.join(', ')}.`);
  const unresolved=[...JSON.stringify(c).matchAll(/\[\[[^\]]+\]\]|&(?:amp;)?Reference\[[^\]]+\]|@(?:UUID|Item|item)\[[^\]]+\]/g)].map(m=>m[0]);
  if(unresolved.length)c.warnings.push("Unresolved Foundry enrichers: "+[...new Set(unresolved)].slice(0,8).join("; ")+(unresolved.length>8?"…":""));
  return c;
}

/* ---------- 5eTools JSON ---------- */
const tags = (s,rules='2014') => String(s).replace(/\{@h\}/g,'Hit: ').replace(/\{@actSaveFail\}/g,'Failure:').replace(/\{@actSave\s+([^}|]+)(?:\|[^}]*)?\}/g,(m,a)=>`${cap(ABILITY_NAMES[a.toLowerCase()]||a)} saving throw`).replace(/\{@atkr? ([^}]+)\}/g,(m,t)=>{const mode=t.includes('m')&&/m.*r/.test(t)?'Melee or Ranged':t.includes('m')?'Melee':t.includes('r')?'Ranged':'';return rules==='2024'?`${mode} Attack Roll:`:`${mode} ${t.includes('s')?'Spell':'Weapon'} Attack:`})
  .replace(/\{@hit ([^}|]+)[^}]*\}/g,(m,n)=>sign(+n)).replace(/\{@dc ([^}|]+)[^}]*\}/g,'DC $1').replace(/\{@recharge ?(\d?)\}/g,(m,n)=>`(Recharge ${n?n+'–6':'6'})`)
  .replace(/\{@\w+ ([^}]+)\}/g,(m,b)=>{const p=b.split('|');return p[2]||p[0]});
const flat = (e,tag=tags) => typeof e==='string'?tag(e):[e.name&&tag(e.name)+':',e.entry&&flat(e.entry,tag),...(e.entries||e.items||[]).map(x=>flat(x,tag))].filter(Boolean).join(e.name?' ':'\n');
const words = v => (v||[]).map(x=>typeof x==='string'?x:words(x.resist||x.immune||x.vulnerable||x.conditionImmune)+(x.note?' '+x.note:'')).join(', ');

export function from5e(j) {
  const m=j.monster?.[0]||j, rules=/^(XMM|XPHB|XDMG)/i.test(String(m.source||''))||m.edition==='2024'?'2024':'2014', tag=v=>tags(v,rules), c=blank(), codes={L:'lawful',N:'neutral',C:'chaotic',G:'good',E:'evil',U:'unaligned',A:'any alignment'};
  c.name=m.name; c.size=Object.values(SIZES).find(s=>s[0]===[].concat(m.size)[0])||'Medium';
  c.type=typeof m.type==='string'?m.type:m.type?.type+(m.type?.tags?` (${m.type.tags.join(', ')})`:'');
  c.alignment=(m.alignment||[]).map(a=>codes[a]||a.special||'').join(' ')||'unaligned';
  const ac=[].concat(m.ac||10)[0]; c.ac=ac.ac??ac; c.armor=ac.from?tag(ac.from.join(', ')):'';
  c.hp=m.hp?.average??0; c.hd=m.hp?.formula||m.hp?.special||'';
  c.speed=Object.entries(m.speed||{}).filter(([k])=>k!=='canHover').map(([k,v])=>`${k==='walk'?'':k+' '}${v.number??v} ft.`).join(', ');
  AB.forEach(k=>c.abil[k]=m[k]??10);
  c.saves=Object.entries(m.save||{}).map(([k,v])=>`${cap(k)} ${v}`).join(', ');
  c.skills=Object.entries(m.skill||{}).map(([k,v])=>`${cap(k)} ${v}`).join(', ');
  c.vuln=words(m.vulnerable); c.resist=words(m.resist); c.immune=words(m.immune); c.cimmune=words(m.conditionImmune);
  c.senses=[...(m.senses||[]),`passive Perception ${m.passive??10+mod(c.abil.wis)}`].join(', ');
  c.languages=(m.languages||[]).join(', '); c.cr=String(m.cr?.cr??m.cr??0);
  [['trait','traits'],['feature','features'],['action','actions'],['bonus','bonus'],['reaction','reactions'],['legendary','legendary'],['lair','lair'],['regional','regional']].forEach(([from,to])=>
    c[to]=(m[from]||[]).map(e=>({name:tag(e.name||''),text:(e.entries||[]).map(x=>flat(x,tag)).join('\n')})));
  (m.spellcasting||[]).forEach(sc=>{
    const lines=[...(sc.headerEntries||[]).map(x=>flat(x,tag))];
    if(sc.will) lines.push('At will: '+sc.will.map(x=>flat(x,tag)).join(', '));
    Object.entries(sc.daily||{}).forEach(([k,v])=>lines.push(`${k[0]}/day${k[1]?' each':''}: ${v.map(x=>flat(x,tag)).join(', ')}`));
    Object.entries(sc.spells||{}).forEach(([l,v])=>lines.push(`${+l?'Level '+l:'Cantrips'}: ${v.spells.map(x=>flat(x,tag)).join(', ')}`));
    c[sc.displayAs==='action'?'actions':'traits'].push({name:sc.name,text:lines.join('\n')});
  });
  return c;
}

/* ---------- Text, Markdown, Homebrewery, PDF text ---------- */
export function fromText(raw) {
  const c=blank();
  const lines=raw.replace(/\{\{[^\n]*|\}\}/g,'').replace(/::/g,' ').replace(/[−–]/g,'-').replace(/[*_>#]/g,'').split(/\r?\n/)
    .map(l=>l.replace(/\|/g,' ').trim()).filter(l=>l&&!/^[:\- ]+$/.test(l));
  // Drop D&D Beyond column headings and footer lines.
  for(let i=lines.length-1;i>=0;i--) if(/^((mod|save)(\s+(mod|save))*|proficiency bonus:? *\+?\d+|(habitat|treasure|environment|source):.*)$/i.test(lines[i])) lines.splice(i,1);
  const text=lines.join('\n'); c.name=lines[0]||c.name;
  const head=text.match(/^(Tiny|Small|Medium|Large|Huge|Gargantuan)(?: or (?:Small|Medium))? ([^,\n]+), *(.+)$/im);
  if(head) [,c.size,c.type,c.alignment]=head;
  const fields={ac:'Armor Class|AC',hp:'Hit Points|HP',speed:'Speed',saves:'Saving Throws',skills:'Skills',vuln:'(?:Damage )?Vulnerabilities',resist:'(?:Damage )?Resistances',cimmune:'Condition Immunities',immune:'(?:Damage )?Immunities',senses:'Senses',languages:'Languages',cr:'Challenge|CR'};
  let last=0;
  for(const [k,label] of Object.entries(fields)){
    const i=lines.findIndex(l=>new RegExp(`^(?:${label})\\b`,'i').test(l));
    if(i<0){if(['ac','hp','speed','cr'].includes(k))c.warnings.push(`No ${label.replace(/\(\?:|\)\?/g,'').split('|')[0]} line found.`);else c[k]='';continue}
    c[k]=lines[i].replace(new RegExp(`^(?:${label})\\b[.:]?\\s*`,'i'),''); last=Math.max(last,i);
  }
  const ac=String(c.ac).match(/(\d+)\s*(?:\((.*)\))?/); c.ac=+ac?.[1]||10; c.armor=ac?.[2]||'';
  const hp=String(c.hp).match(/(\d+)\s*(?:\((.*)\))?/); c.hp=+hp?.[1]||0; c.hd=hp?.[2]||'';
  c.cr=String(c.cr).match(/[\d/]+/)?.[0]||'0';
  const immunityParts=String(c.immune||'').split(/[;,]/).map(x=>x.trim()).filter(Boolean), conditions=new Set(['blinded','charmed','deafened','exhaustion','frightened','grappled','incapacitated','invisible','paralyzed','petrified','poisoned','prone','restrained','stunned','unconscious']);
  const conditionParts=immunityParts.filter(x=>conditions.has(x.toLowerCase())), damageParts=immunityParts.filter(x=>!conditions.has(x.toLowerCase()));
  if(conditionParts.length){c.immune=damageParts.join(', ');c.cimmune=[c.cimmune,...conditionParts].filter(Boolean).join(', ');}
  // D&D Beyond 2025 uses labeled rows: STR 10 +0 +0 (score, modifier, save).
  // Match by ability name so the two Mod/Save column groups don't shift the scores.
  const abilityRows = [...text.matchAll(/(?:^|\n)\s*(STR|DEX|CON|INT|WIS|CHA)\s+(\d{1,2})\s+([+\-−–]\d+)\s+([+\-−–]\d+)(?=\s*(?:\n|$))/gim)];
  const abilityMap = Object.fromEntries(abilityRows.map(m => [m[1].toLowerCase(), m[2]]));
  const saveMap = Object.fromEntries(abilityRows.map(m => [m[1].toLowerCase(), m[4]]));
  const sc = [...text.matchAll(/\b(\d{1,2}) *\( *[+\-−–]\d+ *\)/g)];
  AB.forEach((k, i) => {
    const fallback = sc.length >= 6 ? sc[i][1] : text.match(new RegExp('\\b' + k + ' +(\\d+)', 'i'))?.[1];
    const v = abilityMap[k] ?? fallback;
    if (v) c.abil[k] = +v;
    else c.warnings.push(k.toUpperCase() + ' score not found.');
  });
  if (!c.saves && Object.keys(saveMap).length) {
    // Only proficient saves differ from the ability modifier.
    c.saves = AB.filter(k => saveMap[k] !== undefined && Number(saveMap[k]) !== mod(Number(abilityMap[k])))
      .map(k => cap(k) + ' ' + saveMap[k]).join(', ');
  }
  let sec='traits',cur;
  for(const l of lines.slice(last+1)){
    const h=Object.entries(SECTIONS).find(([,t])=>t.toLowerCase()===l.toLowerCase());
    if(h){sec=h[0];cur=null;continue}
    const m=l.match(/^([A-Z0-9][\w’'+-]*(?: (?:[A-Z0-9][\w’'+-]*|of|the|and|to|a|from))*(?: \([^)]*\))?)\.(?: +(.*))?$/);
    if(m&&!/^Prone$/i.test(m[1])){cur={name:m[1],text:m[2]||''};c[sec].push(cur)}
    else if(cur) cur.text+=(/^(At will|\d\/day|Cantrips|Level \d|\d(st|nd|rd|th) level|- )/i.test(l)?'\n':cur.text?' ':'')+l;
    else {cur={name:'',text:l};c[sec].push(cur)}
  }
  return c;
}

/* ---------- Exports ---------- */
const stats = c => [['Saving Throws',c.saves],['Skills',c.skills],['Damage Vulnerabilities',c.vuln],['Damage Resistances',c.resist],['Damage Immunities',c.immune],['Condition Immunities',c.cimmune],['Senses',c.senses],['Languages',c.languages||'—'],['Challenge',`${c.cr} (${xp(c.cr)} XP)`]].filter(x=>x[1]);
const top = c => [['Armor Class',c.ac+(c.armor?` (${c.armor})`:'')],['Hit Points',c.hp+(c.hd?` (${c.hd})`:'')],['Speed',c.speed]];
const scores = c => AB.map(k=>`${c.abil[k]} (${sign(mod(c.abil[k]))})`);
const meta = c => `${c.size} ${c.type}, ${c.alignment}`;
const body = (c,head,entry,gap) => Object.entries(SECTIONS).filter(([k])=>c[k].length).map(([k,t])=>(k==='traits'?'':head(t))+c[k].map(entry).join(gap)).join(gap);

export const toText = c => [c.name,meta(c),...top(c).map(x=>x.join(' ')),'STR DEX CON INT WIS CHA',scores(c).join(' '),...stats(c).map(x=>x.join(' ')),
  body(c,t=>t+'\n',e=>(e.name?e.name+'. ':'')+e.text,'\n')].join('\n');
const table = c => `| STR | DEX | CON | INT | WIS | CHA |\n|:-:|:-:|:-:|:-:|:-:|:-:|\n|${scores(c).join('|')}|`;
export const toMarkdown = c => `# ${c.name}\n\n*${meta(c)}*\n\n${top(c).map(([k,v])=>`**${k}** ${v}`).join('  \n')}\n\n${table(c)}\n\n${stats(c).map(([k,v])=>`**${k}** ${v}`).join('  \n')}\n\n`+
  body(c,t=>`## ${t}\n\n`,e=>(e.name?`***${e.name}.*** `:'')+e.text.replace(/\n/g,'  \n'),'\n\n');
export const toBrewery = c => `{{monster,frame\n## ${c.name}\n*${meta(c)}*\n___\n${top(c).map(([k,v])=>`**${k}** :: ${v}`).join('\n')}\n___\n${table(c)}\n___\n${stats(c).map(([k,v])=>`**${k}** :: ${v}`).join('\n')}\n___\n`+
  body(c,t=>`### ${t}\n`,e=>(e.name?`***${e.name}.*** `:'')+e.text.replace(/\n/g,'\n:\n'),'\n:\n')+'\n}}';

const split = s => s.split(/[,;]/).map(x=>x.trim().toLowerCase()).filter(Boolean);
const bonuses = s => Object.fromEntries([...s.matchAll(/([A-Za-z ]+?) *([+-]\d+)/g)].map(m=>[m[1].replace(/^[, ]+/,'').toLowerCase(),m[2]]));
const speeds = s => Object.fromEntries(s.split(',').map(p=>p.match(/(burrow|climb|fly|swim)?\s*(\d+)/i)).filter(Boolean).map(m=>[(m[1]||'walk').toLowerCase(),+m[2]]));

export function to5e(c) {
  const al=c.alignment.toLowerCase(), codes={lawful:'L',chaotic:'C',neutral:'N',good:'G',evil:'E',unaligned:'U'};
  const m={name:c.name,source:'Homebrew',size:[c.size[0]],type:c.type.toLowerCase(),alignment:al.startsWith('any')?['A']:al.split(' ').map(w=>codes[w]).filter(Boolean),
    ac:[c.armor?{ac:c.ac,from:[c.armor]}:c.ac],hp:{average:c.hp,formula:c.hd},speed:speeds(c.speed),...c.abil,save:bonuses(c.saves),skill:bonuses(c.skills),
    passive:+c.senses.match(/passive Perception (\d+)/i)?.[1]||10,senses:split(c.senses).filter(x=>!x.startsWith('passive')),languages:c.languages?c.languages.split(', '):[],cr:c.cr};
  [['vulnerable',c.vuln],['resist',c.resist],['immune',c.immune],['conditionImmune',c.cimmune]].forEach(([k,v])=>{if(v)m[k]=split(v)});
  [['trait','traits'],['feature','features'],['action','actions'],['bonus','bonus'],['reaction','reactions'],['legendary','legendary'],['lair','lair'],['regional','regional']].forEach(([k,f])=>{if(c[f].length)m[k]=c[f].map(e=>({name:e.name,entries:e.text.split('\n')}))});
  return {_meta:{sources:[{json:'Homebrew',abbreviation:'HB',full:'Homebrew'}]},monster:[m]};
}

export function toFoundry(c) {
  const id=()=>Array.from({length:16},()=>'abcdefghijklmnopqrstuvwxyz0123456789'[Math.random()*36|0]).join('');
  const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;');
  const saves=bonuses(c.saves), sk=bonuses(c.skills), t=v=>({value:[],custom:v});
  const items=Object.keys(SECTIONS).flatMap(k=>c[k].map(e=>{const a=id(), type={actions:'action',bonus:'bonus',reactions:'reaction',legendary:'legendary'}[k];
    return {_id:id(),name:e.name||'Feature',type:'feat',img:'icons/svg/item-bag.svg',flags:{'foundry-character-converter':{section:k}},system:{type:{value:'monster'},description:{value:e.text.split('\n').map(p=>`<p>${esc(p)}</p>`).join('')},activities:type?{[a]:{_id:a,type:'utility',activation:{type,value:1}}}:{}}}}));
  return {name:c.name,type:'npc',img:'icons/svg/mystery-man.svg',items,effects:[],system:{
    abilities:Object.fromEntries(AB.map(k=>[k,{value:c.abil[k],proficient:(k in saves)||(FULL[k].toLowerCase() in saves)?1:0}])),
    attributes:{ac:{flat:c.ac,calc:'natural'},hp:{value:c.hp,max:c.hp,formula:c.hd},movement:{...speeds(c.speed),units:'ft'},senses:{special:c.senses}},
    details:{alignment:c.alignment,cr:crNum(c.cr),type:{value:c.type.toLowerCase()},biography:{value:`<p>${esc(c.notes)}</p>`}},
    skills:Object.fromEntries(Object.entries(SKILLS).filter(([,[n]])=>Object.prototype.hasOwnProperty.call(sk,n.toLowerCase())).map(([k,[name,ability]])=>{const target=Number(sk[name.toLowerCase()]),base=mod(c.abil[ability]),prof=pb(c.cr),rank=Math.abs(target-base)>=2*prof?2:1,extra=target-base-prof*rank;return [k,{value:rank,bonuses:{check:extra}}]})),
    traits:{size:Object.keys(SIZES).find(k=>SIZES[k]===c.size),dv:t(c.vuln),dr:t(c.resist),di:t(c.immune),ci:t(c.cimmune),languages:t(c.languages)}}};
}
