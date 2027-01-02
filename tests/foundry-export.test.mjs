import test from "node:test";
import assert from "node:assert/strict";
import { fromFoundry, fromText, toFoundry, resolveEnrichers, recalculateDerived } from "../core.js";

const boneKnight = `Bone Knight
Medium Humanoid (Any Race), Any Non-Good Alignment
Armor Class 20 (bonecraft armour)
Hit Points 84 (13d8 + 26)
Speed 30 ft.
STR
18 (+4)
DEX
13 (+1)
CON
14 (+2)
INT
12 (+1)
WIS
14 (+2)
CHA
16 (+3)
Saving Throws WIS +5, CHA +6
Skills Athletics +7, Deception +6, Intimidation +6
Damage Resistances Necrotic, Poison
Senses Passive Perception 12
Languages any one language (usually Common)
Challenge 5 (1,800 XP)
Proficiency Bonus +3

Traits
Commander of Bones. As a bonus action, the knight can target one skeleton or zombie it can see within 30 feet of it. The target must make a DC 14 Wisdom saving throw. On a failed save, the target must obey the knight's commands until the knight dies or until the knight releases it as a bonus action. The knight can command up to twelve undead at a time this way.

Master of the Pallid Banner. While within 60 feet of the knight, any undead ally of the knight has advantage on saving throws against any effect that turns undead.

Spellcasting. The knight is an 8th-level spellcaster. Its spellcasting ability is Charisma (spell save DC 14, +6 to hit with spell attacks). It has the following paladin spells prepared:
1st level (4 slots): command, compelled duel, hellish rebuke, wrathful smite
2nd level (3 slots): branding smite, crown of madness, darkness, find steed, magic weapon

Actions
Multiattack. The knight attacks twice with its Greatsword or Longbow.

Greatsword. Melee Weapon Attack: +7 to hit, reach 5 ft., one target. Hit: 11 (2d6 + 4) slashing damage.

Longbow. Ranged Weapon Attack: +4 to hit, range 150/600 ft., one target. Hit: 5 (1d8 + 1) piercing damage.`;

test("Bone Knight text parsing keeps ability scores out of Speed", async () => {
  const creature = fromText(boneKnight);
  assert.equal(creature.speed, "30 ft.");
  assert.deepEqual(creature.abil, {str:18,dex:13,con:14,int:12,wis:14,cha:16});
  assert.match(creature.saves, /WIS \+5/);
  assert.match(creature.skills, /Athletics \+7/);
  assert.equal(creature.cr, "5");
});

const cambion = [
  "Cambion",
  "Medium fiend (devil), lawful evil",
  "Armor Class 19 (scale mail, Fiendish Blessing)",
  "Hit Points 82 (11d8 + 33)",
  "Speed 30 ft., fly 60 ft.",
  "STR 18 (+4) DEX 18 (+4) CON 16 (+3) INT 14 (+2) WIS 12 (+1) CHA 16 (+3)",
  "Challenge 5 (1,800 XP)",
  "Traits",
  "Fiendish Blessing. The AC of the cambion includes its Charisma bonus.",
  "Actions",
  "Fiendish Charm. One humanoid must succeed on a DC 14 Wisdom saving throw or be charmed for 1 day.",
  "Spear. Melee or Ranged Weapon Attack: +7 to hit, reach 5 ft. or range 20/60 ft., one target. Hit: 7 (1d6 + 4) piercing damage, or 8 (1d8 + 4) piercing damage if used with two hands, plus 3 (1d6) fire damage."
].join("\n");

