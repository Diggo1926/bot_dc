import { SlashCommandBuilder } from 'discord.js';
import { rollDiceExpression, formatRollResult } from '../utils/dice.js';
import { infoEmbed } from '../utils/formatters.js';

export const rolarCommand = {
  data: new SlashCommandBuilder()
    .setName('rolar')
    .setDescription('Rola uma expressao de dados.')
    .addStringOption((option) =>
      option
        .setName('expressao')
        .setDescription('Exemplo: 1d20+5, 2d6+3, 4d8-2')
        .setRequired(true)
    ),

  async execute(interaction) {
    const expression = interaction.options.getString('expressao', true);
    const result = rollDiceExpression(expression);
    await interaction.reply({ embeds: [infoEmbed('Rolagem de dados', formatRollResult(result))] });
  }
};
