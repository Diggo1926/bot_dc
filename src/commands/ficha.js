import { SlashCommandBuilder } from 'discord.js';
import {
  addSkill,
  addWeapon,
  getSheet,
  removeSheet,
  removeSkill,
  removeWeapon,
  saveSheet
} from '../services/characterService.js';
import { formatCharacterSheet, successEmbed, warningEmbed } from '../utils/formatters.js';
import { signedNumber } from '../utils/text.js';

export const fichaCommand = {
  data: new SlashCommandBuilder()
    .setName('ficha')
    .setDescription('Gerencia sua ficha de personagem neste servidor.')
    .addSubcommand((subcommand) => addSheetOptions(subcommand.setName('criar').setDescription('Cria ou substitui sua ficha.'), true))
    .addSubcommand((subcommand) => subcommand.setName('ver').setDescription('Mostra sua ficha.'))
    .addSubcommand((subcommand) => addSheetOptions(subcommand.setName('editar').setDescription('Edita sua ficha mantendo armas e pericias.'), false))
    .addSubcommand((subcommand) =>
      subcommand
        .setName('arma')
        .setDescription('Cadastra ou atualiza uma arma.')
        .addStringOption((option) => option.setName('nome').setDescription('Nome da arma.').setRequired(true))
        .addIntegerOption((option) => option.setName('ataque').setDescription('Bonus total de ataque.').setRequired(true))
        .addStringOption((option) => option.setName('dano').setDescription('Dano da arma. Ex: 1d8+4.').setRequired(true))
        .addStringOption((option) => option.setName('critico').setDescription('Critico. Ex: 19-20/x2.').setRequired(true))
        .addStringOption((option) => option.setName('observacao').setDescription('Observacao opcional.'))
    )
    .addSubcommand((subcommand) =>
      subcommand
        .setName('remover-arma')
        .setDescription('Remove uma arma cadastrada.')
        .addStringOption((option) => option.setName('nome').setDescription('Nome da arma.').setRequired(true))
    )
    .addSubcommand((subcommand) =>
      subcommand
        .setName('pericia')
        .setDescription('Cadastra ou atualiza uma pericia.')
        .addStringOption((option) => option.setName('nome').setDescription('Nome da pericia.').setRequired(true))
        .addIntegerOption((option) => option.setName('bonus').setDescription('Bonus total da pericia.').setRequired(true))
    )
    .addSubcommand((subcommand) =>
      subcommand
        .setName('remover-pericia')
        .setDescription('Remove uma pericia cadastrada.')
        .addStringOption((option) => option.setName('nome').setDescription('Nome da pericia.').setRequired(true))
    ),

  async execute(interaction) {
    const subcommand = interaction.options.getSubcommand();
    const guildId = interaction.guildId;
    const userId = interaction.user.id;

    if (subcommand === 'criar') {
      const sheet = await saveSheet(guildId, userId, readSheetOptions(interaction));
      await interaction.reply({ embeds: [successEmbed('Ficha salva', `Ficha de **${sheet.name}** criada com sucesso.`)] });
      return;
    }

    if (subcommand === 'editar') {
      const existing = await getSheet(guildId, userId);
      if (!existing) throw new Error('Voce ainda nao tem ficha neste servidor. Use `/ficha criar` primeiro.');

      const sheet = await saveSheet(guildId, userId, readSheetOptions(interaction, existing));
      await interaction.reply({ embeds: [successEmbed('Ficha atualizada', `Ficha de **${sheet.name}** atualizada sem apagar armas e pericias.`)] });
      return;
    }

    if (subcommand === 'ver') {
      const sheet = await getSheet(guildId, userId);
      if (!sheet) throw new Error('Voce ainda nao tem ficha neste servidor. Use `/ficha criar` primeiro.');
      await interaction.reply({ embeds: [formatCharacterSheet(sheet)] });
      return;
    }

    if (subcommand === 'arma') {
      const weapon = await addWeapon(guildId, userId, {
        name: interaction.options.getString('nome', true),
        attackBonus: interaction.options.getInteger('ataque', true),
        damage: interaction.options.getString('dano', true),
        critical: interaction.options.getString('critico', true),
        note: interaction.options.getString('observacao') ?? ''
      });
      await interaction.reply({ embeds: [successEmbed('Arma salva', `**${weapon.name}**: ataque ${signedNumber(weapon.attackBonus)}, dano \`${weapon.damage}\`, critico ${weapon.critical}.`)] });
      return;
    }

    if (subcommand === 'remover-arma') {
      const removed = await removeWeapon(guildId, userId, interaction.options.getString('nome', true));
      const embed = removed
        ? successEmbed('Arma removida', 'A arma foi removida da ficha.')
        : warningEmbed('Arma nao encontrada', 'Nenhuma arma com esse nome foi encontrada na sua ficha.');
      await interaction.reply({ embeds: [embed] });
      return;
    }

    if (subcommand === 'pericia') {
      const skill = await addSkill(guildId, userId, {
        name: interaction.options.getString('nome', true),
        bonus: interaction.options.getInteger('bonus', true)
      });
      await interaction.reply({ embeds: [successEmbed('Pericia salva', `**${skill.name}** ${signedNumber(skill.bonus)} foi salva na ficha.`)] });
      return;
    }

    if (subcommand === 'remover-pericia') {
      const removed = await removeSkill(guildId, userId, interaction.options.getString('nome', true));
      const embed = removed
        ? successEmbed('Pericia removida', 'A pericia foi removida da ficha.')
        : warningEmbed('Pericia nao encontrada', 'Nenhuma pericia com esse nome foi encontrada na sua ficha.');
      await interaction.reply({ embeds: [embed] });
    }
  }
};

