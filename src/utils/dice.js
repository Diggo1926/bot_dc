const DICE_TERM_REGEX = /^([+-]?)(?:(\d*)d(\d+)|(\d+))$/i;

export class DiceExpressionError extends Error {
  constructor(message) {
    super(message);
    this.name = 'DiceExpressionError';
  }
}

export function parseDiceExpression(expression) {
  const original = String(expression ?? '').trim();
  if (!original) {
    throw new DiceExpressionError('Informe uma expressao de dados, como `1d20+5` ou `2d6+3`.');
  }

  const compact = original.replace(/\s+/g, '');
  if (!/^[+-]?(?:\d*d\d+|\d+)(?:[+-](?:\d*d\d+|\d+))*$/i.test(compact)) {
    throw new DiceExpressionError('Expressao invalida. Use termos simples como `1d20`, `2d6+3` ou `1d20+5-2`.');
  }

  const terms = compact.match(/[+-]?(?:\d*d\d+|\d+)/gi) ?? [];
  if (terms.length === 0) {
    throw new DiceExpressionError('Nenhum termo valido foi encontrado na expressao.');
  }
  if (terms.length > 20) {
    throw new DiceExpressionError('A expressao tem termos demais. Use no maximo 20 termos.');
  }

  return {
    original,
    terms: terms.map(parseTerm)
  };
}

function parseTerm(rawTerm) {
  const match = rawTerm.match(DICE_TERM_REGEX);
  if (!match) {
    throw new DiceExpressionError(`Termo invalido: ${rawTerm}.`);
  }

  const sign = match[1] === '-' ? -1 : 1;
  const diceQuantity = match[2];
  const diceSides = match[3];
  const flatValue = match[4];

  if (flatValue) {
    const value = Number(flatValue);
    return {
      type: 'flat',
      sign,
      raw: rawTerm,
      value
    };
  }

  const quantity = diceQuantity ? Number(diceQuantity) : 1;
  const sides = Number(diceSides);

  if (quantity < 1 || quantity > 100) {
    throw new DiceExpressionError('Cada bloco deve rolar entre 1 e 100 dados.');
  }
  if (sides < 2 || sides > 1000) {
    throw new DiceExpressionError('Cada dado deve ter entre 2 e 1000 lados.');
  }

  return {
    type: 'dice',
    sign,
    raw: rawTerm,
    quantity,
    sides
  };
}

export function rollDiceExpression(expression, random = Math.random) {
  const parsed = parseDiceExpression(expression);
  const terms = parsed.terms.map((term) => {
    if (term.type === 'flat') {
      const subtotal = term.sign * term.value;
      return {
        ...term,
        subtotal,
        detail: `${term.sign < 0 ? '-' : '+'}${term.value}`
      };
    }

    const rolls = Array.from({ length: term.quantity }, () => Math.floor(random() * term.sides) + 1);
    const rolledTotal = rolls.reduce((sum, value) => sum + value, 0);
    const subtotal = term.sign * rolledTotal;

    return {
      ...term,
      rolls,
      rolledTotal,
      subtotal,
      detail: `${term.sign < 0 ? '-' : '+'}${term.quantity}d${term.sides} [${rolls.join(', ')}]`
    };
  });

  return {
    expression: parsed.original,
    terms,
    total: terms.reduce((sum, term) => sum + term.subtotal, 0)
  };
}

export function formatRollResult(result) {
  const lines = result.terms.map((term) => {
    if (term.type === 'flat') {
      return `• Modificador: ${term.sign < 0 ? '-' : '+'}${term.value} = **${term.subtotal}**`;
    }

    const signal = term.sign < 0 ? '-' : '+';
    return `• ${signal}${term.quantity}d${term.sides}: [${term.rolls.join(', ')}] = **${term.subtotal}**`;
  });

  return [
    `**Expressao:** \`${result.expression}\``,
    ...lines,
    `**Total:** ${result.total}`
  ].join('\n');
}

export function getFirstD20(result) {
  const d20Term = result.terms.find((term) => term.type === 'dice' && term.sides === 20 && term.rolls.length > 0);
  return d20Term?.rolls[0] ?? null;
}