test("Foundry export uses official weapon and armor items, versatile damage, and armor-based AC", async () => {
  const actor = await toFoundry(fromText(cambion), "2014");
  const spear = actor.items.find(entry => entry.name === "Spear");
  const scaleMail = actor.items.find(entry => entry.name === "Scale Mail");

  assert.ok(spear);
  assert.equal(spear.type, "weapon");
  assert.equal(spear.flags.core.sourceId, "Compendium.dnd5e.items.Item.OG4nBBydvmfWYXIk");
  assert.equal(spear._stats.compendiumSource, spear.flags.core.sourceId);
  assert.equal(spear.img, "icons/weapons/polearms/spear-flared-green.webp");
  assert.equal(spear.system.type.value, "simpleM");
  assert.ok(spear.system.properties.includes("thr"));
  assert.ok(spear.system.properties.includes("ver"));
  assert.equal(spear.system.range.value, 20);
  assert.equal(spear.system.range.long, 60);
  assert.equal(spear.system.range.reach, 5);
  assert.equal(spear.system.damage.base.number, 1);
  assert.equal(spear.system.damage.base.denomination, 6);
  assert.equal(spear.system.damage.base.bonus, "@mod");
  assert.equal(spear.system.damage.versatile.number, 1);
  assert.equal(spear.system.damage.versatile.denomination, 8);
  assert.equal(spear.system.damage.versatile.bonus, "@mod");

  const fiendishCharm = actor.items.find(entry => entry.name === "Fiendish Charm");
  const charmActivity = Object.values(fiendishCharm.system.activities)[0];
  assert.equal(charmActivity.type, "save");
  assert.deepEqual(charmActivity.save.ability, ["wis"]);
  // CHA and CON both produce DC 14; CHA wins by the documented priority order.
  assert.equal(charmActivity.save.dc.calculation, "cha");
  assert.equal(charmActivity.save.dc.formula, "");

  const spearActivity = Object.values(spear.system.activities)[0];
  assert.equal(spearActivity.type, "attack");
  assert.equal(spearActivity.attack.type.value, "melee");
  assert.equal(spearActivity.attack.type.classification, "weapon");
  assert.equal(spearActivity.damage.includeBase, true);
  assert.deepEqual(spearActivity.damage.parts.map(part => part.types[0]), ["fire"]);
  assert.equal(spearActivity.damage.parts[0].custom.formula, "1d6");

  assert.ok(scaleMail);
  assert.equal(scaleMail.type, "equipment");
  assert.equal(scaleMail.flags.core.sourceId, "Compendium.dnd5e.items.Item.XmnlF5fgIO3tg6TG");
  assert.equal(scaleMail.system.type.value, "medium");
  assert.equal(scaleMail.system.armor.value, 14);
  assert.equal(scaleMail.system.armor.dex, 2);
  assert.equal(scaleMail.system.equipped, true);
  assert.equal(actor.system.attributes.ac.calc, "default");
  assert.equal(actor.system.attributes.ac.flat, 19);
  assert.equal(actor.system.attributes.ac.formula, undefined);

  const fiendishBlessing = actor.items.find(entry => entry.name === "Fiendish Blessing");
  assert.ok(fiendishBlessing);
  assert.equal(fiendishBlessing.effects.length, 1);
  const blessingEffect = fiendishBlessing.effects[0];
  assert.equal(blessingEffect.name, "Fiendish Blessing");
  assert.equal(blessingEffect.transfer, true);
  assert.deepEqual(blessingEffect.system.changes, [{
    key: "system.attributes.ac.bonus",
    value: "@abilities.cha.mod",
    priority: null,
    type: "add"
  }]);
});

