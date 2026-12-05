import type { IconName } from "../components/Icon";
import type { Language } from "./i18n";

export type ScenarioChart =
  | "long-call"
  | "short-call"
  | "long-put"
  | "short-put";

export interface LearnScenario {
  side: "buy" | "sell";
  sideLabel: string;
  type: "call" | "put";
  typeLabel: string;
  title: string;
  view: string;
  tone: "bullish" | "bearish";
  icon: IconName;
  story: string;
  chart: ScenarioChart;
  outcomes: {
    label: string;
    detail: string;
    value: string;
    tone: "profit" | "loss";
  }[];
  risk: string;
  reward: string;
}

export interface LearnTerm {
  icon: IconName;
  term: string;
  text: string;
}

export interface LearnGreek {
  icon: IconName;
  name: string;
  tag: string;
  text: string;
  example: string;
  note: string;
}

export interface LearnFaq {
  question: string;
  answer: string;
}

export interface LearnContent {
  eyebrow: string;
  heroTitle: string;
  heroIntro: { text: string; strong?: boolean }[];
  openSimulator: string;
  jumpScenarios: string;
  heroStats: { label: string; value: string }[];
  houseBadges: {
    callTitle: string;
    callSub: string;
    putTitle: string;
    putSub: string;
    premiumTitle: string;
    premiumSub: string;
  };
  houseAxis: string;
  nav: { id: string; label: string }[];
  basics: {
    kicker: string;
    title: string;
    intro: string;
    terms: LearnTerm[];
    steps: { icon: IconName; title: string; text: string }[];
    formulaTitle: string;
    formulaText: string;
  };
  scenarios: {
    kicker: string;
    title: string;
    intro: string;
    items: LearnScenario[];
    cheatTitle: string;
    cheatSub: string;
    cheatHeaders: string[];
    cheatRows: {
      position: string;
      view: string;
      premium: string;
      maxProfit: string;
      maxLoss: string;
    }[];
    cheatNote: string;
  };
  greeks: {
    kicker: string;
    title: string;
    intro: string;
    items: LearnGreek[];
    ruleTitle: string;
    ruleText: string;
  };
  faq: {
    kicker: string;
    title: string;
    intro: string;
    items: LearnFaq[];
  };
  cta: {
    kicker: string;
    title: string;
    text: string;
    button: string;
  };
}

