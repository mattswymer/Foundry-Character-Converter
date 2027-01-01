import { mod, sign, pb, cap } from './core.js';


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
export const ABILITY_NAMES={str:"Strength",strength:"Strength",dex:"Dexterity",dexterity:"Dexterity",con:"Constitution",constitution:"Constitution",int:"Intelligence",intelligence:"Intelligence",wis:"Wisdom",wisdom:"Wisdom",cha:"Charisma",charisma:"Charisma"};
const SKILL_NAMES={acr:["Acrobatics","dex"],ani:["Animal Handling","wis"],arc:["Arcana","int"],ath:["Athletics","str"],dec:["Deception","cha"],his:["History","int"],ins:["Insight","wis"],itm:["Intimidation","cha"],inv:["Investigation","int"],med:["Medicine","wis"],nat:["Nature","int"],prc:["Perception","wis"],prf:["Performance","cha"],per:["Persuasion","cha"],rel:["Religion","int"],slt:["Sleight of Hand","dex"],ste:["Stealth","dex"],sur:["Survival","wis"]};
const TOOL_NAMES={alchemist:"Alchemist's Supplies",bagpipes:"Bagpipes",brewer:"Brewer's Supplies",calligrapher:"Calligrapher's Supplies",card:"Playing Card Set",carpenter:"Carpenter's Tools",cartographer:"Cartographer's Tools",chess:"Chess Set",cobbler:"Cobbler's Tools",cook:"Cook's Utensils",dice:"Dice Set",disg:"Disguise Kit",drum:"Drum",dulcimer:"Dulcimer",flute:"Flute",forg:"Forgery Kit",glassblower:"Glassblower's Tools",herb:"Herbalism Kit",horn:"Horn",jeweler:"Jeweler's Tools",leatherworker:"Leatherworker's Tools",lute:"Lute",lyre:"Lyre",mason:"Mason's Tools",navg:"Navigator's Tools",painter:"Painter's Supplies",panflute:"Pan Flute",pois:"Poisoner's Kit",potter:"Potter's Tools",shawm:"Shawm",smith:"Smith's Tools",thief:"Thieves' Tools",tinker:"Tinker's Tools",viol:"Viol",weaver:"Weaver's Tools",woodcarver:"Woodcarver's Tools"};
const VEHICLE_NAMES={water:"Water Vehicles",land:"Land Vehicles",air:"Air Vehicles"};
const TOOL_ABILITIES={alchemist:"int",bagpipes:"cha",brewer:"int",calligrapher:"dex",card:"wis",carpenter:"str",cartographer:"wis",chess:"int",cobbler:"dex",cook:"wis",dice:"wis",disg:"cha",drum:"cha",dulcimer:"cha",flute:"cha",forg:"dex",glassblower:"int",herb:"wis",horn:"cha",jeweler:"int",leatherworker:"dex",lute:"cha",lyre:"cha",mason:"str",navg:"wis",painter:"wis",panflute:"cha",pois:"int",potter:"int",shawm:"cha",smith:"str",thief:"dex",tinker:"int",viol:"cha",weaver:"dex",woodcarver:"dex",water:"wis",land:"dex",air:"dex"};
export const LANGUAGE_NAMES={common:"Common",sign:"Common Sign Language",draconic:"Draconic",dwarvish:"Dwarvish",elvish:"Elvish",giant:"Giant",gnomish:"Gnomish",goblin:"Goblin",halfling:"Halfling",orc:"Orc",aarakocra:"Aarakocra",abyssal:"Abyssal",celestial:"Celestial",deep:"Deep Speech",druidic:"Druidic",gith:"Gith",gnoll:"Gnoll",infernal:"Infernal",primordial:"Primordial",aquan:"Aquan",auran:"Auran",ignan:"Ignan",terran:"Terran",sylvan:"Sylvan",cant:"Thieves' Cant",undercommon:"Undercommon"};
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
  const activityParts=activity?.damage?.parts?.length?activity.damage.parts:activity?.healing?.parts?.length?activity.healing.parts:activity?.healing?[activity.healing]:[];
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
export const spellcastingText=actor=>{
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
    const innate=profile.spells.some(s=>s.system?.method==="innate");
    const lines=[innate?"The "+(actor.name||"creature")+" can innately cast the following spells, using "+label+" as the spellcasting ability (spell save DC "+dc+", "+hit+" to hit):":"The "+(actor.name||"creature")+" casts one of the following spells, using "+label+" as the spellcasting ability (spell save DC "+dc+", "+hit+" to hit):"];
    for(const [level,names] of [...groups].sort((x,y)=>x[0]-y[0])){
      let slot="";
      if(level>0){
        const entries=slotSpells.filter(s=>Number(s.system?.level||0)===level);
        const pact=entries.some(s=>s.system?.method==="pact");
        const data=pact?actor.system?.spells?.pact:actor.system?.spells?.["spell"+level];
        const maximum=Number(data?.max);
        if(data&&(!pact||data.level==null||Number(data.level)===level)&&maximum>0)slot=" ("+maximum+" slots)";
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
const resolveAward=(raw,label)=>{
  const amounts=raw.match(/\d+(?:\.\d+)?(?:d\d+)?\s*(?:pp|gp|ep|sp|cp|xp)\b/gi)||[];
  if(!amounts.length)return label||"Award";
  const names={pp:"(P)",gp:"(G)",ep:"(E)",sp:"(S)",cp:"(C)",xp:"XP"};
  const values=amounts.map(value=>{const m=value.match(/^(.*?)(pp|gp|ep|sp|cp|xp)$/i);return m?m[1].trim()+" "+names[m[2].toLowerCase()]:value;});
  return values.join(", ")+(/\beach\b/i.test(raw)?" each":"")+" ["+(label||"Award")+"]";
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
  out=out.replace(/\[\[\/(attack|damage|heal|save|check|skill|tool|concentration|r|roll|item|award)\b([^\]]*)\]\](?:\{([^}]*)\})?/gi,(m,cmd,args,label)=>{
    const lower=cmd.toLowerCase();
    if(lower==="award")return resolveAward(args,label);
    if(label)return label;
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