test("Foundry export uses conditional Unarmored Defense and canonical skill abilities", async () => {
  const creature = fromText([
    "Martial Arts Adept",
    "Medium humanoid, any alignment",
    "Armor Class 16",
    "Hit Points 60 (11d8 + 11)",
    "Speed 40 ft.",
    "STR 11 (+0) DEX 17 (+3) CON 13 (+1) INT 11 (+0) WIS 16 (+3) CHA 10 (+0)",
    "Skills Acrobatics +5, Insight +5, Stealth +5",
    "Challenge 3 (700 XP)",
    "Traits",
    "Unarmored Defense. While the adept is wearing no armor and wielding no shield, its AC includes its Wisdom modifier."
  ].join("\n"));
  const actor = await toFoundry(creature, "2014");
  const defense = actor.items.find(item => item.name === "Unarmored Defense");

  assert.ok(defense);
  assert.equal(defense.effects.length, 1);
  assert.deepEqual(defense.effects[0].system.changes, [{
    key: "system.attributes.ac.formulas",
    value: {
      formula: "10 + @abilities.dex.mod + @abilities.wis.mod",
      armored: false,
      shielded: false,
      label: "Unarmored Defense"
    },
    priority: null,
    type: "add"
  }]);
  assert.deepEqual(actor.system.attributes.ac.calcs, ["unarmored", "armored"]);
  assert.equal(actor.system.attributes.ac.flat, 10);
  assert.equal(actor.system.attributes.ac.calc, undefined);

  assert.equal(actor.system.skills.acr.ability, "dex");
  assert.equal(actor.system.skills.ins.ability, "wis");
  assert.equal(actor.system.skills.ste.ability, "dex");

  const originalDOMParser = globalThis.DOMParser;
  globalThis.DOMParser = class {
    parseFromString(value) {
      return {
        querySelectorAll: () => [],
        body: { textContent: String(value ?? "").replace(/<[^>]*>/g, " ") }
      };
    }
  };
  let imported;
  try {
    imported = fromFoundry({
    name: "Skill Mapping Test",
    type: "npc",
    system: {
      abilities: {
        str: { value: 10 }, dex: { value: 17 }, con: { value: 10 },
        int: { value: 10 }, wis: { value: 10 }, cha: { value: 10 }
      },
      attributes: { ac: { flat: 10 }, hp: { value: 10, max: 10 } },
      details: { cr: 3, type: { value: "humanoid" } },
      traits: { size: "med", languages: { value: [], custom: "" } },
      skills: { ins: { ability: "dex", value: 1, bonuses: { check: "" } } }
    },
    items: []
    });
  } finally {
    if (originalDOMParser) globalThis.DOMParser = originalDOMParser;
    else delete globalThis.DOMParser;
  }
  assert.match(imported.skills, /Insight \+2/);
  const reexported = await toFoundry(imported, "2014");
  assert.equal(reexported.system.skills.ins.ability, "wis");
});

test("Foundry export uses official monster-feature templates without replacing statblock descriptions", async () => {
  const creature = fromText([
    "Template Test",
    "Medium dragon, chaotic evil",
    "Armor Class 17",
    "Hit Points 120 (16d8 + 48)",
    "Speed 30 ft.",
    "Challenge 8 (3,900 XP)",
    "Traits",
    "Amphibious. The creature can breathe air and water.",
    "Actions",
    "Acid Breath (Recharge 5–6). Each creature in a 60-foot line must make a DC 18 Dexterity saving throw, taking 54 (12d8) acid damage on a failed save, or half as much damage on a successful one.",
    "Bite. Melee Weapon Attack: +9 to hit, reach 10 ft., one target. Hit: 22 (3d10 + 6) piercing damage.",
    "Multiattack. The creature makes three attacks."
  ].join("\n"));
  const actor = await toFoundry(creature, "2014");
  const item = name => actor.items.find(entry => entry.name === name);
  const amphibious = item("Amphibious");
  assert.equal(amphibious.img, "icons/environment/creatures/frog-spotted-green.webp");
  assert.equal(amphibious.flags.core.sourceId, "Compendium.dnd5e.monsterfeatures.Item.4Fap14HgvAwTAZuD");
  assert.match(amphibious.system.description.value, /can breathe air and water/);
  assert.doesNotMatch(amphibious.system.description.value, /lookup @name lowercase/);

  const breath = item("Acid Breath (Recharge 5-6)");
  assert.equal(breath.img, "icons/magic/acid/projectile-smoke-glowing.webp");
  assert.equal(breath.system.uses.max, "1");
  assert.deepEqual(breath.system.uses.recovery, [{ period: "recharge", formula: "5", type: "recoverAll" }]);
  const breathActivity = Object.values(breath.system.activities)[0];
  assert.equal(breathActivity.type, "save");
  assert.equal(breathActivity.target.template.type, "line");
  assert.equal(breathActivity.target.template.size, "60");
  assert.equal(breathActivity.save.dc.formula, "18");
  assert.equal(breathActivity.damage.onSave, "half");
  assert.equal(breathActivity.damage.parts[0].custom.formula, "12d8");
  assert.match(breath.system.description.value, /\[\[\/save format=long\]\]/);
  assert.match(breath.system.description.value, /\[\[\/damage extended\]\]/);
  assert.doesNotMatch(breath.system.description.value, /section class="secret"/);

  const bite = item("Bite");
  assert.equal(bite.type, "weapon");
  assert.equal(bite.system.type.value, "natural");
  assert.equal(bite.img, "icons/creatures/abilities/mouth-teeth-long-red.webp");
  assert.equal(bite.flags.core.sourceId, "Compendium.dnd5e.monsterfeatures.Item.WdpSeGqhZpptz37y");
  assert.equal(Object.values(bite.system.activities)[0].type, "attack");
  assert.equal(bite.system.damage.base.number, 3);

  const multiattack = item("Multiattack");
  assert.equal(multiattack.img, "icons/skills/melee/blade-tips-triple-steel.webp");
  assert.equal(Object.values(multiattack.system.activities)[0].type, "utility");
  assert.equal(multiattack.flags.core.sourceId, "Compendium.dnd5e.monsterfeatures.Item.EqoLg8T8EHvhJgKE");
});