const en: LearnContent = {
  eyebrow: "Options 101",
  heroTitle: "Options, explained with a house.",
  heroIntro: [
    {
      text: "An option is a contract that gives you the right — but not the obligation — to buy or sell something at a fixed price before a set date. To make the mechanics concrete, imagine a ",
    },
    { text: "$300,000 house", strong: true },
    { text: ", a " },
    { text: "three-month deadline", strong: true },
    { text: " and a " },
    { text: "$5,000 reservation fee", strong: true },
    { text: "." },
  ],
  openSimulator: "Open the simulator",
  jumpScenarios: "Jump to the four scenarios",
  heroStats: [
    { label: "Strike", value: "$300,000" },
    { label: "Premium", value: "$5,000" },
    { label: "Expiration", value: "3 months" },
  ],
  houseBadges: {
    callTitle: "Call",
    callSub: "right to buy",
    putTitle: "Put",
    putSub: "right to sell",
    premiumTitle: "$5,000",
    premiumSub: "premium",
  },
  houseAxis: "$300,000 strike",
  nav: [
    { id: "basics", label: "The basics" },
    { id: "scenarios", label: "The 4 scenarios" },
    { id: "playground", label: "Payoff lab" },
    { id: "greeks", label: "Greeks & metrics" },
    { id: "faq", label: "FAQs" },
  ],
  basics: {
    kicker: "Start here",
    title: "The essential terms",
    intro:
      "Learn what the contract represents, how premiums are paid or collected, and what each side agrees to do.",
    terms: [
      {
        icon: "home",
        term: "Underlying",
        text: "The asset the option is about. In this guide, it is the house.",
      },
      {
        icon: "chart",
        term: "Spot price",
        text: "The underlying's current market price. In this simulator it is the displayed simulated quote, not live data; it appears in the ticker and is a reference in the chart and payoff table. It changes with the underlying and is different from the option's strike.",
      },
      {
        icon: "target",
        term: "Strike price",
        text: "The price locked into the contract. Here: $300,000.",
      },
      {
        icon: "calendar",
        term: "Expiration",
        text: "The last date the option is valid. At expiration, an in-the-money contract may be exercised or assigned.",
      },
      {
        icon: "coin",
        term: "Premium",
        text: "The option's price, usually quoted per share for US stock and ETF options. The buyer pays it; the seller collects it.",
      },
      {
        icon: "call",
        term: "Call",
        text: "The buyer's right to BUY the underlying at the strike price. A call seller may have to sell shares if assigned.",
      },
      {
        icon: "put",
        term: "Put",
        text: "The buyer's right to SELL the underlying at the strike price. A put seller may have to buy shares if assigned.",
      },
      {
        icon: "contract",
        term: "Standard contract size",
        text: "One US stock or ETF option contract usually represents 100 shares. Adjusted contracts and index options can have different terms.",
      },
      {
        icon: "delta",
        term: "Premium cash amount",
        text: "For a standard contract: quoted premium per share × 100 shares × contracts. A $2.50 quote means $250 for one contract, before fees.",
      },
      {
        icon: "shield",
        term: "Buy vs. sell to open",
        text: "Buying pays a debit for a right. Selling collects a credit up front but creates an obligation; that credit is not guaranteed profit.",
      },
    ],
    steps: [
      {
        icon: "contract",
        title: "Check the contract size",
        text: "Stock-option quotes are per share. Multiply the quote by 100 and by the number of contracts to estimate the cash amount.",
      },
      {
        icon: "coin",
        title: "Pay or collect the premium",
        text: "A buyer pays premium; a seller receives it. A seller can still lose more than the credit collected if the underlying moves against the position.",
      },
      {
        icon: "calendar",
        title: "Track price and time",
        text: "The option's value can change with the underlying price, time remaining and implied volatility. Plan how to close or manage the position.",
      },
    ],
    formulaTitle: "Premium = intrinsic value + time value",
    formulaText:
      "Intrinsic value is what the option would be worth if it expired right now. Time value reflects the remaining chance of a favorable move. The simulator quotes premium per share and scales option cash flows by 100 shares per standard contract.",
  },
  scenarios: {
    kicker: "The house deal",
    title: "Four ways to trade the same house",
    intro:
      "Every option has a buyer and a seller. The buyer pays the premium and holds a right. The seller receives the premium and takes on an obligation. A call is about buying; a put is about selling.",
    items: [
      {
        side: "buy",
        sideLabel: "Buy",
        type: "call",
        typeLabel: "Call",
        title: "Buy a call",
        view: "Bullish",
        tone: "bullish",
        icon: "call",
        story:
          "You pay a $5,000 premium for the right to buy the house for $300,000 at any time in the next three months. You are never obligated to buy.",
        chart: "long-call",
        outcomes: [
          {
            label: "House rises to $340,000",
            detail:
              "Exercise the call: buy at $300k and own something worth $340k. Gain $40k minus the $5k premium.",
            value: "+$35,000",
            tone: "profit",
          },
          {
            label: "House stays below $300,000",
            detail:
              "Walk away. The deal is no longer useful, so you lose only the reservation fee.",
            value: "-$5,000",
            tone: "loss",
          },
        ],
        risk: "Max loss: $5,000",
        reward: "Max gain: unlimited",
      },
      {
        side: "sell",
        sideLabel: "Sell",
        type: "call",
        typeLabel: "Call",
        title: "Sell a call",
        view: "Bearish / neutral",
        tone: "bearish",
        icon: "call",
        story:
          "You collect $5,000 and promise to sell the house for $300,000 if the buyer exercises. You now have an obligation, not a right.",
        chart: "short-call",
        outcomes: [
          {
            label: "House stays below $300,000",
            detail: "The buyer walks away and you keep the $5,000 premium.",
            value: "+$5,000",
            tone: "profit",
          },
          {
            label: "House rises to $340,000",
            detail:
              "You must sell a $340k house for $300k. That $40k shortfall minus the $5k fee leaves you down $35k.",
            value: "-$35,000",
            tone: "loss",
          },
        ],
        risk: "Max loss: unlimited",
        reward: "Max gain: $5,000",
      },
      {
        side: "buy",
        sideLabel: "Buy",
        type: "put",
        typeLabel: "Put",
        title: "Buy a put",
        view: "Bearish",
        tone: "bearish",
        icon: "put",
        story:
          "You pay a $5,000 premium for the right to sell the house for $300,000 at any time in the next three months. It works like price insurance.",
        chart: "long-put",
        outcomes: [
          {
            label: "House falls to $260,000",
            detail:
              "Exercise the put: sell at $300k a house worth $260k. Gain $40k minus the $5k premium.",
            value: "+$35,000",
            tone: "profit",
          },
          {
            label: "House stays above $300,000",
            detail:
              "Let the option expire. You lose the premium, but the house can still be sold at the higher market price.",
            value: "-$5,000",
            tone: "loss",
          },
        ],
        risk: "Max loss: $5,000",
        reward: "Max gain: $295,000 (house to zero)",
      },
      {
        side: "sell",
        sideLabel: "Sell",
        type: "put",
        typeLabel: "Put",
        title: "Sell a put",
        view: "Bullish / neutral",
        tone: "bullish",
        icon: "put",
        story:
          "You collect $5,000 and promise to buy the house for $300,000 if the buyer exercises. You are being paid to stand ready as a buyer.",
        chart: "short-put",
        outcomes: [
          {
            label: "House stays above $300,000",
            detail:
              "The buyer does not exercise and you keep the $5,000 premium.",
            value: "+$5,000",
            tone: "profit",
          },
          {
            label: "House falls to $260,000",
            detail:
              "You must buy a $260k house for $300k. That $40k loss minus the $5k fee leaves you down $35k.",
            value: "-$35,000",
            tone: "loss",
          },
        ],
        risk: "Max loss: $295,000 (house to zero)",
        reward: "Max gain: $5,000",
      },
    ],
    cheatTitle: "The four positions at a glance",
    cheatSub: "Using the $300,000 strike and $5,000 premium example.",
    cheatHeaders: ["Position", "Market view", "Premium", "Max profit", "Max loss"],
    cheatRows: [
      {
        position: "Buy call",
        view: "Bullish",
        premium: "Pay $5,000",
        maxProfit: "Unlimited",
        maxLoss: "$5,000",
      },
      {
        position: "Sell call",
        view: "Bearish / neutral",
        premium: "Receive $5,000",
        maxProfit: "$5,000",
        maxLoss: "Unlimited",
      },
      {
        position: "Buy put",
        view: "Bearish",
        premium: "Pay $5,000",
        maxProfit: "$295,000",
        maxLoss: "$5,000",
      },
      {
        position: "Sell put",
        view: "Bullish / neutral",
        premium: "Receive $5,000",
        maxProfit: "$5,000",
        maxLoss: "$295,000",
      },
    ],
    cheatNote:
      "In real stocks, prices cannot fall below zero, which caps put risk. Short calls have theoretically unlimited risk because a stock can keep rising.",
  },
  greeks: {
    kicker: "Sensitivity",
    title: "The Greeks, without the math",
    intro:
      "Greeks measure how an option's price reacts to different forces. Beta is not a Greek: it describes the stock itself compared with the market.",
    items: [
      {
        icon: "delta",
        name: "Delta",
        tag: "Direction",
        text: "How much the option price moves when the underlying moves $1.",
        example:
          "A 0.50 delta option gains roughly $0.50 when the house rises $1.",
        note: "Calls run from 0 to +1; puts from -1 to 0. Delta is also used as a rough probability of finishing in the money.",
      },
      {
        icon: "gamma",
        name: "Gamma",
        tag: "Acceleration",
        text: "How quickly delta changes when the underlying moves.",
        example:
          "Near the $300,000 strike, a small move in the house price can change the deal's sensitivity quickly.",
        note: "Gamma is highest at the money and close to expiration.",
      },
      {
        icon: "theta",
        name: "Theta",
        tag: "Time decay",
        text: "How much value the option loses each day, all else equal.",
        example:
          "Your $5,000 reservation fee is worth less with every week that passes.",
        note: "Long options usually have negative theta; short options benefit from time passing.",
      },
      {
        icon: "vega",
        name: "Vega",
        tag: "Volatility",
        text: "How much the option price changes for a 1 percentage-point change in implied volatility.",
        example:
          "If a storm or a bidding war becomes more likely, the fee to lock in a price rises.",
        note: "Long options are usually long vega; short options are short vega.",
      },
      {
        icon: "rho",
        name: "Rho",
        tag: "Interest rates",
        text: "Sensitivity to a 1 percentage-point change in interest rates.",
        example:
          "Higher mortgage rates change what a future $300,000 purchase is worth today.",
        note: "Calls usually benefit from higher rates; puts usually lose value.",
      },
      {
        icon: "beta",
        name: "Beta",
        tag: "Market sensitivity",
        text: "How much a stock moves relative to the overall market. Beta is not a Greek.",
        example:
          "A holiday home may have a beta above 1 to the local tourism market.",
        note: "Beta 1 moves with the market; above 1 amplifies, below 1 dampens, and negative beta tends to move opposite.",
      },
      {
        icon: "volatility",
        name: "Implied volatility",
        tag: "Expected movement",
        text: "The market's forecast of future volatility, priced into the premium. It is not a Greek.",
        example:
          "Home insurance costs more before storm season, even if the house has not moved yet.",
        note: "Higher implied volatility makes options more expensive; lower volatility makes them cheaper.",
      },
      {
        icon: "scale",
        name: "Moneyness",
        tag: "Strike vs. price",
        text: "Whether an option is in the money, at the money or out of the money right now.",
        example:
          "With the house at $320,000, the $300,000 call is $20,000 in the money and the $300,000 put is out of the money.",
        note: "In the money has intrinsic value; at the money is near the current price; out of the money has only time value.",
      },
    ],
    ruleTitle: "Rule of thumb",
    ruleText:
      "Buying options gives you limited risk and positive exposure to volatility and time. Selling options gives you premium income but negative exposure to volatility and, often, larger tail risk.",
  },
  faq: {
    kicker: "Common questions",
    title: "Frequently asked questions",
    intro: "Short answers to the questions that come up most often.",
    items: [
      {
        question: "What is an option in one sentence?",
        answer:
          "An option is a contract that gives the buyer the right, but not the obligation, to buy (a call) or sell (a put) an asset at a fixed price before a set expiration date, in exchange for a premium.",
      },
      {
        question: "What is the difference between a call and a put?",
        answer:
          "A call gives you the right to buy the underlying at the strike price. A put gives you the right to sell it at the strike price. Calls are typically used when you expect the price to rise; puts when you expect it to fall or want downside protection.",
      },
      {
        question: "Why would anyone sell an option?",
        answer:
          "To collect the premium. The seller receives cash up front but takes on an obligation if the buyer exercises. In the house example, the seller of a call may already own the house (a covered call) or may be accepting a naked obligation.",
      },
      {
        question: "How many shares does one option contract represent?",
        answer:
          "A standard US equity or ETF option contract usually represents 100 shares. Option premiums are normally quoted per share, so a $2.50 premium is about $250 for one standard contract, before fees. Multiply by the number of contracts. Adjusted contracts and cash-settled index options may use different multipliers or settlement terms, so check the contract specifications.",
      },
      {
        question: "When I sell a call or put, do I receive the premium?",
        answer:
          "Yes. Selling to open creates a premium credit up front. In this simulator, one option contract's credit is premium per share × 100 × contracts; the green “Premium received” amount in the leg editor shows that total. The seller also takes on an obligation and can lose more than the credit.",
      },
      {
        question: "Does collecting premium mean the trade is profitable?",
        answer:
          "No. Premium is cash received at entry, not guaranteed profit. The option's value and the position's total P/L keep changing. A short option can lose more than its premium, and brokers may require collateral or margin.",
      },
      {
        question: "What do the payoff heatmap rows, columns and colors show?",
        answer:
          "Rows are possible underlying prices; columns are upcoming trading days through the selected expiration. Each cell estimates the position's P/L at that price and date: green is positive, red is negative, and neutral colors are near zero. Percent mode uses the strategy's displayed capital basis. These are model estimates, not live quotes or a prediction.",
      },
      {
        question: "Can I lose more than the premium I pay?",
        answer:
          "If you buy an option, no: your maximum loss is the premium. If you sell an option, yes. A short call has theoretically unlimited loss, and a short put can lose up to the strike price minus the premium received.",
      },
      {
        question: "What happens at expiration?",
        answer:
          "If the option finishes in the money, the buyer can exercise it and the seller must honor the contract. If it finishes out of the money, it expires worthless. In real markets, many traders close their positions before expiration instead of exercising.",
      },
      {
        question: "What is implied volatility?",
        answer:
          "Implied volatility is the market's expectation of how much the underlying price will move in the future. It is reflected in option premiums: higher implied volatility means more expensive options, because large moves make the right to buy or sell more valuable.",
      },
      {
        question: "Is beta a Greek?",
        answer:
          "No. The Greeks measure how an option's price reacts to different forces. Beta measures how volatile a stock is relative to the overall market. Both are useful risk measures, but they describe different things.",
      },
      {
        question: "What is a break-even price?",
        answer:
          "The underlying price at which a strategy neither makes nor loses money at expiration, after accounting for the premium. For a $300,000 call bought for $5,000, the break-even is $305,000.",
      },
      {
        question: "What does 'in the money' mean?",
        answer:
          "A call is in the money when the underlying trades above the strike. A put is in the money when the underlying trades below the strike. At the money means the underlying is near the strike; out of the money means the option currently has no intrinsic value.",
      },
      {
        question: "Is OptionsLab real trading?",
        answer:
          "No. OptionsLab is an educational simulator. Quotes, implied volatility, volume and greeks are generated locally with a Black-Scholes model, and nothing in the app is investment advice.",
      },
    ],
  },
  cta: {
    kicker: "Now try it",
    title: "See the payoff for yourself",
    text: "Build a position, move the strikes and watch the risk profile, break-evens and greeks update in real time.",
    button: "Open the simulator",
  },
};

