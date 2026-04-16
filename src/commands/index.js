import { ataqueCommand } from './ataque.js';
import { combateCommand } from './combate.js';
import { condicaoCommand } from './condicao.js';
import { fichaCommand } from './ficha.js';
import { iniciativaCommand } from './iniciativa.js';
import { pmCommand } from './pm.js';
import { pvCommand } from './pv.js';
import { rolarCommand } from './rolar.js';
import { testeCommand } from './teste.js';

export const commands = [
  ataqueCommand,
  combateCommand,
  condicaoCommand,
  fichaCommand,
  iniciativaCommand,
  pmCommand,
  pvCommand,
  rolarCommand,
  testeCommand
];

export const commandData = commands.map((command) => command.data.toJSON());

export function buildCommandMap() {
  return new Map(commands.map((command) => [command.data.name, command]));
}