test("Foundry export uses short activity enrichers and creates spellcasting items", async () => {
  const creature = fromText(boneKnight);
  const actor = await toFoundry(creature, "2014");
  const item = name => actor.items.find(entry => entry.name === name);
  const greatsword = item("Greatsword");
  const longbow = item("Longbow");
  const multiattack = item("Multiattack");
  const spellcasting = item("Spellcasting");

  assert.match(greatsword.system.description.value, /\[\[\/attack extended\]\].*Hit: \[\[\/damage extended\]\]/);
  assert.doesNotMatch(greatsword.system.description.value, /activity=|rules=2014/);
  const greatswordActivity = Object.values(greatsword.system.activities)[0];
  assert.equal(greatswordActivity.type, "attack");
  assert.equal(greatswordActivity.attack.flat, false);
  assert.equal(greatswordActivity.attack.bonus, "");
  assert.equal(greatswordActivity.range.units, "ft");
  assert.equal(greatsword.type, "weapon");
  assert.equal(greatsword.system.damage.base.number, 2);
  assert.equal(greatsword.system.damage.base.denomination, 6);
  assert.equal(greatsword.system.damage.base.bonus, "@mod");
  assert.equal(greatswordActivity.damage.includeBase, true);

  const longbowActivity = Object.values(longbow.system.activities)[0];
  assert.equal(longbowActivity.attack.flat, false);
  assert.equal(longbow.system.range.value, 150);
  assert.equal(longbow.system.range.long, 600);
  assert.equal(longbowActivity.range.units, "ft");
  assert.equal(longbow.type, "weapon");
  assert.equal(longbow.system.damage.base.number, 1);
  assert.equal(longbow.system.damage.base.denomination, 8);
  assert.equal(longbow.system.damage.base.bonus, "@mod");
  assert.equal(longbowActivity.damage.includeBase, true);

  const useActivity = Object.values(multiattack.system.activities)[0];
  assert.equal(useActivity.type, "utility");
  assert.equal(useActivity.activation.type, "action");

  assert.equal(spellcasting.system.description.value, "<p>[[/spellcasting]]</p>");
  assert.ok(spellcasting.system.properties.includes("trait"));
  assert.deepEqual(spellcasting.system.activities, {});
  const spells = actor.items.filter(entry => entry.type === "spell");
  assert.equal(spells.length, 9);
  const command = spells.find(entry => entry.name.toLowerCase() === "command");
  assert.match(command.flags.core.sourceId, /^Compendium\.dnd5e\.spells\.Item\.[A-Za-z0-9]+$/);
  assert.ok(command.system.description.value.length > 0);
  assert.ok(Object.keys(command.system.activities).length > 0);
  assert.equal(command.system.school, "enc");
  assert.equal(command.system.preparation.mode, "prepared");
  assert.notEqual(command.img, "icons/svg/book.svg");
  assert.equal(command._stats.compendiumSource, command.flags.core.sourceId);
  assert.ok(command.flags.core.sourceId.startsWith("Compendium.dnd5e.spells.Item."));
  assert.equal(command.system.level, 1);
  assert.equal(command.system.ability, "cha");
  assert.equal(spells.filter(entry => entry.system.level === 1).length, 4);
  assert.equal(spells.filter(entry => entry.system.level === 2).length, 5);
  assert.equal(actor.system.attributes.spellcasting, "cha");
  assert.equal(actor.system.attributes.spell.level, 8);
  assert.equal(actor.system.spells.spell1.value, 4);
  assert.equal(actor.system.spells.spell2.value, 3);
});

