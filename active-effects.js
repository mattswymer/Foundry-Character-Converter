const ABILITIES = {
  strength: "str",
  dexterity: "dex",
  constitution: "con",
  intelligence: "int",
  wisdom: "wis",
  charisma: "cha"
};

const BONUS_RULES = [
  { key: "system.attributes.ac.bonus", pattern: /(?:(?:has|gains|receives)\s+)?(?:a\s+)?\+?(\d+)\s+bonus\s+to\s+AC\b/i },
  { key: "system.bonuses.abilities.save", pattern: /(?:(?:has|gains|receives)\s+)?(?:a\s+)?\+?(\d+)\s+bonus\s+to\s+saving\s+throws?\b/i },
  { key: "system.bonuses.abilities.check", pattern: /(?:(?:has|gains|receives)\s+)?(?:a\s+)?\+?(\d+)\s+bonus\s+to\s+ability\s+checks?\b/i },
  { key: "system.bonuses.mwak.attack", pattern: /(?:(?:has|gains|receives)\s+)?(?:a\s+)?\+?(\d+)\s+bonus\s+to\s+melee\s+(?:weapon\s+)?attack\s+rolls?\b/i },
  { key: "system.bonuses.rwak.attack", pattern: /(?:(?:has|gains|receives)\s+)?(?:a\s+)?\+?(\d+)\s+bonus\s+to\s+ranged\s+(?:weapon\s+)?attack\s+rolls?\b/i },
  { key: "system.bonuses.msak.attack", pattern: /(?:(?:has|gains|receives)\s+)?(?:a\s+)?\+?(\d+)\s+bonus\s+to\s+melee\s+spell\s+attack\s+rolls?\b/i },
  { key: "system.bonuses.rsak.attack", pattern: /(?:(?:has|gains|receives)\s+)?(?:a\s+)?\+?(\d+)\s+bonus\s+to\s+ranged\s+spell\s+attack\s+rolls?\b/i }
];

const CONDITIONAL = /\b(?:while|when|whenever|if|unless|until|against|within|outside|during|per|for each)\b/i;

function splitSentences(text) {
  return String(text || "").replace(/<[^>]*>/g, " ").split(/(?<=[.!?])\s+/).map(value => value.trim()).filter(Boolean);
}

function cloneEffects(template, id) {
  return (template?.effects || []).map(effect => {
    const copy = structuredClone(effect);
    copy._id = id();
    delete copy._key;
    return copy;
  });
}

/**
 * Convert only explicit, unconditional passive bonuses into transferable
 * dnd5e Active Effects. Ambiguous or conditional prose remains descriptive text.
 */
export function buildFeatureEffects(entry, template, id) {
  const effects = cloneEffects(template, id);
  const changes = [];
  const serialize = value => typeof value === "object" && value !== null ? JSON.stringify(value) : String(value);
  const addChange = (key, value, type = "add") => {
    if (!changes.some(change => change.key === key && serialize(change.value) === serialize(value))) {
      changes.push({ key, value, priority: null, type });
    }
  };

  for (const sentence of splitSentences(entry?.text)) {
    const abilityMatch = sentence.match(/\bAC\b[^.]*\b(?:includes|include|adds?)\s+(?:its\s+|the\s+)?(Strength|Dexterity|Constitution|Intelligence|Wisdom|Charisma)(?:\s+ability)?\s+(?:bonus|modifier)\b/i);
    const noArmor = /\b(?:wearing|wears)\s+no armor\b/i.test(sentence);
    const noShield = /\b(?:wielding|using)\s+no shield\b/i.test(sentence);

    if (abilityMatch && noArmor && noShield) {
      const ability = ABILITIES[abilityMatch[1].toLowerCase()];
      addChange("system.attributes.ac.formulas", {
        formula: `10 + @abilities.dex.mod + @abilities.${ability}.mod`,
        armored: false,
        shielded: false,
        label: entry?.name || "Unarmored Defense"
      });
      continue;
    }

    if (CONDITIONAL.test(sentence)) continue;

    if (abilityMatch) {
      addChange("system.attributes.ac.bonus", `@abilities.${ABILITIES[abilityMatch[1].toLowerCase()]}.mod`);
    }

    for (const rule of BONUS_RULES) {
      const match = sentence.match(rule.pattern);
      if (match) addChange(rule.key, Number(match[1]));
    }
  }

  const existing = new Set(effects.flatMap(effect => (effect.system?.changes || [])
    .map(change => change.key + "::" + serialize(change.value))));
  const newChanges = changes.filter(change => !existing.has(change.key + "::" + serialize(change.value)));
  if (newChanges.length) {
    effects.push({
      _id: id(),
      name: entry?.name || "Passive Bonus",
      img: template?.img || "icons/svg/item-bag.svg",
      type: "base",
      system: { changes: newChanges },
      disabled: false,
      duration: {},
      description: "",
      tint: "#ffffff",
      transfer: true,
      statuses: [],
      flags: {}
    });
  }

  return effects;
}