function addSheetOptions(subcommand, required) {
  return subcommand
    .addStringOption((option) => option.setName('nome').setDescription('Nome do personagem.').setRequired(required))
    .addStringOption((option) => option.setName('raca').setDescription('Raca do personagem.').setRequired(required))
    .addStringOption((option) => option.setName('classe').setDescription('Classe do personagem.').setRequired(required))
    .addIntegerOption((option) => option.setName('nivel').setDescription('Nivel do personagem.').setMinValue(1).setRequired(required))
    .addIntegerOption((option) => option.setName('for').setDescription('Modificador de FOR.').setRequired(required))
    .addIntegerOption((option) => option.setName('des').setDescription('Modificador de DES.').setRequired(required))
    .addIntegerOption((option) => option.setName('con').setDescription('Modificador de CON.').setRequired(required))
    .addIntegerOption((option) => option.setName('int').setDescription('Modificador de INT.').setRequired(required))
    .addIntegerOption((option) => option.setName('sab').setDescription('Modificador de SAB.').setRequired(required))
    .addIntegerOption((option) => option.setName('car').setDescription('Modificador de CAR.').setRequired(required))
    .addIntegerOption((option) => option.setName('ca').setDescription('Classe de armadura.').setMinValue(0).setRequired(required))
    .addIntegerOption((option) => option.setName('pv_atual').setDescription('PV atual.').setMinValue(0).setRequired(required))
    .addIntegerOption((option) => option.setName('pv_max').setDescription('PV maximo.').setMinValue(1).setRequired(required))
    .addIntegerOption((option) => option.setName('pm_atual').setDescription('PM atual.').setMinValue(0).setRequired(required))
    .addIntegerOption((option) => option.setName('pm_max').setDescription('PM maximo.').setMinValue(0).setRequired(required))
    .addIntegerOption((option) => option.setName('fortitude').setDescription('Bonus total de Fortitude.').setRequired(required))
    .addIntegerOption((option) => option.setName('reflexos').setDescription('Bonus total de Reflexos.').setRequired(required))
    .addIntegerOption((option) => option.setName('vontade').setDescription('Bonus total de Vontade.').setRequired(required))
    .addStringOption((option) => option.setName('observacoes').setDescription('Observacoes opcionais.'));
}

function readSheetOptions(interaction, existing = null) {
  return {
    name: interaction.options.getString('nome') ?? existing?.name,
    race: interaction.options.getString('raca') ?? existing?.race,
    className: interaction.options.getString('classe') ?? existing?.className,
    level: interaction.options.getInteger('nivel') ?? existing?.level,
    forca: interaction.options.getInteger('for') ?? existing?.attributes.forca,
    destreza: interaction.options.getInteger('des') ?? existing?.attributes.destreza,
    constituicao: interaction.options.getInteger('con') ?? existing?.attributes.constituicao,
    inteligencia: interaction.options.getInteger('int') ?? existing?.attributes.inteligencia,
    sabedoria: interaction.options.getInteger('sab') ?? existing?.attributes.sabedoria,
    carisma: interaction.options.getInteger('car') ?? existing?.attributes.carisma,
    ca: interaction.options.getInteger('ca') ?? existing?.ca,
    pvCurrent: interaction.options.getInteger('pv_atual') ?? existing?.pv.current,
    pvMax: interaction.options.getInteger('pv_max') ?? existing?.pv.max,
    pmCurrent: interaction.options.getInteger('pm_atual') ?? existing?.pm.current,
    pmMax: interaction.options.getInteger('pm_max') ?? existing?.pm.max,
    fortitude: interaction.options.getInteger('fortitude') ?? existing?.resistances.fortitude,
    reflexos: interaction.options.getInteger('reflexos') ?? existing?.resistances.reflexos,
    vontade: interaction.options.getInteger('vontade') ?? existing?.resistances.vontade,
    notes: interaction.options.getString('observacoes') ?? existing?.notes ?? ''
  };
}
