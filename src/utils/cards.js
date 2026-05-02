const cards = [
    // FEITIÇOS (Encantamentos)
    {
        variant: "purple",
        title: "Intelecto Arcano",
        cost: 2,
        type: "feitiço",
        icon: "🧠",
        description: "+2 no dado para a criatura na tile.",
        diceBonus: 2
    },
    {
        variant: "purple",
        title: "Pacto de Sangue",
        cost: 2,
        type: "feitiço",
        icon: "🩸",
        description: "-2 no dado (riscos e recompensas).",
        diceBonus: -2
    },
    {
        variant: "purple",
        title: "Sorte",
        cost: 2,
        type: "feitiço",
        icon: "🍀",
        description: "+1 no dado para a criatura na tile.",
        diceBonus: 1
    },
    // TERRENOS
    {
        variant: "green",
        title: "O Vale",
        cost: 1,
        type: "terreno",
        icon: "🌄",
        description: "+1 em todas as jogadas adjacentes.",
        terrainBuff: 1
    },
    {
        variant: "green",
        title: "Vulcão",
        cost: 4,
        type: "terreno",
        icon: "🌋",
        description: "+2 em todas as jogadas adjacentes.",
        terrainBuff: 2
    },
    {
        variant: "green",
        title: "Montanha",
        cost: 2,
        type: "terreno",
        icon: "⛰️",
        description: "+2 em todas as jogadas adjacentes.",
        terrainBuff: 2
    },
    {
        variant: "green",
        title: "O Mar",
        cost: 3,
        type: "terreno",
        icon: "🌊",
        description: "+1 próprio, -1 inimigo adjacente.",
        terrainBuff: 1
    },
    // CONSTRUÇÕES
    {
        variant: "blue",
        title: "Torre do Mago",
        cost: 3,
        type: "construção",
        icon: "🗼",
        description: "ATK: 2 | DEF: 4 | +1 no dado para criaturas adjacentes.",
        attack: 2,
        defense: 4,
        passiveEffect: "diceBonus",
        passiveValue: 1
    },
    {
        variant: "blue",
        title: "Aldeia Curativa",
        cost: 4,
        type: "construção",
        icon: "🏕️",
        description: "ATK: 0 | DEF: 3 | Cura 1 de vida por turno.",
        attack: 0,
        defense: 3,
        passiveEffect: "heal",
        passiveValue: 1
    },
    {
        variant: "blue",
        title: "Fortaleza",
        cost: 5,
        type: "construção",
        icon: "🏰",
        description: "ATK: 1 | DEF: 8 | +2 DEF para criaturas adjacentes.",
        attack: 1,
        defense: 8,
        passiveEffect: "defenseBonus",
        passiveValue: 2
    },
    {
        variant: "blue",
        title: "Mina de Ouro",
        cost: 2,
        type: "construção",
        icon: "⛏️",
        description: "ATK: 0 | DEF: 2 | +1 mana extra por turno.",
        attack: 0,
        defense: 2,
        passiveEffect: "manaBonus",
        passiveValue: 1
    },
    // CRIATURAS
    {
        variant: "red",
        title: "O Mago",
        cost: 2,
        type: "criatura",
        icon: "🧙🏻‍♂️",
        description: "ATK: 4 | DEF: 2 | DICE: 6",
        attack: 4,
        defense: 2,
        dice: 6
    },
    {
        variant: "red",
        title: "O Rato",
        cost: 1,
        type: "criatura",
        icon: "🐀",
        description: "ATK: 1 | DEF: 1 | DICE: 6",
        attack: 1,
        defense: 1,
        dice: 6
    },
    {
        variant: "red",
        title: "O Príncipe",
        cost: 3,
        type: "criatura",
        icon: "🤴🏻",
        description: "ATK: 3 | DEF: 1 | DICE: 6",
        attack: 3,
        defense: 1,
        dice: 6
    },
]

export default cards
