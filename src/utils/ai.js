import useGameStore from '../store/gameStore';

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

export const cpuAI = async () => {
  const store = useGameStore.getState();
  
  await delay(1000);

  store.addEvent('CPU pensando...', 'cpu');

  await invokePhase();
  
  if (useGameStore.getState().turn !== 'cpu') return;
  
  await delay(1000);
  
  await attackPhase();
  
  await delay(500);
  
  useGameStore.getState().endTurn();
};

async function invokePhase() {
  let keepInvoking = true;
  
  while (keepInvoking) {
    const store = useGameStore.getState();
    const state = useGameStore.getState();
    const currentMana = state.cpuMana;
    const currentHand = state.cpuHand;
    const currentGrid = state.grid;
    
    if (currentMana <= 0) {
      keepInvoking = false;
      break;
    }

    const playableCards = currentHand
      .filter(card => card.cost <= currentMana)
      .sort((a, b) => {
        const priority = { criatura: 3, construção: 2, terreno: 1, feitiço: 0 };
        return (priority[b.type] || 0) - (priority[a.type] || 0);
      });

    if (playableCards.length === 0) {
      keepInvoking = false;
      break;
    }

    const cardToPlay = playableCards[0];

    const validTiles = [];
    currentGrid.forEach((row, y) => {
      row.forEach((tile, x) => {
        if (tile.owner === 'cpu' && !tile.occupied) {
          validTiles.push({ x, y });
        }
      });
    });

    if (validTiles.length > 0) {
      const chosenTile = validTiles[Math.floor(Math.random() * validTiles.length)];
      store.invokeCard(cardToPlay, chosenTile.x, chosenTile.y);
      await delay(800);
      
      const newState = useGameStore.getState();
      if (newState.cpuMana < 1) {
        keepInvoking = false;
      }
    } else {
      keepInvoking = false;
    }
  }
}

async function attackPhase() {
  // Bot passivo - não ataca
  return;
}

export default cpuAI;
