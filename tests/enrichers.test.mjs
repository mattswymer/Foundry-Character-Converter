import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { resolveEnrichers, fromFoundry, fromText, from5e, toFoundry, to5e, toText, toMarkdown, toBrewery, captureDerived, recalculateDerived, blank } from "../core.js";

class TestDOMParser {
  parseFromString(html) {
    const text = String(html ?? "")
      .replace(/<br\s*\/?\s*>/gi, "\n")
      .replace(/<\/(?:p|div|li|h[1-6])>/gi, "\n")
      .replace(/<[^>]*>/g, "")
      .replace(/&amp;/g, "&")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">");
    return { querySelectorAll: () => [], body: { textContent: text } };
  }
}
globalThis.DOMParser = TestDOMParser;

const actor = {
  _id: "actor-test",
  name: "Guinevere Crewe",
  type: "npc",
  system: {
    details: { cr: 10, type: { value: "humanoid" }, alignment: "neutral" },
    attributes: {
      spellcasting: "cha",
      hp: { value: 89, max: 130 },
      movement: { speeds: { walk: 30 } }
    },
    abilities: {
      str: { value: 8, mod: null, proficient: 0 },
      dex: { value: 16, mod: null, proficient: 1 },
      con: { value: 14, mod: null, proficient: 0 },
      int: { value: 11, mod: null, proficient: 0 },
      wis: { value: 17, mod: null, proficient: 0 },
      cha: { value: 20, mod: null, proficient: 1 }
    },
    traits: {
      size: "med",
      dv: { value: [] }, dr: { value: [] }, di: { value: [] }, ci: { value: [] },
      languages: { value: ["common"] }
    },
    spells: { spell1: { value: 0, max: 3 } }
  },
  items: []
};

const shortbow = {
  _id: "bow", name: "Shortbow", type: "weapon",
  system: {
    type: { value: "simpleR" },
    range: { value: 80, long: 320, units: "ft" },
    damage: { base: { number: 1, denomination: 6, types: ["piercing"] } },
    activities: {
      attack: {
        _id: "attack", type: "attack",
        attack: { ability: "", type: { value: "ranged", classification: "weapon" } },
        range: { value: "80", units: "ft" },
        target: { affects: { count: "1" } },
        damage: { includeBase: true, parts: [] }
      }
    },
    description: { value: "[[/attack extended]]. [[/damage extended]]." }
  }
};
const mace = {
  _id: "mace", name: "Mace", type: "weapon",
  system: {
    type: { value: "simpleM" }, properties: [],
    range: { reach: 5, units: "ft" },
    damage: { base: { number: 2, denomination: 6, bonus: "", types: ["bludgeoning"] }, versatile: { number: 2, denomination: 8, bonus: "", types: ["bludgeoning"] } },
    activities: {
      attack: {
        _id: "attack", type: "attack",
        attack: { ability: "str", type: { value: "melee", classification: "weapon" } },
        range: { value: 5, units: "ft" },
        target: { affects: { count: "1" } },
        damage: { includeBase: true, parts: [] }
      }
    },
    description: { value: "[[/attack extended]]. [[/damage extended]]." }
  }
};
const shortsword = {
  _id: "shortsword", name: "Shortsword", type: "weapon",
  system: {
    type: { value: "simpleM" }, properties: ["fin", "lgt"],
    range: { reach: 5, units: "ft" },
    damage: { base: { number: 1, denomination: 6, types: ["piercing"] } },
    activities: {
      attack: {
        _id: "attack", type: "attack",
        attack: { ability: "", type: { value: "melee", classification: "weapon" } },
        range: { value: 5, units: "ft" },
        target: { affects: { count: "1" } },
        damage: { includeBase: true, parts: [] }
      }
    },
    description: { value: "[[/attack extended]]. [[/damage extended]]." }
  }
};
const healingFeature = {
  _id: "healing", name: "Healing", type: "feat",
  system: {
    type: { value: "monster" },
    activities: {
      heal: { _id: "heal", type: "heal", healing: { parts: [{ number: 2, denomination: 8, types: ["healing"] }] } }
    },
    description: { value: "[[/heal extended]]" }
  }
};
const taunt = {
  _id: "taunt", name: "Taunt", type: "feat",
  system: {
    type: { value: "monster" },
    activities: {
      save: { _id: "save", type: "save", save: { ability: ["cha"], dc: { formula: "18" } }, range: { value: "30", units: "ft" }, target: { affects: { count: "1", type: "creature" }, template: { size: "10", type: "sphere", units: "ft" } } }
    },
    description: {
      value: "[[lookup @name]] requires a [[/save cha dc=@abilities.cha.dc format=long]]."
    }
  }
};
const mantle = {
  _id: "mantle", name: "Mantle Of Majesty", type: "feat",
  system: {
    type: { value: "monster" },
    description: { value: "[[lookup @name]] casts [[/item Compendium.dnd5e.spells.Item.command-id]]." },
    activities: {
      cast: {
        _id: "cast", type: "cast", name: "Command",
        spell: { uuid: "Compendium.dnd5e.spells.Item.command-id", level: 1 },
        uses: { max: "1", spent: 0, recovery: [{ period: "day" }] }
      }
    }
  }
};
const cachedCommand = {
  _id: "cached-command", name: "Command", type: "spell",
  flags: { dnd5e: { cachedFor: ".Item.mantle.Activity.cast" } },
  system: { level: 1, method: "spell", uses: { max: "" } }
};
const innateCommand = {
  _id: "innate-command", name: "Command", type: "spell",
  system: { level: 1, method: "innate", uses: { max: "3", spent: 1, recovery: [{ period: "day" }] } }
};
const charmPerson = {
  _id: "charm", name: "Charm Person", type: "spell",
  system: { level: 1, method: "innate", uses: { max: "", recovery: [] } }
};
const spellcasting = {
  _id: "spellcasting", name: "Spellcasting", type: "feat",
  system: { type: { value: "monster" }, description: { value: "<p>[[/spellcasting]]</p>" }, activities: {} }
};
const unknown = {
  _id: "unknown", name: "Unmapped Feature", type: "feat",
  system: { type: { value: "monster" }, description: { value: "Unknown: [[/not-a-real-enricher]]." }, activities: {} }
};
actor.items.push(shortbow, mace, shortsword, healingFeature, taunt, mantle, cachedCommand, innateCommand, charmPerson, spellcasting, unknown);

