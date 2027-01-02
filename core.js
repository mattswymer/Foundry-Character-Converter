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
  abil:Object.fromEntries(AB.map(k=>[k,10])),saves:'',skills:'',vuln:'',resist:'',immune:'',cimmune:'',senses:'passive Perception 10',languages:'',initiative:'',gear:'',skillMeta:{},cr:'0',
  traits:[],features:[],actions:[],bonus:[],reactions:[],legendary:[],lair:[],regional:[],notes:'',warnings:[]});

/* ---------- Foundry enrichers ---------- */
function htmlText(html, actor, ownerItem) {
  const doc=new DOMParser().parseFromString(resolveEnrichers(html,actor,ownerItem),"text/html");
  doc.querySelectorAll(".ve-rd__h,section.secret").forEach(e=>e.remove());
  doc.querySelectorAll("br,p,li,div,tr,h1,h2,h3,h4").forEach(e=>e.append("\n"));
  return doc.body.textContent.replace(/[ \t\u00a0]+/g," ").replace(/ ?\n ?/g,"\n").replace(/\n{2,}/g,"\n").trim();
}

export function fromFoundry(a) {
  const s=a.system, c=blank(), items=a.items||[], at=s.attributes||{}, tr=s.traits||{}, det=s.details||{}, flags=a.flags?.['foundry-character-converter']||{};
  c.name=a.name; c.spellcastingAbility=s.attributes?.spellcasting||'int'; c.legendaryIntro=flags.legendaryIntro||''; c.cr=String(det.cr??0); if(c.cr==='0.125')c.cr='1/8'; if(c.cr==='0.25')c.cr='1/4'; if(c.cr==='0.5')c.cr='1/2';
  const P=pb(c.cr);
  AB.forEach(k=>c.abil[k]=s.abilities?.[k]?.value??10);
  c.size=SIZES[tr.size]||'Medium';
  c.type=(det.type?.value||det.type?.custom||'creature')+(det.type?.subtype?` (${det.type.subtype})`:'');
  c.alignment=(det.alignment||'unaligned').toLowerCase();
  c.saves=AB.filter(k=>s.abilities?.[k]?.proficient).map(k=>`${cap(k)} ${sign(mod(c.abil[k])+Math.floor(P*s.abilities[k].proficient))}`).join(', ');
  // Use the standard ability for each skill when importing NPCs. Foundry can
  // store customized skill abilities, but statblock skills do not encode them;
  // trusting a malformed source assignment can silently change the skill bonus.
  const bonus=(k)=>{const v=s.skills?.[k]||{},extra=Number(String(v.bonuses?.check??0).replace(/\s+/g,''))||0;return mod(c.abil[SKILLS[k][1]])+Math.floor(P*(v.value||0))+extra};
  c.skills=Object.keys(SKILLS).filter(k=>s.skills?.[k]?.value).map(k=>`${SKILLS[k][0]} ${sign(bonus(k))}`).join(', ');

  const worn=items.filter(i=>i.type==='equipment'&&i.system.equipped&&['light','medium','heavy','shield','natural'].includes(i.system.type?.value));
  const body=worn.find(i=>i.system.type.value!=='shield'), shield=worn.find(i=>i.system.type.value==='shield');
  const dex=mod(c.abil.dex), ar=body?.system.armor;
  let ac=10+dex;
  if(ar) ac=ar.value+(body.system.type.value==='heavy'?0:body.system.type.value==='medium'?Math.min(dex,2):dex);
  if(shield) ac+=shield.system.armor?.value??2;
  c.ac=at.ac?.override||at.ac?.flat||ac;
  c.armor=worn.map(i=>i.name.toLowerCase()).join(', ');
  c.hp=at.hp?.max??at.hp?.value??0; c.hd=at.hp?.formula||''; c.initiative=at.init?.roll?.bonus!=null?String(mod(c.abil.dex)+(Number.isFinite(Number(at.init.roll.bonus))?Number(at.init.roll.bonus):0)):'';

  const mv=at.movement||{}, sp=mv.speeds||mv;
  c.speed=[`${Number(sp.walk)||0} ft.`,...['burrow','climb','fly','swim'].filter(k=>Number(sp[k])).map(k=>`${k} ${sp[k]} ft.`)].join(', ')+(mv.hover?' (hover)':'');
  const sn=at.senses||tr.senses||{}, rg=sn.ranges||sn;
  const passive=10+bonus('prc')+(Number(s.skills?.prc?.bonuses?.passive)||0);
  c.senses=[...['blindsight','darkvision','tremorsense','truesight'].filter(k=>Number(rg[k])).map(k=>`${k} ${rg[k]} ft.`),
    String(sn.special||'').replace(/,?\s*passive Perception \d+/i,''),`passive Perception ${passive}`].filter(Boolean).join(', ');
  const list=(t,f=x=>x)=>{const values=Array.isArray(t?.value)?t.value:typeof t?.value==='string'?t.value.split(','):[];const custom=Array.isArray(t?.custom)?t.custom:typeof t?.custom==='string'?t.custom.split(','):[];return [...values,...custom].map(x=>f(String(x).trim())).filter(Boolean).join(', ')};
  c.vuln=list(tr.dv); c.resist=list(tr.dr); c.immune=list(tr.di); c.cimmune=list(tr.ci); c.languages=list(tr.languages,v=>LANGUAGE_NAMES[String(v).toLowerCase()]||cap(v));

  const own=items.filter(i=>!i.flags?.dnd5e?.cachedFor);
  own.filter(i=>['feat','weapon'].includes(i.type)&&i.flags?.['foundry-character-converter']?.section!=='gear').forEach(i=>{
    const y=i.system, act=Object.values(y.activities||{})[0]?.activation?.type||y.activation?.type;
    const sec=i.flags?.['foundry-character-converter']?.section||({action:'actions',bonus:'bonus',reaction:'reactions',legendary:'legendary',lair:'lair',regional:'regional',trait:'traits',feature:'features'}[act]||(i.type==='weapon'?'actions':'traits'));
    const r=y.uses?.recovery?.[0]; let name=i.name;
    if(r?.period==='recharge'&&!name.toLowerCase().includes('(recharge ')) name+=` (Recharge ${r.formula<6?r.formula+'–6':6})`;
    else if(r?.period==='day'&&y.uses.max&&!name.toLowerCase().endsWith('/day)')) name+=` (${y.uses.max}/Day)`;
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
  if(flags.xpAward)c.notes=c.notes.replace(/(?:^|\n)XP Award:\s*[^\n]*/i,'').trim();
  const gear=own.filter(i=>i.flags?.['foundry-character-converter']?.section==='gear'||(['equipment','consumable','loot'].includes(i.type)&&!worn.includes(i))).map(i=>i.name);
  c.gear=gear.join(', '); if(gear.length) c.warnings.push(`Magic item bonuses are not applied to AC or saves. Check: ${gear.join(', ')}.`);
  const unresolved=[...JSON.stringify(c).matchAll(/\[\[[^\]]+\]\]|&(?:amp;)?Reference\[[^\]]+\]|@(?:UUID|Item|item)\[[^\]]+\]/g)].map(m=>m[0]);
  if(unresolved.length)c.warnings.push("Unresolved Foundry enrichers: "+[...new Set(unresolved)].slice(0,8).join("; ")+(unresolved.length>8?"…":""));
  captureDerived(c);return c;
}

