import test from "node:test";
import assert from "node:assert/strict";
import { buildFeatureEffects } from "../active-effects.js";

let nextId = 0;
const id = () => "effect" + (++nextId);

test("converts an ability modifier included in AC into a transferable effect", () => {
  const effects = buildFeatureEffects({
    name: "Fiendish Blessing",
    text: "The AC of the cambion includes its Charisma bonus."
  }, null, id);

  assert.equal(effects.length, 1);
  assert.equal(effects[0].name, "Fiendish Blessing");
  assert.equal(effects[0].type, "base");
  assert.equal(effects[0].transfer, true);
  assert.deepEqual(effects[0].system.changes, [{
    key: "system.attributes.ac.bonus",
    value: "@abilities.cha.mod",
    priority: null,
    type: "add"
  }]);
});

test("converts Unarmored Defense into a conditional native AC formula", () => {
  const effects = buildFeatureEffects({
    name: "Unarmored Defense",
    text: "While the adept is wearing no armor and wielding no shield, its AC includes its Wisdom modifier."
  }, null, id);

  assert.equal(effects.length, 1);
  assert.equal(effects[0].name, "Unarmored Defense");
  assert.equal(effects[0].transfer, true);
  assert.deepEqual(effects[0].system.changes, [{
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
});

test("converts explicit unconditional numeric bonuses into one Active Effect", () => {
  const effects = buildFeatureEffects({
    name: "Blessed Guard",
    text: "The creature has a +2 bonus to AC. It also gains a +1 bonus to saving throws and a +1 bonus to melee weapon attack rolls."
  }, null, id);

  assert.equal(effects.length, 1);
  assert.deepEqual(effects[0].system.changes, [
    { key: "system.attributes.ac.bonus", value: 2, priority: null, type: "add" },
    { key: "system.bonuses.abilities.save", value: 1, priority: null, type: "add" },
    { key: "system.bonuses.mwak.attack", value: 1, priority: null, type: "add" }
  ]);
});

test("does not turn conditional bonuses into always-on effects", () => {
  const effects = buildFeatureEffects({
    name: "Defensive Stance",
    text: "The creature gains a +2 bonus to AC while within 5 feet of an ally. It has advantage on saving throws against spells."
  }, null, id);

  assert.deepEqual(effects, []);
});

test("preserves compendium effects and does not duplicate an identical generated change", () => {
  const template = {
    img: "icons/test.webp",
    effects: [{
      _id: "source",
      name: "Existing Effect",
      type: "base",
      transfer: true,
      system: { changes: [{
        key: "system.attributes.ac.bonus",
        value: 2,
        priority: null,
        type: "add"
      }] }
    }]
  };
  const effects = buildFeatureEffects({
    name: "Blessed Guard",
    text: "The creature has a +2 bonus to AC."
  }, template, id);

  assert.equal(effects.length, 1);
  assert.notEqual(effects[0]._id, "source");
  assert.equal(effects[0].name, "Existing Effect");
  assert.equal(template.effects[0]._id, "source");
});