test("weapon activity enrichers calculate attack, range, and base damage", async () => {
  assert.equal(
    resolveEnrichers(shortbow.system.description.value, actor, shortbow),
    "Ranged Weapon Attack: +7 to hit, range 80/320 ft, one target. Hit: 6 (1d6 + 3) piercing damage."
  );
});

test("weapon damage uses the correct ability modifier", async () => {
  assert.equal(
    resolveEnrichers(mace.system.description.value, actor, mace),
    "Melee Weapon Attack: +3 to hit, reach 5 ft, one target. Hit: 6 (2d6 - 1) bludgeoning damage."
  );
  assert.equal(
    resolveEnrichers(shortsword.system.description.value, actor, shortsword),
    "Melee Weapon Attack: +7 to hit, reach 5 ft, one target. Hit: 6 (1d6 + 3) piercing damage."
  );
  assert.equal(
    resolveEnrichers("[[/damage twoHanded extended]]", actor, mace),
    "Hit: 8 (2d8 - 1) bludgeoning damage"
  );
  assert.equal(
    resolveEnrichers("[[/attack extended rules=2024]]", actor, shortbow),
    "Ranged Attack Roll: +7, range 80/320 ft"
  );
  assert.equal(
    resolveEnrichers("[[/attack extended attackMode=thrown]]", actor, shortsword),
    "Ranged Weapon Attack: +7 to hit, range 5 ft, one target"
  );
});

test("combined melee-or-ranged attacks and multiple damage parts resolve", async () => {
  const arcaneBurst = {
    _id: "arcane-burst", name: "Arcane Burst", type: "feat",
    system: {
      range: { reach: 5, value: 150, units: "ft" },
      activities: {
        burst: {
          _id: "burst", type: "attack",
          attack: { ability: "spellcasting", bonus: 1, type: { value: "melee", classification: "spell" } },
          target: { affects: { count: "1" } },
          damage: { includeBase: false, parts: [{ formula: "4d10 + 5", types: ["force"] }] }
        }
      },
      description: { value: "[[/attack extended rules=2024]]. [[/damage extended average]]" }
    }
  };
  assert.equal(resolveEnrichers(arcaneBurst.system.description.value, actor, arcaneBurst),
    "Melee or Ranged Attack Roll: +10, reach 5 ft or range 150 ft. Hit: 27 (4d10 + 5) force damage");

  const longbow = {
    _id: "longbow", name: "Longbow", type: "weapon",
    system: {
      type: { value: "martialR" },
      range: { value: 150, long: 600, units: "ft" },
      damage: { base: { number: 1, denomination: 8, types: ["piercing"] } },
      activities: {
        shot: {
          _id: "shot", type: "attack",
          attack: { ability: "dex", type: { value: "ranged", classification: "weapon" } },
          range: { value: 150, units: "ft" },
          target: { affects: { count: "1" } },
          damage: { includeBase: true, parts: [{ formula: "3d8", types: ["poison"] }] }
        }
      },
      description: { value: "[[/attack extended]]. [[/damage extended average]]" }
    }
  };
  assert.equal(resolveEnrichers(longbow.system.description.value, actor, longbow),
    "Ranged Weapon Attack: +7 to hit, range 150/600 ft, one target. Hit: 7 (1d8 + 3) piercing plus 13 (3d8) poison damage");
});