/* ---------- 5eTools JSON ---------- */
const tags = (s,rules='2014') => String(s).replace(/\{@h\}/g,'Hit: ').replace(/\{@actSaveFail\}/g,'Failure:').replace(/\{@actSaveSuccess\}/g,'Success:').replace(/\{@actTrigger\}/g,'Trigger:').replace(/\{@actResponse\}/g,'Response:').replace(/\{@actSave\s+([^}|]+)(?:\|[^}]*)?\}/g,(m,a)=>`${cap(ABILITY_NAMES[a.toLowerCase()]||a)} saving throw`).replace(/\{@atkr? ([^}]+)\}/g,(m,t)=>{const mode=t.includes('m')&&/m.*r/.test(t)?'Melee or Ranged':t.includes('m')?'Melee':t.includes('r')?'Ranged':'';return rules==='2024'?`${mode} Attack Roll:`:`${mode} ${t.includes('s')?'Spell':'Weapon'} Attack:`})
  .replace(/\{@hit ([^}|]+)[^}]*\}/g,(m,n)=>sign(+n)).replace(/\{@dc ([^}|]+)[^}]*\}/g,'DC $1').replace(/\{@recharge ?(\d?)\}/g,(m,n)=>`(Recharge ${n?n+'–6':'6'})`)
  .replace(/\{@\w+ ([^}]+)\}/g,(m,b)=>{const p=b.split('|');return p[2]||p[0]});
const flat = (e,tag=tags) => typeof e==='string'?tag(e):[e.name&&tag(e.name)+':',e.entry&&flat(e.entry,tag),...(e.entries||e.items||[]).map(x=>flat(x,tag))].filter(Boolean).join(e.name?' ':'\n');
const words = v => (v||[]).map(x=>typeof x==='string'?x:words(x.resist||x.immune||x.vulnerable||x.conditionImmune)+(x.note?' '+x.note:'')).join(', ');

export function from5e(j) {
  const m=j.monster?.[0]||j, rules=/^(XMM|XPHB|XDMG)/i.test(String(m.source||''))||m.edition==='2024'?'2024':'2014', tag=v=>tags(v,rules), c=blank(), codes={L:'lawful',N:'neutral',C:'chaotic',G:'good',E:'evil',U:'unaligned',A:'any alignment'};
  c.name=m.name; c.spellcastingAbility=m.spellcasting?.[0]?.ability||'int'; c.legendaryIntro=m.legendaryHeader||''; c.size=Object.values(SIZES).find(s=>s[0]===[].concat(m.size)[0])||'Medium';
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
  c.languages=(m.languages||[]).join(', '); c.initiative=m.initiative==null?'':String(m.initiative); c.gear=(Array.isArray(m.gear)?m.gear:m.gear?[m.gear]:[]).map(x=>typeof x==='string'?x:x.name||'').filter(Boolean).join(', '); c.cr=String(m.cr?.cr??m.cr??0);
  [['trait','traits'],['feature','features'],['action','actions'],['bonus','bonus'],['reaction','reactions'],['legendary','legendary'],['lair','lair'],['regional','regional']].forEach(([from,to])=>
    c[to]=(m[from]||[]).map(e=>({name:tag(e.name||''),text:(e.entries||[]).map(x=>flat(x,tag)).join('\n')})));
  (m.spellcasting||[]).forEach(sc=>{
    const lines=[...(sc.headerEntries||[]).map(x=>flat(x,tag))];
    if(sc.will) lines.push('At will: '+sc.will.map(x=>flat(x,tag)).join(', '));
    Object.entries(sc.daily||{}).forEach(([k,v])=>lines.push(`${k[0]}/day${k[1]?' each':''}: ${v.map(x=>flat(x,tag)).join(', ')}`));
    Object.entries(sc.spells||{}).forEach(([l,v])=>lines.push(`${+l?'Level '+l:'Cantrips'}: ${v.spells.map(x=>flat(x,tag)).join(', ')}`));
    c[sc.displayAs==='action'?'actions':'traits'].push({name:sc.name,text:lines.join('\n')});
  });
  captureDerived(c);return c;
}

