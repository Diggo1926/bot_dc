# Tormenta RPG Discord Bot

Bot de Discord em Node.js para mesas de Tormenta RPG. Ele usa slash commands, `discord.js`, persistencia local em JSON e uma arquitetura modular para evoluir para magias, talentos, racas, classes, monstros completos, voz e bancos como SQLite ou PostgreSQL.

## Requisitos

- Node.js 18.17 ou superior
- npm
- Uma aplicacao criada no Discord Developer Portal
- Permissao para adicionar bots ao servidor de teste

## Instalacao

```bash
npm install
cp .env.example .env
```

No Windows PowerShell, se preferir:

```powershell
Copy-Item .env.example .env
```

## Criando a aplicacao no Discord

1. Acesse https://discord.com/developers/applications.
2. Clique em **New Application**.
3. Dê um nome para a aplicacao e confirme.
4. Entre em **Bot** e clique em **Add Bot**.
5. Copie o token do bot em **Reset Token** ou **Copy Token**.
6. Entre em **OAuth2 > General** e copie o **Client ID**.
7. Para adicionar o bot ao servidor, entre em **OAuth2 > URL Generator**.
8. Marque os scopes `bot` e `applications.commands`.
9. Em permissões do bot, marque pelo menos `Send Messages`, `Use Slash Commands`, `Embed Links` e `Read Message History`.
10. Abra a URL gerada e adicione o bot ao servidor.

## Configuracao

Preencha o arquivo `.env`:

```env
DISCORD_TOKEN=token_do_bot
DISCORD_CLIENT_ID=id_da_aplicacao
DISCORD_GUILD_ID=id_do_servidor
```

Para obter o ID do servidor, ative o modo desenvolvedor no Discord em **User Settings > Advanced > Developer Mode**, clique com o botao direito no servidor e use **Copy Server ID**.

## Registrando slash commands

Os comandos sao registrados por servidor, usando `DISCORD_GUILD_ID`, o que torna a atualizacao rapida em desenvolvimento:

```bash
npm run register
```

Rode isso sempre que criar, remover ou alterar a assinatura de comandos slash.

## Rodando em desenvolvimento

```bash
npm run dev
```

Para execucao normal:

```bash
npm start
```

## Persistencia

O estado local fica em `data/db.json`.

Sao persistidos:

- fichas por servidor
- armas, pericias, condicoes e observacoes
- PV e PM atuais
- combates por canal
- rodada atual
- ordem de turno
- inimigos e NPCs manuais

## Comandos

### Dados

- `/rolar expressao`

Exemplos aceitos:

- `1d20`
- `1d20+5`
- `2d6+3`
- `4d8-2`
- `1d20+2d4+3-1`

### Ficha

- `/ficha criar`
- `/ficha ver`
- `/ficha editar`
- `/ficha arma`
- `/ficha remover-arma`
- `/ficha pericia`
- `/ficha remover-pericia`

Cada usuario tem uma ficha por servidor nesta primeira versao. Editar a ficha preserva armas, pericias e condicoes ja cadastradas.

### Testes

- `/teste pericia nome`
- `/teste resistencia tipo`

Resistencias aceitas:

- `fortitude`
- `reflexos`
- `vontade`

### Recursos

- `/pv ver`
- `/pv ajustar valor`
- `/pv zerar`
- `/pm ver`
- `/pm ajustar valor`
- `/pm zerar`

Os valores nunca ficam abaixo de 0 nem acima do maximo salvo na ficha.

### Ataque

- `/ataque arma nome`
- `/ataque arma nome caalvo`

O bot localiza a arma, rola ataque com `1d20 + bonus`, rola dano, detecta ameaca de critico e informa acerto quando a CA alvo e fornecida.

### Condicoes

- `/condicao adicionar nome`
- `/condicao remover nome`
- `/condicao listar`

### Combate e iniciativa

- `/combate iniciar`
- `/iniciativa`
- `/combate ordem`
- `/combate proximo`
- `/combate voltar`
- `/combate encerrar`
- `/combate adicionar-inimigo`
- `/combate remover-participante`

O combate e separado por canal. Jogadores entram com `/iniciativa`; o bot usa a pericia Iniciativa se existir, senao usa DES como fallback. Inimigos e NPCs podem entrar com iniciativa fixa ou rolada.

## Estrutura de pastas

```text
.
|-- data/
|   `-- db.json
|-- src/
|   |-- commands/
|   |-- config/
|   |-- data/
|   |-- services/
|   |-- utils/
|   `-- index.js
|-- .env.example
|-- .gitignore
|-- package.json
`-- README.md
```

## Arquitetura

- `src/commands`: comandos slash e handlers.
- `src/services`: regras de ficha, combate e persistencia.
- `src/utils`: rolagem, parsing, formatacao e normalizacao.
- `src/config`: leitura e validacao de ambiente.
- `src/data`: dados base e pontos de expansao.
- `data/db.json`: banco local inicial.

O projeto esta preparado para trocar o service de persistencia JSON por SQLite ou PostgreSQL sem alterar os comandos. Tambem ha separacao suficiente para adicionar modulos de magias, talentos, racas, classes, monstros e voz.

## Checagem local

```bash
npm run check
```

Esse comando valida a sintaxe do entrypoint. Para validar tudo em runtime, instale as dependencias, registre os comandos e rode o bot com um `.env` preenchido.
