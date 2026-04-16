# Instrucoes para Rodar no Discord e Manual do Bot

Este guia explica como colocar o bot para funcionar no Discord e como usar todos os comandos em uma mesa de Tormenta RPG.

## Parte 1: Como Colocar o Bot para Funcionar no Discord

### 1. Requisitos

Voce precisa ter instalado:

- Node.js 18.17 ou superior
- npm
- VS Code
- Uma conta no Discord
- Permissao para adicionar bots ao servidor onde voce vai testar

Para conferir se o Node.js esta instalado:

```powershell
node -v
```

Para conferir o npm:

```powershell
npm -v
```

No PowerShell deste projeto, se `npm` for bloqueado por politica de execucao, use `npm.cmd` nos comandos.

## 2. Instalar as Dependencias

Abra o terminal na pasta do projeto:

```powershell
cd "C:\Users\Diggo.Dev\Documents\projetos pessoais\bot_dc"
```

Instale as dependencias:

```powershell
npm.cmd install
```

Se seu PowerShell permitir `npm` normalmente, tambem pode usar:

```powershell
npm install
```

## 3. Criar a Aplicacao no Discord Developer Portal

1. Acesse: https://discord.com/developers/applications
2. Clique em **New Application**.
3. Escolha um nome para a aplicacao.
4. Clique em **Create**.
5. No menu lateral, entre em **Bot**.
6. Clique em **Add Bot**.
7. Confirme a criacao do bot.

## 4. Copiar o Token do Bot

1. Ainda na aba **Bot**, procure a area de token.
2. Clique em **Reset Token** ou **Copy Token**.
3. Guarde esse token com cuidado.

Importante: nunca publique o token do bot no GitHub, Discord ou qualquer lugar publico. Ele deve ficar apenas no arquivo `.env`.

## 5. Copiar o Client ID

1. No Discord Developer Portal, entre em **OAuth2 > General**.
2. Copie o valor de **Client ID**.

Esse valor sera usado em `DISCORD_CLIENT_ID`.

## 6. Copiar o ID do Servidor

Para registrar comandos rapidamente em desenvolvimento, este projeto usa comandos por servidor.

1. No Discord, abra **User Settings**.
2. Entre em **Advanced**.
3. Ative **Developer Mode**.
4. Clique com o botao direito no servidor onde o bot sera usado.
5. Clique em **Copy Server ID**.

Esse valor sera usado em `DISCORD_GUILD_ID`.

## 7. Criar e Preencher o Arquivo .env

Na pasta do projeto, copie o exemplo:

```powershell
Copy-Item .env.example .env
```

Abra o arquivo `.env` e preencha:

```env
DISCORD_TOKEN=cole_o_token_do_bot_aqui
DISCORD_CLIENT_ID=cole_o_client_id_aqui
DISCORD_GUILD_ID=cole_o_id_do_servidor_aqui
```

## 8. Convidar o Bot para o Servidor

No Discord Developer Portal:

1. Entre em **OAuth2 > URL Generator**.
2. Em **Scopes**, marque:
   - `bot`
   - `applications.commands`
3. Em **Bot Permissions**, marque:
   - `Send Messages`
   - `Use Slash Commands`
   - `Embed Links`
   - `Read Message History`
4. Copie a URL gerada.
5. Abra a URL no navegador.
6. Escolha o servidor.
7. Autorize o bot.

## 9. Registrar os Slash Commands

Depois de preencher o `.env`, rode:

```powershell
npm.cmd run register
```

Se tudo estiver correto, o terminal deve mostrar que os comandos foram registrados.

Sempre que voce alterar comandos slash, rode esse comando novamente.

## 10. Rodar o Bot

Para rodar em desenvolvimento:

```powershell
npm.cmd run dev
```

Para rodar normalmente:

```powershell
npm.cmd start
```

Quando estiver funcionando, o terminal deve mostrar uma mensagem parecida com:

```text
Bot conectado como NomeDoBot#0000.
```

## 11. Onde os Dados Ficam Salvos

O bot usa persistencia local em JSON.

Arquivo do banco:

```text
data/db.json
```

