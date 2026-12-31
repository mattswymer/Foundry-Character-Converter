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
const cap = s => String(s||'').replace(/^\w/,c=>c.toUpperCase());

export const blank = () => ({name:'New Creature',size:'Medium',type:'humanoid',alignment:'unaligned',ac:10,armor:'',hp:4,hd:'1d8',speed:'30 ft.',
  abil:Object.fromEntries(AB.map(k=>[k,10])),saves:'',skills:'',vuln:'',resist:'',immune:'',cimmune:'',senses:'passive Perception 10',languages:'',cr:'0',
  traits:[],features:[],actions:[],bonus:[],reactions:[],legendary:[],lair:[],regional:[],notes:'',warnings:[]});

/* ---------- Foundry ---------- */
const average = f => {
  const terms=String(f).replace(/\s/g,"").match(/[+-]?[^+-]+/g)||[];
  let total=0;
  for(const term of terms){
    const d=term.match(/^([+-]?)(\d+)d(\d+)$/i);
    if(d)total+=(d[1]==="-"?-1:1)*Number(d[2])*(Number(d[3])+1)/2;
    else if(/^[+-]?\d+(?:\.\d+)?$/.test(term))total+=Number(term);
    else return null;
  }
  return Math.floor(total);
};
const DAMAGE_TYPES=["acid","bludgeoning","cold","fire","force","lightning","necrotic","piercing","poison","psychic","radiant","slashing","thunder","healing","temphp","temp"];
const REF_NAMES={difficultterrain:"Difficult Terrain",halfcover:"Half Cover",threequarterscover:"Three-Quarters Cover",totalcover:"Total Cover",
  blinded:"Blinded",charmed:"Charmed",deafened:"Deafened",exhaustion:"Exhaustion",frightened:"Frightened",grappled:"Grappled",incapacitated:"Incapacitated",invisible:"Invisible",paralyzed:"Paralyzed",petrified:"Petrified",poisoned:"Poisoned",prone:"Prone",restrained:"Restrained",stunned:"Stunned",unconscious:"Unconscious",
  acid:"Acid",bludgeoning:"Bludgeoning",cold:"Cold",fire:"Fire",force:"Force",lightning:"Lightning",necrotic:"Necrotic",piercing:"Piercing",poison:"Poison",psychic:"Psychic",radiant:"Radiant",slashing:"Slashing",thunder:"Thunder",
  str:"Strength",strength:"Strength",dex:"Dexterity",dexterity:"Dexterity",con:"Constitution",constitution:"Constitution",int:"Intelligence",intelligence:"Intelligence",wis:"Wisdom",wisdom:"Wisdom",cha:"Charisma",charisma:"Charisma",
  acr:"Acrobatics",acrobatics:"Acrobatics",ani:"Animal Handling",animalhandling:"Animal Handling",arc:"Arcana",arcana:"Arcana",ath:"Athletics",athletics:"Athletics",dec:"Deception",deception:"Deception",his:"History",history:"History",ins:"Insight",insight:"Insight",itm:"Intimidation",intimidation:"Intimidation",inv:"Investigation",investigation:"Investigation",med:"Medicine",medicine:"Medicine",nat:"Nature",nature:"Nature",prc:"Perception",perception:"Perception",prf:"Performance",performance:"Performance",per:"Persuasion",persuasion:"Persuasion",rel:"Religion",religion:"Religion",slt:"Sleight of Hand",sleightofhand:"Sleight of Hand",ste:"Stealth",stealth:"Stealth",sur:"Survival",survival:"Survival",
  aberration:"Aberration",beast:"Beast",celestial:"Celestial",construct:"Construct",dragon:"Dragon",elemental:"Elemental",fey:"Fey",fiend:"Fiend",giant:"Giant",humanoid:"Humanoid",monstrosity:"Monstrosity",ooze:"Ooze",plant:"Plant",undead:"Undead",
  cone:"Cone",cube:"Cube",sphere:"Sphere",square:"Square",line:"Line",concentration:"Concentration",material:"Material",ritual:"Ritual",somatic:"Somatic",verbal:"Verbal",vocal:"Verbal",
  abj:"Abjuration",abjuration:"Abjuration",conj:"Conjuration",conjuration:"Conjuration",div:"Divination",divination:"Divination",enc:"Enchantment",enchantment:"Enchantment",evo:"Evocation",evocation:"Evocation",ill:"Illusion",illusion:"Illusion",nec:"Necromancy",necromancy:"Necromancy",trs:"Transmutation",transmutation:"Transmutation",
  healing:"Healing",temphp:"Temporary Hit Points",temp:"Temporary Hit Points"};
