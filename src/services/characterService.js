import { updateDatabase, readDatabase } from './databaseService.js';
import { clampNumber, normalizeText, titleCase } from '../utils/text.js';

export function createEmptySheet(userId, data) {
  return {
    userId,
    name: data.name,
    race: data.race,
    className: data.className,
    level: data.level,
    attributes: {
      forca: data.forca,
      destreza: data.destreza,
      constituicao: data.constituicao,
      inteligencia: data.inteligencia,
      sabedoria: data.sabedoria,
      carisma: data.carisma
    },
    ca: data.ca,
    pv: {
      current: data.pvCurrent,
      max: data.pvMax
    },
    pm: {
      current: data.pmCurrent,
      max: data.pmMax
    },
    resistances: {
      fortitude: data.fortitude,
      reflexos: data.reflexos,
      vontade: data.vontade
    },
    skills: [],
    weapons: [],
    conditions: [],
    notes: data.notes ?? '',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
}

export async function getSheet(guildId, userId) {
  const db = await readDatabase();
  return db.guilds[guildId]?.sheets?.[userId] ?? null;
}

export async function saveSheet(guildId, userId, sheetData) {
  return updateDatabase((db) => {
    const guild = ensureGuild(db, guildId);
    const existing = guild.sheets[userId];
    const next = existing
      ? mergeSheet(existing, sheetData)
      : createEmptySheet(userId, sheetData);

    next.updatedAt = new Date().toISOString();
    next.pv.current = clampNumber(next.pv.current, 0, next.pv.max);
    next.pm.current = clampNumber(next.pm.current, 0, next.pm.max);
    guild.sheets[userId] = next;
    return next;
  });
}

export async function removeSheet(guildId, userId) {
  return updateDatabase((db) => {
    const guild = ensureGuild(db, guildId);
    const existed = Boolean(guild.sheets[userId]);
    delete guild.sheets[userId];
    return existed;
  });
}

export async function addWeapon(guildId, userId, weapon) {
  return updateSheetOrThrow(guildId, userId, (sheet) => {
    const normalizedName = normalizeText(weapon.name);
    const existingIndex = sheet.weapons.findIndex((item) => normalizeText(item.name) === normalizedName);
    const nextWeapon = {
      name: titleCase(weapon.name),
      attackBonus: weapon.attackBonus,
      damage: weapon.damage,
      critical: weapon.critical,
      note: weapon.note ?? ''
    };

    if (existingIndex >= 0) sheet.weapons[existingIndex] = nextWeapon;
    else sheet.weapons.push(nextWeapon);

    return nextWeapon;
  });
}

export async function removeWeapon(guildId, userId, weaponName) {
  return updateSheetOrThrow(guildId, userId, (sheet) => {
    const before = sheet.weapons.length;
    sheet.weapons = sheet.weapons.filter((weapon) => normalizeText(weapon.name) !== normalizeText(weaponName));
    return before !== sheet.weapons.length;
  });
}

export async function addSkill(guildId, userId, skill) {
  return updateSheetOrThrow(guildId, userId, (sheet) => {
    const normalizedName = normalizeText(skill.name);
    const existingIndex = sheet.skills.findIndex((item) => normalizeText(item.name) === normalizedName);
    const nextSkill = {
      name: titleCase(skill.name),
      bonus: skill.bonus
    };

    if (existingIndex >= 0) sheet.skills[existingIndex] = nextSkill;
    else sheet.skills.push(nextSkill);

    return nextSkill;
  });
}

export async function removeSkill(guildId, userId, skillName) {
  return updateSheetOrThrow(guildId, userId, (sheet) => {
    const before = sheet.skills.length;
    sheet.skills = sheet.skills.filter((skill) => normalizeText(skill.name) !== normalizeText(skillName));
    return before !== sheet.skills.length;
  });
}

export async function adjustResource(guildId, userId, resource, delta) {
  return updateSheetOrThrow(guildId, userId, (sheet) => {
    const target = sheet[resource];
    target.current = clampNumber(target.current + delta, 0, target.max);
    return target;
  });
}

export async function zeroResource(guildId, userId, resource) {
  return updateSheetOrThrow(guildId, userId, (sheet) => {
    sheet[resource].current = 0;
    return sheet[resource];
  });
}

export async function addCondition(guildId, userId, condition) {
  return updateSheetOrThrow(guildId, userId, (sheet) => {
    const cleanCondition = titleCase(condition);
    const exists = sheet.conditions.some((item) => normalizeText(item) === normalizeText(cleanCondition));
    if (!exists) sheet.conditions.push(cleanCondition);
    return { condition: cleanCondition, added: !exists };
  });
}

export async function removeCondition(guildId, userId, condition) {
  return updateSheetOrThrow(guildId, userId, (sheet) => {
    const before = sheet.conditions.length;
    sheet.conditions = sheet.conditions.filter((item) => normalizeText(item) !== normalizeText(condition));
    return before !== sheet.conditions.length;
  });
}

export function findSkill(sheet, skillName) {
  return sheet.skills.find((skill) => normalizeText(skill.name) === normalizeText(skillName)) ?? null;
}

export function findWeapon(sheet, weaponName) {
  return sheet.weapons.find((weapon) => normalizeText(weapon.name) === normalizeText(weaponName)) ?? null;
}

export function getDexterityFallback(sheet) {
  return sheet.attributes.destreza ?? 0;
}

async function updateSheetOrThrow(guildId, userId, updater) {
  return updateDatabase((db) => {
    const guild = ensureGuild(db, guildId);
    const sheet = guild.sheets[userId];
    if (!sheet) {
      throw new Error('Voce ainda nao tem ficha neste servidor. Use `/ficha criar` primeiro.');
    }

    const result = updater(sheet);
    sheet.updatedAt = new Date().toISOString();
    return result;
  });
}

function ensureGuild(db, guildId) {
  if (!db.guilds[guildId]) {
    db.guilds[guildId] = {
      sheets: {},
      settings: {}
    };
  }
  if (!db.guilds[guildId].sheets) db.guilds[guildId].sheets = {};
  if (!db.guilds[guildId].settings) db.guilds[guildId].settings = {};
  return db.guilds[guildId];
}

function mergeSheet(existing, data) {
  return {
    ...existing,
    name: data.name,
    race: data.race,
    className: data.className,
    level: data.level,
    attributes: {
      forca: data.forca,
      destreza: data.destreza,
      constituicao: data.constituicao,
      inteligencia: data.inteligencia,
      sabedoria: data.sabedoria,
      carisma: data.carisma
    },
    ca: data.ca,
    pv: {
      current: data.pvCurrent,
      max: data.pvMax
    },
    pm: {
      current: data.pmCurrent,
      max: data.pmMax
    },
    resistances: {
      fortitude: data.fortitude,
      reflexos: data.reflexos,
      vontade: data.vontade
    },
    notes: data.notes ?? existing.notes ?? '',
    skills: existing.skills ?? [],
    weapons: existing.weapons ?? [],
    conditions: existing.conditions ?? [],
    createdAt: existing.createdAt ?? new Date().toISOString()
  };
}
