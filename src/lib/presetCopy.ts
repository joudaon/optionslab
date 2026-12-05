import type { Language } from "./i18n";
import type { Preset, StrategyCategory, StrategyLevel } from "./strategy";

interface PresetText {
  name: string;
  description: string;
}

const PRESET_TEXT_ES: Record<string, PresetText> = {
  "long-call": {
    name: "Compra de call",
    description:
      "Compra un call para tener subida ilimitada con riesgo limitado a la prima pagada.",
  },
  "long-put": {
    name: "Compra de put",
    description:
      "Compra un put para ganar con las caídas del precio con un riesgo definido.",
  },
  "covered-call": {
    name: "Call cubierta",
    description:
      "Posee 100 acciones y vende un call OTM para cobrar prima sobre la posición.",
  },
  "cash-secured-put": {
    name: "Put garantizada con efectivo",
    description:
      "Vende un put OTM y reserva efectivo para comprar las acciones si te asignan.",
  },
  "protective-put": {
    name: "Put de protección",
    description:
      "Posee acciones y compra un put para asegurar la posición ante una caída fuerte.",
  },
  "bull-put-spread": {
    name: "Spread de puts alcista",
    description:
      "Vende un put de strike alto y compra otro de strike bajo para cobrar un crédito con riesgo definido.",
  },
  "bear-call-spread": {
    name: "Spread de calls bajista",
    description:
      "Vende un call de strike bajo y compra otro de strike alto para cobrar un crédito con riesgo definido.",
  },
  "iron-butterfly": {
    name: "Mariposa de hierro",
    description:
      "Vende un straddle ATM y compra alas OTM para cobrar prima en un rango estrecho.",
  },
  "iron-condor": {
    name: "Cóndor de hierro",
    description:
      "Vende un spread de calls OTM y otro de puts OTM para cobrar prima dentro de un rango.",
  },
  "long-put-butterfly": {
    name: "Mariposa de puts larga",
    description:
      "Compra un put bajo, vende dos puts ATM y compra un put alto para una apuesta de riesgo definido.",
  },
  "long-call-butterfly": {
    name: "Mariposa de calls larga",
    description:
      "Compra un call bajo, vende dos calls ATM y compra un call alto para una apuesta de riesgo definido.",
  },
  "calendar-call-spread": {
    name: "Spread calendario de calls",
    description:
      "Vende un call ATM cercano y compra el mismo strike con más plazo.",
  },
  "calendar-put-spread": {
    name: "Spread calendario de puts",
    description:
      "Vende un put ATM cercano y compra el mismo strike con más plazo.",
  },
  "diagonal-call-spread": {
    name: "Spread diagonal de calls",
    description:
      "Compra un call de strike bajo con más plazo y vende un call de strike alto cercano.",
  },
  "diagonal-put-spread": {
    name: "Spread diagonal de puts",
    description:
      "Compra un put de strike alto con más plazo y vende un put de strike bajo cercano.",
  },
  "bull-call-spread": {
    name: "Spread de calls alcista",
    description:
      "Compra un call ATM y vende un call de strike más alto para limitar el coste y definir el riesgo.",
  },
  "bear-put-spread": {
    name: "Spread de puts bajista",
    description:
      "Compra un put ATM y vende un put de strike más bajo para una posición bajista más económica.",
  },
  "inverse-iron-butterfly": {
    name: "Mariposa de hierro inversa",
    description:
      "Compra un straddle ATM y vende un strangle OTM para ganar con un movimiento grande.",
  },
  "inverse-iron-condor": {
    name: "Cóndor de hierro inverso",
    description:
      "Compra un strangle interior y vende un strangle más amplio para ganar con la expansión.",
  },
  "short-put-butterfly": {
    name: "Mariposa de puts corta",
    description:
      "Vende un put bajo, compra dos puts ATM y vende un put alto para cobrar crédito.",
  },
  "short-call-butterfly": {
    name: "Mariposa de calls corta",
    description:
      "Vende un call bajo, compra dos calls ATM y vende un call alto para cobrar crédito.",
  },
  "long-straddle": {
    name: "Straddle largo",
    description:
      "Compra un call y un put ATM para ganar con un movimiento grande en cualquier dirección.",
  },
  "long-strangle": {
    name: "Strangle largo",
    description:
      "Compra un call y un put OTM para operar un movimiento grande de forma más económica.",
  },
  collar: {
    name: "Collar",
    description:
      "Posee acciones, compra un put de protección y vende un call para financiar la cobertura.",
  },
  "short-put": {
    name: "Venta de put",
    description:
      "Vende un put al descubierto para cobrar prima, asumiendo el riesgo de asignación por debajo del strike.",
  },
  "short-call": {
    name: "Venta de call",
    description:
      "Vende un call al descubierto para cobrar prima con un riesgo de subida ilimitado.",
  },
  "short-straddle": {
    name: "Straddle corto",
    description:
      "Vende un call y un put ATM para cobrar prima si la acción se queda cerca del strike.",
  },
  "short-strangle": {
    name: "Strangle corto",
    description:
      "Vende un call y un put OTM para cobrar prima si la acción se mantiene en un rango.",
  },
  "long-call-condor": {
    name: "Cóndor de calls largo",
    description:
      "Compra un call bajo, vende dos calls intermedios y compra un call alto para un rango amplio.",
  },
  "long-put-condor": {
    name: "Cóndor de puts largo",
    description:
      "Compra un put alto, vende dos puts intermedios y compra un put bajo para un rango amplio.",
  },
  "call-ratio-backspread": {
    name: "Backspread de ratio de calls",
    description:
      "Vende un call ATM y compra dos calls de strike más alto para apalancar la subida.",
  },
  "put-broken-wing": {
    name: "Mariposa de puts de ala rota",
    description:
      "Una mariposa de puts con alas desiguales, inclinada para cobrar crédito con riesgo direccional.",
  },
  "inverse-call-broken-wing": {
    name: "Ala rota de calls inversa",
    description:
      "El reverso de una mariposa de calls de ala rota, con cuerpo corto y alas largas.",
  },
  "put-ratio-backspread": {
    name: "Backspread de ratio de puts",
    description:
      "Vende un put ATM y compra dos puts de strike más bajo para apalancar la caída.",
  },
  "call-broken-wing": {
    name: "Ala rota de calls",
    description:
      "Una mariposa de calls con alas desiguales, inclinada para cobrar crédito con riesgo direccional.",
  },
  "inverse-put-broken-wing": {
    name: "Ala rota de puts inversa",
    description:
      "El reverso de una mariposa de puts de ala rota, con cuerpo corto y alas largas.",
  },
  "covered-short-straddle": {
    name: "Straddle corto cubierto",
    description:
      "Posee acciones y vende un straddle ATM para maximizar la prima en un mercado lateral.",
  },
  "covered-short-strangle": {
    name: "Strangle corto cubierto",
    description:
      "Posee acciones y vende un strangle OTM para cobrar prima con un rango de beneficio más amplio.",
  },
  "short-call-condor": {
    name: "Cóndor de calls corto",
    description:
      "Vende los calls exteriores y compra los interiores para cobrar crédito.",
  },
  "short-put-condor": {
    name: "Cóndor de puts corto",
    description:
      "Vende los puts exteriores y compra los interiores para cobrar crédito.",
  },
  "bull-call-ladder": {
    name: "Escalera de calls alcista",
    description:
      "Compra un call ATM y vende dos calls de strike más alto para reducir el coste con riesgo al alza.",
  },
  "bear-call-ladder": {
    name: "Escalera de calls bajista",
    description:
      "Vende un call ATM y compra dos calls de strike más alto para cobrar crédito con participación al alza.",
  },
  "bull-put-ladder": {
    name: "Escalera de puts alcista",
    description:
      "Compra un put ATM y vende dos puts de strike más bajo para cobrar crédito con riesgo a la baja.",
  },
  "bear-put-ladder": {
    name: "Escalera de puts bajista",
    description:
      "Vende un put ATM y compra dos puts de strike más bajo para cobrar crédito con participación a la baja.",
  },
  "jade-lizard": {
    name: "Lagarto de jade",
    description:
      "Vende un put y un spread de calls para cobrar crédito sin riesgo al alza si el crédito del call lo cubre.",
  },
  "reverse-jade-lizard": {
    name: "Lagarto de jade inverso",
    description:
      "Compra un put y un spread de calls como imagen espejo del lagarto de jade.",
  },
  "call-ratio-spread": {
    name: "Spread de ratio de calls",
    description:
      "Compra un call ATM y vende dos calls de strike más alto para cobrar crédito con riesgo al alza.",
  },
  "put-ratio-spread": {
    name: "Spread de ratio de puts",
    description:
      "Compra un put ATM y vende dos puts de strike más bajo para cobrar crédito con riesgo a la baja.",
  },
  "long-synthetic-future": {
    name: "Futuro sintético largo",
    description:
      "Compra un call y vende un put al mismo strike para replicar una posición larga en acciones.",
  },
  "short-synthetic-future": {
    name: "Futuro sintético corto",
    description:
      "Vende un call y compra un put al mismo strike para replicar una posición corta en acciones.",
  },
  "synthetic-put": {
    name: "Put sintética",
    description:
      "Compra un call y vende 100 acciones en corto para replicar un put largo.",
  },
  "long-combo": {
    name: "Combo largo",
    description:
      "Compra un call de strike alto y vende un put de strike bajo para una posición larga sintética.",
  },
  "short-combo": {
    name: "Combo corto",
    description:
      "Vende un call de strike alto y compra un put de strike bajo para una posición corta sintética.",
  },
  strip: {
    name: "Strip",
    description:
      "Compra dos puts ATM y un call ATM para inclinar la posición hacia una caída.",
  },
  strap: {
    name: "Strap",
    description:
      "Compra dos calls ATM y un put ATM para inclinar la posición hacia una subida.",
  },
  guts: {
    name: "Guts",
    description:
      "Compra un call y un put ITM para una posición larga de volatilidad con valor intrínseco.",
  },
  "short-guts": {
    name: "Guts corto",
    description:
      "Vende un call y un put ITM para una posición corta de volatilidad con valor intrínseco.",
  },
  "double-diagonal": {
    name: "Doble diagonal",
    description:
      "Combina una diagonal de calls y otra de puts alrededor del spot para una operación amplia de decaimiento temporal.",
  },
};