const ABILITY_NAMES={str:"Strength",strength:"Strength",dex:"Dexterity",dexterity:"Dexterity",con:"Constitution",constitution:"Constitution",int:"Intelligence",intelligence:"Intelligence",wis:"Wisdom",wisdom:"Wisdom",cha:"Charisma",charisma:"Charisma"};
const SKILL_NAMES={acr:["Acrobatics","dex"],ani:["Animal Handling","wis"],arc:["Arcana","int"],ath:["Athletics","str"],dec:["Deception","cha"],his:["History","int"],ins:["Insight","wis"],itm:["Intimidation","cha"],inv:["Investigation","int"],med:["Medicine","wis"],nat:["Nature","int"],prc:["Perception","wis"],prf:["Performance","cha"],per:["Persuasion","cha"],rel:["Religion","int"],slt:["Sleight of Hand","dex"],ste:["Stealth","dex"],sur:["Survival","wis"]};
const TOOL_NAMES={alchemist:"Alchemist's Supplies",bagpipes:"Bagpipes",brewer:"Brewer's Supplies",calligrapher:"Calligrapher's Supplies",card:"Playing Card Set",carpenter:"Carpenter's Tools",cartographer:"Cartographer's Tools",chess:"Chess Set",cobbler:"Cobbler's Tools",cook:"Cook's Utensils",dice:"Dice Set",disg:"Disguise Kit",drum:"Drum",dulcimer:"Dulcimer",flute:"Flute",forg:"Forgery Kit",glassblower:"Glassblower's Tools",herb:"Herbalism Kit",horn:"Horn",jeweler:"Jeweler's Tools",leatherworker:"Leatherworker's Tools",lute:"Lute",lyre:"Lyre",mason:"Mason's Tools",navg:"Navigator's Tools",painter:"Painter's Supplies",panflute:"Pan Flute",pois:"Poisoner's Kit",potter:"Potter's Tools",shawm:"Shawm",smith:"Smith's Tools",thief:"Thieves' Tools",tinker:"Tinker's Tools",viol:"Viol",weaver:"Weaver's Tools",woodcarver:"Woodcarver's Tools"};
const VEHICLE_NAMES={water:"Water Vehicles",land:"Land Vehicles",air:"Air Vehicles"};
const TOOL_ABILITIES={alchemist:"int",bagpipes:"cha",brewer:"int",calligrapher:"dex",card:"wis",carpenter:"str",cartographer:"wis",chess:"int",cobbler:"dex",cook:"wis",dice:"wis",disg:"cha",drum:"cha",dulcimer:"cha",flute:"cha",forg:"dex",glassblower:"int",herb:"wis",horn:"cha",jeweler:"int",leatherworker:"dex",lute:"cha",lyre:"cha",mason:"str",navg:"wis",painter:"wis",panflute:"cha",pois:"int",potter:"int",shawm:"cha",smith:"str",thief:"dex",tinker:"int",viol:"cha",weaver:"dex",woodcarver:"dex",water:"wis",land:"dex",air:"dex"};
const LANGUAGE_NAMES={common:"Common",sign:"Common Sign Language",draconic:"Draconic",dwarvish:"Dwarvish",elvish:"Elvish",giant:"Giant",gnomish:"Gnomish",goblin:"Goblin",halfling:"Halfling",orc:"Orc",aarakocra:"Aarakocra",abyssal:"Abyssal",celestial:"Celestial",deep:"Deep Speech",druidic:"Druidic",gith:"Gith",gnoll:"Gnoll",infernal:"Infernal",primordial:"Primordial",aquan:"Aquan",auran:"Auran",ignan:"Ignan",terran:"Terran",sylvan:"Sylvan",cant:"Thieves' Cant",undercommon:"Undercommon"};
const getActivities=item=>Object.values(item?.system?.activities||{});
const getItemId=item=>item?._id||item?.id;
const getItemById=(actor,id)=> (actor?.items||[]).find(i=>getItemId(i)===String(id).split(".").pop());
const getActivity=(owner,cmd,named={})=>{
  const acts=getActivities(owner),wanted=named.activity;
  if(wanted)return acts.find(a=>(a._id||a.id)===wanted)||null;
  const types=cmd==="attack"?["attack"]:cmd==="heal"?["heal"]:cmd==="save"?["save"]:cmd==="check"||cmd==="skill"||cmd==="tool"?["check"]:cmd==="damage"?["attack","damage","save"]:cmd==="concentration"?["save"]:[];
  return acts.find(a=>types.includes(a.type)&&(cmd!=="damage"||a.damage?.parts?.length||a.damage?.includeBase))||null;
};
const actorProf=actor=>{
  const raw=actor?.system?.attributes?.prof;
  return raw!==null&&raw!==undefined&&raw!==""&&Number.isFinite(Number(raw))?Number(raw):pb(actor?.system?.details?.cr??0);
};
const abilityScore=(actor,k)=>Number(actor?.system?.abilities?.[k]?.value??10);
const abilityMod=(actor,k)=>{
  const raw=actor?.system?.abilities?.[k]?.mod;
  return raw!==null&&raw!==undefined&&raw!==""&&Number.isFinite(Number(raw))?Number(raw):mod(abilityScore(actor,k));
};
const actorDc=(actor,k)=>{
  const raw=actor?.system?.abilities?.[k]?.dc;
  return raw!==null&&raw!==undefined&&raw!==""&&Number.isFinite(Number(raw))?Number(raw):8+actorProf(actor)+abilityMod(actor,k);
};
const fmtBonus=n=>(Number(n)>=0?"+":"")+Number(n||0);
const actorRules=(actor,item,named={})=>named.rules||actor?.system?.details?.rules||actor?.flags?.dnd5e?.rules||item?.system?.source?.rules||"2014";
const itemAbility=(item,activity,actor)=>{
  const explicit=activity?.attack?.ability||activity?.save?.ability?.[0]||activity?.check?.ability;
  if(explicit==="spellcasting")return actor?.system?.attributes?.spellcasting||"int";
  if(explicit&&ABILITY_NAMES[explicit])return explicit.slice(0,3);
  if(item?.type==="weapon"){
    const ranged=["simpleR","martialR","naturalR","firearm"].includes(item.system?.type?.value)||activity?.attack?.type?.value==="ranged";
    if(ranged)return "dex";
    if((item.system?.properties||[]).includes("fin")||item.system?.properties?.fin)return abilityMod(actor,"dex")>abilityMod(actor,"str")?"dex":"str";
    return "str";
  }
  return actor?.system?.attributes?.spellcasting||"int";
};
const resolvePath=(path,actor,item,activity)=>{
  const p=String(path||"").replace(/^@/,"").split(".");
  if(p[0]==="name")return actor?.name;
  if(p[0]==="prof")return actorProf(actor);
  if(p[0]==="mod")return abilityMod(actor,itemAbility(item,activity,actor));
  let value;
  if(p[0]==="item"){value=item;p.shift();if(p[0]==="system")p.shift();}
  else if(p[0]==="activity"){value=activity;p.shift();}
  else if(activity&&["attack","save","damage","check","labels","range","target","duration","uses","activation","spell"].includes(p[0]))value=activity;
  else if(p[0]==="abilities"){value=actor?.system?.abilities;p.shift();}
  else if(p[0]==="attributes"){value=actor?.system?.attributes;p.shift();}
  else if(p[0]==="details"){value=actor?.system?.details;p.shift();}
  else if(p[0]==="traits"){value=actor?.system?.traits;p.shift();}
  else if(p[0]==="skills"){value=actor?.system?.skills;p.shift();}
  else value=actor?.system;
  if(p[0]&&ABILITY_NAMES[p[0]]&&p.length>1){
    const ability=p[0].slice(0,3),tail=p[1];
    if(tail==="mod")return abilityMod(actor,ability);
    if(tail==="dc")return actorDc(actor,ability);
    if(tail==="save")return abilityMod(actor,ability)+Number(actorProf(actor)*Number(actor?.system?.abilities?.[ability]?.proficient||0));
  }
  if(p[0]&&p.length>1&&p[0] in SKILL_NAMES){
    const skill=actor?.system?.skills?.[p[0]]||{},ability=skill.ability||SKILL_NAMES[p[0]][1];
    if(p[1]==="total"||p[1]==="mod"){
      const proficiency=Number(skill.value||0),extra=Number(skill.bonuses?.check||0);
      return abilityMod(actor,ability)+actorProf(actor)*proficiency+extra;
    }
    if(p[1]==="passive"){
      const proficiency=Number(skill.value||0),extra=Number(skill.bonuses?.check||0)+Number(skill.bonuses?.passive||0);
      return 10+abilityMod(actor,ability)+actorProf(actor)*proficiency+extra;
    }
  }
  if(p.join(".")==="prof")return actorProf(actor);
  if(p.join(".")==="details.type.config.label")return actor?.system?.details?.type?.custom||actor?.system?.details?.type?.value;
  if(activity&&["save.dc.value","check.dc.value"].includes(p.join("."))){
    const dc=activity.save?.dc||activity.check?.dc||{};
    return dc.formula?(calculateFlatFormula(dc.formula)??dc.formula):(dc.calculation==="spellcasting"?actorDc(actor,actor?.system?.attributes?.spellcasting||"int"):dc.calculation&&ABILITY_NAMES[dc.calculation]?actorDc(actor,dc.calculation):undefined);
  }
  if(activity&&p.join(".")==="labels.description.range"){
    const r=activity.range||{},unit=r.units==="ft"?"feet":r.units||"";
    return r.value?(r.value+" "+unit):r.special||undefined;
  }
  if(activity&&p.join(".")==="labels.description.affects"){
    const a=activity.target?.affects||{};
    if(a.special)return a.special;
    if(!a.type)return undefined;
    return a.count==="1"||a.count===1?"each "+a.type:a.count?a.count+" "+a.type+(Number(a.count)>1?"s":""):"each "+a.type;
  }
  if(activity&&p.join(".")==="labels.description.template"){
    const t=activity.target?.template||{};
    if(!t.size&&!t.type)return undefined;
    const unit=t.units==="ft"?"foot":t.units||"";
    const size=t.size?String(t.size)+"-"+unit:"";
    const shape=REF_NAMES[t.type]||t.type||"area";
    return t.type==="sphere"&&size?size+"-radius "+shape:size+" "+shape;
  }
  if(activity&&p.join(".")==="labels.toHit"){
    if(activity.labels?.toHit)return activity.labels.toHit;
    const ability=itemAbility(item,activity,actor),raw=resolveFormula(activity.attack?.bonus||"0",actor,item,activity);
    const extra=calculateFlatFormula(raw)??Number(raw||0);
    return fmtBonus(activity.attack?.flat?extra:actorProf(actor)+abilityMod(actor,ability)+extra);
  }
  if(p.join(".")==="attributes.prof")return actorProf(actor);
  if(p[0]==="type"&&p[1]==="config"&&p[2]==="label")return actor?.system?.details?.type?.custom||actor?.system?.details?.type?.value;
  for(const key of p){
    if(value==null)return undefined;
    value=value[key];
  }
  return value;
};
const resolveFormula=(formula,actor,item,activity)=>{
  let unresolved=false;
  const out=String(formula??"").replace(/@([A-Za-z0-9_.]+)/g,(m,path)=>{
    const v=resolvePath("@"+path,actor,item,activity);
    if(v===undefined||v===null||v===""){unresolved=true;return m;}
    return String(v);
  });
  return unresolved?null:out;
};
const calculateFlatFormula=formula=>{
  const input=String(formula??"").replace(/\s+/g,"");
  if(!input||!/^[\d.+\-*/()]+$/.test(input))return null;
  const tokens=input.match(/\d+(?:\.\d+)?|[()+\-*/]/g)||[];
  if(tokens.join("")!==input)return null;
  let i=0;
  const primary=()=>{
    const token=tokens[i++];
    if(token==="+")return primary();
    if(token==="-")return -primary();
    if(token==="("){const value=expression();if(tokens[i++]!==")")throw Error("paren");return value;}
    const value=Number(token);if(!Number.isFinite(value))throw Error("number");return value;
  };
  const term=()=>{let value=primary();while(tokens[i]==="*"||tokens[i]==="/"){const op=tokens[i++],next=primary();value=op==="*"?value*next:value/next;}return value;};
  const expression=()=>{let value=term();while(tokens[i]==="+"||tokens[i]==="-"){const op=tokens[i++],next=term();value=op==="+"?value+next:value-next;}return value;};
  try{const value=expression();return i===tokens.length&&Number.isFinite(value)?value:null;}catch{return null;}
};
const tokenizeOptions=raw=>{
  const named={},rest=[];
  const re=/([A-Za-z][\w]*)=("([^"]*)"|'([^']*)'|([^\s]+))/g;
  let last=0,m;
  while((m=re.exec(raw))){rest.push(raw.slice(last,m.index));named[m[1]]=m[3]??m[4]??m[5]??"";last=re.lastIndex;}
  rest.push(raw.slice(last));
  return {named,rest:rest.join(" ").trim().split(/\s+/).filter(Boolean)};
};
const activityDamageParts=(item,activity,actor,attackMode)=>{
  const parts=[];
  const activityParts=activity?.damage?.parts?.length?activity.damage.parts:activity?.healing?.parts||[];
  for(const p of activityParts){
    let formula=p.custom?.enabled&&p.custom.formula?p.custom.formula:
      p.formula||[p.number!=null&&p.denomination!=null?p.number+"d"+p.denomination:"",p.bonus].filter(Boolean).join(" + ");
    if(formula)parts.push({formula,types:p.types||[],ability:false});
  }
  const versatile=item?.system?.damage?.versatile;
  const hasVersatile=versatile&&(versatile.denomination||(versatile.custom?.enabled&&versatile.custom.formula));
  const selectedBase=attackMode==="twoHanded"&&hasVersatile?versatile:item?.system?.damage?.base;
  if(activity?.damage?.includeBase&&selectedBase){
    const b=selectedBase;
    let formula=b.custom?.enabled&&b.custom.formula?b.custom.formula:
      [b.number!=null&&b.denomination!=null?b.number+"d"+b.denomination:"",b.bonus].filter(Boolean).join(" + ");
    if(formula)parts.unshift({formula,types:b.types||[],ability:item.type==="weapon"});
  }
  if(!parts.length&&(!activity||activity.damage?.includeBase!==false)&&item?.type==="weapon"&&selectedBase){
    const b=selectedBase;
    let formula=b.custom?.enabled&&b.custom.formula?b.custom.formula:
      [b.number!=null&&b.denomination!=null?b.number+"d"+b.denomination:"",b.bonus].filter(Boolean).join(" + ");
    if(formula)parts.push({formula,types:b.types||[],ability:true});
  }
  return parts;
};
const enrichDamage=(cmd,raw,actor,item)=>{
  if(raw.includes("&")&&!/\bactivity=/.test(raw)){
    const averageOption=raw.match(/\baverage(?:=([^\s&]+))?/);
    const globalAverage=!!averageOption,averageSuffix=averageOption?.[1]?" average="+averageOption[1]:" average";
    const segments=raw.split(/\s*&\s*/);
    const values=segments.map(segment=>{
      if(globalAverage&&!/\baverage(?:=([^\s&]+))?/.test(segment))segment+=averageSuffix;
      return enrichDamage(cmd,segment,actor,item);
    });
    if(values.some(v=>!v))return null;
    const format=/\bformat=extended\b|\bextended\b/.test(raw)?"extended":/\bformat=long\b|\blong\b/.test(raw)?"long":"short";
    const clean=values.map(v=>v.replace(/^Hit:\s*/,"").replace(/\s+damage$/i,""));
    const joined=clean.join(" plus ");
    return format==="extended"?"Hit: "+joined+" damage":format==="long"?joined+" damage":joined;
  }
  const {named,rest}=tokenizeOptions(raw),activity=getActivity(item,cmd,named);
  if(named.activity&&(!activity||named.formula))return null;
  const explicit=named.formula;
  const hasInlineFormula=rest.some(t=>/\d+d\d+|^[+-]?\d+$|^@|^[+-]@/i.test(t));
  let parts=[];
  if(explicit){parts=[{formula:explicit,types:String(named.type||"").split(/[\/|]/).filter(Boolean),ability:false}];}
  else if(hasInlineFormula){const typeIndex=rest.findIndex(t=>DAMAGE_TYPES.includes(t.toLowerCase()));
    const formula=(typeIndex<0?rest:rest.slice(0,typeIndex)).filter(t=>!["average","extended","long","short","temp"].includes(t.toLowerCase())).join(" ");
    const types=typeIndex<0?(named.type||"").split(/[\/|]/):rest.slice(typeIndex).filter(t=>DAMAGE_TYPES.includes(t.toLowerCase()));
    if(formula)parts=[{formula,types,ability:false}];
  }
  else if(activity||cmd==="damage")parts=activityDamageParts(item,activity,actor,named.attackMode||rest.find(x=>x==="twoHanded"));
  if(!parts.length&&rest.length){
    const typeIndex=rest.findIndex(t=>DAMAGE_TYPES.includes(t.toLowerCase()));
    const formula=(typeIndex<0?rest:rest.slice(0,typeIndex)).filter(t=>!["average","extended","long","short","temp"].includes(t.toLowerCase())).join(" ");
    const types=typeIndex<0?(named.type||"").split(/[\/|]/):rest.slice(typeIndex).filter(t=>DAMAGE_TYPES.includes(t.toLowerCase()));
    if(formula)parts=[{formula,types,ability:false}];
  }
  if(!parts.length)return null;
  const attackAbility=itemAbility(item,activity,actor), rendered=[];
  for(const p of parts){
    let formula=resolveFormula(p.formula,actor,item,activity);if(formula===null)return null;
    const abilityBonus=abilityMod(actor,attackAbility);
    if(p.ability&&activity?.damage?.includeBase!==false&&abilityBonus!==0&&!/@mod|@abilities\.[^.]+\.mod/.test(p.formula))formula=[formula,fmtBonus(abilityBonus)].join(" ");
    formula=formula.replace(/\+\s*\+\s*/g,"+ ");
    formula=formula.replace(/\s+/g," ").trim()
      .replace(/\+\s*-\s*(\d+(?:\.\d+)?)/g," - $1")
      .replace(/-\s*-\s*(\d+(?:\.\d+)?)/g," + $1")
      .replace(/\s*\+\s*/g," + ").replace(/\s*-\s*/g," - ")
      .replace(/\s+/g," ").trim();
    const avg=named.average===undefined?!rest.includes("noaverage"):!["false","0"].includes(String(named.average).toLowerCase());
    const customAverage=Number(named.average);
    const av=avg?(Number.isFinite(customAverage)&&named.average!==""?customAverage:average(formula)):null;
    const types=(p.types||[]).flatMap(t=>String(t).split(/[\/|]/)).filter(Boolean);
    const type=types.map(t=>(REF_NAMES[t]||t).toLowerCase()).join(" or ");
    rendered.push((av!==null&&av!==undefined?av+" ("+formula+")":formula)+(type?" "+type:""));
  }
  const fmt=named.format|| (rest.includes("extended")?"extended":rest.includes("long")?"long":"short");
  const tail=rendered.join(" plus ");
  if(cmd==="heal"){
    const isTemp=parts.some(p=>(p.types||[]).some(t=>["temp","temphp"].includes(String(t).toLowerCase())))||/\btemp(?:hp)?\b/i.test(raw);
    const value=tail.replace(/\b(?:temp|temphp)\b/gi,"temporary hit points");
    return (fmt==="extended"?"Healing: ":"")+(value+(value&&!/healing|temporary hit points/i.test(value)?(isTemp?" temporary hit points":" healing"):""));
  }
  if(fmt==="extended")return "Hit: "+tail+(tail&&!/damage$|healing$|temporary hit points$/i.test(tail)?" damage":"");
  if(fmt==="long")return tail+(tail&&!/damage$|healing$|temporary hit points$/i.test(tail)?" damage":"");
  return tail;
};
const enrichAttack=(raw,actor,item)=>{
  const {named,rest}=tokenizeOptions(raw),activity=getActivity(item,"attack",named);
  if(named.activity&&(!activity||named.formula))return null;
  let ability=itemAbility(item,activity,actor),bonus;
  if(named.formula!==undefined){const value=resolveFormula(named.formula,actor,item,activity);bonus=calculateFlatFormula(value)??Number(value);}
  else if(rest.some(x=>/^[+-]?\d+$/.test(x))&&!activity)bonus=Number(rest.find(x=>/^[+-]?\d+$/.test(x)));
  else if(activity){
    const flat=activity.attack?.flat,explicit=activity.attack?.bonus;
    const extra=calculateFlatFormula(resolveFormula(explicit||"0",actor,item,activity))??Number(resolveFormula(explicit||"0",actor,item,activity)||0);
    bonus=flat?extra:abilityMod(actor,ability)+actorProf(actor)+extra;
  } else if(item?.type==="weapon")bonus=abilityMod(actor,ability)+actorProf(actor);
  else return null;
  if(!Number.isFinite(bonus))return null;
  const modeHint=String(named.attackMode||rest.find(x=>["melee","ranged","thrown"].includes(x.toLowerCase()))||"").toLowerCase();
  const itemRange=item?.system?.range||{},activityRange=activity?.range||{};
  const explicitRanged=activity?.attack?.type?.value==="ranged"||["simpleR","martialR","naturalR","firearm"].includes(item?.system?.type?.value);
  const reachValue=itemRange.reach??(activity?.attack?.type?.value==="melee"?activityRange.value:null);
  const rangeValue=itemRange.value??(explicitRanged||modeHint==="thrown"||modeHint==="ranged"?activityRange.value:null);
  const bothModes=!modeHint&&reachValue!=null&&rangeValue!=null;
  const ranged=modeHint?["ranged","thrown"].includes(modeHint):explicitRanged&&!bothModes;
  const classification=activity?.attack?.type?.classification|| (item?.type==="weapon"?"weapon":"spell");
  const reach=modeHint&&ranged?null:reachValue??(!ranged?5:null);
  const range=modeHint&&!ranged?null:rangeValue;
  const unit=activityRange.units||itemRange.units||"ft";
  const target=activity?.target?.affects?.special||((activity?.target?.affects?.count||"1")+" target");
  const fmt=named.format|| (rest.includes("extended")?"extended":"short");
  if(fmt!=="extended")return fmt==="long"?fmtBonus(bonus)+" to hit":fmtBonus(bonus);
  const rules=actorRules(actor,item,named);
  const rangeText=range!=null?"range "+range+(itemRange.long?"/"+itemRange.long:"")+" "+unit:"";
  const reachText=reach!=null?"reach "+reach+" "+unit:"";
  const distance=bothModes?[reachText,rangeText].filter(Boolean).join(" or "):ranged?rangeText:reachText;
  if(rules==="2024"){
    const kind=(bothModes?"Melee or Ranged":ranged?"Ranged":"Melee")+" Attack Roll: ";
    return kind+fmtBonus(bonus)+(distance?", "+distance:"");
  }
  const kind=(bothModes?"Melee or Ranged":ranged?"Ranged":"Melee")+" "+(classification==="spell"?"Spell":"Weapon")+" Attack: ";
  const details=fmtBonus(bonus)+" to hit"+(distance?", "+distance:"");
  const count=activity?.target?.affects?.count||"1";
  const targetText=activity?.target?.affects?.special||((count==="1"||count===1)?"one target":count+" targets");
  return kind+details+", "+targetText;
};
const enrichCheckSave=(cmd,raw,actor,item)=>{
  const {named,rest}=tokenizeOptions(raw),activity=getActivity(item,cmd,named);
  if(named.activity&&(!activity||named.ability||named.skill||named.tool||named.vehicle))return null;
  let ability=named.ability||activity?.save?.ability?.[0]||activity?.check?.ability;
  if(!ability)ability=rest.map(x=>x.toLowerCase()).find(x=>ABILITY_NAMES[x]||ABILITY_NAMES[x.slice(0,3)]||x.includes("/")&&x.split("/").every(y=>ABILITY_NAMES[y]));
  if(ability==="spellcasting")ability=actor?.system?.attributes?.spellcasting||"int";
  if(ability)ability=ability.toLowerCase().split("/").map(x=>x.slice(0,3)).join(" or ");
  let skills=String(named.skill||"").split("/").filter(Boolean);
  if(!skills.length)skills=rest.map(x=>x.toLowerCase()).filter(x=>SKILL_NAMES[x]||Object.values(SKILL_NAMES).some(v=>v[0].toLowerCase()===x));
  const tools=String(named.tool||"").split("/").filter(Boolean);
  const vehicles=String(named.vehicle||"").split("/").filter(Boolean);
  if(!skills.length&&!tools.length&&!vehicles.length&&activity?.check?.associated?.length)skills=activity.check.associated;
  const dcRaw=named.dc||rest.find(x=>/^\d+$/.test(x));
  const resolvedDc=dcRaw?resolveFormula(dcRaw,actor,item,activity):null;
  let dc=resolvedDc??activity?.save?.dc?.formula??activity?.check?.dc?.formula??null;
  if(dc!==null&&dc!=="")dc=calculateFlatFormula(dc)??dc;
  const activityDcData=activity?.save?.dc||activity?.check?.dc;
  if((dc===null||dc==="")&&activityDcData?.calculation==="spellcasting")dc=actorDc(actor,actor?.system?.attributes?.spellcasting||"int");
  if((dc===null||dc==="")&&activityDcData?.calculation&&ABILITY_NAMES[activityDcData.calculation])dc=actorDc(actor,activityDcData.calculation);
  if(cmd==="save"||cmd==="concentration"){
    if(!ability&&cmd==="concentration")ability=actor?.system?.attributes?.concentration?.ability||"con";
    if(!ability)return null;
    const label=ability.split(" or ").map(x=>ABILITY_NAMES[x]||ABILITY_NAMES[x.slice(0,3)]).filter(Boolean).join(" or ");if(!label)return null;
    const fmt=named.format|| (rest.includes("long")?"long":"short");
    const full=cmd==="concentration"?"Concentration":label;
    return (dc!==null&&dc!==undefined&&dc!==""?"DC "+dc+" ":"")+full+(fmt==="long"?" saving throw":"");
  }
  const skillInfo=s=>SKILL_NAMES[s]||Object.values(SKILL_NAMES).find(v=>v[0].toLowerCase()===s);
  const labels=skills.map(s=>skillInfo(s)?.[0]||TOOL_NAMES[s]||s);
  const toolLabels=tools.map(t=>TOOL_NAMES[t]||t),vehicleLabels=vehicles.map(v=>VEHICLE_NAMES[v]||v);
  if(!ability&&skills[0])ability=skillInfo(skills[0])?.[1]||"";
  if(!ability&&tools[0])ability=actor?.system?.tools?.[tools[0]]?.ability||TOOL_ABILITIES[tools[0]]||"";
  if(!ability&&vehicles[0])ability=TOOL_ABILITIES[vehicles[0]]||"";
  const rules=actorRules(actor,item,named);
  const displayedTools=cmd==="tool"||(!labels.length&&toolLabels.length)?toolLabels:[];
  const proficiencies=[...labels,...displayedTools,...vehicleLabels];
  const abLabel=ABILITY_NAMES[ability]||"";
  if(!abLabel&&!proficiencies.length)return null;
  const name=abLabel+(proficiencies.length?" ("+proficiencies.join(", ")+")":"");
  const fmt=named.format|| (rest.includes("long")?"long":"short");
  if(named.passive==="true"||rest.includes("passive")){
    if(fmt==="long"&&dc)return "passive "+name+" score of "+dc+" or higher";
    return (dc?"DC "+dc+" ":"")+"passive "+name;
  }
  const using=cmd!=="tool"&&rules==="2024"&&labels.length&&toolLabels.length?" using "+toolLabels.join(", "):"";
  return (dc?"DC "+dc+" ":"")+name+(fmt==="long"?" check":"")+using;
};
const spellcastingText=actor=>{
  const spells=(actor?.items||[]).filter(i=>i.type==="spell").sort((a,b)=>(a.system?.level||0)-(b.system?.level||0)||a.name.localeCompare(b.name));
  if(!spells.length)return "";
  const profiles=new Map();
  for(const spell of spells){
    const ability=spell.system?.ability||actor.system?.attributes?.spellcasting||"int";
    const key=(spell.system?.classIdentifier||"")+"|"+ability;
    if(!profiles.has(key))profiles.set(key,{ability,spells:[]});
    profiles.get(key).spells.push(spell);
  }
  const linkedFrequency=spell=>{
    const cachedFor=spell.flags?.dnd5e?.cachedFor||spell._source?.flags?.dnd5e?.cachedFor||"";
    const match=cachedFor.match(/\.Item\.([^.]+)\.Activity\.([^.]+)$/);
    if(!match)return null;
    const owner=(actor.items||[]).find(i=>getItemId(i)===match[1]);
    const activity=owner&&getActivities(owner).find(a=>(a._id||a.id)===match[2]);
    if(!activity||activity.type!=="cast")return null;
    const uses=activity.uses||{},max=Number(uses.max||0);
    let frequency=uses.label||"";
    if(!frequency&&max>0){
      const period=uses.recovery?.[0]?.period;
      frequency=period==="recharge"?max+"/Recharge "+(uses.recovery?.[0]?.formula||"6"):max+"/"+({sr:"Short Rest",lr:"Long Rest",day:"Day",dawn:"Dawn",dusk:"Dusk",initiative:"Initiative",turnStart:"Turn",turnEnd:"Turn",turn:"Turn"}[period]||"Day");
    }
    if(!frequency&&activity.spell?.level==null)frequency="At Will";
    return {frequency,max,spent:Number(uses.spent||0)};
  };
  const frequencyLabel=spell=>{
    const linked=linkedFrequency(spell);
    if(linked?.frequency)return linked.frequency;
    const uses=spell.system?.uses||{};
    const activityLabel=getActivities(spell).map(a=>a.uses?.label).find(Boolean);
    if(uses.label||activityLabel)return uses.label||activityLabel;
    const max=Number(uses.max||0),period=uses.recovery?.[0]?.period;
    if(max>0)return max+"/"+({sr:"Short Rest",lr:"Long Rest",day:"Day",dawn:"Dawn",dusk:"Dusk",recharge:"Recharge "+(uses.recovery?.[0]?.formula||"6")}[period]||"Day");
    return "At Will";
  };
  const spellAttackLabel=(profile)=>{
    const bonuses=new Set();let hasUnlabeled=false;
    for(const spell of profile.spells){
      for(const activity of getActivities(spell).filter(a=>a.type==="attack")){
        if(activity.labels?.toHit){bonuses.add(activity.labels.toHit);continue;}
        const ability=activity.attack?.ability==="spellcasting"
          ?actor.system?.attributes?.spellcasting||profile.ability
          :activity.attack?.ability||spell.system?.ability||profile.ability;
        const extra=calculateFlatFormula(resolveFormula(activity.attack?.bonus||"0",actor,spell,activity))??Number(resolveFormula(activity.attack?.bonus||"0",actor,spell,activity)||0);
        const value=activity.attack?.flat?extra:abilityMod(actor,ability)+actorProf(actor)+extra;
        if(Number.isFinite(value))bonuses.add(fmtBonus(value));else hasUnlabeled=true;
      }
    }
    if(hasUnlabeled)bonuses.add(fmtBonus(actorProf(actor)+abilityMod(actor,profile.ability)));
    if(!bonuses.size)return fmtBonus(actorProf(actor)+abilityMod(actor,profile.ability));
    return bonuses.size===1?[...bonuses][0]:"varies by spell";
  };
  const compareFrequencies=(a,b)=>{
    const rank=value=>{
      const normalized=String(value).trim().toLowerCase().replaceAll("-"," ");
      if(normalized==="at will")return [0,0,normalized];
      const daily=normalized.match(/^(\d+)\s*\/\s*(day|dawn|dusk)$/);
      if(daily)return [1,-Number(daily[1]),daily[2]];
      return [2,0,normalized];
    };
    const left=rank(a),right=rank(b);
    return left[0]-right[0]||left[1]-right[1]||left[2].localeCompare(right[2]);
  };
  const blocks=[];
  for(const profile of profiles.values()){
    const a=profile.ability,label=ABILITY_NAMES[a]||"Intelligence",dc=actorDc(actor,a),hit=spellAttackLabel(profile);
    const linkedSpells=profile.spells.filter(s=>linkedFrequency(s)),linkedSet=new Set(linkedSpells);
    const slotSpells=profile.spells.filter(s=>["spell","pact",undefined,""].includes(s.system?.method||"spell")&&!linkedSet.has(s));
    const innateSpells=profile.spells.filter(s=>["innate","atwill"].includes(s.system?.method)&&!linkedSet.has(s));
    const hasSlots=slotSpells.some(s=>Number(s.system?.level||0)>0);
    const atWill=innateSpells.filter(s=>frequencyLabel(s)==="At Will");
    const limited=innateSpells.filter(s=>frequencyLabel(s)!=="At Will");
    const frequencySpells=hasSlots?[...linkedSpells,...limited]:[...linkedSpells,...innateSpells];
    const groups=new Map();
    for(const spell of slotSpells){const level=Number(spell.system?.level||0);if(!groups.has(level))groups.set(level,[]);groups.get(level).push(spell.name);}
    if(hasSlots&&atWill.length){if(!groups.has(0))groups.set(0,[]);groups.get(0).push(...atWill.map(s=>s.name));}
    const lines=["The "+(actor.name||"creature")+" casts one of the following spells, using "+label+" as the spellcasting ability (spell save DC "+dc+", "+hit+" to hit):"];
    for(const [level,names] of [...groups].sort((x,y)=>x[0]-y[0])){
      let slot="";
      if(level>0){
        const entries=slotSpells.filter(s=>Number(s.system?.level||0)===level);
        const pact=entries.some(s=>s.system?.method==="pact");
        const data=pact?actor.system?.spells?.pact:actor.system?.spells?.["spell"+level];
        const maximum=Number(data?.max),remaining=Number(data?.value??maximum);
        if(data&&(!pact||data.level==null||Number(data.level)===level)&&maximum>0&&Number.isFinite(remaining))slot=" ("+remaining+"/"+maximum+" slots)";
      }
      const ordinal=level===1?"1st":level===2?"2nd":level===3?"3rd":level+"th";
      lines.push((level===0?"Cantrips (at will)":ordinal+" level"+slot)+": "+names.join(", "));
    }
    const freqGroups=new Map(),chosen=new Map();
    for(const spell of frequencySpells){
      const freq=frequencyLabel(spell),key=spell.name.trim().toLowerCase();
      const previous=chosen.get(key);
      if(!previous||compareFrequencies(freq,previous.freq)<0)chosen.set(key,{name:spell.name,freq});
    }
    for(const {name,freq} of chosen.values()){
      if(!freqGroups.has(freq))freqGroups.set(freq,[]);
      freqGroups.get(freq).push(name);
    }
    for(const [freq,names] of [...freqGroups].sort((x,y)=>compareFrequencies(x[0],y[0])))lines.push(freq+": "+names.sort((a,b)=>a.localeCompare(b,undefined,{sensitivity:"base"})).join(", "));
    blocks.push(lines.join("\n"));
  }
  return blocks.join("\n\n");
};
const resolveSpellcastingTag=(match,config,actor)=>{
  if(config){
    const target=config.trim().replace(/^@/,""),id=target.split(".").pop();
    if(!actor?._id||id!==actor._id)return match;
  }
  return spellcastingText(actor)||match;
};
export function resolveEnrichers(html, actor, ownerItem) {
  const items=actor?.items||[];
  let out=String(html||"");
  out=out.replace(/<p>\s*\[\[\/spellcasting(?:\s+([^\]]+))?\]\]\s*<\/p>/gi,(m,config)=>{const text=resolveSpellcastingTag(m,config,actor);return text!==m?"<p>"+text.replace(/\n/g,"</p><p>")+"</p>":m;});
  out=out.replace(/\[\[\/spellcasting(?:\s+([^\]]+))?\]\]/gi,(m,config)=>resolveSpellcastingTag(m,config,actor));
  out=out.replace(/\[\[(lookup)\s+([^\]]+)\]\](?:\{([^}]*)\})?/gi,(m,cmd,args,label)=>{
    const parsed=tokenizeOptions(args),path=parsed.rest[0]||"",activity=parsed.named.activity?getActivities(ownerItem).find(a=>(a._id||a.id)===parsed.named.activity):null;
    let value=resolvePath(path,actor,ownerItem,activity);
    if(value===undefined||value===null||value==="")return label||path;
    value=String(value);
    const style=parsed.named.style||parsed.rest.slice(1).find(x=>["lowercase","uppercase","capitalize"].includes(x));
    if(style==="lowercase")value=value.toLowerCase();else if(style==="uppercase")value=value.toUpperCase();else if(style==="capitalize")value=value.charAt(0).toUpperCase()+value.slice(1);
    return value;
  });
  out=out.replace(/\[\[\/(attack|damage|heal|save|check|skill|tool|concentration|r|roll|item)\b([^\]]*)\]\](?:\{([^}]*)\})?/gi,(m,cmd,args,label)=>{
    if(label)return label;
    const lower=cmd.toLowerCase();
    if(lower==="attack")return enrichAttack(args,actor,ownerItem)||m;
    if(lower==="damage"||lower==="heal")return enrichDamage(lower,args,actor,ownerItem)||m;
    if(["save","check","skill","tool","concentration"].includes(lower))return enrichCheckSave(lower,args,actor,ownerItem)||m;
    if(lower==="r"||lower==="roll"){
      const {named,rest}=tokenizeOptions(args),formula=named.formula||rest.filter(x=>!["average","extended"].includes(x)).join(" ");
      const resolved=resolveFormula(formula,actor,ownerItem,null);if(resolved===null)return m;
      return named.average==="true"||rest.includes("average")?(average(resolved)??"")+" ("+resolved+")":resolved;
    }
    if(lower==="item"){
      const parsed=tokenizeOptions(args),ref=parsed.rest.join(" ").replace(/^@/,""),id=ref.split(".").pop();
      const found=items.find(i=>getItemId(i)===id||i.name.toLowerCase()===ref.toLowerCase());
      const linked=items.flatMap(owner=>getActivities(owner).map(a=>({owner,a}))).find(x=>x.a.spell?.uuid===ref||x.a.spell?.uuid?.endsWith("."+id));
      return found?.name||linked?.a?.name||label||m;
    }
    return m;
  });
  out=out.replace(/\[\[(?!language\b)([^\]/][^\]]*)\]\]/gi,(m,formula)=>{
    const resolved=resolveFormula(formula,actor,ownerItem,null);
    if(resolved===null)return m;
    const value=calculateFlatFormula(resolved);
    return value===null?resolved:String(value);
  });
  out=out.replace(/@([A-Za-z0-9_.]+)/g,(m,path)=>{
    const value=resolvePath("@"+path,actor,ownerItem,null);
    return value===undefined||value===null?m:String(value);
  });
  out=out.replace(/\[\[language\s+([^\]]+)\]\](?:\{([^}]*)\})?/gi,(m,id,label)=>label||LANGUAGE_NAMES[id.trim().toLowerCase()]||cap(id.trim()));
  out=out.replace(/&(?:amp;)?Reference\[([^\]]+)\](?:\{([^}]*)\})?/gi,(m,body,label)=>{
    if(label)return label;
    const explicit=body.match(/(condition|rule|ability|skill|damage|type|area|areaTargetType|creatureType|spellSchool|component|spellTag)=("([^"]+)"|'([^']+)'|([^\s]+))/i);
    const category=explicit?.[1]?.toLowerCase(),key=explicit?(explicit[3]||explicit[4]||explicit[5]):body.replace(/\s+apply=false/i,"").trim();
    const normalized=key.toLowerCase().replace(/[^a-z]/g,"");
    if(category==="spellschool"&&normalized==="con")return "Conjuration";
    return REF_NAMES[normalized]||key.replace(/^\w/,x=>x.toUpperCase());
  });
  out=out.replace(/@UUID\[([^\]]+)\](?:\{([^}]*)\})?/gi,(m,uuid,label)=>{
    if(label)return label;
    const id=uuid.split(".").pop(),found=items.find(i=>getItemId(i)===id);
    return found?.name||m;
  });
  out=out.replace(/@(?:Item|item)\[([^\]]+)\](?:\{([^}]*)\})?/g,(m,uuid,label)=>{
    if(label)return label;const found=items.find(i=>getItemId(i)===uuid.split(".").pop());return found?.name||m;
  });
  out=out.replace(/@(\w+)\[([^\]]+)\](?:\{([^}]*)\})?/g,(m,kind,ref,label)=>{
    const found=items.find(i=>getItemId(i)===ref.split(".").pop());
    return label||found?.name||m;
  });
  return out;
}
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
  const list=(t,f=x=>x)=>[...(t?.value||[]).map(f),t?.custom].filter(Boolean).join(', ');
  c.vuln=list(tr.dv); c.resist=list(tr.dr); c.immune=list(tr.di); c.cimmune=list(tr.ci); c.languages=list(tr.languages,v=>LANGUAGE_NAMES[String(v).toLowerCase()]||cap(v));

  const own=items.filter(i=>!i.flags?.dnd5e?.cachedFor);
  own.filter(i=>['feat','weapon'].includes(i.type)).forEach(i=>{
    const y=i.system, act=Object.values(y.activities||{})[0]?.activation?.type||y.activation?.type;
    const sec=i.flags?.['foundry-character-converter']?.section||({action:'actions',bonus:'bonus',reaction:'reactions',legendary:'legendary',lair:'lair',regional:'regional',trait:'traits',feature:'features'}[act]||(i.type==='weapon'?'actions':'traits'));
    const r=y.uses?.recovery?.[0]; let name=i.name;
    if(r?.period==='recharge') name+=` (Recharge ${r.formula<6?r.formula+'–6':6})`;
    else if(r?.period==='day'&&y.uses.max) name+=` (${y.uses.max}/Day)`;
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
  c.cr=String(c.cr).match(/[\d/]+/)?.[0]||'0';\n  const immunityParts=String(c.immune||'').split(/[;,]/).map(x=>x.trim()).filter(Boolean), conditions=new Set(['blinded','charmed','deafened','exhaustion','frightened','grappled','incapacitated','invisible','paralyzed','petrified','poisoned','prone','restrained','stunned','unconscious']);\n  const conditionParts=immunityParts.filter(x=>conditions.has(x.toLowerCase())), damageParts=immunityParts.filter(x=>!conditions.has(x.toLowerCase()));\n  if(conditionParts.length){c.immune=damageParts.join(', ');c.cimmune=[c.cimmune,...conditionParts].filter(Boolean).join(', ');}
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
