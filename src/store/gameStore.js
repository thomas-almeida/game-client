import { create } from 'zustand';
import cards from '../utils/cards';

const GRID_SIZE = 4;

const generateGrid = (size = GRID_SIZE) => {
  const mid = Math.floor(size / 2);
  return Array(size).fill(null).map((_, y) =>
    Array(size).fill(null).map((_, x) => ({
      type: 'white',
      occupied: null,
      owner: y >= mid ? 'player' : 'cpu',
      terrain: null,
      buffValue: 0
    }))
  );
};

const createCardInstance = (baseCard) => ({
  ...baseCard,
  id: `${baseCard.title.replace(/\s/g, '-')}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
  currentHp: baseCard.defense || 1,
  maxHp: baseCard.defense || 1,
  hasAttacked: false
});

const getRandomCards = (pool, count) => {
  const shuffled = [...pool].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count).map(createCardInstance);
};

const useGameStore = create((set, get) => ({
  grid: generateGrid(GRID_SIZE),
  turn: 'player',
  phase: 'invoke',
  playerMana: 7,
  playerMaxMana: 7,
  cpuMana: 7,
  cpuMaxMana: 7,
  playerHealth: 20,
  playerMaxHealth: 20,
  cpuHealth: 20,
  cpuMaxHealth: 20,
  playerHand: getRandomCards(cards, 7),
  cpuHand: getRandomCards(cards, 7),
  eventLog: [],
  selectedCard: null,
  attackerCard: null,
  isRollingDice: false,
  diceResult: null,
  combatLog: null,
  playerDiceBonus: 0,
  cpuDiceBonus: 0,
  gameOver: null,

  addEvent: (message, type = 'info') => {
    const event = {
      id: Date.now(),
      message,
      type,
      timestamp: new Date().toLocaleTimeString()
    };
    set(state => ({
      eventLog: [...state.eventLog, event].slice(-50)
    }));
  },

  setPhase: (phase) => set({ phase }),
  setSelectedCard: (card) => set({ selectedCard: card }),
  setAttackerCard: (card) => set({ attackerCard: card }),
  setDiceRolling: (isRolling) => set({ isRollingDice: isRolling }),
  setDiceResult: (result) => set({ diceResult: result }),
  setCombatLog: (log) => set({ combatLog: log }),
  clearCombatLog: () => set({ combatLog: null }),

  drawCard: (target) => {
    const pool = cards;
    if (pool.length === 0) return;
    
    const randomCard = createCardInstance(pool[Math.floor(Math.random() * pool.length)]);
    
    if (target === 'player') {
      set(state => ({ playerHand: [...state.playerHand, randomCard] }));
    } else {
      set(state => ({ cpuHand: [...state.cpuHand, randomCard] }));
    }
    get().addEvent(`${target === 'player' ? 'Jogador' : 'CPU'} comprou ${randomCard.title}`, 'info');
  },

  getSpellBonus: (card) => {
    const title = card.title.toLowerCase();
    if (title.includes('intelecto')) return 2;
    if (title.includes('sorte')) return 1;
    if (title.includes('pacto')) return -2;
    return 0;
  },

  getEnchantmentBonus: (x, y) => {
    const state = get();
    const tile = state.grid[y]?.[x];
    if (!tile || !tile.enchantments) return 0;
    
    let total = 0;
    tile.enchantments.forEach(enchantment => {
      total += get().getSpellBonus(enchantment);
    });
    return total;
  },

  invokeCard: (card, x, y) => {
    const state = get();
    const isPlayer = state.turn === 'player';
    const mana = isPlayer ? state.playerMana : state.cpuMana;
    const targetTile = state.grid[y]?.[x];
    
    if (mana < card.cost) {
      get().addEvent('Mana insuficiente!', 'error');
      return false;
    }

    const owner = isPlayer ? 'player' : 'cpu';
    if (targetTile?.owner !== owner) {
      get().addEvent('Tile inválida!', 'error');
      return false;
    }

    const isEnchantment = card.type === 'feitiço';
    const isTerrain = card.type === 'terreno';
    
    if (isEnchantment) {
      // Pode adicionar múltiplos feitiços
    } else if (targetTile?.occupied) {
      get().addEvent('Tile já ocupada!', 'error');
      return false;
    }

    const newCard = { ...card, hasAttacked: false, owner, isEnchantment };
    const spellBonus = isEnchantment ? get().getSpellBonus(card) : 0;
    
    set(prevState => {
      const newGrid = prevState.grid.map((row, rowIndex) =>
        row.map((tile, colIndex) => {
          if (rowIndex === y && colIndex === x) {
            if (isEnchantment) {
              const currentEnchantments = tile.enchantments || [];
              const updatedOccupied = tile.occupied 
                ? { ...tile.occupied, diceBonus: (tile.occupied.diceBonus || 0) + spellBonus }
                : null;
              return { 
                ...tile, 
                enchantments: [...currentEnchantments, newCard],
                terrain: isTerrain ? newCard : tile.terrain,
                occupied: updatedOccupied
              };
            }
            if (isTerrain) {
              return { 
                ...tile, 
                occupied: newCard,
                terrain: newCard
              };
            }
            return { 
              ...tile, 
              occupied: newCard,
              terrain: tile.terrain
            };
          }
          return tile;
        })
      );

      return {
        grid: newGrid,
        playerMana: isPlayer ? prevState.playerMana - card.cost : prevState.playerMana,
        cpuMana: !isPlayer ? prevState.cpuMana - card.cost : prevState.cpuMana,
        playerHand: isPlayer ? prevState.playerHand.filter(c => c.id !== card.id) : prevState.playerHand,
        cpuHand: !isPlayer ? prevState.cpuHand.filter(c => c.id !== card.id) : prevState.cpuHand,
        selectedCard: null
      };
    });

    if (isEnchantment) {
      if (targetTile?.occupied) {
        get().addEvent(`${card.title} adicionado a ${targetTile.occupied.title}! +${spellBonus} dado`, 'buff');
      } else {
        get().addEvent(`${isPlayer ? 'Jogador' : 'CPU'} encantou tile com ${card.title} (${card.cost} mana)`, 'buff');
      }
    } else {
      get().addEvent(`${isPlayer ? 'Jogador' : 'CPU'} invocou ${card.title} (${card.cost} mana)`, 'invoke');
    }

    return true;
  },

  applySpell: (spell, isPlayer) => {
    const state = get();
    
    let spellEffect = { diceBonus: 0, enemyDiceBonus: 0 };

    const title = spell.title.toLowerCase();
    if (title.includes('intelecto')) spellEffect.diceBonus = 2;
    else if (title.includes('pacto')) spellEffect.diceBonus = -2;
    else if (title.includes('sorte')) spellEffect.diceBonus = 1;

    if (isPlayer) {
      set({ playerDiceBonus: (state.playerDiceBonus || 0) + spellEffect.diceBonus });
    } else {
      set({ cpuDiceBonus: (state.cpuDiceBonus || 0) + spellEffect.diceBonus });
    }

    get().addEvent(`${spell.title} aplicado! ${spellEffect.diceBonus >= 0 ? '+' : ''}${spellEffect.diceBonus} no dado`, 'buff');
  },

  getBuffInfo: (x, y) => {
    const state = get();
    const grid = state.grid;
    
    const tile = grid[y]?.[x];
    if (!tile) return null;
    
    let totalBuff = 0;
    let sources = [];
    let primaryColor = null;
    let hasEnchantment = tile.enchantments && tile.enchantments.length > 0;
    let hasTerrain = tile.terrain && tile.terrain.type === 'terreno';
    let adjacentTerrainColor = null;

    const directions = [[0, 1], [0, -1], [1, 0], [-1, 0]];

    // 1. Terreno na própria tile (prioridade 1 para cor)
    if (hasTerrain) {
      const title = tile.terrain.title.toLowerCase();
      const bonus = title.includes('vale') ? 1 :
                    title.includes('montanha') || title.includes('vulcão') ? 2 :
                    title.includes('mar') ? 1 : 0;
      if (bonus !== 0) {
        totalBuff += bonus;
        sources.push(tile.terrain.title);
        primaryColor = title.includes('vale') ? '#22c55e' :
                       title.includes('vulcão') ? '#ef4444' :
                       title.includes('montanha') ? '#71717a' :
                       title.includes('mar') ? '#3b82f6' : '#22c55e';
      }
    }

    // 2. Terrenos adjacentes (prioridade 2 para cor)
    if (!hasTerrain) {
      directions.forEach(([dx, dy]) => {
        const nx = x + dx;
        const ny = y + dy;
        if (nx >= 0 && nx < GRID_SIZE && ny >= 0 && ny < GRID_SIZE) {
          const adjTile = grid[ny][nx];
          
          // Terrenos adjacentes
          if (adjTile.terrain && adjTile.terrain.type === 'terreno') {
            const title = adjTile.terrain.title.toLowerCase();
            const bonus = title.includes('vale') ? 1 :
                         title.includes('montanha') || title.includes('vulcão') ? 2 :
                         title.includes('mar') ? 1 : 0;
            if (bonus !== 0) {
              totalBuff += bonus;
              sources.push(adjTile.terrain.title);
              if (!primaryColor) {
                primaryColor = title.includes('vale') ? '#22c55e' :
                               title.includes('vulcão') ? '#ef4444' :
                               title.includes('montanha') ? '#71717a' :
                               title.includes('mar') ? '#3b82f6' : '#22c55e';
              }
            }
          }
          
          // Torre do Mago adjacente: +1 no dado
          if (adjTile.occupied && adjTile.occupied.type === 'construção') {
            const title = adjTile.occupied.title.toLowerCase();
            if (title.includes('torre')) {
              const bonus = adjTile.occupied.passiveValue || 1;
              totalBuff += bonus;
              sources.push(adjTile.occupied.title);
              if (!primaryColor) {
                primaryColor = '#3b82f6'; // azul para torre
              }
            }
          }
        }
      });
    }

    // 3. Verificar construções na própria tile (Torre do Mago)
    if (tile.occupied && tile.occupied.type === 'construção') {
      const title = tile.occupied.title.toLowerCase();
      if (title.includes('torre')) {
        const bonus = tile.occupied.passiveValue || 1;
        totalBuff += bonus;
        sources.push(tile.occupied.title);
        if (!primaryColor) {
          primaryColor = '#3b82f6';
        }
      }
    }

    // 3. Enchantments na própria tile (só mostra cor se não tem terreno próprio nem adjacente)
    if (hasEnchantment) {
      tile.enchantments.forEach(enchantment => {
        const bonus = get().getSpellBonus(enchantment);
        totalBuff += bonus;
        sources.push(enchantment.title);
        
        if (!hasTerrain && !primaryColor) {
          const title = enchantment.title.toLowerCase();
          if (title.includes('intelecto')) primaryColor = '#8b5cf6';
          else if (title.includes('sorte')) primaryColor = '#fbbf24';
          else if (title.includes('pacto')) primaryColor = '#991b1b';
        }
      });
    }

    if (totalBuff === 0) return null;

    return { 
      buffValue: totalBuff, 
      buffColor: primaryColor || '#fbbf24', 
      sourceName: sources.join(', '),
      hasEnchantments: tile.enchantments && tile.enchantments.length > 0,
      enchantments: tile.enchantments
    };
  },

  getTerrainBuff: (x, y) => {
    const buffInfo = get().getBuffInfo(x, y);
    return buffInfo ? buffInfo.buffValue : 0;
  },

  attack: async (attacker, targetX, targetY) => {
    const state = get();
    const targetTile = state.grid[targetY][targetX];
    const targetCard = targetTile.occupied;
    
    if (!targetCard || targetCard.owner === attacker.owner) {
      get().addEvent('Alvo inválido!', 'error');
      return;
    }

    const isPlayer = state.turn === 'player';
    const diceBonus = isPlayer ? (state.playerDiceBonus || 0) : (state.cpuDiceBonus || 0);
    const terrainBuff = state.getTerrainBuff(attacker.gridX, attacker.gridY);
    const creatureEnchantBonus = state.getEnchantmentBonus(attacker.gridX, attacker.gridY);
    const totalBonus = diceBonus + terrainBuff + creatureEnchantBonus;

    set({ 
      isRollingDice: true, 
      combatLog: { attacker, target: targetCard, dice: attacker.dice, bonus: totalBonus }
    });

    await new Promise(resolve => setTimeout(resolve, 1500));

    const roll = Math.floor(Math.random() * 20) + 1;
    const finalResult = roll + totalBonus;

    set({ diceResult: { roll, bonus: totalBonus, final: finalResult } });

    const attackSuccessful = finalResult >= attacker.dice;
    const isTargetConstruction = targetCard.type === 'construção';
    
    let damage = 0;
    let targetDestroyed = false;
    let counterAttackDamage = 0;

    if (attackSuccessful) {
      damage = attacker.attack - targetCard.defense;
      if (damage >= targetCard.currentHp || damage > 0) {
        targetDestroyed = true;
      }
    } else if (isTargetConstruction) {
      counterAttackDamage = targetCard.attack || 0;
    }

    const logMessage = attackSuccessful 
      ? `Ataque efetivo! ${attacker.title} (${roll}+${totalBonus}=${finalResult}) vs DICE ${attacker.dice} → ${damage} dano`
      : `Ataque falhou! ${attacker.title} (${roll}+${totalBonus}=${finalResult}) < DICE ${attacker.dice}`;

    get().addEvent(logMessage, attackSuccessful ? 'attack' : 'miss');

    await new Promise(resolve => setTimeout(resolve, 1500));

    // Aplicar contra-ataque da construção se ataque falhou
    if (counterAttackDamage > 0) {
      const attackerOwner = attacker.owner;
      if (attackerOwner === 'player') {
        const newPlayerHealth = state.playerHealth - counterAttackDamage;
        set({ playerHealth: newPlayerHealth });
        get().addEvent(`Contra-ataque! ${targetCard.title} causou ${counterAttackDamage} dano ao jogador!`, 'attack');
        if (newPlayerHealth <= 0) {
          get().checkGameOver();
        }
      } else {
        const newCpuHealth = state.cpuHealth - counterAttackDamage;
        set({ cpuHealth: newCpuHealth });
        get().addEvent(`Contra-ataque! ${targetCard.title} caused ${counterAttackDamage} dano à CPU!`, 'attack');
        if (newCpuHealth <= 0) {
          get().checkGameOver();
        }
      }
    }

    set(prevState => {
      const newGrid = prevState.grid.map((row, y) =>
        row.map((tile, x) => {
          if (x === targetX && y === targetY && targetDestroyed) {
            return { ...tile, occupied: null };
          }
          if (x === attacker.gridX && y === attacker.gridY && attacker.type === 'criatura') {
            return { ...tile, occupied: { ...tile.occupied, hasAttacked: true } };
          }
          return tile;
        })
      );
      return { grid: newGrid };
    });

    // Dano ao jogador quando criatura/construção é destruída
    if (targetDestroyed) {
      const isAttackerPlayer = attacker.owner === 'player';
      
      if (targetCard.type === 'criatura') {
        // Criatura morta: dano = custo de mana
        const manaCost = targetCard.cost || 1;
        if (isAttackerPlayer) {
          const newCpuHealth = state.cpuHealth - manaCost;
          set({ cpuHealth: newCpuHealth });
          get().addEvent(`${targetCard.title} destruída! ${manaCost} dano à CPU (custo mana)!`, 'destroy');
          if (newCpuHealth <= 0) {
            get().checkGameOver();
          }
        } else {
          const newPlayerHealth = state.playerHealth - manaCost;
          set({ playerHealth: newPlayerHealth });
          get().addEvent(`${targetCard.title} destruída! ${manaCost} dano ao jogador (custo mana)!`, 'destroy');
          if (newPlayerHealth <= 0) {
            get().checkGameOver();
          }
        }
      } else if (targetCard.type === 'construção') {
        // Construção destruída: dano = DEF
        const defensePoints = targetCard.defense || 1;
        if (isAttackerPlayer) {
          const newCpuHealth = state.cpuHealth - defensePoints;
          set({ cpuHealth: newCpuHealth });
          get().addEvent(`${targetCard.title} destruída! ${defensePoints} dano à CPU (DEF)!`, 'destroy');
          if (newCpuHealth <= 0) {
            get().checkGameOver();
          }
        } else {
          const newPlayerHealth = state.playerHealth - defensePoints;
          set({ playerHealth: newPlayerHealth });
          get().addEvent(`${targetCard.title} destruída! ${defensePoints} dano ao jogador (DEF)!`, 'destroy');
          if (newPlayerHealth <= 0) {
            get().checkGameOver();
          }
        }
      }
    }

    set({ 
      isRollingDice: false, 
      diceResult: null,
      attackerCard: null,
      combatLog: null
    });
  },

  endTurn: () => {
    const state = get();
    const isPlayerTurn = state.turn === 'player';

    // Reset hasAttacked for creatures of the player who is about to start their turn
    const resetCreaturesAttack = () => {
      const newGrid = state.grid.map((row) =>
        row.map((tile) => {
          if (tile.occupied && tile.occupied.type === 'criatura') {
            const newOccupied = { ...tile.occupied };
            if (isPlayerTurn) {
              // Next turn is CPU, reset CPU creatures
              if (tile.owner === 'cpu') {
                newOccupied.hasAttacked = false;
              }
            } else {
              // Next turn is player, reset player creatures
              if (tile.owner === 'player') {
                newOccupied.hasAttacked = false;
              }
            }
            return { ...tile, occupied: newOccupied };
          }
          return tile;
        })
      );
      return newGrid;
    };

    const newGrid = resetCreaturesAttack();

    // Aplicar efeitos passivos das construções
    const applyPassiveEffects = () => {
      let healAmount = 0;
      let extraMana = 0;
      const grid = state.grid;
      
      grid.forEach((row) => {
        row.forEach((tile) => {
          if (tile.occupied && tile.occupied.type === 'construção') {
            const construction = tile.occupied;
            
            // Aldeia Curativa: Cura 1 por turno
            if (construction.title.toLowerCase().includes('aldeia')) {
              healAmount += construction.passiveValue || 1;
            }
            
            // Mina de Ouro: +1 mana extra por turno
            if (construction.title.toLowerCase().includes('mina')) {
              extraMana += construction.passiveValue || 1;
            }
          }
        });
      });
      
      return { healAmount, extraMana };
    };

    const passiveEffects = applyPassiveEffects();

    if (isPlayerTurn) {
      let newPlayerHealth = state.playerHealth;
      let newPlayerMaxHealth = state.playerMaxHealth;
      let newPlayerMaxMana = state.playerMaxMana;
      let newPlayerMana = state.playerMana;
      
      if (passiveEffects.healAmount > 0) {
        if (newPlayerHealth >= newPlayerMaxHealth) {
          newPlayerMaxHealth += passiveEffects.healAmount;
          newPlayerHealth = newPlayerMaxHealth;
          get().addEvent(`Cura máxima! Vida máxima aumentada para ${newPlayerMaxHealth}!`, 'buff');
        } else {
          const actualHeal = Math.min(passiveEffects.healAmount, newPlayerMaxHealth - newPlayerHealth);
          newPlayerHealth = Math.min(newPlayerHealth + passiveEffects.healAmount, newPlayerMaxHealth);
          get().addEvent(`Aldeia Curativa curou ${actualHeal} de vida!`, 'buff');
        }
      }
      
      if (passiveEffects.extraMana > 0) {
        newPlayerMaxMana = Math.min(newPlayerMaxMana + passiveEffects.extraMana, 10);
        newPlayerMana = Math.min(newPlayerMana + passiveEffects.extraMana, newPlayerMaxMana);
        get().addEvent(`Mina de Ouro concedeu +${passiveEffects.extraMana} mana!`, 'buff');
      }
      
      set({
        turn: 'cpu',
        phase: 'invoke',
        cpuMaxMana: Math.min(state.cpuMaxMana + 1, 10),
        cpuMana: Math.min(state.cpuMaxMana + 1, 10),
        playerDiceBonus: 0,
        attackerCard: null,
        selectedCard: null,
        playerHealth: newPlayerHealth,
        playerMaxHealth: newPlayerMaxHealth,
        playerMaxMana: newPlayerMaxMana,
        playerMana: newPlayerMana,
        grid: newGrid
      });
      get().addEvent('--- TURNO DA CPU ---', 'info');
      get().drawCard('cpu');
    } else {
      let newCpuHealth = state.cpuHealth;
      let newCpuMaxHealth = state.cpuMaxHealth;
      let newCpuMaxMana = state.cpuMaxMana;
      let newCpuMana = state.cpuMana;
      
      if (passiveEffects.healAmount > 0) {
        if (newCpuHealth >= newCpuMaxHealth) {
          newCpuMaxHealth += passiveEffects.healAmount;
          newCpuHealth = newCpuMaxHealth;
          get().addEvent(`Aldeia Curativa da CPU! Vida máxima aumentada para ${newCpuMaxHealth}!`, 'buff');
        } else {
          const actualHeal = Math.min(passiveEffects.healAmount, newCpuMaxHealth - newCpuHealth);
          newCpuHealth = Math.min(newCpuHealth + passiveEffects.healAmount, newCpuMaxHealth);
          get().addEvent(`Aldeia Curativa da CPU curou ${actualHeal} de vida!`, 'buff');
        }
      }
      
      if (passiveEffects.extraMana > 0) {
        newCpuMaxMana = Math.min(newCpuMaxMana + passiveEffects.extraMana, 10);
        newCpuMana = Math.min(newCpuMana + passiveEffects.extraMana, newCpuMaxMana);
        get().addEvent(`Mina de Ouro da CPU concedeu +${passiveEffects.extraMana} mana!`, 'buff');
      }
      
      set({
        turn: 'player',
        phase: 'invoke',
        playerMaxMana: Math.min(state.playerMaxMana + 1, 10),
        playerMana: Math.min(state.playerMaxMana + 1, 10),
        cpuDiceBonus: 0,
        attackerCard: null,
        selectedCard: null,
        cpuHealth: newCpuHealth,
        cpuMaxHealth: newCpuMaxHealth,
        cpuMaxMana: newCpuMaxMana,
        cpuMana: newCpuMana,
        grid: newGrid
      });
      get().addEvent('--- SEU TURNO ---', 'info');
      get().drawCard('player');
    }
  },

  resetGame: () => {
    set({
      grid: generateGrid(GRID_SIZE),
      turn: 'player',
      phase: 'invoke',
      playerMana: 7,
      playerMaxMana: 7,
      cpuMana: 7,
      cpuMaxMana: 7,
      playerHealth: 20,
      playerMaxHealth: 20,
      cpuHealth: 20,
      cpuMaxHealth: 20,
      playerHand: getRandomCards(cards, 7),
      cpuHand: getRandomCards(cards, 7),
      eventLog: [],
      selectedCard: null,
      attackerCard: null,
      isRollingDice: false,
      diceResult: null,
      combatLog: null,
      playerDiceBonus: 0,
      cpuDiceBonus: 0,
      gameOver: null
    });
    get().addEvent('Jogo started! Vita 20 cada.', 'info');
  },

  checkGameOver: () => {
    const { playerHealth, cpuHealth } = get();
    if (playerHealth <= 0) {
      set({ gameOver: 'defeat' });
      get().addEvent('FIM DE JOGO - VOCÊ PERDEU!', 'destroy');
      return true;
    }
    if (cpuHealth <= 0) {
      set({ gameOver: 'victory' });
      get().addEvent('FIM DE JOGO - VOCÊ VENCEU!', 'invoke');
      return true;
    }
    return false;
  }
}));

export { useGameStore };
export default useGameStore;
