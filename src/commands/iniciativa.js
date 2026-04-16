import { SlashCommandBuilder } from 'discord.js';
import { addOrUpdatePlayerInitiative, getCombat } from '../services/combatService.js';
import { findSkill, getDexterityFallback, getSheet } from '../services/characterService.js';
import { getFirstD20, rollDiceExpression } from '../utils/dice.js';
import { formatCombatOrder, successEmbed } from '../utils/formatters.js';
import { signedNumber } from '../utils/text.js';

export const iniciativaCommand = {
  data: new SlashCommandBuilder()
    .setName('iniciativa')
    .setDescription('Entra no combate do canal rolando iniciativa.'),

  async execute(interaction) {
    const combat = await getCombat(interaction.channelId);
    if (!combat?.active) throw new Error('Nao ha combate ativo neste canal. Use `/combate iniciar` primeiro.');

    const sheet = await getSheet(interaction.guildId, interaction.user.id);
    if (!sheet) throw new Error('Voce ainda nao tem ficha neste servidor. Use `/ficha criar` primeiro.');

    const initiativeSkill = findSkill(sheet, 'iniciativa');
    const bonus = initiativeSkill?.bonus ?? getDexterityFallback(sheet);
    const source = initiativeSkill ? 'pericia Iniciativa' : 'DES como fallback';
    const roll = rollDiceExpression(`1d20${signedNumber(bonus)}`);
    const natural = getFirstD20(roll);
    const updatedCombat = await addOrUpdatePlayerInitiative(interaction.channelId, {
      userId: interaction.user.id,
      name: sheet.name,
      initiative: roll.total
    });

    await interaction.reply({
      embeds: [
        successEmbed(
          'Iniciativa registrada',
          `**${sheet.name}** rolou ${natural} ${signedNumber(bonus)} (${source}) = **${roll.total}**.\n\n${formatCombatOrder(updatedCombat)}`
        )
      ]
    });
  }
};
