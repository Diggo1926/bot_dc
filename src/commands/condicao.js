import { SlashCommandBuilder } from 'discord.js';
import { addCondition, getSheet, removeCondition } from '../services/characterService.js';
import { infoEmbed, successEmbed, warningEmbed } from '../utils/formatters.js';

export const condicaoCommand = {
  data: new SlashCommandBuilder()
    .setName('condicao')
    .setDescription('Gerencia condicoes ativas na sua ficha.')
    .addSubcommand((subcommand) =>
      subcommand
        .setName('adicionar')
        .setDescription('Adiciona uma condicao ativa.')
        .addStringOption((option) => option.setName('nome').setDescription('Nome da condicao.').setRequired(true))
    )
    .addSubcommand((subcommand) =>
      subcommand
        .setName('remover')
        .setDescription('Remove uma condicao ativa.')
        .addStringOption((option) => option.setName('nome').setDescription('Nome da condicao.').setRequired(true))
    )
    .addSubcommand((subcommand) => subcommand.setName('listar').setDescription('Lista suas condicoes ativas.')),

  async execute(interaction) {
    const subcommand = interaction.options.getSubcommand();
    const guildId = interaction.guildId;
    const userId = interaction.user.id;

    if (subcommand === 'adicionar') {
      const result = await addCondition(guildId, userId, interaction.options.getString('nome', true));
      const embed = result.added
        ? successEmbed('Condicao adicionada', `**${result.condition}** foi adicionada a sua ficha.`)
        : warningEmbed('Condicao ja ativa', `**${result.condition}** ja estava na sua ficha.`);
      await interaction.reply({ embeds: [embed] });
      return;
    }

    if (subcommand === 'remover') {
      const removed = await removeCondition(guildId, userId, interaction.options.getString('nome', true));
      const embed = removed
        ? successEmbed('Condicao removida', 'A condicao foi removida da sua ficha.')
        : warningEmbed('Condicao nao encontrada', 'Nenhuma condicao com esse nome foi encontrada.');
      await interaction.reply({ embeds: [embed] });
      return;
    }

    const sheet = await getSheet(guildId, userId);
    if (!sheet) throw new Error('Voce ainda nao tem ficha neste servidor. Use `/ficha criar` primeiro.');

    const description = sheet.conditions.length
      ? sheet.conditions.map((condition) => `• ${condition}`).join('\n')
      : 'Nenhuma condicao ativa.';
    await interaction.reply({ embeds: [infoEmbed('Condicoes ativas', description)] });
  }
};
