import { SlashCommandBuilder } from 'discord.js';
import { adjustResource, getSheet, zeroResource } from '../services/characterService.js';
import { infoEmbed, successEmbed } from '../utils/formatters.js';

export const pvCommand = {
  data: new SlashCommandBuilder()
    .setName('pv')
    .setDescription('Gerencia os pontos de vida da sua ficha.')
    .addSubcommand((subcommand) => subcommand.setName('ver').setDescription('Mostra seus PV atuais.'))
    .addSubcommand((subcommand) =>
      subcommand
        .setName('ajustar')
        .setDescription('Ajusta seus PV. Use valor negativo para dano.')
        .addIntegerOption((option) => option.setName('valor').setDescription('Valor do ajuste.').setRequired(true))
    )
    .addSubcommand((subcommand) => subcommand.setName('zerar').setDescription('Define seus PV atuais como 0.')),

  async execute(interaction) {
    const subcommand = interaction.options.getSubcommand();
    const guildId = interaction.guildId;
    const userId = interaction.user.id;

    if (subcommand === 'ver') {
      const sheet = await getSheet(guildId, userId);
      if (!sheet) throw new Error('Voce ainda nao tem ficha neste servidor. Use `/ficha criar` primeiro.');
      await interaction.reply({ embeds: [infoEmbed('Pontos de Vida', `**${sheet.name}** esta com PV **${sheet.pv.current}/${sheet.pv.max}**.`)] });
      return;
    }

    const pv = subcommand === 'zerar'
      ? await zeroResource(guildId, userId, 'pv')
      : await adjustResource(guildId, userId, 'pv', interaction.options.getInteger('valor', true));

    await interaction.reply({ embeds: [successEmbed('PV atualizado', `Estado atual: **${pv.current}/${pv.max} PV**.`)] });
  }
};