const duskHag = [
  "Dusk Hag",
  "Medium Fey, Neutral Evil",
  "Armor Class 17 (natural armor)",
  "Hit Points 82 (15d8 + 15)",
  "Speed 30 ft.",
  "STR 11 (+0) DEX 14 (+2) CON 12 (+1) INT 17 (+3) WIS 16 (+3) CHA 18 (+4)",
  "Challenge 6 (2,300 XP)",
  "",
  "Innate Spellcasting. The hag’s spellcasting ability is Charisma (spell save DC 15). She can innately cast the following spells, requiring no material components:",
  "At will: detect magic, disguise self",
  "3/day each: dream, hypnotic pattern, sleep (9d8)",
  "1/day each: legend lore, scrying",
  "",
  "Actions",
  "Nightmare Touch. Melee Spell Attack: +7 to hit, reach 5 ft., one target. Hit: 18 (4d6 + 4) psychic damage."
].join("\n");

test("Foundry export creates innate spells with frequency and correct spellcasting description", async () => {
  const creature = fromText(duskHag);
  const actor = await toFoundry(creature, "2014");
  const item = name => actor.items.find(entry => entry.name === name);
  const innate = item("Innate Spellcasting");
  const spells = actor.items.filter(entry => entry.type === "spell");

  assert.equal(actor.system.attributes.spellcasting, "cha");
  assert.equal(spells.length, 7);
  assert.ok(spells.every(spell => spell.system.preparation.mode === "innate"));
  const detectMagic = spells.find(spell => spell.name.toLowerCase() === "detect magic");
  assert.match(detectMagic.flags.core.sourceId, /^Compendium\.dnd5e\.spells\.Item\.[A-Za-z0-9]+$/);
  assert.equal(detectMagic.flags.core.sourceId, "Compendium.dnd5e.spells.Item.ghXTfe7sgCbgf1Q8");
  assert.equal(detectMagic.system.level, 1);
  assert.equal(detectMagic.system.school, "div");
  assert.match(detectMagic.system.description.value, /sense the presence of magic/);
  assert.ok(Object.keys(detectMagic.system.activities).length > 0);
  assert.notEqual(detectMagic.img, "icons/svg/book.svg");
  assert.equal(detectMagic._stats.compendiumSource, detectMagic.flags.core.sourceId);
  assert.ok(detectMagic._id && detectMagic._id !== "ghXTfe7sgCbgf1Q8");
  assert.ok(detectMagic.flags.core.sourceId.startsWith("Compendium.dnd5e.spells.Item."));
  assert.deepEqual(innate.system.activities, {});
  assert.deepEqual(spells.find(spell => spell.name.toLowerCase() === "dream").system.uses, {
    max: "3", recovery: [{ period: "day" }], spent: 0
  });
  assert.deepEqual(spells.find(spell => spell.name.toLowerCase() === "legend lore").system.uses, {
    max: "1", recovery: [{ period: "day" }], spent: 0
  });
  assert.equal(spells.find(spell => spell.name.toLowerCase() === "detect magic").system.uses.max, "");
  assert.ok(innate.system.properties.includes("trait"));
  assert.deepEqual(innate.system.activities, {});
  assert.ok(innate.system.description.value.includes("[[/spellcasting]]"));
  const rendered = resolveEnrichers(innate.system.description.value, actor, innate);
  assert.match(rendered, /can innately cast the following spells/);
  assert.match(rendered, /spell save DC 15/);
  assert.match(rendered.toLowerCase(), /at will: detect magic, disguise self/);
  assert.ok(rendered.toLowerCase().includes("3/day: dream, hypnotic pattern, sleep"));
  assert.ok(rendered.toLowerCase().includes("1/day: legend lore, scrying"));
});

