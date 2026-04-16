import { SlashCommandBuilder } from 'discord.js';
import {
  addEnemy,
  endCombat,
  getCombat,
  nextTurn,
  previousTurn,
  removeParticipant,
  startCombat
} from '../services/combatService.js';
import { rollDiceExpression } from '../utils/dice.js';
import { formatCombatOrder, infoEmbed, successEmbed, warningEmbed } from '../utils/formatters.js';

export const combateCommand = {
  data: new SlashCommandBuilder()
    .setName('combate')
    .setDescription('Gerencia combate por canal.')
    .addSubcommand((subcommand) => subcommand.setName('iniciar').setDescription('Inicia um combate neste canal.'))
    .addSubcommand((subcommand) => subcommand.setName('ordem').setDescription('Mostra a ordem de iniciativa.'))
    .addSubcommand((subcommand) => subcommand.setName('proximo').setDescription('Avanca para o proximo turno.'))
    .addSubcommand((subcommand) => subcommand.setName('voltar').setDescription('Volta para o turno anterior.'))
    .addSubcommand((subcommand) => subcommand.setName('encerrar').setDescription('Encerra o combate deste canal.'))
    .addSubcommand((subcommand) =>
      subcommand
        .setName('adicionar-inimigo')
        .setDescription('Adiciona um inimigo ou NPC ao combate.')
        .addStringOption((option) => option.setName('nome').setDescription('Nome do inimigo.').setRequired(true))
        .addIntegerOption((option) => option.setName('iniciativa').setDescription('Iniciativa fixa. Se omitida, rola 1d20.'))
        .addIntegerOption((option) => option.setName('pv').setDescription('PV opcional.').setMinValue(0))
        .addIntegerOption((option) => option.setName('ca').setDescription('CA opcional.').setMinValue(0))
    )
    .addSubcommand((subcommand) =>
      subcommand
        .setName('remover-participante')
        .setDescription('Remove jogador, inimigo ou NPC pelo nome na ordem.')
        .addStringOption((option) => option.setName('nome').setDescription('Nome do participante.').setRequired(true))
    ),

  async execute(interaction) {
    const subcommand = interaction.options.getSubcommand();
    const channelId = interaction.channelId;

    if (subcommand === 'iniciar') {
      const result = await startCombat(interaction.guildId, channelId);
      const embed = result.created
        ? successEmbed('Combate iniciado', 'Use `/iniciativa` para jogadores entrarem na ordem.')
        : warningEmbed('Combate ja ativo', 'Este canal ja tem um combate em andamento.');
      await interaction.reply({ embeds: [embed] });
      return;
    }

    if (subcommand === 'ordem') {
      const combat = await getCombat(channelId);
      if (!combat?.active) throw new Error('Nao ha combate ativo neste canal. Use `/combate iniciar` primeiro.');
      await interaction.reply({ embeds: [infoEmbed('Ordem de combate', formatCombatOrder(combat))] });
      return;
    }

    if (subcommand === 'proximo') {
      const combat = await nextTurn(channelId);
      await interaction.reply({ embeds: [infoEmbed('Proximo turno', formatCombatOrder(combat))] });
      return;
    }

    if (subcommand === 'voltar') {
      const combat = await previousTurn(channelId);
      await interaction.reply({ embeds: [infoEmbed('Turno anterior', formatCombatOrder(combat))] });
      return;
    }

    if (subcommand === 'encerrar') {
      const ended = await endCombat(channelId);
      const embed = ended
        ? successEmbed('Combate encerrado', 'O estado de combate deste canal foi removido.')
        : warningEmbed('Nenhum combate ativo', 'Nao havia combate salvo para este canal.');
      await interaction.reply({ embeds: [embed] });
      return;
    }

    if (subcommand === 'adicionar-inimigo') {
      const fixedInitiative = interaction.options.getInteger('iniciativa');
      const initiative = fixedInitiative ?? rollDiceExpression('1d20').total;
      const { combat, participant } = await addEnemy(channelId, {
        name: interaction.options.getString('nome', true),
        initiative,
        pv: interaction.options.getInteger('pv'),
        ca: interaction.options.getInteger('ca')
      });
      await interaction.reply({
        embeds: [successEmbed('Inimigo adicionado', `**${participant.name}** entrou com iniciativa **${participant.initiative}**.\n\n${formatCombatOrder(combat)}`)]
      });
      return;
    }

    if (subcommand === 'remover-participante') {
      const { combat, removed } = await removeParticipant(channelId, interaction.options.getString('nome', true));
      const embed = removed
        ? successEmbed('Participante removido', formatCombatOrder(combat))
        : warningEmbed('Participante nao encontrado', 'Nenhum participante com esse nome foi encontrado na ordem.');
      await interaction.reply({ embeds: [embed] });
    }
  }
};