const es: LearnContent = {
  eyebrow: "Opciones 101",
  heroTitle: "Las opciones, explicadas con una casa.",
  heroIntro: [
    {
      text: "Una opción es un contrato que te da el derecho, pero no la obligación, de comprar o vender algo a un precio fijo antes de una fecha determinada. Para hacerlo concreto, imagina una ",
    },
    { text: "casa de $300.000", strong: true },
    { text: ", un " },
    { text: "plazo de tres meses", strong: true },
    { text: " y una " },
    { text: "reserva de $5.000", strong: true },
    { text: "." },
  ],
  openSimulator: "Abrir el simulador",
  jumpScenarios: "Ir a los cuatro escenarios",
  heroStats: [
    { label: "Strike", value: "$300.000" },
    { label: "Prima", value: "$5.000" },
    { label: "Vencimiento", value: "3 meses" },
  ],
  houseBadges: {
    callTitle: "Call",
    callSub: "derecho a comprar",
    putTitle: "Put",
    putSub: "derecho a vender",
    premiumTitle: "$5.000",
    premiumSub: "prima",
  },
  houseAxis: "strike de $300.000",
  nav: [
    { id: "basics", label: "Lo básico" },
    { id: "scenarios", label: "Los 4 escenarios" },
    { id: "playground", label: "Laboratorio de beneficios" },
    { id: "greeks", label: "Griegas y métricas" },
    { id: "faq", label: "Preguntas" },
  ],
  basics: {
    kicker: "Empieza aquí",
    title: "Conceptos esenciales",
    intro:
      "Entiende qué representa el contrato, cómo se paga o se cobra la prima y qué obligación asume cada lado.",
    terms: [
      {
        icon: "home",
        term: "Subyacente",
        text: "El activo al que se refiere la opción. En esta guía, la casa.",
      },
      {
        icon: "chart",
        term: "Spot (precio actual)",
        text: "Es el precio actual de mercado del subyacente. En este simulador es una cotización simulada, no datos en tiempo real; aparece en la cabecera y sirve de referencia en el gráfico y la tabla de beneficios. Cambia con el precio del activo y no debe confundirse con el strike de la opción.",
      },
      {
        icon: "target",
        term: "Strike",
        text: "El precio fijado en el contrato. Aquí: $300.000.",
      },
      {
        icon: "calendar",
        term: "Vencimiento",
        text: "El último día de validez. Al vencimiento, un contrato dentro del dinero puede ejercerse y asignarse.",
      },
      {
        icon: "coin",
        term: "Prima",
        text: "El precio de la opción, normalmente cotizado por acción en opciones de acciones y ETF de EE. UU. El comprador lo paga y el vendedor lo cobra.",
      },
      {
        icon: "call",
        term: "Call",
        text: "Derecho del comprador a COMPRAR el subyacente al strike. Si se asigna, el vendedor de un call puede tener que vender acciones.",
      },
      {
        icon: "put",
        term: "Put",
        text: "Derecho del comprador a VENDER el subyacente al strike. Si se asigna, el vendedor de un put puede tener que comprar acciones.",
      },
      {
        icon: "contract",
        term: "Tamaño del contrato estándar",
        text: "Un contrato estándar de opciones sobre acciones o ETF de EE. UU. suele representar 100 acciones. Los contratos ajustados y las opciones sobre índices pueden tener otras condiciones.",
      },
      {
        icon: "delta",
        term: "Importe total de la prima",
        text: "En un contrato estándar: prima por acción × 100 acciones × contratos. Una prima de $2,50 equivale a $250 por contrato, antes de comisiones.",
      },
      {
        icon: "shield",
        term: "Comprar o vender para abrir",
        text: "Al comprar, pagas un débito por un derecho. Al vender, cobras un crédito al inicio, pero asumes una obligación; ese crédito no garantiza beneficios.",
      },
    ],
    steps: [
      {
        icon: "contract",
        title: "Comprueba el tamaño del contrato",
        text: "Las opciones sobre acciones cotizan por acción. Multiplica la cotización por 100 y por el número de contratos para estimar el importe.",
      },
      {
        icon: "coin",
        title: "Paga o cobra la prima",
        text: "El comprador paga la prima y el vendedor la recibe. Aun así, el vendedor puede perder más que el crédito cobrado si el subyacente se mueve en su contra.",
      },
      {
        icon: "calendar",
        title: "Sigue el precio y el tiempo",
        text: "El valor cambia con el precio del subyacente, el tiempo restante y la volatilidad implícita. Planifica cómo cerrar o gestionar la posición.",
      },
    ],
    formulaTitle: "Prima = valor intrínseco + valor temporal",
    formulaText:
      "El valor intrínseco es lo que valdría la opción si venciera ahora. El valor temporal refleja la posibilidad de un movimiento favorable. El simulador cotiza la prima por acción y escala los flujos de opciones por 100 acciones por contrato estándar.",
  },
  scenarios: {
    kicker: "El trato de la casa",
    title: "Cuatro formas de operar con la misma casa",
    intro:
      "Toda opción tiene un comprador y un vendedor. El comprador paga la prima y tiene un derecho. El vendedor cobra la prima y asume una obligación. Un call trata de comprar; un put, de vender.",
    items: [
      {
        side: "buy",
        sideLabel: "Comprar",
        type: "call",
        typeLabel: "Call",
        title: "Comprar un call",
        view: "Alcista",
        tone: "bullish",
        icon: "call",
        story:
          "Pagas una prima de $5.000 por el derecho a comprar la casa por $300.000 en cualquier momento de los próximos tres meses. Nunca estás obligado a comprar.",
        chart: "long-call",
        outcomes: [
          {
            label: "La casa sube a $340.000",
            detail:
              "Ejerce el call: compras a $300k algo que vale $340k. Ganas $40k menos la prima de $5k.",
            value: "+$35.000",
            tone: "profit",
          },
          {
            label: "La casa se queda por debajo de $300.000",
            detail:
              "Te apartas. El trato ya no sirve, así que solo pierdes la reserva.",
            value: "-$5.000",
            tone: "loss",
          },
        ],
        risk: "Pérdida máxima: $5.000",
        reward: "Ganancia máxima: ilimitada",
      },
      {
        side: "sell",
        sideLabel: "Vender",
        type: "call",
        typeLabel: "Call",
        title: "Vender un call",
        view: "Bajista / neutral",
        tone: "bearish",
        icon: "call",
        story:
          "Cobras $5.000 y prometes vender la casa por $300.000 si el comprador ejerce. Ahora tienes una obligación, no un derecho.",
        chart: "short-call",
        outcomes: [
          {
            label: "La casa se queda por debajo de $300.000",
            detail: "El comprador se aparta y te quedas con la prima de $5.000.",
            value: "+$5.000",
            tone: "profit",
          },
          {
            label: "La casa sube a $340.000",
            detail:
              "Debes vender una casa de $340k por $300k. Esos $40k de diferencia menos la prima de $5k te dejan $35k abajo.",
            value: "-$35.000",
            tone: "loss",
          },
        ],
        risk: "Pérdida máxima: ilimitada",
        reward: "Ganancia máxima: $5.000",
      },
      {
        side: "buy",
        sideLabel: "Comprar",
        type: "put",
        typeLabel: "Put",
        title: "Comprar un put",
        view: "Bajista",
        tone: "bearish",
        icon: "put",
        story:
          "Pagas una prima de $5.000 por el derecho a vender la casa por $300.000 en cualquier momento de los próximos tres meses. Funciona como un seguro de precio.",
        chart: "long-put",
        outcomes: [
          {
            label: "La casa cae a $260.000",
            detail:
              "Ejerce el put: vendes a $300k una casa que vale $260k. Ganas $40k menos la prima de $5k.",
            value: "+$35.000",
            tone: "profit",
          },
          {
            label: "La casa se queda por encima de $300.000",
            detail:
              "Deja que la opción expire. Pierdes la prima, pero la casa puede venderse al precio de mercado más alto.",
            value: "-$5.000",
            tone: "loss",
          },
        ],
        risk: "Pérdida máxima: $5.000",
        reward: "Ganancia máxima: $295.000 (casa a cero)",
      },
      {
        side: "sell",
        sideLabel: "Vender",
        type: "put",
        typeLabel: "Put",
        title: "Vender un put",
        view: "Alcista / neutral",
        tone: "bullish",
        icon: "put",
        story:
          "Cobras $5.000 y prometes comprar la casa por $300.000 si el comprador ejerce. Te pagan por estar preparado como comprador.",
        chart: "short-put",
        outcomes: [
          {
            label: "La casa se queda por encima de $300.000",
            detail:
              "El comprador no ejerce y te quedas con la prima de $5.000.",
            value: "+$5.000",
            tone: "profit",
          },
          {
            label: "La casa cae a $260.000",
            detail:
              "Debes comprar una casa de $260k por $300k. Esos $40k de pérdida menos la prima de $5k te dejan $35k abajo.",
            value: "-$35.000",
            tone: "loss",
          },
        ],
        risk: "Pérdida máxima: $295.000 (casa a cero)",
        reward: "Ganancia máxima: $5.000",
      },
    ],
    cheatTitle: "Las cuatro posiciones de un vistazo",
    cheatSub: "Con el ejemplo de strike $300.000 y prima $5.000.",
    cheatHeaders: [
      "Posición",
      "Visión de mercado",
      "Prima",
      "Beneficio máximo",
      "Pérdida máxima",
    ],
    cheatRows: [
      {
        position: "Comprar call",
        view: "Alcista",
        premium: "Pagas $5.000",
        maxProfit: "Ilimitado",
        maxLoss: "$5.000",
      },
      {
        position: "Vender call",
        view: "Bajista / neutral",
        premium: "Cobras $5.000",
        maxProfit: "$5.000",
        maxLoss: "Ilimitada",
      },
      {
        position: "Comprar put",
        view: "Bajista",
        premium: "Pagas $5.000",
        maxProfit: "$295.000",
        maxLoss: "$5.000",
      },
      {
        position: "Vender put",
        view: "Alcista / neutral",
        premium: "Cobras $5.000",
        maxProfit: "$5.000",
        maxLoss: "$295.000",
      },
    ],
    cheatNote:
      "En acciones reales, los precios no pueden bajar de cero, lo que limita el riesgo de los puts. Los calls vendidos tienen riesgo teóricamente ilimitado porque una acción puede seguir subiendo.",
  },
  greeks: {
    kicker: "Sensibilidad",
    title: "Las griegas, sin las matemáticas",
    intro:
      "Las griegas miden cómo reacciona el precio de una opción ante distintas fuerzas. Beta no es una griega: describe la acción frente al mercado.",
    items: [
      {
        icon: "delta",
        name: "Delta",
        tag: "Dirección",
        text: "Cuánto se mueve el precio de la opción cuando el subyacente se mueve $1.",
        example:
          "Una opción con delta 0,50 gana aproximadamente $0,50 cuando la casa sube $1.",
        note: "Los calls van de 0 a +1; los puts, de -1 a 0. El delta también se usa como probabilidad aproximada de acabar dentro del dinero.",
      },
      {
        icon: "gamma",
        name: "Gamma",
        tag: "Aceleración",
        text: "Con qué rapidez cambia el delta cuando se mueve el subyacente.",
        example:
          "Cerca del strike de $300.000, un pequeño movimiento en el precio de la casa puede cambiar rápido la sensibilidad del trato.",
        note: "La gamma es máxima en el dinero y cerca del vencimiento.",
      },
      {
        icon: "theta",
        name: "Theta",
        tag: "Decaimiento temporal",
        text: "Cuánto valor pierde la opción cada día, si todo lo demás no cambia.",
        example:
          "Tu reserva de $5.000 vale menos con cada semana que pasa.",
        note: "Las opciones compradas suelen tener theta negativo; las vendidas se benefician del paso del tiempo.",
      },
      {
        icon: "vega",
        name: "Vega",
        tag: "Volatilidad",
        text: "Cuánto cambia el precio de la opción por cada punto porcentual de cambio en la volatilidad implícita.",
        example:
          "Si una tormenta o una guerra de ofertas se vuelve más probable, sube la tarifa para fijar un precio.",
        note: "Las opciones compradas suelen tener vega positiva; las vendidas, vega negativa.",
      },
      {
        icon: "rho",
        name: "Rho",
        tag: "Tipos de interés",
        text: "Sensibilidad a un cambio de un punto porcentual en los tipos de interés.",
        example:
          "Unos tipos hipotecarios más altos cambian lo que vale hoy una compra futura de $300.000.",
        note: "Los calls suelen beneficiarse de tipos más altos; los puts suelen perder valor.",
      },
      {
        icon: "beta",
        name: "Beta",
        tag: "Sensibilidad al mercado",
        text: "Cuánto se mueve una acción respecto al mercado general. Beta no es una griega.",
        example:
          "Una casa de vacaciones puede tener una beta superior a 1 respecto al mercado turístico local.",
        note: "Beta 1 se mueve con el mercado; por encima de 1 amplifica, por debajo de 1 suaviza, y una beta negativa tiende a moverse al contrario.",
      },
      {
        icon: "volatility",
        name: "Volatilidad implícita",
        tag: "Movimiento esperado",
        text: "La previsión del mercado sobre la volatilidad futura, incorporada a la prima. No es una griega.",
        example:
          "El seguro de la casa cuesta más antes de la temporada de tormentas, aunque la casa todavía no se haya movido.",
        note: "Una volatilidad implícita más alta encarece las opciones; una más baja las abarata.",
      },
      {
        icon: "scale",
        name: "Moneyness",
        tag: "Strike frente a precio",
        text: "Si una opción está dentro del dinero, en el dinero o fuera del dinero ahora mismo.",
        example:
          "Con la casa a $320.000, el call de $300.000 está $20.000 dentro del dinero y el put de $300.000 está fuera del dinero.",
        note: "Dentro del dinero tiene valor intrínseco; en el dinero está cerca del precio actual; fuera del dinero solo tiene valor temporal.",
      },
    ],
    ruleTitle: "Regla de oro",
    ruleText:
      "Comprar opciones te da riesgo limitado y exposición positiva a la volatilidad y al tiempo. Vender opciones te da ingresos por prima, pero exposición negativa a la volatilidad y, a menudo, un mayor riesgo de cola.",
  },
  faq: {
    kicker: "Preguntas frecuentes",
    title: "Preguntas frecuentes",
    intro: "Respuestas cortas a las dudas que más suelen aparecer.",
    items: [
      {
        question: "¿Qué es una opción en una frase?",
        answer:
          "Una opción es un contrato que da al comprador el derecho, pero no la obligación, de comprar (un call) o vender (un put) un activo a un precio fijo antes de una fecha de vencimiento, a cambio de una prima.",
      },
      {
        question: "¿Cuál es la diferencia entre un call y un put?",
        answer:
          "Un call te da el derecho a comprar el subyacente al precio de ejercicio. Un put te da el derecho a venderlo al precio de ejercicio. Los calls se usan normalmente cuando esperas que el precio suba; los puts, cuando esperas que baje o quieres protegerte de una caída.",
      },
      {
        question: "¿Por qué alguien vendería una opción?",
        answer:
          "Para cobrar la prima. El vendedor recibe efectivo por adelantado, pero asume una obligación si el comprador ejerce. En el ejemplo de la casa, el vendedor de un call puede ser el dueño de la casa (un call cubierto) o estar aceptando una obligación al descubierto.",
      },
      {
        question: "¿Cuántas acciones representa un contrato de opciones?",
        answer:
          "Un contrato estándar de opciones sobre acciones o ETF de EE. UU. suele representar 100 acciones. La prima normalmente cotiza por acción: una prima de $2,50 equivale a unos $250 por contrato estándar, antes de comisiones. Multiplica también por el número de contratos. Los contratos ajustados y las opciones sobre índices liquidadas en efectivo pueden tener multiplicadores o condiciones distintas; consulta sus especificaciones.",
      },
      {
        question: "Si vendo un call o un put, ¿recibo la prima?",
        answer:
          "Sí. Al vender para abrir recibes un crédito de prima al inicio. En este simulador, el crédito por contrato es prima por acción × 100 × contratos; la cantidad verde “Prima cobrada” del editor muestra el total. El vendedor también asume una obligación y puede perder más que el crédito recibido.",
      },
      {
        question: "¿Cobrar la prima significa que la operación ya es rentable?",
        answer:
          "No. La prima es efectivo recibido al abrir la posición, no un beneficio garantizado. El valor de la opción y el P/L total siguen cambiando. Una opción vendida puede generar pérdidas superiores a la prima y el bróker puede exigir garantías o margen.",
      },
      {
        question: "¿Qué muestran las filas, columnas y colores del mapa de beneficios?",
        answer:
          "Las filas son posibles precios del subyacente y las columnas son los próximos días bursátiles hasta el vencimiento seleccionado. Cada celda estima el P/L a ese precio y fecha: verde es positivo, rojo negativo y los tonos neutros están cerca de cero. El modo porcentaje usa la base de capital de la estrategia. Son estimaciones del modelo, no cotizaciones en vivo ni predicciones.",
      },
      {
        question: "¿Puedo perder más que la prima que pago?",
        answer:
          "Si compras una opción, no: tu pérdida máxima es la prima. Si vendes una opción, sí. Un call vendido tiene pérdida teóricamente ilimitada, y un put vendido puede perder hasta el precio de ejercicio menos la prima recibida.",
      },
      {
        question: "¿Qué ocurre en el vencimiento?",
        answer:
          "Si la opción acaba dentro del dinero, el comprador puede ejercerla y el vendedor debe cumplir el contrato. Si acaba fuera del dinero, expira sin valor. En los mercados reales, muchos operadores cierran sus posiciones antes del vencimiento en lugar de ejercer.",
      },
      {
        question: "¿Qué es la volatilidad implícita?",
        answer:
          "Es la expectativa del mercado sobre cuánto se moverá el precio del subyacente en el futuro. Se refleja en las primas: una volatilidad implícita más alta significa opciones más caras, porque los movimientos grandes hacen más valioso el derecho a comprar o vender.",
      },
      {
        question: "¿Beta es una griega?",
        answer:
          "No. Las griegas miden cómo reacciona el precio de una opción ante distintas fuerzas. Beta mide cuánto se mueve una acción respecto al mercado general. Ambas son medidas de riesgo útiles, pero describen cosas distintas.",
      },
      {
        question: "¿Qué es el punto de equilibrio?",
        answer:
          "El precio del subyacente al que una estrategia no gana ni pierde al vencimiento, después de tener en cuenta la prima. Para un call de $300.000 comprado por $5.000, el punto de equilibrio es $305.000.",
      },
      {
        question: "¿Qué significa estar 'dentro del dinero'?",
        answer:
          "Un call está dentro del dinero cuando el subyacente cotiza por encima del strike. Un put está dentro del dinero cuando cotiza por debajo del strike. En el dinero significa que el subyacente está cerca del strike; fuera del dinero significa que la opción no tiene valor intrínseco ahora mismo.",
      },
      {
        question: "¿OptionsLab es trading real?",
        answer:
          "No. OptionsLab es un simulador educativo. Las cotizaciones, la volatilidad implícita, el volumen y las griegas se generan localmente con un modelo de Black-Scholes, y nada en la aplicación es asesoramiento financiero.",
      },
    ],
  },
  cta: {
    kicker: "Ahora pruébalo",
    title: "Comprueba el beneficio por ti mismo",
    text: "Construye una posición, mueve los strikes y observa cómo se actualizan en tiempo real el perfil de riesgo, los puntos de equilibrio y las griegas.",
    button: "Abrir el simulador",
  },
};

export const LEARN_CONTENT: Record<Language, LearnContent> = { en, es };