test("healing activity enrichers become readable healing text", async () => {
  assert.equal(
    resolveEnrichers(healingFeature.system.description.value, actor, healingFeature),
    "Healing: 9 (2d8) healing"
  );
});

test("inline formulas resolve roll data and averages", async () => {
  assert.equal(
    resolveEnrichers("[[/damage formula=\"2d6 + @mod\" type=bludgeoning average=true format=long]]", actor, mace),
    "6 (2d6 - 1) bludgeoning damage"
  );
  assert.equal(
    resolveEnrichers("[[/damage 1d6 bludgeoning & 1d4 fire average]]", actor, mace),
    "3 (1d6) bludgeoning plus 2 (1d4) fire"
  );
});

test("save and activity lookup enrichers use exported actor data", async () => {
  assert.equal(
    resolveEnrichers(taunt.system.description.value, actor, taunt),
    "Guinevere Crewe requires a DC 17 Charisma saving throw."
  );
  assert.equal(
    resolveEnrichers("[[/save activity=save format=long]]", actor, taunt),
    "DC 18 Charisma saving throw"
  );
  assert.equal(
    resolveEnrichers("[[lookup @save.dc.value activity=save]]", actor, taunt),
    "18"
  );
  assert.equal(
    resolveEnrichers("[[lookup @labels.description.range activity=save]]", actor, taunt),
    "30 feet"
  );
  assert.equal(
    resolveEnrichers("[[lookup @labels.description.affects activity=save]]", actor, taunt),
    "each creature"
  );
  assert.equal(
    resolveEnrichers("[[lookup @labels.description.template activity=save]]", actor, taunt),
    "10-foot-radius Sphere"
  );
  assert.equal(
    resolveEnrichers("[[/skill skill=perception dc=15 passive=true format=long]]", actor, taunt),
    "passive Wisdom (Perception) score of 15 or higher"
  );
  assert.equal(
    resolveEnrichers("[[/save cha dc=\"8 + @prof\" format=long]]", actor, taunt),
    "DC 12 Charisma saving throw"
  );
  assert.equal(
    resolveEnrichers("[[/tool ability=dex tool=thief format=long]]", actor, taunt),
    "Dexterity (Thieves' Tools) check"
  );
  assert.equal(
    resolveEnrichers("[[/check skill=acr tool=thief dc=15 format=long rules=2024]]", actor, taunt),
    "DC 15 Dexterity (Acrobatics) check using Thieves' Tools"
  );
  assert.equal(
    resolveEnrichers("[[/check skill=acr tool=thief dc=15 format=long rules=2014]]", actor, taunt),
    "DC 15 Dexterity (Acrobatics) check"
  );
  assert.equal(
    resolveEnrichers("[[/tool tool=thief format=long]]", actor, taunt),
    "Dexterity (Thieves' Tools) check"
  );
  assert.equal(
    resolveEnrichers("[[/tool vehicle=water format=long]]", actor, taunt),
    "Wisdom (Water Vehicles) check"
  );
});

test("lookup resolves derived skill totals and passive scores", async () => {
  const skillActor = {
    ...actor,
    system: {
      ...actor.system,
      skills: { prc: { value: 1, ability: "wis", bonuses: { passive: 2 } } }
    }
  };
  assert.equal(resolveEnrichers("[[lookup @skills.prc.total]]", skillActor, null), "7");
  assert.equal(resolveEnrichers("[[lookup @skills.prc.passive]]", skillActor, null), "19");
});

test("item, reference, language, and roll enrichers become readable text", async () => {
  assert.equal(resolveEnrichers(mantle.system.description.value, actor, mantle), "Guinevere Crewe casts Command.");
  assert.equal(
    resolveEnrichers("&Reference[condition=charmed apply=false], &Reference[rule=\"Difficult Terrain\"], [[language deep]]", actor, mantle),
    "Charmed, Difficult Terrain, Deep Speech"
  );
  assert.equal(resolveEnrichers("[[/attack +5]]", actor, null), "+5");
  assert.equal(resolveEnrichers("[[/attack formula=\"@prof + 1\"]]", actor, null).trim(), "+5");
});

test("spellcasting enricher groups slot, innate, and linked activity spells", async () => {
  const result = resolveEnrichers("[[/spellcasting]]", actor, spellcasting);
  assert.match(result, /spell save DC 17, \+9 to hit/);
  assert.doesNotMatch(result, /Command \(\d+\)/);
  assert.match(result, /At Will: Charm Person/);
  assert.match(result, /3\/Day: Command/);
});

test("Foundry import resolves supported enrichers and warns about unknown ones", async () => {
  const creature = fromFoundry(actor);
  assert.equal(creature.actions.find(x => x.name === "Shortbow").text,
    "Ranged Weapon Attack: +7 to hit, range 80/320 ft, one target. Hit: 6 (1d6 + 3) piercing damage.");
  assert.match(creature.traits.find(x => x.name === "Spellcasting").text, /spell save DC 17/);
  assert.ok(creature.warnings.some(w => w.includes("[[/not-a-real-enricher]]")));
});

