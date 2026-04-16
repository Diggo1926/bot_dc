import { readDatabase, updateDatabase } from './databaseService.js';
import { normalizeText, titleCase } from '../utils/text.js';

export async function getCombat(channelId) {
  const db = await readDatabase();
  return db.combats[channelId] ?? null;
}

export async function startCombat(guildId, channelId) {
  return updateDatabase((db) => {
    const existing = db.combats[channelId];
    if (existing?.active) return { combat: existing, created: false };

    const combat = {
      guildId,
      channelId,
      active: true,
      round: 1,
      currentTurnIndex: 0,
      participants: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    db.combats[channelId] = combat;
    return { combat, created: true };
  });
}

export async function endCombat(channelId) {
  return updateDatabase((db) => {
    const existed = Boolean(db.combats[channelId]);
    delete db.combats[channelId];
    return existed;
  });
}

export async function addOrUpdatePlayerInitiative(channelId, participant) {
  return updateCombatOrThrow(channelId, (combat) => {
    const existingIndex = combat.participants.findIndex((item) => item.userId === participant.userId);
    const next = {
      id: `user:${participant.userId}`,
      userId: participant.userId,
      name: participant.name,
      initiative: participant.initiative,
      kind: 'player',
      pv: null,
      ca: null
    };

    if (existingIndex >= 0) combat.participants[existingIndex] = next;
    else combat.participants.push(next);

    sortParticipants(combat);
    return combat;
  });
}

export async function addEnemy(channelId, enemy) {
  return updateCombatOrThrow(channelId, (combat) => {
    const participant = {
      id: `enemy:${Date.now()}:${Math.random().toString(36).slice(2, 8)}`,
      userId: null,
      name: titleCase(enemy.name),
      initiative: enemy.initiative,
      kind: 'enemy',
      pv: enemy.pv ?? null,
      ca: enemy.ca ?? null
    };

    combat.participants.push(participant);
    sortParticipants(combat);
    return { combat, participant };
  });
}

export async function removeParticipant(channelId, name) {
  return updateCombatOrThrow(channelId, (combat) => {
    const before = combat.participants.length;
    combat.participants = combat.participants.filter((participant) => normalizeText(participant.name) !== normalizeText(name));
    if (combat.currentTurnIndex >= combat.participants.length) {
      combat.currentTurnIndex = Math.max(0, combat.participants.length - 1);
    }
    return { combat, removed: before !== combat.participants.length };
  });
}

export async function nextTurn(channelId) {
  return updateCombatOrThrow(channelId, (combat) => {
    if (combat.participants.length === 0) return combat;

    combat.currentTurnIndex += 1;
    if (combat.currentTurnIndex >= combat.participants.length) {
      combat.currentTurnIndex = 0;
      combat.round += 1;
    }

    return combat;
  });
}

export async function previousTurn(channelId) {
  return updateCombatOrThrow(channelId, (combat) => {
    if (combat.participants.length === 0) return combat;

    combat.currentTurnIndex -= 1;
    if (combat.currentTurnIndex < 0) {
      combat.currentTurnIndex = combat.participants.length - 1;
      combat.round = Math.max(1, combat.round - 1);
    }

    return combat;
  });
}

async function updateCombatOrThrow(channelId, updater) {
  return updateDatabase((db) => {
    const combat = db.combats[channelId];
    if (!combat?.active) {
      throw new Error('Nao ha combate ativo neste canal. Use `/combate iniciar` primeiro.');
    }

    const result = updater(combat);
    combat.updatedAt = new Date().toISOString();
    return result;
  });
}

function sortParticipants(combat) {
  const currentParticipant = combat.participants[combat.currentTurnIndex];
  combat.participants.sort((a, b) => b.initiative - a.initiative || a.name.localeCompare(b.name, 'pt-BR'));

  if (currentParticipant) {
    const nextIndex = combat.participants.findIndex((participant) => participant.id === currentParticipant.id);
    combat.currentTurnIndex = nextIndex >= 0 ? nextIndex : 0;
  } else {
    combat.currentTurnIndex = 0;
  }
}