const LEVELS_ES: Record<StrategyLevel, string> = {
  Novice: "Principiante",
  Intermediate: "Intermedio",
  Advanced: "Avanzado",
  Expert: "Experto",
};

const GROUPS_ES: Record<string, string> = {
  Basic: "Básico",
  Income: "Ingresos",
  Other: "Otros",
  "Credit Spreads": "Spreads de crédito",
  Neutral: "Neutral",
  "Calendar Spreads": "Spreads de calendario",
  "Debit Spreads": "Spreads de débito",
  Directional: "Direccional",
  Straddle: "Straddle",
  Strangle: "Strangle",
  Naked: "Descubierto",
  "Ratio Spreads": "Spreads de ratio",
  Ladders: "Escaleras",
  Synthetic: "Sintético",
  Arbitrage: "Arbitraje",
};

const CATEGORIES_ES: Record<StrategyCategory, string> = {
  Bullish: "Alcista",
  Bearish: "Bajista",
  Neutral: "Neutral",
  Volatility: "Volatilidad",
};

export function presetText(preset: Preset, language: Language): PresetText {
  if (language === "es") {
    return (
      PRESET_TEXT_ES[preset.id] ?? {
        name: preset.name,
        description: preset.description,
      }
    );
  }
  return { name: preset.name, description: preset.description };
}

export function levelLabel(level: StrategyLevel, language: Language): string {
  return language === "es" ? LEVELS_ES[level] : level;
}

export function groupLabel(group: string, language: Language): string {
  return language === "es" ? (GROUPS_ES[group] ?? group) : group;
}

export function categoryLabel(
  category: StrategyCategory,
  language: Language,
): string {
  return language === "es" ? CATEGORIES_ES[category] : category;
}