Esse arquivo salva:

- fichas por servidor
- armas
- pericias
- condicoes
- PV e PM atuais
- combates por canal
- ordem de iniciativa
- rodada atual
- inimigos e NPCs adicionados manualmente

## Parte 2: Manual de Uso do Bot

## Visao Geral

O bot foi criado para ajudar uma mesa real de Tormenta RPG.

Ele permite:

- rolar dados com expressoes simples
- criar e consultar fichas
- cadastrar armas
- cadastrar pericias
- rolar testes de pericia
- rolar resistencias
- controlar PV e PM
- fazer ataques com armas cadastradas
- controlar condicoes
- iniciar e conduzir combates por canal
- adicionar inimigos e NPCs na iniciativa

Cada usuario pode ter 1 ficha por servidor nesta primeira versao.

## 1. Rolagem de Dados

### Comando

```text
/rolar expressao
```

### Exemplos

```text
/rolar expressao:1d20
/rolar expressao:1d20+5
/rolar expressao:2d6+3
/rolar expressao:4d8-2
/rolar expressao:1d20+2d6+3-1
```

### O que o bot mostra

- expressao original
- resultados individuais dos dados
- subtotal de cada bloco
- total final

### Exemplo de resposta

```text
Expressao: 2d6+3
+2d6: [4, 2] = 6
Modificador: +3 = 3
Total: 9
```

## 2. Ficha de Personagem

O comando principal e:

```text
/ficha
```

Ele possui varios subcomandos.

## 2.1 Criar Ficha

### Comando

```text
/ficha criar
```

### Campos da ficha

- nome
- raca
- classe
- nivel
- FOR
- DES
- CON
- INT
- SAB
- CAR
- CA
- PV atual
- PV maximo
- PM atual
- PM maximo
- Fortitude
- Reflexos
- Vontade
- observacoes opcionais

### Exemplo

```text
/ficha criar nome:Aric raca:Humano classe:Guerreiro nivel:3 for:4 des:2 con:3 int:0 sab:1 car:-1 ca:21 pv_atual:42 pv_max:42 pm_atual:12 pm_max:12 fortitude:8 reflexos:5 vontade:3 observacoes:Devoto de Valkaria
```

## 2.2 Ver Ficha

### Comando

```text
/ficha ver
```

Mostra a ficha completa em formato organizado, incluindo:

- dados principais
- atributos
- defesas
- PV e PM
- resistencias
- pericias
- armas
- condicoes
- observacoes

## 2.3 Editar Ficha

### Comando

```text
/ficha editar
```

Esse comando atualiza os campos principais da ficha sem apagar:

- armas ja cadastradas
- pericias ja cadastradas
- condicoes ativas

Use quando o personagem subir de nivel, mudar PV maximo, PM maximo, CA ou resistencias.

## 3. Armas

Cada arma possui:

- nome
- bonus de ataque
- dano
- critico
- observacao opcional

## 3.1 Cadastrar ou Atualizar Arma

### Comando

```text
/ficha arma
```

### Exemplo

```text
/ficha arma nome:espada longa ataque:7 dano:1d8+4 critico:19-20/x2 observacao:arma principal
```

Se ja existir uma arma com o mesmo nome, ela sera atualizada.

## 3.2 Remover Arma

### Comando

```text
/ficha remover-arma nome
```

### Exemplo

```text
/ficha remover-arma nome:espada longa
```

## 4. Pericias

As pericias sao cadastradas manualmente com o bonus total.

## 4.1 Cadastrar ou Atualizar Pericia

### Comando

```text
/ficha pericia
```

### Exemplo

```text
/ficha pericia nome:iniciativa bonus:6
/ficha pericia nome:furtividade bonus:9
/ficha pericia nome:perceber bonus:4
```

Se ja existir uma pericia com o mesmo nome, ela sera atualizada.

## 4.2 Remover Pericia

### Comando

```text
/ficha remover-pericia nome
```

### Exemplo

```text
/ficha remover-pericia nome:furtividade
```

## 5. Testes

## 5.1 Teste de Pericia

### Comando

```text
/teste pericia nome
```

### Exemplo