test("Foundry export keeps a fixed DC when no ability-based DC matches", async () => {
  const creature = fromText([
    "Fixed DC Test",
    "Medium fiend, lawful evil",
    "Armor Class 12",
    "Hit Points 20 (3d8 + 6)",
    "Speed 30 ft.",
    "STR 10 (+0) DEX 10 (+0) CON 10 (+0) INT 10 (+0) WIS 10 (+0) CHA 10 (+0)",
    "Challenge 1 (200 XP)",
    "Actions",
    "Unusual Charm. One humanoid must succeed on a DC 17 Wisdom saving throw or be charmed."
  ].join("\n"));
  const actor = await toFoundry(creature, "2014");
  const charm = actor.items.find(entry => entry.name === "Unusual Charm");
  const activity = Object.values(charm.system.activities)[0];
  assert.equal(activity.save.dc.calculation, "");
  assert.equal(activity.save.dc.formula, "17");
});


test("Text import separates inline Speed, initiative, and a one-row ability table", async () => {
  const source = [
    "One Row Sentinel",
    "Medium construct, lawful neutral",
    "AC 17 Initiative +5 (15)",
    "HP 90 (12d8 + 36)",
    "Speed 40 ft. STR DEX CON INT WIS CHA 19 (+4) 14 (+2) 16 (+3) 10 (+0) 12 (+1) 8 (-1)",
    "Challenge 5 (1,800 XP)",
    "Actions",
    "Slam. Melee Weapon Attack: +7 to hit, reach 5 ft., one target. Hit: 10 (1d10 + 5) bludgeoning damage."
  ].join("\n");
  const creature = fromText(source);
  assert.equal(creature.speed, "40 ft.");
  assert.deepEqual(creature.abil, {str:19,dex:14,con:16,int:10,wis:12,cha:8});
  assert.equal(creature.initiative, "+5 (15)");
  assert.equal(creature.ac, 17);
  assert.equal(creature.hp, 90);
  const actor = await toFoundry(creature, "2024");
  assert.equal(actor.system.attributes.init.roll.bonus, "+3");
});

test("Text export round-trips every entry sentence without losing rules text", async () => {
  const source = [
    "Round Trip Guardian",
    "Medium construct, unaligned",
    "Armor Class 16",
    "Hit Points 75 (10d8 + 30)",
    "Speed 30 ft.",
    "STR DEX CON INT WIS CHA",
    "18 (+4) 12 (+1) 16 (+3) 10 (+0) 14 (+2) 8 (-1)",
    "Challenge 4 (1,100 XP)",
    "Traits",
    "Magic Resistance. The guardian has advantage on saving throws against spells and other magical effects.",
    "Actions",
    "Claw. Melee Weapon Attack: +6 to hit, reach 5 ft., one target. Hit: 8 (1d8 + 4) slashing damage. The target must succeed on a DC 13 Strength saving throw or be grappled until the end of its next turn.",
    "Bite. Melee Weapon Attack: +6 to hit, reach 5 ft., one target. Hit: 9 (1d10 + 4) piercing damage."
  ].join("\n");
  const first = fromText(source);
  const second = fromText((await import("../core.js")).toText(first));
  for (const section of ["traits","actions","bonus","reactions","legendary","lair","regional"]) {
    assert.deepEqual(second[section], first[section], section);
  }
  assert.equal(second.speed, first.speed);
  assert.deepEqual(second.abil, first.abil);
});

