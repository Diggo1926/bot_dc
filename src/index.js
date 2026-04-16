import { Client, Collection, Events, GatewayIntentBits, REST, Routes } from 'discord.js';
import { commandData, buildCommandMap } from './commands/index.js';
import { getEnv, validateCommandRegistrationEnv, validateRuntimeEnv } from './config/env.js';
import { errorEmbed } from './utils/formatters.js';
import { DiceExpressionError } from './utils/dice.js';

const env = getEnv();

if (process.argv.includes('--register-commands')) {
  await registerCommands(env);
  process.exit(0);
}

validateRuntimeEnv(env);

const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

client.commands = new Collection(buildCommandMap());

client.once(Events.ClientReady, (readyClient) => {
  console.log(`Bot conectado como ${readyClient.user.tag}.`);
});

client.on(Events.InteractionCreate, async (interaction) => {
  if (!interaction.isChatInputCommand()) return;

  if (!interaction.guildId) {
    await interaction.reply({
      embeds: [errorEmbed('Este bot funciona apenas dentro de servidores.')],
      ephemeral: true
    });
    return;
  }

  const command = client.commands.get(interaction.commandName);
  if (!command) {
    await interaction.reply({
      embeds: [errorEmbed('Comando nao encontrado no catalogo local do bot.')],
      ephemeral: true
    });
    return;
  }

  try {
    await command.execute(interaction);
  } catch (error) {
    await replyWithError(interaction, error);
  }
});

client.on(Events.Error, (error) => {
  console.error('Erro do cliente Discord:', error);
});

await client.login(env.token);

async function registerCommands(currentEnv) {
  validateCommandRegistrationEnv(currentEnv);

  const rest = new REST({ version: '10' }).setToken(currentEnv.token);
  await rest.put(
    Routes.applicationGuildCommands(currentEnv.clientId, currentEnv.guildId),
    { body: commandData }
  );

  console.log(`Registrados ${commandData.length} comandos slash no servidor ${currentEnv.guildId}.`);
}

async function replyWithError(interaction, error) {
  const friendlyMessage = getFriendlyErrorMessage(error);
  const payload = {
    embeds: [errorEmbed(friendlyMessage)],
    ephemeral: true
  };

  console.error(error);

  if (interaction.deferred || interaction.replied) {
    await interaction.followUp(payload);
    return;
  }

  await interaction.reply(payload);
}

function getFriendlyErrorMessage(error) {
  if (error instanceof DiceExpressionError) return error.message;
  if (error?.message) return error.message;
  return 'Ocorreu um erro inesperado ao executar o comando.';
}