test("default damage output includes average values and inline roll formulas resolve", async () => {
  const favian = {
    ...actor,
    name: "Favian",
    system: {
      ...actor.system,
      details: { ...actor.system.details, cr: 5 },
      abilities: { ...actor.system.abilities, str: { value: 10, mod: null, proficient: 0 }, cha: { value: 16, mod: null, proficient: 0 } }
    }
  };
  assert.equal(resolveEnrichers("[[5*@details.cr]]", favian, null), "25");
  assert.equal(resolveEnrichers("For 1 minute, Favian adds +[[@abilities.cha.mod]] to attack rolls.", favian, null),
    "For 1 minute, Favian adds +3 to attack rolls.");
  const weapon = {
    _id: "favian-weapon", name: "Weapon", type: "weapon",
    system: {
      type: { value: "simpleM" }, range: { reach: 5, units: "ft" },
      damage: { base: { number: 2, denomination: 8, bonus: "+2", types: ["piercing"] } },
      activities: { attack: { _id: "attack", type: "attack",
        attack: { ability: "str", type: { value: "melee", classification: "weapon" } },
        range: { value: 5, units: "ft" }, target: { affects: { count: "1" } },
        damage: { includeBase: true, parts: [] } } },
      description: { value: "[[/attack extended]]. [[/damage extended]]" }
    }
  };
  favian.items = [weapon];
  assert.match(resolveEnrichers(weapon.system.description.value, favian, weapon), /Hit: 11 \(2d8 \+ 2\) piercing damage/);
});

test("Foundry round-trip preserves feature sections and exact skill modifiers", async () => {
  const source = blank();
  source.name = "Round Trip";
  source.cr = "5";
  source.abil.wis = 16;
  source.features = [{ name: "Feature Entry", text: "Feature text." }];
  source.lair = [{ name: "Lair Action", text: "Lair text." }];
  source.regional = [{ name: "Regional Effect", text: "Regional text." }];
  source.actions = [{ name: "Attack", text: "Attack text." }];
  source.skills = "Perception +10";
  const restored = fromFoundry(await toFoundry(source));
  assert.equal(restored.features[0].name, "Feature Entry");
  assert.equal(restored.lair[0].name, "Lair Action");
  assert.equal(restored.regional[0].name, "Regional Effect");
  assert.equal(restored.actions[0].name, "Attack");
  assert.equal(restored.skills, "Perception +10");
});

test("text import keeps names containing 'from' and wrapped Prone text in the same entry", async () => {
  const creature = fromText([
    "Test Creature",
    "Medium humanoid, neutral",
    "Armor Class 12",
    "Hit Points 10 (2d8)",
    "Speed 30 ft.",
    "Challenge 1 (200 XP)",
    "Traits",
    "Touch from Beyond. The target gains an unusual benefit.",
    "Prone. The target falls to the ground."
  ].join(String.fromCharCode(10)));
  assert.equal(creature.traits.length, 1);
  assert.equal(creature.traits[0].name, "Touch from Beyond");
  assert.match(creature.traits[0].text, /Prone\. The target falls to the ground\./);
});

test("text import separates damage and condition immunities", async () => {
  const creature = fromText([
    "Test Creature",
    "Medium humanoid, neutral",
    "Armor Class 12",
    "Hit Points 10",
    "Speed 30 ft.",
    "Immunities Poison; Poisoned"
  ].join("\n"));
  assert.equal(creature.immune, "Poison");
  assert.equal(creature.cimmune, "Poisoned");
});

