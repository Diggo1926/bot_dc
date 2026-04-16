import { SlashCommandBuilder } from 'discord.js';
import { adjustResource, getSheet, zeroResource } from '../services/characterService.js';
import { infoEmbed, successEmbed } from '../utils/formatters.js';

export const pmCommand = {
  data: new SlashCommandBuilder()
    .setName('pm')
    .setDescription('Gerencia os pontos de mana da sua ficha.')
    .addSubcommand((subcommand) => subcommand.setName('ver').setDescription('Mostra seus PM atuais.'))
    .addSubcommand((subcommand) =>
      subcommand
        .setName('ajustar')
        .setDescription('Ajusta seus PM. Use valor negativo para gasto.')
        .addIntegerOption((option) => option.setName('valor').setDescription('Valor do ajuste.').setRequired(true))
    )
    .addSubcommand((subcommand) => subcommand.setName('zerar').setDescription('Define seus PM atuais como 0.')),

  async execute(interaction) {
    const subcommand = interaction.options.getSubcommand();
    const guildId = interaction.guildId;
    const userId = interaction.user.id;

    if (subcommand === 'ver') {
      const sheet = await getSheet(guildId, userId);
      if (!sheet) throw new Error('Voce ainda nao tem ficha neste servidor. Use `/ficha criar` primeiro.');
      await interaction.reply({ embeds: [infoEmbed('Pontos de Mana', `**${sheet.name}** esta com PM **${sheet.pm.current}/${sheet.pm.max}**.`)] });
      return;
    }

    const pm = subcommand === 'zerar'
      ? await zeroResource(guildId, userId, 'pm')
      : await adjustResource(guildId, userId, 'pm', interaction.options.getInteger('valor', true));

    await interaction.reply({ embeds: [successEmbed('PM atualizado', `Estado atual: **${pm.current}/${pm.max} PM**.`)] });
  }
};
