import { EmbedBuilder } from 'discord.js';
import { signedNumber } from './text.js';

export function successEmbed(title, description) {
  return new EmbedBuilder()
    .setColor(0x2f855a)
    .setTitle(title)
    .setDescription(description);
}

export function infoEmbed(title, description) {
  return new EmbedBuilder()
    .setColor(0x3182ce)
    .setTitle(title)
    .setDescription(description);
}

export function warningEmbed(title, description) {
  return new EmbedBuilder()
    .setColor(0xd69e2e)
    .setTitle(title)
    .setDescription(description);
}

export function errorEmbed(description) {
  return new EmbedBuilder()
    .setColor(0xc53030)
    .setTitle('Algo deu errado')
    .setDescription(description);
}

export function formatCharacterSheet(sheet) {
  const attributes = [
    `FOR ${signedNumber(sheet.attributes.forca)}`,
    `DES ${signedNumber(sheet.attributes.destreza)}`,
    `CON ${signedNumber(sheet.attributes.constituicao)}`,
    `INT ${signedNumber(sheet.attributes.inteligencia)}`,
    `SAB ${signedNumber(sheet.attributes.sabedoria)}`,
    `CAR ${signedNumber(sheet.attributes.carisma)}`
  ].join(' | ');

  const defenses = [
    `CA **${sheet.ca}**`,
    `PV **${sheet.pv.current}/${sheet.pv.max}**`,
    `PM **${sheet.pm.current}/${sheet.pm.max}**`,
    `Fort ${signedNumber(sheet.resistances.fortitude)}`,
    `Ref ${signedNumber(sheet.resistances.reflexos)}`,
    `Von ${signedNumber(sheet.resistances.vontade)}`
  ].join(' | ');

  const skills = sheet.skills.length
    ? sheet.skills.map((skill) => `• ${skill.name} ${signedNumber(skill.bonus)}`).join('\n')
    : 'Nenhuma pericia cadastrada.';

  const weapons = sheet.weapons.length
    ? sheet.weapons.map((weapon) => `• ${weapon.name}: ataque ${signedNumber(weapon.attackBonus)}, dano \`${weapon.damage}\`, critico ${weapon.critical}${weapon.note ? ` (${weapon.note})` : ''}`).join('\n')
    : 'Nenhuma arma cadastrada.';

  const conditions = sheet.conditions.length ? sheet.conditions.map((condition) => `• ${condition}`).join('\n') : 'Nenhuma condicao ativa.';

  return new EmbedBuilder()
    .setColor(0x805ad5)
    .setTitle(`${sheet.name} - Nivel ${sheet.level}`)
    .setDescription(`${sheet.race} ${sheet.className}`)
    .addFields(
      { name: 'Atributos', value: attributes },
      { name: 'Defesas e Recursos', value: defenses },
      { name: 'Pericias', value: skills, inline: true },
      { name: 'Armas', value: weapons, inline: true },
      { name: 'Condicoes', value: conditions },
      { name: 'Observacoes', value: sheet.notes || 'Sem observacoes.' }
    );
}

export function formatCombatOrder(combat) {
  if (!combat || combat.participants.length === 0) {
    return 'Nenhum participante no combate.';
  }

  const lines = combat.participants.map((participant, index) => {
    const marker = index === combat.currentTurnIndex ? '▶ ' : '  ';
    const details = [];
    if (participant.userId) details.push(`<@${participant.userId}>`);
    if (participant.pv !== null && participant.pv !== undefined) details.push(`PV ${participant.pv}`);
    if (participant.ca !== null && participant.ca !== undefined) details.push(`CA ${participant.ca}`);

    return `${marker}**${index + 1}. ${participant.name}** - iniciativa ${participant.initiative}${details.length ? ` (${details.join(' | ')})` : ''}`;
  });

  return [`**Rodada ${combat.round}**`, ...lines].join('\n');
}