test("5eTools 2024 action tags resolve saves and use 2024 attack wording", async () => {
  const creature = from5e({ monster: [{
    name: "2024 Test",
    source: "XMM",
    size: ["M"],
    type: "humanoid",
    ac: [15],
    hp: { average: 30, formula: "4d8 + 12" },
    speed: { walk: 30 },
    str: 12, dex: 14, con: 16, int: 10, wis: 12, cha: 10,
    action: [{
      name: "Arcane Strike",
      entries: ["The target makes a {@actSave dex} or suffers the effect. {@actSaveFail} The creature takes damage.", "{@atk mw} {@hit +7} to hit."]
    }]
  }] });
  const text = creature.actions[0].text;
  assert.match(text, /Dexterity saving throw/);
  assert.match(text, /Failure:/);
  assert.match(text, /Melee Attack Roll:/);
  assert.doesNotMatch(text, /\{@actSave|\{@atk/);
});

test("Foundry custom language values are expanded through the language lookup", async () => {
  const languageActor = structuredClone(actor);
  languageActor.system.traits.languages = { value: [], custom: "deep, cant" };
  const creature = fromFoundry(languageActor);
  assert.equal(creature.languages, "Deep Speech, Thieves' Cant");
});

test("Foundry import does not duplicate an existing recharge or per-day suffix", async () => {
  const featureActor = structuredClone(actor);
  featureActor.items = [{
    _id: "daily-feature", name: "Channel Divinity (3/Day)", type: "feat",
    system: {
      uses: { max: "3", recovery: [{ period: "day" }] },
      description: { value: "A divine feature." }
    }
  }];
  assert.equal(fromFoundry(featureActor).traits[0].name, "Channel Divinity (3/Day)");
  featureActor.items[0].name = "Arcane Pulse (Recharge 5–6)";
  featureActor.items[0].system.uses = { recovery: [{ period: "recharge", formula: 5 }] };
  assert.equal(fromFoundry(featureActor).traits[0].name, "Arcane Pulse (Recharge 5–6)");
});

test("legendary action intro survives Foundry and 5eTools round-trips", async () => {
  const source = blank();
  source.name = "Ancient Wyrm";
  source.legendaryIntro = "Ancient Wyrm can take 2 legendary actions.";
  source.legendary = [{ name: "Wing Attack", text: "The wyrm beats its wings." }];
  const foundry = fromFoundry(await toFoundry(source));
  assert.equal(foundry.legendaryIntro, source.legendaryIntro);
  const fiveETools = from5e(to5e(source));
  assert.equal(fiveETools.legendaryIntro, source.legendaryIntro);
  assert.match(toText(source), /Ancient Wyrm can take 2 legendary actions/);
  assert.match(toMarkdown(source), /Ancient Wyrm can take 2 legendary actions/);
});

test("Homebrewery monster statblocks import as text instead of JSON", async () => {
  const source = String.raw`{{monster,frame
## Devouring Nougat Sphinx of the Sock Drawer
*Stupidly vast annoyance, unoriginal neutral*
___
**Armor Class** :: 16 (chain mail, shield)
**Hit Points**  :: 140 (1d4 + 5)
**Speed**       :: 18 ft.
___
|  STR  |  DEX  |  CON  |  INT  |  WIS  |  CHA  |
|:-----:|:-----:|:-----:|:-----:|:-----:|:-----:|
|6 (-2)|17 (+4)|14 (+2)|15 (+3)|18 (+4)|6 (-2)|
___
**Condition Immunities** :: weak-kneed, drunk, groovy
**Senses** :: darkvision 60 ft., passive Perception 10
**Languages** :: Gibberish
**Challenge** :: 8 (7154 XP)
___
***Fowl Appearance.*** While motionless, it looks like a chicken.
### Actions
***Bulldog Rake.*** *Melee Weapon Attack:* +4 to hit, reach 5 ft., one target. *Hit:* 5 (1d6 + 2)
}}`;
  const creature = fromText(source);
  assert.equal(creature.name, "Devouring Nougat Sphinx of the Sock Drawer");
  assert.equal(creature.ac, 16);
  assert.equal(creature.hp, 140);
  assert.equal(creature.cr, "8");
  assert.equal(creature.traits[0].name, "Fowl Appearance");
  assert.equal(creature.actions[0].name, "Bulldog Rake");
});


test("Foundry export creates linked attack and damage activities with average damage", async () => {
  const source=blank();
  source.name="Activity Test";
  source.actions=[{name:"Claw",text:"Melee Weapon Attack: +5 to hit, reach 5 ft., one target. Hit: 11 (2d8 + 2) piercing damage."}];
  const exported=await toFoundry(source);
  const item=exported.items.find(x=>x.name==="Claw");
  const activity=Object.values(item.system.activities)[0];
  assert.equal(activity.type,"attack");
  assert.equal(activity.attack.bonus,"5");
  assert.equal(activity.attack.flat,true);
  assert.equal(item.type,"weapon");
  assert.equal(item.system.damage.base.number,2);
  assert.equal(item.system.damage.base.denomination,8);
  assert.equal(item.system.damage.base.bonus,"2");
  assert.equal(activity.damage.includeBase,true);
  assert.match(item.system.description.value,/\[\[\/attack extended\]\]/);
  assert.match(item.system.description.value,/\[\[\/damage extended\]\]/);
  const modernExport=await toFoundry(source,"24");
  const modernDescription=modernExport.items.find(x=>x.name==="Claw").system.description.value;
  assert.match(modernDescription,/\[\[\/attack extended\]\]/);
  assert.doesNotMatch(modernDescription,/rules=2024|activity=/);
  const restored=fromFoundry(exported);
  assert.match(restored.actions[0].text,/Melee Weapon Attack: \+5 to hit, reach 5 ft, one target/);
  assert.match(restored.actions[0].text,/Hit: 11 \(2d8 \+ 2\) piercing damage/);
});

test("Foundry export creates save activities and keeps damage linked", async () => {
  const source=blank();
  source.actions=[{name:"Fire Burst",text:"Each creature must make a DC 15 Dexterity saving throw. Failure: 10 (3d6) fire damage."}];
  const exported=await toFoundry(source),item=exported.items.find(x=>x.name==="Fire Burst");
  const activity=Object.values(item.system.activities)[0];
  assert.equal(activity.type,"save");
  assert.deepEqual(activity.save.ability,["dex"]);
  assert.equal(activity.save.dc.formula,"15");
  assert.equal(activity.damage.parts[0].custom.formula,"3d6");
  assert.match(item.system.description.value,/\[\[\/save format=long\]\]/);
  assert.match(item.system.description.value,/\[\[\/damage extended\]\]/);
});

test("Foundry export preserves gear, initiative, and structured senses", async () => {
  const source=blank();
  source.gear="Longsword, Shield";
  source.initiative="+3";
  source.senses="darkvision 60 ft., blindsight 30 ft., passive Perception 14";
  const exported=await toFoundry(source);
  assert.deepEqual(exported.items.filter(x=>x.type==="loot").map(x=>x.name),[]);
  const longsword=exported.items.find(x=>x.name==="Longsword");
  const shield=exported.items.find(x=>x.name==="Shield");
  assert.equal(longsword.type,"weapon");
  assert.equal(longsword.flags.core.sourceId.startsWith("Compendium.dnd5e.items.Item."),true);
  assert.equal(shield.type,"equipment");
  assert.equal(shield.system.type.value,"shield");
  assert.equal(shield.flags.core.sourceId.startsWith("Compendium.dnd5e.items.Item."),true);
  assert.equal(exported.system.attributes.init.roll.bonus,"+3");
  assert.equal(exported.system.attributes.senses.ranges.darkvision,60);
  assert.equal(exported.system.attributes.senses.ranges.blindsight,30);
  const restored=fromFoundry(exported);
  assert.equal(restored.gear,"Longsword, Shield");
  assert.equal(restored.initiative,"+3");
});

test("Foundry skill bonuses with whitespace around the sign are numeric", async () => {
  const skillActor=structuredClone(actor);
  skillActor.system.skills={prc:{value:1,ability:"wis",bonuses:{check:"+ 2"}}};
  assert.equal(fromFoundry(skillActor).skills,"Perception +9");
});

test("award enrichers resolve currency and XP amounts", async () => {
  assert.equal(resolveEnrichers("[[/award 50gp 50xp]]",actor,null),"50 (G), 50 XP [Award]");
  assert.equal(resolveEnrichers("[[/award 100gp each]]{Give gold}",actor,null),"100 (G) each [Give gold]");
});

test("5eTools action success, trigger, and response tags are normalized", async () => {
  const creature=from5e({monster:[{name:"Tag Test",size:["M"],type:"humanoid",ac:[12],hp:{average:10},speed:{walk:30},str:10,dex:10,con:10,int:10,wis:10,cha:10,
    action:[{name:"Test",entries:["{@actTrigger} The creature moves. {@actSaveSuccess} It succeeds. {@actResponse} It reacts."]}]}]});
  assert.equal(creature.actions[0].text,"Trigger: The creature moves. Success: It succeeds. Response: It reacts.");
});

test("text importer preserves connectors, wrapped conditions, metadata continuations, description, gear, and initiative", async () => {
  const creature=fromText([
    "Monster Manual",
    "Clockwork Guardian",
    "Medium construct, unaligned",
    "Armor Class 17",
    "Hit Points 45 (6d8 + 18)",
    "Speed 30 ft.",
    "Initiative +2",
    "Resistances bludgeoning, piercing, and slashing",
    "from nonmagical attacks",
    "Senses darkvision 60 ft.",
    "passive Perception 12",
    "Gear longsword, shield",
    "Challenge 3 (700 XP)",
    "Traits",
    "Voice with No Body. The guardian speaks.",
    "Blinded. The target cannot see.",
    "Restrained. The target cannot move.",
    "Unconscious. The target is incapacitated.",
    "Guard in the Shadows. The guardian hides.",
    "Call for Help. The guardian signals an ally.",
    "Actions",
    "Strike into the Void. The guardian attacks.",
    "Description",
    "This is the trailing lore paragraph."
  ].join("\n"));
  assert.equal(creature.name,"Clockwork Guardian");
  assert.equal(creature.resist,"bludgeoning, piercing, and slashing from nonmagical attacks");
  assert.equal(creature.senses,"darkvision 60 ft. passive Perception 12");
  assert.equal(creature.initiative,"+2");
  assert.equal(creature.gear,"longsword, shield");
  assert.equal(creature.traits[0].name,"Voice with No Body");
  assert.ok(creature.traits[0].text.includes("Blinded. The target cannot see."));
  assert.ok(creature.traits[0].text.includes("Restrained. The target cannot move."));
  assert.ok(creature.traits[0].text.includes("Unconscious. The target is incapacitated."));
  assert.equal(creature.traits[1].name,"Guard in the Shadows");
  assert.equal(creature.traits[2].name,"Call for Help");
  assert.equal(creature.actions[0].name,"Strike into the Void");
  assert.match(creature.notes,/trailing lore paragraph/);
});

test("legendary intro is emitted once and re-imports separately from legendary actions", async () => {
  const source=blank();
  source.name="Old Dragon";
  source.legendaryIntro="The dragon can take 2 legendary actions.";
  source.traits=[{name:"Frightful Presence",text:"A frightening aura."}];
  source.legendary=[{name:"Tail Attack",text:"The dragon attacks."}];
  for(const output of [toText(source),toMarkdown(source),toBrewery(source)]){
    assert.equal(output.split(source.legendaryIntro).length-1,1);
  }
  const restored=fromText(toBrewery(source));
  assert.equal(restored.legendaryIntro,source.legendaryIntro);
  assert.equal(restored.traits[0].name,"Frightful Presence");
  assert.equal(restored.legendary[0].name,"Tail Attack");
});

test("ability and CR changes recalculate derived skills and attack activities", async () => {
  const source=blank();
  source.cr="3";
  source.abil.str=16;
  source.abil.wis=14;
  source.skills="Perception +4";
  source.actions=[{name:"Claw",text:"Melee Weapon Attack: +5 to hit, reach 5 ft., one target. Hit: 7 (1d8 + 3) slashing damage."}];
  captureDerived(source);
  source.cr="7";
  source.abil.str=18;
  source.abil.wis=16;
  recalculateDerived(source);
  assert.equal(source.skills,"Perception +6");
  assert.match(source.senses,/passive Perception 16/);
  assert.match(source.actions[0].text,/Attack: \+7 to hit/);
  const exported=await toFoundry(source),activity=Object.values(exported.items.find(x=>x.name==="Claw").system.activities)[0];
  assert.equal(activity.attack.flat,false);
  assert.equal(activity.attack.bonus,"");
});

test("Foundry export adds applicable item, language, lookup, and condition enrichers", async () => {
  const source=blank();
  source.name="Enricher Beast";
  source.gear="Longsword";
  source.languages="Deep Speech";
  source.actions=[{name:"Bite",text:"Melee Weapon Attack: +4 to hit, reach 5 ft., one target. Hit: 5 (1d6 + 2) piercing damage."}];
  source.traits=[{name:"Speech",text:"Enricher Beast speaks Deep Speech and uses its Bite against blinded targets and deals fire damage."}];
  const exported=await toFoundry(source);
  const item=exported.items.find(x=>x.name==="Speech");
  assert.match(item.system.description.value,/\[\[lookup @name\]\]/);
  assert.match(item.system.description.value,/\[\[language deep\]\]/);
  assert.match(item.system.description.value,/\[\[\/item Bite\]\]/);
  assert.match(item.system.description.value,/&Reference\[condition=blinded apply=false\]/);
  assert.match(item.system.description.value,/&Reference\[damage=fire\]/);
  const restored=fromFoundry(exported);
  assert.match(restored.traits[0].text,/Enricher Beast speaks Deep Speech/);
  assert.doesNotMatch(restored.traits[0].text,/\[\[|Reference\[/);
});

test("spellcasting text shows maximum available slots rather than remaining slots", async () => {
  const slotActor=structuredClone(actor);
  slotActor.items.push({_id:"slot-spell",name:"Shield",type:"spell",system:{level:1,method:"spell"}});
  const result=resolveEnrichers("[[/spellcasting]]",slotActor,spellcasting);
  assert.match(result,/3 slots/);
  assert.doesNotMatch(result,/0\/3 slots/);
});

test("Foundry ranged attack export retains long range", async () => {
  const source=blank();
  source.actions=[{name:"Longbow",text:"Ranged Weapon Attack: +6 to hit, range 150/600 ft., one target. Hit: 8 (1d8 + 4) piercing damage."}];
  const exported=await toFoundry(source);
  const item=exported.items.find(x=>x.name==="Longbow");
  assert.equal(item.system.range.value,150);
  assert.equal(item.system.range.long,600);
  const restored=fromFoundry(exported);
  assert.match(restored.actions[0].text,/range 150\/600 ft/);
});

test("Foundry export creates check and healing activities", async () => {
  const source=blank();
  source.actions=[
    {name:"Trip",text:"The target must succeed on a DC 14 Strength (Athletics) check or fall prone."},
    {name:"Mend",text:"The creature regains 7 (2d6) hit points."}
  ];
  const exported=await toFoundry(source);
  const checkItem=exported.items.find(x=>x.name==="Trip");
  const checkActivity=Object.values(checkItem.system.activities)[0];
  assert.equal(checkActivity.type,"check");
  assert.equal(checkActivity.check.ability,"str");
  assert.deepEqual(checkActivity.check.associated,["ath"]);
  const healItem=exported.items.find(x=>x.name==="Mend");
  const healActivity=Object.values(healItem.system.activities)[0];
  assert.equal(healActivity.type,"heal");
  assert.equal(healActivity.healing.custom.formula,"2d6");
  assert.deepEqual(healActivity.healing.types,["healing"]);
  const restored=fromFoundry(exported);
  assert.match(restored.actions.find(x=>x.name==="Mend").text,/Healing: 7 \(2d6\) healing/);
});

test("Foundry export creates a standalone damage activity when no attack roll is stated", async () => {
  const source=blank();
  source.actions=[{name:"Hazard",text:"Hit: 8 (2d6 + 1) fire damage."}];
  const exported=await toFoundry(source),item=exported.items.find(x=>x.name==="Hazard");
  const activity=Object.values(item.system.activities)[0];
  assert.equal(activity.type,"damage");
  assert.equal(activity.damage.parts[0].custom.formula,"2d6 + 1");
  assert.match(item.system.description.value,/\[\[\/damage extended\]\]/);
});

test("Homebrewery backslash line continuations import without JSON parsing", async () => {
  const source=[
    "{{monster,frame",
    "## Devouring Nougat Sphinx",
    "*Stupidly vast annoyance, unoriginal neutral*",
    "**Armor Class** :: 16 (chain mail, shield)",
    "**Hit Points** :: 140 (1d4 + 5)",
    "**Speed** :: 18 ft.",
    "**Challenge** :: 8 (7154 XP) {{bonus **Proficiency Bonus** +5}}",
    "***Fowl Appearance.*** While motionless, it looks like a chicken.",
    "### Actions",
    "***Bulldog Rake.*** *Melee Weapon Attack:* +4 to hit, reach 5 ft., one target. *Hit:* 5 (1d6 + 2) piercing damage.",
    "}}"
  ].join(String.fromCharCode(92,10));
  const creature=fromText(source);
  assert.equal(creature.name,"Devouring Nougat Sphinx");
  assert.equal(creature.ac,16);
  assert.equal(creature.hp,140);
  assert.equal(creature.cr,"8");
  assert.equal(creature.traits[0].name,"Fowl Appearance");
  assert.equal(creature.actions[0].name,"Bulldog Rake");
});

test("representative 2014, 2024, and PDF-copy fixtures import their distinct fields", async () => {
  const [legacyText,modernText,pdfText]=await Promise.all([
    readFile(new URL("./fixtures/2014-goblin.txt",import.meta.url),"utf8"),
    readFile(new URL("./fixtures/2024-goblin.txt",import.meta.url),"utf8"),
    readFile(new URL("./fixtures/pdf-copy.txt",import.meta.url),"utf8")
  ]);
  const legacy=fromText(legacyText),modern=fromText(modernText),pdf=fromText(pdfText);
  assert.equal(legacy.name,"Goblin");
  assert.equal(legacy.type,"humanoid (goblinoid)");
  assert.equal(legacy.actions.length,2);
  assert.equal(legacy.actions[1].name,"Shortbow");
  assert.equal(modern.name,"Goblin");
  assert.equal(modern.initiative,"+2");
  assert.equal(modern.gear,"Shortsword, Shortbow");
  assert.equal(modern.actions[0].name,"Shortsword");
  assert.equal(pdf.name,"Goblin");
  assert.equal(pdf.resist,"bludgeoning, piercing, and slashing from nonmagical attacks");
  assert.equal(pdf.senses,"darkvision 60 ft., passive Perception 9");
  assert.match(pdf.notes,/trailing paragraph/);
});

test("Foundry-style reach values using self units still create attack activities", async () => {
  const source=blank();
  source.actions=[{name:"Bite",text:"Melee Weapon Attack: +5 to hit, reach 5 self, one target. Hit: 5 (1d6 + 2) piercing damage."}];
  const exported=await toFoundry(source),item=exported.items.find(x=>x.name==="Bite");
  const activity=Object.values(item.system.activities)[0];
  assert.equal(activity.type,"attack");
  assert.equal(activity.range.units,"ft");
  assert.equal(item.system.range.reach,5);
});

test("Foundry creature biography includes a clickable XP award enricher", async () => {
  const source=blank();
  source.cr="3";
  source.notes="A short creature note.";
  const exported=await toFoundry(source);
  assert.match(exported.system.details.biography.value,/XP Award: \[\[\/award \d+xp\]\]/);
  const restored=fromFoundry(exported);
  assert.equal(restored.notes,"A short creature note.");
  const exportedAgain=await toFoundry(restored);
  assert.equal((exportedAgain.system.details.biography.value.match(/XP Award:/g)||[]).length,1);
});
