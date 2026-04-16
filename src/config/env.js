import 'dotenv/config';

export function getEnv() {
  return {
    token: process.env.DISCORD_TOKEN,
    clientId: process.env.DISCORD_CLIENT_ID,
    guildId: process.env.DISCORD_GUILD_ID
  };
}

export function validateRuntimeEnv({ token }) {
  if (!token) {
    throw new Error('DISCORD_TOKEN nao foi configurado. Copie .env.example para .env e preencha o token.');
  }
}

export function validateCommandRegistrationEnv({ token, clientId, guildId }) {
  const missing = [];
  if (!token) missing.push('DISCORD_TOKEN');
  if (!clientId) missing.push('DISCORD_CLIENT_ID');
  if (!guildId) missing.push('DISCORD_GUILD_ID');

  if (missing.length > 0) {
    throw new Error(`Variaveis ausentes para registrar comandos: ${missing.join(', ')}.`);
  }
}
