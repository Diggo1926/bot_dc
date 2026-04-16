import { SlashCommandBuilder } from 'discord.js';
import { findSkill, getSheet } from '../services/characterService.js';
import { formatRollResult, rollDiceExpression } from '../utils/dice.js';
import { infoEmbed } from '../utils/formatters.js';
import { normalizeText, signedNumber } from '../utils/text.js';

const RESISTANCE_KEYS = {
  fortitude: 'fortitude',
  reflexos: 'reflexos',
  vontade: 'vontade'
};

export const testeCommand = {
  data: new SlashCommandBuilder()
    .setName('teste')
    .setDescription('Rola testes de pericia ou resistencia usando sua ficha.')
    .addSubcommand((subcommand) =>
      subcommand
        .setName('pericia')
        .setDescription('Rola 1d20 + bonus de uma pericia cadastrada.')
        .addStringOption((option) => option.setName('nome').setDescription('Nome da pericia.').setRequired(true))
    )
    .addSubcommand((subcommand) =>
      subcommand
        .setName('resistencia')
        .setDescription('Rola 1d20 + uma resistencia salva.')
        .addStringOption((option) =>
          option
            .setName('tipo')
            .setDescription('Tipo de resistencia.')
            .setRequired(true)
            .addChoices(
              { name: 'Fortitude', value: 'fortitude' },
              { name: 'Reflexos', value: 'reflexos' },
              { name: 'Vontade', value: 'vontade' }
            )
        )
    ),

  async execute(interaction) {
    const sheet = await getSheet(interaction.guildId, interaction.user.id);
    if (!sheet) throw new Error('Voce ainda nao tem ficha neste servidor. Use `/ficha criar` primeiro.');

    const subcommand = interaction.options.getSubcommand();
    if (subcommand === 'pericia') {
      const skillName = interaction.options.getString('nome', true);
      const skill = findSkill(sheet, skillName);
      if (!skill) throw new Error(`Pericia \`${skillName}\` nao encontrada na sua ficha.`);

      const result = rollDiceExpression(`1d20${signedNumber(skill.bonus)}`);
      await interaction.reply({ embeds: [infoEmbed(`Teste de ${skill.name}`, formatRollResult(result))] });
      return;
    }

    const type = normalizeText(interaction.options.getString('tipo', true));
    const key = RESISTANCE_KEYS[type];
    if (!key) throw new Error('Resistencia invalida. Use fortitude, reflexos ou vontade.');

    const bonus = sheet.resistances[key];
    const result = rollDiceExpression(`1d20${signedNumber(bonus)}`);
    await interaction.reply({ embeds: [infoEmbed(`Teste de ${key}`, formatRollResult(result))] });
  }
};