test("Foundry attack export preserves intervening rules and gates poison damage behind its save", async () => {
  const creature = fromText([
    "Venom Stalker",
    "Medium monstrosity, unaligned",
    "Armor Class 15",
    "Hit Points 45 (6d8 + 18)",
    "Speed 30 ft.",
    "STR 16 (+3) DEX 14 (+2) CON 16 (+3) INT 5 (-3) WIS 12 (+1) CHA 6 (-2)",
    "Challenge 3 (700 XP)",
    "Actions",
    "Claw. Melee Weapon Attack: +5 to hit, reach 5 ft., one target. Hit: 7 (1d6 + 4) slashing damage. The target is grappled (escape DC 13). The target must make a DC 14 Constitution saving throw, taking 10 (3d6) poison damage on a failed save."
  ].join("\n"));
  const actor = await toFoundry(creature, "2014");
  const claw = actor.items.find(item => item.name === "Claw");
  const activities = Object.values(claw.system.activities);
  const attack = activities.find(activity => activity.type === "attack");
  const save = activities.find(activity => activity.type === "save");
  assert.ok(attack);
  assert.ok(save);
  assert.equal(attack.damage.includeBase, true);
  assert.equal(attack.damage.parts.length, 0);
  assert.equal(save.damage.onSave, "none");
  assert.equal(save.damage.parts[0].custom.formula, "3d6");
  assert.match(claw.system.description.value, /escape DC 13/);
  assert.match(claw.system.description.value, /condition=grappled/);
  assert.match(claw.system.description.value, /on a failed save/);
  assert.match(claw.system.description.value, /\[\[\/save format=long\]\]/);
  assert.equal((claw.system.description.value.match(/\[\[\/damage extended\]\]/g)||[]).length, 2);
});

test("Saving throw activities only use half damage when the statblock says so", async () => {
  const creature = fromText([
    "Acid Adept",
    "Medium humanoid, neutral",
    "Armor Class 12",
    "Hit Points 30 (4d8 + 12)",
    "Speed 30 ft.",
    "STR 10 (+0) DEX 14 (+2) CON 16 (+3) INT 12 (+1) WIS 12 (+1) CHA 10 (+0)",
    "Challenge 2 (450 XP)",
    "Actions",
    "Acid Burst. Each creature must make a DC 13 Dexterity saving throw, taking 14 (4d6) acid damage on a failed save."
  ].join("\n"));
  const actor = await toFoundry(creature, "2014");
  const burst = actor.items.find(item => item.name === "Acid Burst");
  const activity = Object.values(burst.system.activities)[0];
  assert.equal(activity.damage.onSave, "none");
  assert.match(burst.system.description.value, /taking \[\[\/damage extended\]\] on a failed save/);
  assert.doesNotMatch(burst.system.description.value, /taking on a failed save/);
});

test("Daily spell frequencies are exported even without an innate spellcasting label", async () => {
  const creature = fromText([
    "Court Mage",
    "Medium humanoid, lawful neutral",
    "Armor Class 13",
    "Hit Points 40 (9d8)",
    "Speed 30 ft.",
    "STR 8 (-1) DEX 14 (+2) CON 10 (+0) INT 18 (+4) WIS 12 (+1) CHA 10 (+0)",
    "Challenge 5 (1,800 XP)",
    "Traits",
    "Spellcasting. The mage is a 9th-level spellcaster. Its spellcasting ability is Intelligence.",
    "1/day each: dimension door",
    "At will: mage hand, minor illusion",
    "1st level (4 slots): magic missile, shield"
  ].join("\n"));
  const actor = await toFoundry(creature, "2014");
  const daily = actor.items.find(item => item.name.toLowerCase() === "dimension door");
  assert.ok(daily);
  assert.equal(daily.system.uses.max, "1");
  assert.deepEqual(daily.system.uses.recovery, [{period:"day"}]);
  assert.equal(daily.system.preparation.mode, "innate");
});

test("Weapon damage remains ability-scaled when the Strength modifier changes", async () => {
  const creature = fromText([
    "Strong Brute",
    "Medium humanoid, neutral",
    "Armor Class 14",
    "Hit Points 30 (4d8 + 12)",
    "Speed 30 ft.",
    "STR 16 (+3) DEX 12 (+1) CON 16 (+3) INT 8 (-1) WIS 10 (+0) CHA 8 (-1)",
    "Challenge 1 (200 XP)",
    "Actions",
    "Maul. Melee Weapon Attack: +5 to hit, reach 5 ft., one target. Hit: 10 (1d8 + 3) bludgeoning damage."
  ].join("\n"));
  creature.abil.str = 18;
  recalculateDerived(creature);
  const actor = await toFoundry(creature, "2014");
  const maul = actor.items.find(item => item.name === "Maul");
  assert.equal(maul.system.damage.base.bonus, "@mod - 1");
  assert.equal(Object.values(maul.system.activities)[0].attack.flat, false);
});