/* ---------- Text, Markdown, Homebrewery, PDF text ---------- */
export function fromText(raw) {
  const c=blank();
  const cleaned=String(raw).replace(/\\\r?\n/g,'\n').replace(/\\([\\*_#|{}])/g,'$1').replace(/\}\}/g,'');
  const lines=cleaned.replace(/\{\{monster[^\n]*/gi,'').replace(/::/g,' ').replace(/[−–]/g,'-').replace(/[*_>#]/g,'')
    .split(/\r?\n/).flatMap(line=>line.replace(/\|/g,' ')
      .replace(/\s+(?=Initiative\s+[+\-]?\d)/i,'\n')
      .replace(/\s+(?=STR\s+DEX\s+CON\s+INT\s+WIS\s+CHA\b)/i,'\n')
      .replace(/\s+(?=STR\s+\d{1,2}\s*\()/i,'\n')
      .split(/\r?\n/)).map(l=>l.trim()).filter(l=>l&&!/^[:\- ]+$/.test(l));
  const isSection=l=>Object.values(SECTIONS).some(t=>t.toLowerCase()===l.toLowerCase())||/^description$/i.test(l);
  const fields={ac:'Armor Class|AC',hp:'Hit Points|HP',speed:'Speed',initiative:'Initiative',saves:'Saving Throws',skills:'Skills',vuln:'(?:Damage )?Vulnerabilities',resist:'(?:Damage )?Resistances',cimmune:'Condition Immunities',immune:'(?:Damage )?Immunities',senses:'Senses',languages:'Languages',gear:'Gear|Equipment',cr:'Challenge|CR'};
  const labelAt=i=>Object.entries(fields).find(([,label])=>new RegExp('^(?:'+label+')\\b','i').test(lines[i]));
  const metaIndices=lines.map((l,i)=>labelAt(i)?i:-1).filter(i=>i>=0);
  const descriptorRe=/^(Tiny|Small|Medium|Large|Huge|Gargantuan)(?: or (?:Small|Medium))? ([^,\n]+), *(.+)$/i;
  const descriptorIndex=lines.findIndex(l=>descriptorRe.test(l));
  const descriptor=descriptorIndex>=0?lines[descriptorIndex].match(descriptorRe):null;
  if(descriptor){c.size=descriptor[1];c.type=descriptor[2];c.alignment=descriptor[3];}
  const ignored=/^(?:monster manual.*|bestiary.*|appendix.*|contents|chapter \d+(?:[:. -].*)?|page \d+(?:.*)?|.*\bpage \d+\b.*|dungeons? & dragons?(?:\s+5e)?|5th edition|description|stat block|\d+)$/i;
  const beforeMeta=lines.slice(0,metaIndices[0]??lines.length);
  const candidates=beforeMeta.filter(l=>!ignored.test(l)&&!descriptorRe.test(l));
  c.name=(descriptorIndex>0?lines[descriptorIndex-1]:candidates[0])||c.name;
  const endAt=new Map();
  for(const i of metaIndices){
    let j=i+1;
    const fieldKey=labelAt(i)?.[0];
    while(j<lines.length&&!labelAt(j)&&!isSection(lines[j])&&!descriptorRe.test(lines[j])&&!/^(?:STR\s+DEX\s+CON\s+INT\s+WIS\s+CHA\b|STR|DEX|CON|INT|WIS|CHA)(?:\s+\d{1,2}\b.*)?$/i.test(lines[j])&&!/^\d{1,2}\s*\(\s*[+\-−–]\d+\s*\)$/.test(lines[j])&&!/^[A-Z0-9][\w’'+-]*(?: (?:[A-Z0-9][\w’'+-]*|of|the|and|to|a|from|with|in|into|for))*(?: \([^)]*\))?\./.test(lines[j])){
      if(fieldKey==='cr'&&!/^(?:proficiency bonus|pb\b|\d+\s*xp\b)/i.test(lines[j]))break;
      j++;
    }
    endAt.set(i,j);
  }
  const lastMeta=metaIndices.reduce((m,i)=>Math.max(m,endAt.get(i)-1),-1);
  for(const [k,label] of Object.entries(fields)){
    const i=metaIndices.find(x=>new RegExp('^(?:'+label+')\\b','i').test(lines[x]));
    if(i===undefined){if(['ac','hp','speed','cr'].includes(k))c.warnings.push('No '+label.split('|')[0]+' line found.');continue;}
    c[k]=lines.slice(i,endAt.get(i)).join(' ').replace(new RegExp('^(?:'+label+')\\b[.:]?\\s*','i'),'').trim();
  }
  const ac=String(c.ac).match(/(\d+)\s*(?:\((.*)\))?/);c.ac=+ac?.[1]||10;c.armor=ac?.[2]||'';
  const hp=String(c.hp).match(/(\d+)\s*(?:\((.*)\))?/);c.hp=+hp?.[1]||0;c.hd=hp?.[2]||'';
  c.cr=String(c.cr).match(/[\d/]+/)?.[0]||'0';
  const immunityParts=String(c.immune||'').split(/[;,]/).map(x=>x.trim()).filter(Boolean);
  const conditions=new Set(['blinded','charmed','deafened','exhaustion','frightened','grappled','incapacitated','invisible','paralyzed','petrified','poisoned','prone','restrained','stunned','unconscious']);
  const conditionParts=immunityParts.filter(x=>conditions.has(x.toLowerCase())),damageParts=immunityParts.filter(x=>!conditions.has(x.toLowerCase()));
  if(conditionParts.length){c.immune=damageParts.join(', ');c.cimmune=[c.cimmune,...conditionParts].filter(Boolean).join(', ');}
  const text=lines.join('\n');
  const abilityRows=[...text.matchAll(/(?:^|\n)\s*(STR|DEX|CON|INT|WIS|CHA)\s+(\d{1,2})\s+([+\-−–]\d+)\s+([+\-−–]\d+)(?=\s*(?:\n|$))/gim)];
  const abilityMap=Object.fromEntries(abilityRows.map(m=>[m[1].toLowerCase(),m[2]])),saveMap=Object.fromEntries(abilityRows.map(m=>[m[1].toLowerCase(),m[4]]));
  const scores=[...text.matchAll(/\b(\d{1,2}) *\( *[+\-−–]\d+ *\)/g)];
  AB.forEach((k,i)=>{const fallback=scores.length>=6?scores[i][1]:text.match(new RegExp('\\b'+k+' +(\\d+)','i'))?.[1];const v=abilityMap[k]??fallback;if(v)c.abil[k]=+v;else c.warnings.push(k.toUpperCase()+' score not found.');});
  if(!c.saves&&Object.keys(saveMap).length)c.saves=AB.filter(k=>saveMap[k]!==undefined&&Number(saveMap[k])!==mod(Number(abilityMap[k]))).map(k=>cap(k)+' '+saveMap[k]).join(', ');
  const entryPattern=/^([A-Z0-9][\w’'+-]*(?: (?:[A-Z0-9][\w’'+-]*|of|the|and|to|a|from|with|in|into|for|on|at|by))*(?: \([^)]*\))?)\.(?: +(.*))?$/;
  let sec='traits',cur=null,description=false,intro=[];
  for(const l of lines.slice(lastMeta+1)){
    if(/^(?:STR\s+DEX\s+CON\s+INT\s+WIS\s+CHA\b|STR|DEX|CON|INT|WIS|CHA)(?:\s+\d{1,2}\b.*)?$/i.test(l)||/^(?:(?:STR|DEX|CON|INT|WIS|CHA)\s+\d{1,2}\s*\([+\-−–]\d+\)\s*){6}$/i.test(l)||/^\d{1,2}\s*\(\s*[+\-−–]\d+\s*\)$/.test(l)||/^(?:\d{1,2}\s*\(\s*[+\-−–]\d+\s*\)\s*){6}$/.test(l)||/^Proficiency Bonus\b/i.test(l))continue;
    if(/^description$/i.test(l)){sec='notes';cur=null;description=true;continue;}
    const heading=Object.entries(SECTIONS).find(([,name])=>name.toLowerCase()===l.toLowerCase());
    if(heading){sec=heading[0];cur=null;description=false;continue;}
    const match=l.match(entryPattern);
    if(match&&!conditions.has(match[1].toLowerCase())){
      if(sec==='legendary'&&intro.length){c.legendaryIntro=intro.join(' ');intro=[];}
      cur={name:match[1],text:match[2]||''};c[sec].push(cur);description=false;
    }else if(sec==='legendary'&&!cur&&!description)intro.push(l);
    else if(description)c.notes+=(c.notes?'\n':'')+l;
    else if(cur)cur.text+=(/^(At will|\d\/day|Cantrips|Level \d|\d(st|nd|rd|th) level|- )/i.test(l)?'\n':cur.text?' ':'')+l;
    else{cur={name:'',text:l};c[sec].push(cur);c.warnings.push('Review unclassified imported text: '+l.slice(0,100));}
  }
  if(intro.length)c.legendaryIntro=intro.join(' ');
  captureDerived(c);return c;
}
/* ---------- Exports ---------- */
const stats = c => [['Initiative',c.initiative],['Gear',c.gear],['Saving Throws',c.saves],['Skills',c.skills],['Damage Vulnerabilities',c.vuln],['Damage Resistances',c.resist],['Damage Immunities',c.immune],['Condition Immunities',c.cimmune],['Senses',c.senses],['Languages',c.languages||'—'],['Challenge',`${c.cr} (${xp(c.cr)} XP)`]].filter(x=>x[1]);
const top = c => [['Armor Class',c.ac+(c.armor?` (${c.armor})`:'')],['Hit Points',c.hp+(c.hd?` (${c.hd})`:'')],['Speed',c.speed]];
const scores = c => AB.map(k=>`${c.abil[k]} (${sign(mod(c.abil[k]))})`);
const meta = c => `${c.size} ${c.type}, ${c.alignment}`;
const body = (c,head,entry,gap) => Object.entries(SECTIONS).filter(([k])=>c[k].length).map(([k,t])=>(k==='traits'?'':head(t))+(k==='legendary'&&c.legendaryIntro?c.legendaryIntro+gap:'')+c[k].map(entry).join(gap)).join(gap);

export const toText = c => [c.name,meta(c),...top(c).map(x=>x.join(' ')),'STR DEX CON INT WIS CHA',scores(c).join(' '),...stats(c).map(x=>x.join(' ')),body(c,t=>t+'\n',e=>(e.name?e.name+'. ':'')+e.text,'\n')].filter(Boolean).join('\n');
const table = c => `| STR | DEX | CON | INT | WIS | CHA |\n|:-:|:-:|:-:|:-:|:-:|:-:|\n|${scores(c).join('|')}|`;
export const toMarkdown = c => `# ${c.name}\n\n*${meta(c)}*\n\n${top(c).map(([k,v])=>`**${k}** ${v}`).join('  \n')}\n\n${table(c)}\n\n${stats(c).map(([k,v])=>`**${k}** ${v}`).join('  \n')}\n\n`+
  body(c,t=>`## ${t}\n\n`,e=>(e.name?`***${e.name}.*** `:'')+e.text.replace(/\n/g,'  \n'),'\n\n');
export const toBrewery = c => `{{monster,frame\n## ${c.name}\n*${meta(c)}*\n___\n${top(c).map(([k,v])=>`**${k}** :: ${v}`).join('\n')}\n___\n${table(c)}\n___\n${stats(c).map(([k,v])=>`**${k}** :: ${v}`).join('\n')}\n___\n`+
  body(c,t=>`### ${t}\n`,e=>(e.name?`***${e.name}.*** `:'')+e.text.replace(/\n/g,'\n:\n'),'\n:\n')+'\n}}';

const split = s => s.split(/[,;]/).map(x=>x.trim().toLowerCase()).filter(Boolean);
const bonuses = s => Object.fromEntries([...s.matchAll(/([A-Za-z ]+?) *([+-]\d+)/g)].map(m=>[m[1].replace(/^[, ]+/,'').toLowerCase(),m[2]]));
const speeds = s => Object.fromEntries(s.split(',').map(p=>p.match(/(burrow|climb|fly|swim)?\s*(\d+)/i)).filter(Boolean).map(m=>[(m[1]||'walk').toLowerCase(),+m[2]]));

const captureSkillMeta=c=>{
  const values=bonuses(c.skills),meta={},proficiency=pb(c.cr);
  for(const [id,[name,ability]] of Object.entries(SKILLS)){
    const target=values[name.toLowerCase()];
    if(target===undefined)continue;
    const difference=Number(target)-mod(c.abil[ability]),rank=difference>=2*proficiency?2:difference>=proficiency?1:0;
    meta[id]={name,ability,rank,extra:difference-proficiency*rank};
  }
  c.skillMeta=meta;
};
const captureAttackMeta=c=>{
  for(const section of Object.keys(SECTIONS))for(const entry of c[section]||[]){
    const m=String(entry.text||'').match(/\b(Melee|Ranged)(?:\s+(Weapon|Spell))?\s+Attack(?:\s+Roll)?:\s*([+-]\s*\d+)/i);
    if(!m)continue;
    const ability=/spell/i.test(m[2]||'')?(c.spellcastingAbility||'int'):m[1].toLowerCase()==='ranged'?'dex':'str';
    const target=Number(m[3].replace(/\s/g,'')),difference=target-mod(c.abil[ability]),proficiency=pb(c.cr);
    const rank=difference>=2*proficiency?2:difference>=proficiency?1:0;
    if(rank>0)entry.attackMeta={ability,rank,extra:difference-proficiency*rank};
  }
};
export function captureDerived(c){captureSkillMeta(c);captureAttackMeta(c);return c;}
export function recalculateDerived(c){
  const meta=c.skillMeta||{},proficiency=pb(c.cr);
  for(const [id,data] of Object.entries(meta)){
    const target=mod(c.abil[data.ability])+proficiency*data.rank+Number(data.extra||0);
    const pattern=new RegExp('('+data.name+'\\s+)[+-]\\s*\\d+','i');
    c.skills=String(c.skills||'').replace(pattern,'$1'+sign(target));
  }
  const perception=meta.prc;
  if(/passive Perception\s+\d+/i.test(c.senses||'')){
    const bonus=perception?mod(c.abil.wis)+proficiency*perception.rank+Number(perception.extra||0):mod(c.abil.wis);
    c.senses=String(c.senses).replace(/(passive Perception\s+)\d+/i,'$1'+(10+bonus));
  }
  for(const section of Object.keys(SECTIONS))for(const entry of c[section]||[]){
    if(!entry.attackMeta)continue;
    const a=entry.attackMeta,ability=a.ability==='spellcasting'?(c.spellcastingAbility||'int'):a.ability;
    const target=mod(c.abil[ability])+proficiency*a.rank+Number(a.extra||0);
    entry.text=String(entry.text||'').replace(/(\b(?:Melee|Ranged)(?:\s+(?:Weapon|Spell))?\s+Attack(?:\s+Roll)?:\s*)[+-]\s*\d+/i,'$1'+sign(target));
  }
  return c;
}


export function to5e(c) {
  const al=c.alignment.toLowerCase(), codes={lawful:'L',chaotic:'C',neutral:'N',good:'G',evil:'E',unaligned:'U'};
  const m={name:c.name,source:'Homebrew',size:[c.size[0]],type:c.type.toLowerCase(),alignment:al.startsWith('any')?['A']:al.split(' ').map(w=>codes[w]).filter(Boolean),
    ac:[c.armor?{ac:c.ac,from:[c.armor]}:c.ac],hp:{average:c.hp,formula:c.hd},speed:speeds(c.speed),...c.abil,save:bonuses(c.saves),skill:bonuses(c.skills),
    passive:+c.senses.match(/passive Perception (\d+)/i)?.[1]||10,senses:split(c.senses).filter(x=>!x.startsWith('passive')),languages:c.languages?c.languages.split(', '):[],initiative:c.initiative||undefined,gear:c.gear?c.gear.split(/[,;]/).map(x=>x.trim()).filter(Boolean):undefined,cr:c.cr};
  [['vulnerable',c.vuln],['resist',c.resist],['immune',c.immune],['conditionImmune',c.cimmune]].forEach(([k,v])=>{if(v)m[k]=split(v)});
  [['trait','traits'],['feature','features'],['action','actions'],['bonus','bonus'],['reaction','reactions'],['legendary','legendary'],['lair','lair'],['regional','regional']].forEach(([k,f])=>{if(c[f].length)m[k]=c[f].map(e=>({name:e.name,entries:e.text.split('\n')}))});
  if(c.legendaryIntro)m.legendaryHeader=c.legendaryIntro;
  return {_meta:{sources:[{json:'Homebrew',abbreviation:'HB',full:'Homebrew'}]},monster:[m]};
}


const enrichDescriptionText=(text,c)=>{
  let out=String(text||'');
  const escapePattern=value=>value.split('').map(ch=>'.*+?^${}()|[]\\'.includes(ch)?'\\'+ch:ch).join('');
  for(const phrase of String(c.languages||'').split(/[,;]/).map(x=>x.trim()).filter(Boolean)){
    const found=Object.entries(LANGUAGE_NAMES).find(([,name])=>name.toLowerCase()===phrase.toLowerCase());
    if(!found)continue;
    const id=found[0],pattern=new RegExp('(speaks?|understands?|communicates? in)\\s+'+escapePattern(phrase)+'\\b','gi');
    out=out.replace(pattern,(match,prefix)=>prefix+' [[language '+id+']]');
  }
  if(c.name&&c.name.length>2)out=out.replace(new RegExp(escapePattern(c.name),'gi'),'[[lookup @name]]');
  const itemNames=Object.keys(SECTIONS).flatMap(section=>(c[section]||[]).map(entry=>entry.name)).filter(Boolean).sort((a,b)=>b.length-a.length);
  for(const name of itemNames)if(name.length>2&&!/[\[\]]/.test(name))out=out.replace(new RegExp('\\b'+escapePattern(name)+'\\b','gi'),'[[/item '+name+']]');
  const conditions=['blinded','charmed','deafened','exhaustion','frightened','grappled','incapacitated','invisible','paralyzed','petrified','poisoned','prone','restrained','stunned','unconscious'];
  for(const condition of conditions)out=out.replace(new RegExp('\\b'+condition+'\\b','gi'),'&Reference[condition='+condition+' apply=false]');
  const damageTypes=['acid','bludgeoning','cold','fire','force','lightning','necrotic','piercing','poison','psychic','radiant','slashing','thunder'];
  for(const type of damageTypes)out=out.replace(new RegExp('\\b'+type+'(?=\\s+damage\\b)','gi'),'&Reference[damage='+type+']');
  return out;
};
export async function toFoundry(c,edition) {
  const [{SPELL_UUIDS},{SPELL_DATA},{MONSTER_FEATURE_DATA},{ITEM_DATA},{buildFeatureEffects}]=await Promise.all([
    import('./spell-uuids.js'),import('./spell-data.js'),import('./monster-feature-data.js'),import('./item-data.js'),import('./active-effects.js')
  ]);
  const ruleOpt=edition==='14'||edition==='2014'||edition===2014?' rules=2014':edition==='24'||edition==='2024'||edition===2024?' rules=2024':'';
  const id=()=>Array.from({length:16},()=>'abcdefghijklmnopqrstuvwxyz0123456789'[Math.random()*36|0]).join('');
  const esc=s=>String(s??'').replace(/&(?!Reference\[)/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  const saves=bonuses(c.saves),sk=bonuses(c.skills),t=v=>({value:[],custom:v});
  const activation=section=>({actions:'action',bonus:'bonus',reactions:'reaction',legendary:'legendary',lair:'lair'}[section]||'action');
  const damagePart=(formula,type)=>({custom:{enabled:true,formula:String(formula).trim()},types:[String(type).toLowerCase()]});
  const normalizeFeatureName=name=>String(name||"").replace(/\s*\((?:Recharge\s+\d+(?:\s*[-–]\s*6)?|\d+\s*\/\s*Day)\)\s*$/i,"").normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]/g,"");
  const mergeData=(base,override)=>{
    if(!base||typeof base!=="object"||Array.isArray(base)||!override||typeof override!=="object"||Array.isArray(override))return structuredClone(override);
    const merged=structuredClone(base);
    for(const [key,value] of Object.entries(override)){
      merged[key]=value&&typeof value==="object"&&!Array.isArray(value)
        ?mergeData(base[key]&&typeof base[key]==="object"?base[key]:{},value)
        :structuredClone(value);
    }
    return merged;
  };
  const featureUses=name=>{
    const recharge=String(name||"").match(/\(Recharge\s+(\d+)(?:\s*[-–]\s*6)?\)/i);
    if(recharge)return {max:"1",spent:0,recovery:[{period:"recharge",formula:recharge[1],type:"recoverAll"}]};
    const daily=String(name||"").match(/\((\d+)\s*\/\s*Day\)/i);
    if(daily)return {max:daily[1],spent:0,recovery:[{period:"day"}]};
    return null;
  };

  // A statblock's damage is a list, not a single roll. Keep every damage
  // component in the activity and let Foundry render the complete result.
  const parseDamages=text=>{
    const out=[],re=/(?:(\d+)\s*)?\(([^)]+)\)\s*([a-z][a-z -]*?)\s+damage\b|((?:\d+d\d+|\d+)(?:\s*[+-]\s*\d+)?)\s+([a-z][a-z -]*?)\s+damage\b/gi;
    for(const m of text.matchAll(re)){
      const formula=(m[2]||m[4]||'').trim(),type=(m[3]||m[5]||'').trim().toLowerCase();
      if(!formula||!type)continue;
      out.push({formula,type,average:m[1]?Number(m[1]):null,start:m.index,end:m.index+m[0].length});
    }
    return out;
  };
  const parseAttack=text=>{
    const m=text.match(/\b(Melee(?:\s+or\s+Ranged)?|Ranged(?:\s+or\s+Melee)?)\s+(?:(Weapon|Spell)\s+)?Attack(?:\s+Roll)?:\s*([+-]\s*\d+)\s*(?:to hit)?/i);
    if(!m)return null;
    const rest=text.slice(m.index+m[0].length);
    const reach=rest.match(/\breach\s+([\d.]+)\s*(?:ft\.?|self)/i);
    const range=rest.match(/\brange\s+([\d.]+)(?:\s*\/\s*([\d.]+))?\s*(?:ft\.?)?/i);
    const count=rest.match(/,\s*(one|\d+)\s+(?:target|creature)s?\b/i);
    const mode=/both|or/.test(m[1].toLowerCase())?'both':/^ranged/i.test(m[1])?'ranged':'melee';
    return {mode,classification:/spell/i.test(m[2]||'')?'spell':'weapon',bonus:Number(m[3].replace(/\s/g,'')),
      reach:reach?Number(reach[1]):null,range:range?Number(range[1]):null,longRange:range?.[2]?Number(range[2]):null,
      count:count?(count[1].toLowerCase()==='one'?1:Number(count[1])||1):1,
      start:m.index,headerEnd:m.index+m[0].length};
  };
  const findHeaderEnd=(text,attack)=>{
    const tail=text.slice(attack.headerEnd);
    const target=tail.match(/,\s*(?:one|\d+)\s+(?:target|creature)s?\./i);
    if(target)return attack.headerEnd+target.index+target[0].length;
    const distance=tail.match(/(?:reach\s+[\d.]+\s*(?:ft\.?|self)|range\s+[\d.]+(?:\s*\/\s*[\d.]+)?\s*ft\.?)/i);
    return distance?attack.headerEnd+distance.index+distance[0].length:attack.headerEnd;
  };
  const dcAbilityFor=(dc)=>{
    const target=Number(dc);
    return ['wis','int','cha','str','con','dex'].find(ability=>
      8+pb(c.cr)+mod(c.abil[ability])===target
    )||'';
  };
  const dcConfig=dc=>{
    const calculation=dcAbilityFor(dc);
    return calculation?{calculation,formula:''}:{calculation:'',formula:String(dc)};
  };
  const buildEntry=(section,e,itemTemplate=null)=>{
    const activityId=id(),attack=parseAttack(e.text),damages=parseDamages(e.text);
    const save=e.text.match(/\bDC\s*(\d+)\s+((?:Strength|Dexterity|Constitution|Intelligence|Wisdom|Charisma))\s+saving throw\b/i);
    const check=e.text.match(/\bDC\s*(\d+)\s+((?:Strength|Dexterity|Constitution|Intelligence|Wisdom|Charisma))(?:\s*\(([^)]+)\))?\s+check\b/i);
    const heal=e.text.match(/\b(?:regains?|restores?|heals?)\s+(?:(\d+)\s*)?\(([^)]+)\)\s+hit points\b/i)
      ||e.text.match(/\b(?:regains?|restores?|heals?)\s+((?:\d+d\d+|\d+)(?:\s*[+-]\s*\d+)?)\s+hit points\b/i);
    let activity=null,description=e.text,systemRange={units:'ft'};
    const saveIndex=save?e.text.indexOf(save[0]):-1;
    const attackDamages=attack?damages.filter(d=>saveIndex<0||d.start<saveIndex):damages;
    const saveDamages=attack&&save?damages.filter(d=>d.start>saveIndex):[];
    const weaponAttack=!!attack&&attack.classification==='weapon';
    const baseDamage=weaponAttack?attackDamages[0]:null;
    const versatileDamage=weaponAttack&&itemTemplate?.system?.properties?.includes('ver')&&attackDamages.length>1&&attackDamages[1].type===attackDamages[0].type?attackDamages[1]:null;
    const extraDamages=weaponAttack?attackDamages.slice(1+(versatileDamage?1:0)):attackDamages;
    const parts=extraDamages.map(d=>damagePart(d.formula,d.type));
    const weaponDamageData=(entry,ability)=>{
      const m=entry.formula.match(/^(\d+)d(\d+)(?:\s*([+-])\s*(\d+))?$/i);
      const modifier=mod(c.abil[ability]);
      if(!m)return {types:[entry.type],number:0,denomination:0,bonus:'',scaling:{mode:'',number:1},custom:{enabled:true,formula:entry.formula},modifiers:[]};
      const rawBonus=m[4]?Number(m[4])*(m[3]==='-'?-1:1):0;
      const delta=rawBonus-modifier;
      const bonus=m[4]?(delta===0?'@mod':modifier===0?String(rawBonus):'@mod '+(delta>0?'+':'-')+' '+Math.abs(delta)) :'';
      return {types:[entry.type],number:Number(m[1]),denomination:Number(m[2]),bonus,scaling:{mode:'',number:1},custom:{enabled:false},modifiers:[]};
    };
    const weaponAbility=e.attackMeta?.ability||(attack?.mode==='ranged'?'dex':'str');
    const weaponBase=baseDamage?weaponDamageData(baseDamage,weaponAbility):{types:[],number:0,denomination:0,bonus:'',scaling:{mode:'',number:1},custom:{enabled:false},modifiers:[]};
    const weaponVersatile=versatileDamage?weaponDamageData(versatileDamage,weaponAbility):null;
    const replaceRanges=(ranges)=>{
      let out='',cursor=0;
      for(const range of ranges.sort((a,b)=>a.start-b.start)){
        if(range.start<cursor)continue;
        out+=description.slice(cursor,range.start)+range.text;
        cursor=range.end;
      }
      return out+description.slice(cursor);
    };
    const saveActivity=(damageEntries)=>{
      const ability=save[2].slice(0,3).toLowerCase();
      const result={_id:id(),type:'save',activation:{type:activation(section),value:1},
        save:{ability:[ability],dc:dcConfig(save[1])},target:{affects:{count:'1',type:'creature'}}};
      if(damageEntries.length){
        const half=/half as much damage.{0,100}(?:on a successful|if it succeeds|when it succeeds)/i.test(e.text)
          ||/on a successful save[^.]{0,100}half damage/i.test(e.text);
        result.damage={onSave:half?'half':'none',parts:damageEntries.map(d=>damagePart(d.formula,d.type))};
      }
      return result;
    };
    const extraActivities=[];
    if(attack){
      const range={units:'ft'};
      if(attack.reach!=null){range.value=attack.reach;systemRange.reach=attack.reach;}
      if(attack.range!=null){range.value=attack.range;systemRange.value=attack.range;if(attack.longRange!=null)systemRange.long=attack.longRange;}
      const attackAbility=e.attackMeta?.ability||(attack.mode==='ranged'?'dex':'str');
      const abilityForMath=attackAbility==='spellcasting'?(c.spellcastingAbility||'int'):attackAbility;
      const expectedBonus=mod(c.abil[abilityForMath])+pb(c.cr),flatAttack=attack.bonus!==expectedBonus;
      const attackConfig={flat:flatAttack,bonus:flatAttack?String(attack.bonus):''};
      if(!itemTemplate){
        attackConfig.ability=weaponAttack?'':attackAbility;
        attackConfig.type=weaponAttack?{value:'',classification:''}:{value:attack.mode==='both'?'melee':attack.mode,classification:attack.classification};
      }
      activity={_id:activityId,type:'attack',activation:{type:activation(section),value:1},
        attack:attackConfig,
        range:weaponAttack?{units:'ft'}:{...range,long:attack.longRange??null},
        target:{affects:{count:String(attack.count),type:'creature'}},
        damage:{includeBase:weaponAttack,parts}};
      const ranges=[{start:attack.start,end:findHeaderEnd(e.text,attack),text:'[[/attack extended]]'}];
      if(attackDamages.length)ranges.push({start:attackDamages[0].start,end:attackDamages[0].end,text:'[[/damage extended]]'});
      for(const d of attackDamages.slice(1))ranges.push({start:d.start,end:d.end,text:''});
      if(save){
        ranges.push({start:saveIndex,end:saveIndex+save[0].length,text:'[[/save format=long]]'});
        if(saveDamages.length){
          ranges.push({start:saveDamages[0].start,end:saveDamages[0].end,text:'[[/damage extended]]'});
          for(const d of saveDamages.slice(1))ranges.push({start:d.start,end:d.end,text:''});
        }
        extraActivities.push(saveActivity(saveDamages));
      }
      description=replaceRanges(ranges);
    }else if(save){
      activity=saveActivity(damages);
      const ranges=[{start:save.index,end:save.index+save[0].length,text:'[[/save format=long]]'}];
      if(damages.length){
        ranges.push({start:damages[0].start,end:damages[0].end,text:'[[/damage extended]]'});
        for(const d of damages.slice(1))ranges.push({start:d.start,end:d.end,text:''});
      }
      description=replaceRanges(ranges);
    }else if(check){
      const ability=check[2].slice(0,3).toLowerCase();
      const skill=check[3]?[Object.entries(SKILLS).find(([,entry])=>entry[0].toLowerCase()===check[3].toLowerCase())?.[0]||check[3].toLowerCase()]:[];
      activity={_id:activityId,type:'check',activation:{type:activation(section),value:1},
        check:{ability,associated:skill,dc:dcConfig(check[1])}};
      if(damages.length)activity.damage={includeBase:false,parts:damages.map(d=>damagePart(d.formula,d.type))};
      const ranges=[{start:check.index,end:check.index+check[0].length,text:'[[/check format=long]]'}];
      if(damages.length){
        ranges.push({start:damages[0].start,end:damages[0].end,text:'[[/damage extended]]'});
        for(const d of damages.slice(1))ranges.push({start:d.start,end:d.end,text:''});
      }
      description=replaceRanges(ranges);
    }else if(heal){
      const formula=heal[2]||heal[1],activityFormula=String(formula).trim();
      activity={_id:activityId,type:'heal',activation:{type:activation(section),value:1},
        healing:damagePart(activityFormula,'healing'),target:{affects:{count:'1',type:'creature'}}};
      description=description.replace(heal[0],'[[/heal extended]]');
    }else if(/^multiattack$/i.test(e.name||'')){
      activity={_id:activityId,type:'utility',activation:{type:activation(section),value:1},
        range:{units:'self'},target:{affects:{choice:false}},roll:{prompt:false,visible:false}};
    }else if(damages.length){
      activity={_id:activityId,type:'damage',activation:{type:activation(section),value:1},
        damage:{includeBase:false,parts:damages.map(d=>damagePart(d.formula,d.type))}};
      const ranges=[{start:damages[0].start,end:damages[0].end,text:'[[/damage extended]]'},...damages.slice(1).map(d=>({start:d.start,end:d.end,text:''}))];
      description=replaceRanges(ranges);
    }
    const weapon=weaponAttack?{
      range:{value:attack.range,long:attack.longRange,reach:attack.reach,units:'ft'},
      proficient:1,uses:{max:'',recovery:[],spent:0},
      type:{value:attack.mode==='ranged'?'martialR':'martialM',baseItem:String(e.name||'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')},
      properties:['gear'],damage:{base:weaponBase,...(weaponVersatile?{versatile:weaponVersatile}:itemTemplate?{}:{versatile:{types:[],custom:{enabled:false},modifiers:[],scaling:{number:1}}})},
      identified:true,equipped:true,attunement:'',quantity:1,weight:{value:0,units:'lb'},ammunition:{},mastery:'',
      armor:{value:null},identifier:String(e.name||'weapon').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,''),
      unidentified:{description:''},container:null,rarities:[],attuned:false,crew:{value:[]}
    }:null;
    return {activity,activities:[activity,...extraActivities].filter(Boolean),description,systemRange,weapon};
  };
  const items=Object.keys(SECTIONS).flatMap(section=>c[section].map(e=>{
    const itemTemplate=ITEM_DATA[normalizeFeatureName(e.name)];
    const built=buildEntry(section,e,itemTemplate);
    const featureTemplate=MONSTER_FEATURE_DATA[normalizeFeatureName(e.name)];
    const template=built.weapon?(itemTemplate||featureTemplate):featureTemplate;
    const templatePack=itemTemplate&&built.weapon?'items':'monsterfeatures';
    const activities=Object.fromEntries((built.activities||[built.activity].filter(Boolean)).map(generated=>{
      const templateActivity=template?Object.values(template.system?.activities||{}).find(activity=>activity.type===generated.type):null;
      const merged=templateActivity?mergeData(templateActivity,generated):generated;
      merged._id=generated._id;
      return [merged._id,merged];
    }));;
    // Always use the creature's actual statblock wording. Compendium descriptions
    // are generic examples and often contain another creature's DCs or damage.
    const description={value:enrichDescriptionText(built.description,c).split('\n').map(p=>'<p>'+esc(p)+'</p>').join('')};
    const generatedSystem=built.weapon?{...built.weapon,description,activities}:{type:{value:'monster'},range:built.systemRange,description,activities};
    const itemType=built.weapon?'weapon':template?.type==='weapon'?'weapon':'feat';
    let system=template?mergeData(template.system||{},generatedSystem):generatedSystem;
    if(template?.type==='weapon'&&!built.weapon)system=structuredClone(template.system||{});
    if(template?.type==='weapon'&&built.weapon){
      system.type=structuredClone(template.system?.type||system.type);
      system.properties=structuredClone(template.system?.properties||system.properties||[]);
      system.identifier=template.system?.identifier||system.identifier;
      system.equipped=true;
      system.proficient=template.system?.proficient??system.proficient;
    }
    system.description=description;
    system.activities=activities;
    const uses=featureUses(e.name);
    if(uses)system.uses=uses;
    else if(template)system.uses={max:'',spent:0,recovery:[]};
    const itemId=id();
    const effects=buildFeatureEffects(e,template,id);
    const flags={...(template?.flags||{}),'foundry-character-converter':{...(template?.flags?.['foundry-character-converter']||{}),section}};
    const sourceId=template?('Compendium.dnd5e.'+templatePack+'.Item.'+template._id):null;
    const stats={...(template?._stats||{}),compendiumSource:sourceId,duplicateSource:null,exportSource:null};
    if(template)flags.core={...(flags.core||{}),sourceId:stats.compendiumSource};
    return {_id:itemId,name:e.name||'Feature',type:itemType,img:template?.img||'icons/svg/item-bag.svg',
      flags,system,effects,folder:null,sort:0,...(template?{_stats:stats}:{})};
  }));
  const embeddedNames=new Set(items.map(item=>normalizeFeatureName(item.name)));
  const addOfficialItem=(template,equipped=false,section='gear')=>{
    const copy=structuredClone(template),sourceId='Compendium.dnd5e.items.Item.'+template._id;
    copy._id=id();
    if(copy.system){
      if('equipped' in copy.system)copy.system.equipped=equipped;
      if('quantity' in copy.system)copy.system.quantity=1;
    }
    copy.flags={...(copy.flags||{}),core:{...(copy.flags?.core||{}),sourceId},
      'foundry-character-converter':{...(copy.flags?.['foundry-character-converter']||{}),section}};
    copy._stats={...(copy._stats||{}),compendiumSource:sourceId,duplicateSource:null,exportSource:null};
    delete copy._key;
    delete copy.ownership;
    copy.folder=null;
    copy.sort=0;
    return copy;
  };
  const armorNames=String(c.armor||'').split(/[,;]/).map(name=>name.trim()).filter(Boolean);
  const armorItems=[];
  for(const name of armorNames){
    const template=ITEM_DATA[normalizeFeatureName(name)];
    if(template?.type!=='equipment'||!['light','medium','heavy','shield'].includes(template.system?.type?.value))continue;
    const key=normalizeFeatureName(template.name);
    if(embeddedNames.has(key))continue;
    const item=addOfficialItem(template,true,'armor');
    items.push(item);
    armorItems.push(item);
    embeddedNames.add(key);
  }
  const unmatchedGear=[];
  for(const name of String(c.gear||'').split(/[,;]/).map(name=>name.trim()).filter(Boolean)){
    const key=normalizeFeatureName(name),template=ITEM_DATA[key];
    if(embeddedNames.has(key))continue;
    if(template){
      items.push(addOfficialItem(template,template.type==='weapon','gear'));
      embeddedNames.add(key);
    }else unmatchedGear.push(name);
  }
  // Unarmored Defense is supplied by a conditional Active Effect formula.
  // Keep both standard calculations available so armor/shield changes remain
  // valid, and avoid storing the already-calculated statblock AC as the base.
  const hasUnarmoredDefense=items.some(item=>(item.effects||[]).some(effect=>
    (effect.system?.changes||[]).some(change=>change.key==='system.attributes.ac.formulas'
      &&change.value?.armored===false&&change.value?.shielded===false)));
  const acConfig=hasUnarmoredDefense
    ?{flat:10,calcs:['unarmored','armored']}
    :armorItems.length
      ?{flat:c.ac,calc:'default'}
      :{flat:c.ac,calc:'natural'};
  const spellcastingEntry=Object.keys(SECTIONS).flatMap(section=>(c[section]||[]).map(entry=>({section,entry})))
    .find(({entry})=>/spellcasting/i.test(entry.name||''));
  let spellAbility=c.spellcastingAbility||'int',casterLevel=0;
  const spellSlots={},spellItems=[],unmatchedSpells=[];
  if(spellcastingEntry){
    const text=spellcastingEntry.entry.text||'';
    const levelMatch=text.match(/\b(\d+)(?:st|nd|rd|th)-level spellcaster\b/i);
    if(levelMatch)casterLevel=Number(levelMatch[1]);
    const abilityMatch=text.match(/spellcasting ability is (Strength|Dexterity|Constitution|Intelligence|Wisdom|Charisma)|using (Strength|Dexterity|Constitution|Intelligence|Wisdom|Charisma) as the spellcasting ability/i);
    if(abilityMatch)spellAbility=(abilityMatch[1]||abilityMatch[2]).slice(0,3).toLowerCase();
    const innate=/innate/i.test(spellcastingEntry.entry.name||'')||/innately cast/i.test(text);
    const normalizeSpellName=name=>String(name||'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
    const addSpells=(rawNames,level,method,uses={max:'',recovery:[],spent:0})=>{
      for(const rawName of rawNames.split(',')){
        const name=rawName.trim().replace(/\s*\([^)]*\)\s*$/,'');
        if(!name)continue;
        const sourceUuid=SPELL_UUIDS[normalizeSpellName(name)]||null;
        if(!sourceUuid)unmatchedSpells.push(name);
        const source=SPELL_DATA[normalizeSpellName(name)];
        if(source){
          const spell=structuredClone(source);
          spell._id=id();
          spell.folder=null;
          delete spell._key;
          spell.sort=0;
          spell._stats={...(spell._stats||{}),compendiumSource:sourceUuid,duplicateSource:null,exportSource:null};
          spell.flags={...(spell.flags||{}),core:{...(spell.flags?.core||{}),sourceId:sourceUuid}};
          spell.system={...spell.system,ability:spellAbility,method,
            preparation:{...(spell.system.preparation||{}),mode:method==='innate'?'innate':'prepared',prepared:true},
            uses:{...(spell.system.uses||{}),...uses}};
          spell.effects=(spell.effects||[]).map(effect=>{
            const copy={...effect,_id:id()};
            delete copy._key;
            return copy;
          });
          spellItems.push(spell);
        }else{
          spellItems.push({_id:id(),name,type:'spell',img:'icons/svg/book.svg',
            system:{level,ability:spellAbility,method,preparation:{mode:method==='innate'?'innate':'prepared',prepared:true},uses:{...uses},activities:{}}});
        }
      }
    };
    if(innate){
      const frequencyRe=/^(At will|\d+\s*\/day(?:\s+each)?):\s*(.+)$/gim;
      for(const m of text.matchAll(frequencyRe)){
        const atWill=/^at will$/i.test(m[1]),count=atWill?0:Number(m[1].match(/\d+/)?.[0]||0);
        addSpells(m[2],0,'innate',atWill?{max:'',recovery:[],spent:0}:{max:String(count),recovery:[{period:'day'}],spent:0});
      }
    }else{
      const dailyRe=/^(\d+)\s*\/day(?:\s+each)?:\s*(.+)$/gim;
      for(const m of text.matchAll(dailyRe))addSpells(m[2],0,'innate',{max:String(m[1]),recovery:[{period:'day'}],spent:0});
      const slotRe=/(\d+)(?:st|nd|rd|th)\s+level\s*\((\d+)\s+slots?\)\s*:\s*([^\n]+)/gi;
      for(const m of text.matchAll(slotRe)){
        const level=Number(m[1]),count=Number(m[2]);
        spellSlots['spell'+level]={value:count,override:null};
        addSpells(m[3],level,'spell');
      }
      const atWillRe=/^(At will|Cantrips(?: \(at will\))?):\s*(.+)$/gim;
      for(const m of text.matchAll(atWillRe))addSpells(m[2],0,'spell');
    }
    const feature=items.find(item=>item.name===spellcastingEntry.entry.name);
    if(feature){
      // Spellcasting describes the creature's casting rules. Individual spells
      // are separate spell Items on the actor and are never activities here.
      feature.system.description.value='<p>[[/spellcasting]]</p>';
      feature.system.properties=[...new Set([...(feature.system.properties||[]),'trait'])];
      feature.system.activities={};
    }
  }
  items.push(...spellItems);
  const gearItems=unmatchedGear.map(name=>({_id:id(),name,type:'loot',img:'icons/svg/item-bag.svg',system:{description:{value:''}}}));
  items.push(...gearItems);
  const senses=String(c.senses||'').match(/\b(blindsight|darkvision|tremorsense|truesight)\s+(\d+)\s*ft/gi)||[];
  const senseRanges={};
  for(const entry of senses){const m=entry.match(/(blindsight|darkvision|tremorsense|truesight)\s+(\d+)/i);if(m)senseRanges[m[1].toLowerCase()]=Number(m[2]);}
  const special=String(c.senses||'').replace(/\b(?:blindsight|darkvision|tremorsense|truesight)\s+\d+\s*ft\.?,?\s*/gi,'').replace(/,?\s*passive Perception \d+/i,'').trim();
  const initMatch=String(c.initiative||'').match(/[+\-]?\d+/),init=initMatch?String(Number(initMatch[0])-mod(c.abil.dex)):'';
  return {name:c.name,type:'npc',img:'icons/svg/mystery-man.svg',flags:{'foundry-character-converter':{legendaryIntro:c.legendaryIntro||'',xpAward:true,unmatchedSpells:[...new Set(unmatchedSpells||[])]}},items,effects:[],system:{
    abilities:Object.fromEntries(AB.map(k=>[k,{value:c.abil[k],proficient:(k in saves)||(FULL[k].toLowerCase() in saves)?1:0}])),
    attributes:{spellcasting:spellAbility,spell:{level:casterLevel},ac:acConfig,hp:{value:c.hp,max:c.hp,formula:c.hd},movement:{...speeds(c.speed),units:'ft'},senses:{ranges:senseRanges,special,units:'ft'},init:init?{ability:'dex',roll:{bonus:init}}:undefined},
    details:{alignment:c.alignment,cr:crNum(c.cr),type:{value:c.type.toLowerCase()},biography:{value:'<p>'+esc(c.notes)+'</p><p>XP Award: [[/award '+xp(c.cr)+'xp]]</p>'}},
    skills:Object.fromEntries(Object.entries(SKILLS).filter(([,[n]])=>Object.prototype.hasOwnProperty.call(sk,n.toLowerCase())).map(([k,[name,ability]])=>{
      const target=Number(sk[name.toLowerCase()].replace(/\s/g,'')),base=mod(c.abil[ability]),prof=pb(c.cr),rank=Math.abs(target-base)>=2*prof?2:1,extra=target-base-prof*rank;
      return [k,{ability,value:rank,bonuses:{check:extra}}];
    })),
    spells:spellSlots,
    traits:{size:Object.keys(SIZES).find(k=>SIZES[k]===c.size),dv:t(c.vuln),dr:t(c.resist),di:t(c.immune),ci:t(c.cimmune),languages:t(c.languages)}}};
}