```text
/teste pericia nome:iniciativa
/teste pericia nome:furtividade
/teste pericia nome:perceber
```

O bot rola:

```text
1d20 + bonus salvo da pericia
```

Se a pericia nao estiver cadastrada, o bot avisa.

## 5.2 Teste de Resistencia

### Comando

```text
/teste resistencia tipo
```

### Tipos aceitos

- fortitude
- reflexos
- vontade

### Exemplos

```text
/teste resistencia tipo:fortitude
/teste resistencia tipo:reflexos
/teste resistencia tipo:vontade
```

O bot rola:

```text
1d20 + bonus salvo da resistencia
```

## 6. PV

## 6.1 Ver PV

```text
/pv ver
```

Mostra os PV atuais e maximos.

## 6.2 Ajustar PV

```text
/pv ajustar valor
```

Use valor negativo para dano e positivo para cura.

### Exemplos

```text
/pv ajustar valor:-8
/pv ajustar valor:5
```

Regras:

- nunca fica abaixo de 0
- nunca passa do PV maximo
- sempre mostra o estado atual depois da alteracao

## 6.3 Zerar PV

```text
/pv zerar
```

Define os PV atuais como 0.

## 7. PM

## 7.1 Ver PM

```text
/pm ver
```

Mostra os PM atuais e maximos.

## 7.2 Ajustar PM

```text
/pm ajustar valor
```

Use valor negativo para gasto e positivo para recuperacao.

### Exemplos

```text
/pm ajustar valor:-3
/pm ajustar valor:2
```

Regras:

- nunca fica abaixo de 0
- nunca passa do PM maximo
- sempre mostra o estado atual depois da alteracao

## 7.3 Zerar PM

```text
/pm zerar
```

Define os PM atuais como 0.

## 8. Ataque

## 8.1 Atacar com Arma Cadastrada

### Comando

```text
/ataque arma nome
```

### Exemplo sem CA alvo

```text
/ataque arma nome:espada longa
```

### Exemplo com CA alvo

```text
/ataque arma nome:espada longa caalvo:18
```

O bot faz:

- localiza a arma na ficha
- rola ataque com `1d20 + bonus de ataque`
- rola dano usando a expressao de dano da arma
- detecta ameaca de critico
- se a CA alvo foi informada, mostra se acertou ou errou

### Observacao sobre critico

Nesta versao, o bot detecta ameaca de critico, mas nao faz confirmacao automatica. A estrutura do codigo ja esta preparada para essa expansao.

## 9. Condicoes

Condicoes representam estados ativos do personagem, como:

- caido
- agarrado
- abalado
- envenenado
- atordoado

## 9.1 Adicionar Condicao

```text
/condicao adicionar nome
```

### Exemplo

```text
/condicao adicionar nome:caido
```

O bot impede duplicacao exata da mesma condicao.

## 9.2 Remover Condicao

```text
/condicao remover nome
```

### Exemplo

```text
/condicao remover nome:caido
```

## 9.3 Listar Condicoes

```text
/condicao listar
```

Mostra todas as condicoes ativas na ficha.

## 10. Combate e Iniciativa

O combate funciona por canal.

Isso significa que:

- um canal pode ter um combate ativo
- outro canal pode ter outro combate separado
- a ordem de iniciativa fica salva em `data/db.json`

## 10.1 Iniciar Combate

```text
/combate iniciar
```

Inicia um combate no canal atual.

Depois disso, os jogadores podem usar:

```text
/iniciativa
```

## 10.2 Entrar na Iniciativa

```text
/iniciativa
```

O bot usa:

1. a pericia `iniciativa`, se ela estiver cadastrada na ficha
2. o modificador de DES, se a pericia nao existir

Depois, o bot adiciona ou atualiza o personagem na ordem do combate.

## 10.3 Ver Ordem do Combate

```text
/combate ordem
```

Mostra:

- rodada atual
- ordem dos participantes
- participante do turno atual destacado
- iniciativa de cada participante
- PV e CA de inimigos quando existirem

## 10.4 Avancar Turno

```text
/combate proximo
```

Avanca para o proximo participante.

