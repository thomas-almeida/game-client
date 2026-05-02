# Game de Cartas Táctico - Regras e Documentação

## Visão Geral
Um jogo de cartas táctico 3D com tabuleiro PVE onde o jogador enfrenta um bot. O objetivo é causar 20 pontos de dano ao oponente.

---

## Tipos de Cartas

### 1. Criaturas
Cartas que podem atacar no campo de batalha.

| Nome | Custo | ATK | DEF | DICE | Descrição |
|------|-------|-----|-----|------|-----------|
| O Rato | 1 | 1 | 1 | 6 | Criatura básica |
| O Mago | 2 | 4 | 2 | 6 | Alta offensive |
| O Príncipe | 3 | 3 | 1 | 6 | Equilibrado |

**Comportamento:**
- Invocadas no campo do jogador
- Podem atacar na fase de ataque
- Ao morrer: custo de mana é debitado da vida do dono

---

### 2. Terrenos
Buffs passivos que afetam tiles adjacentes.

| Nome | Custo | Buff Adjacente | Emoji |
|------|-------|----------------|-------|
| O Vale | 1 | +1 | 🌄 |
| O Mar | 3 | +1 (própria), -1 (inimigo) | 🌊 |
| Vulcão | 4 | +2 | 🌋 |
| Montanha | 2 | +2 | ⛰️ |

**Comportamento:**
- Buffam tiles adjacentes (cima, baixo, esquerda, direita)
- Não ocupam a tile (são independentes)
- Efeito permanente

---

### 3. Feitiços (Encantamentos)
Buffs que afetam apenas a própria tile onde são invocados.

| Nome | Custo | Buff | Emoji |
|------|-------|------|-------|
| Sorte | 2 | +1 | 🍀 |
| Intelecto Arcano | 2 | +2 | 🧠 |
| Pacto de Sangue | 2 | -2 | 🩸 |

**Comportamento:**
- Podem ser invocados em qualquer tile do jogador (vazia ou com criatura)
- Múltiplos feitiços podem ser adicionados na mesma tile
- Buff aplicável apenas à criatura na mesma tile
- Não buffam tiles adjacentes

---

### 4. Construções
Estruturas estáticas com efeitos passivos e capacidade de contra-atacar.

| Nome | Custo | ATK | DEF | Efeito Passivo | Emoji |
|------|-------|-----|-----|----------------|-------|
| Torre do Mago | 3 | 2 | 4 | +1 no dado para criaturas aliadas | 🗼 |
| Aldeia Curativa | 4 | 0 | 3 | Cura 1 de vida por turno | 🏕️ |
| Fortaleza | 5 | 1 | 8 | +2 DEF para criaturas adjacentes | 🏰 |
| Mina de Ouro | 2 | 0 | 2 | +1 mana extra por turno | ⛏️ |

**Comportamento:**
- Invocadas como ocupam a tile (como criaturas)
- NÃO podem attacking directly
- Contra-atacam quando atacadas: se o atacante FALHAR no dado D20, a construção causa dano ao jogador inimigo igual ao seu ATK
- Podem ser destruídas por criaturas inimigas
- Ao ser destruída: DEF é debitada da vida do dono

---

## Sistema de Combate

### Fluxo de Ataque

1. **Selecionar criatura** no campo do jogador (tilesHighlighted)
2. **Selecionar alvo** (criatura ou construção inimiga)
3. **Confirmar ataque**
4. **Rolar Dado D20**: Clicar no dado para rolar
5. **Calcular resultado**:
   - Se `resultado + bônus >= DICE da criatura` → Ataque bem-sucedido
   - Se `resultado + bônus < DICE` → Ataque falhou

### Bônus no Dado

- **Feitiços na mesma tile**: +1 a +2 (depende do feitiço)
- **Terrenos adjacentes**: +1 a +2 (depende do terreno)
- **Construção "Torre do Mago" adjacente**: +1

### Dano Causado

| Situação | Dano ao Jogador |
|----------|-----------------|
| Criatura morre | Custo de mana da criatura |
| Construção destruída | DEF da construção |
| Ataque a construção FALHA | ATK da construção |

---

## Vida dos Jogadores

- **Vida inicial**: 20 pontos
- **Condição de vitória**: Reduzir a vida do oponente para 0
- **Dano causado**: Ver tabela acima

---

## Turnos

### Fase de Invocação
- Jogador pode invocar cartas (custa mana)
- ordem de prioridade: criaturas > construções > terrenos > feitiços

### Fase de Ataque
- Criaturas podem atacar uma vez por turno
- Após atacar, não podem atacar novamente

### Final de Turno
- Mana aumenta em +1 (máximo 10)
- Efeitos de construções são aplicados (cura, mana extra)
- Turno passa para o próximo jogador

---

## Sistema de Mana

- **Mana inicial**: 7
- **Custo**: Cada carta tem um custo de mana
- **Incremento**: +1 por turno (máximo 10)
- **Mana extra**: Construção "Mina de Ouro" fornece +1 por turno

---

## Grid do Jogo

- **Tamanho**: 4x4
- **Divisão**: 
  - 2 linhas superiores = campo da CPU
  - 2 linhas inferiores = campo do jogador
- **Tiles**: Identificadas por coordenadas (x,y)

---

## Fluxo do Jogo

1. **Início**: Ambos os jogadores recebem 7 cartas
2. **Turno do Jogador**:
   - Ganha mana
   - Fase de Invocação: joga cartas
   - Fase de Ataque: ataca com criaturas
   - Finaliza turno
3. **Turno da CPU** (Bot passivo):
   - Ganha mana
   - Invoca cartas (lógica simples)
   - Não ataca
   - Finaliza turno
4. **Repetir** até alguém atingir 0 de vida

---

## Glossário

- **DICE**: Valor mínimo no dado para ataque ser efetivo
- **ATK**: Pontos de ataque da carta
- **DEF**: Pontos de defesa da carta
- **Buff**: Bônus temporário ou permanente
- **Criatura morta**: Carta removida do campo
- **Construção destruída**: Estrutura removida do campo
- **Turno**: Uma rodada completa de ambos os jogadores
