import { SlashCommandBuilder } from 'discord.js';
import { findWeapon, getSheet } from '../services/characterService.js';
import { formatRollResult, getFirstD20, rollDiceExpression } from '../utils/dice.js';
import { infoEmbed } from '../utils/formatters.js';
import { isCriticalThreat } from '../utils/critical.js';
import { signedNumber } from '../utils/text.js';

export const ataqueCommand = {
  data: new SlashCommandBuilder()
    .setName('ataque')
    .setDescription('Rola ataque e dano com uma arma cadastrada.')
    .addSubcommand((subcommand) =>
      subcommand
        .setName('arma')
        .setDescription('Ataca com uma arma da sua ficha.')
        .addStringOption((option) => option.setName('nome').setDescription('Nome da arma.').setRequired(true))
        .addIntegerOption((option) => option.setName('caalvo').setDescription('CA do alvo, se quiser verificar acerto.').setMinValue(0))
    ),

  async execute(interaction) {
    const sheet = await getSheet(interaction.guildId, interaction.user.id);
    if (!sheet) throw new Error('Voce ainda nao tem ficha neste servidor. Use `/ficha criar` primeiro.');

    const weaponName = interaction.options.getString('nome', true);
    const weapon = findWeapon(sheet, weaponName);
    if (!weapon) throw new Error(`Arma \`${weaponName}\` nao encontrada na sua ficha.`);

    const attackRoll = rollDiceExpression(`1d20${signedNumber(weapon.attackBonus)}`);
    const damageRoll = rollDiceExpression(weapon.damage);
    const natural = getFirstD20(attackRoll);
    const threat = isCriticalThreat(natural, weapon.critical);
    const targetAc = interaction.options.getInteger('caalvo');

    const hitLine = targetAc === null
      ? 'CA alvo nao informada.'
      : attackRoll.total >= targetAc
        ? `Resultado contra CA ${targetAc}: **acertou**.`
        : `Resultado contra CA ${targetAc}: **errou**.`;

    const description = [
      `**Arma:** ${weapon.name}`,
      '',
      '**Ataque**',
      formatRollResult(attackRoll),
      hitLine,
      threat ? `**Ameaca de critico:** sim, natural ${natural} dentro de ${weapon.critical}.` : `**Ameaca de critico:** nao, natural ${natural}.`,
      '',
      '**Dano**',
      formatRollResult(damageRoll),
      '',
      '_Confirmacao de critico fica preparada para expansao futura._'
    ].join('\n');

    await interaction.reply({ embeds: [infoEmbed(`Ataque de ${sheet.name}`, description)] });
  }
};