Quando chega ao fim da ordem, volta para o primeiro participante e aumenta a rodada.

## 10.5 Voltar Turno

```text
/combate voltar
```

Volta para o participante anterior.

Se estiver no primeiro participante, volta para o ultimo e reduz a rodada ate o minimo de 1.

## 10.6 Encerrar Combate

```text
/combate encerrar
```

Remove o combate ativo daquele canal.

## 11. Inimigos e NPCs

O bot aceita participantes que nao sao usuarios do Discord.

Cada inimigo ou NPC pode ter:

- nome
- iniciativa
- PV opcional
- CA opcional

## 11.1 Adicionar Inimigo com Iniciativa Fixa

```text
/combate adicionar-inimigo nome:Goblin iniciativa:17 pv:12 ca:16
```

## 11.2 Adicionar Inimigo com Iniciativa Rolada

Se voce nao informar iniciativa, o bot rola `1d20`.

```text
/combate adicionar-inimigo nome:Goblin pv:12 ca:16
```

## 11.3 Remover Participante

```text
/combate remover-participante nome:Goblin
```

Remove um jogador, inimigo ou NPC pelo nome exibido na ordem.

## 12. Fluxo Recomendado para uma Sessao

Antes da sessao:

1. Cada jogador cria a ficha com `/ficha criar`.
2. Cada jogador cadastra suas armas com `/ficha arma`.
3. Cada jogador cadastra pericias importantes com `/ficha pericia`.
4. O mestre confere fichas com `/ficha ver`, se necessario.

Durante uma cena normal:

1. Use `/rolar` para rolagens livres.
2. Use `/teste pericia` para pericias cadastradas.
3. Use `/teste resistencia` para Fortitude, Reflexos e Vontade.
4. Use `/pv ajustar` e `/pm ajustar` conforme dano, cura, gasto e recuperacao.

Durante combate:

1. Mestre usa `/combate iniciar`.
2. Jogadores usam `/iniciativa`.
3. Mestre adiciona inimigos com `/combate adicionar-inimigo`.
4. Mestre confere ordem com `/combate ordem`.
5. Jogadores usam `/ataque arma`.
6. Mestre avanca turnos com `/combate proximo`.
7. Mestre encerra com `/combate encerrar`.

## 13. Lista Rapida de Todos os Comandos

```text
/rolar expressao

/ficha criar
/ficha ver
/ficha editar
/ficha arma
/ficha remover-arma
/ficha pericia
/ficha remover-pericia

/teste pericia nome
/teste resistencia tipo

/pv ver
/pv ajustar valor
/pv zerar

/pm ver
/pm ajustar valor
/pm zerar

/ataque arma nome
/ataque arma nome caalvo

/condicao adicionar nome
/condicao remover nome
/condicao listar

/combate iniciar
/iniciativa
/combate ordem
/combate proximo
/combate voltar
/combate encerrar
/combate adicionar-inimigo
/combate remover-participante
```

## 14. Problemas Comuns

### Os comandos slash nao aparecem

Rode:

```powershell
npm.cmd run register
```

Confira se `DISCORD_CLIENT_ID` e `DISCORD_GUILD_ID` estao corretos no `.env`.

### O bot nao liga

Confira se `DISCORD_TOKEN` esta preenchido corretamente.

Rode:

```powershell
npm.cmd start
```

Veja a mensagem de erro no terminal.

### O PowerShell bloqueia npm

Use:

```powershell
npm.cmd install
npm.cmd run register
npm.cmd run dev
```

### O bot responde que nao ha ficha

Crie uma ficha primeiro:

```text
/ficha criar
```

### O bot responde que nao ha combate ativo

Inicie um combate no canal:

```text
/combate iniciar
```

### Uma pericia nao funciona no teste

Cadastre a pericia:

```text
/ficha pericia nome:iniciativa bonus:6
```

## 15. Expansoes Futuras Planejadas

A arquitetura ja esta preparada para evoluir com:

- magias
- talentos
- racas completas
- classes completas
- monstros completos
- confirmacao de critico
- banco SQLite ou PostgreSQL
- sistema de voz
- painel web

