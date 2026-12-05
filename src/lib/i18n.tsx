import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type Language = "en" | "es";
export type Theme = "dark" | "light";

type Dictionary = Record<string, string>;

const en: Dictionary = {
  // ---------------------------------------------------------------- Common
  "common.unlimited": "Unlimited",
  "common.maxProfit": "Max profit",
  "common.maxLoss": "Max loss",
  "common.breakEven": "Break-even",
  "common.profit": "Profit",
  "common.loss": "Loss",
  "common.atExpiration": "At expiration",
  "common.today": "Today",
  "common.flat": "Flat",
  "common.credit": "credit",
  "common.debit": "debit",
  "common.spot": "Spot",
  "common.dte": "DTE",
  "common.legs": "Legs",
  "common.leg": "leg",
  "common.legsLower": "legs",

  // --------------------------------------------------------------- Capital
  "capital.max risk": "max risk",
  "capital.net premium": "net premium",
  "capital.notional": "notional",

  // ------------------------------------------------------------------- App
  "app.brandSub": "Options strategy simulator",
  "app.symbolsAria": "Underlying symbols",
  "app.options101": "Options 101",
  "app.learn": "Learn options",
  "app.back": "Back to simulator",
  "app.simulated": "Simulated market",
  "app.expiration": "Expiration",
  "app.payoffTitle": "Payoff Diagram",
  "app.payoffSub":
    "Profit and loss at expiration vs. today's theoretical value",
  "app.payoffView": "Payoff view",
  "app.chart": "Chart",
  "app.table": "Table",
  "app.units": "Payoff units",
  "app.showMoney": "Show P/L in dollars",
  "app.showPercent": "Show P/L as % of {capital}",
  "app.footer":
    "OptionsLab is an educational simulator. Quotes, implied volatility and greeks are generated with a Black-Scholes model — they are not live market data.",
  "app.notAdvice": "Not investment advice.",
  "app.themeLight": "Switch to light theme",
  "app.themeDark": "Switch to dark theme",
  "app.language": "Language",
  "app.title": "OptionsLab · Options Strategy Simulator",
  "app.description":
    "OptionsLab — an interactive options strategy simulator with option chains, payoff diagrams, greeks and risk metrics.",

  // ------------------------------------------------------------- Build menu
  "build.label": "Build",
  "build.library": "Strategy library",
  "build.close": "Close strategy library",
  "build.previewAt": "Preview at expiration",
  "build.use": "Use strategy",
  "build.legsMeta": "{count} {legWord} · {symbol}",
  "build.meta": "{level} · {group}",
  "build.whatItDoes": "What it does",
  "build.outlookLabel": "Market outlook",
  "build.levelsAria": "Difficulty level",
  "build.own": "Own {qty} shares",
  "build.short": "Short {qty} shares",
  "build.buy": "Buy",
  "build.sell": "Sell",
  "build.option": "{verb} {qty}{type} at {strike}{term}",
  "build.term": " · +{days}D",
  "build.outlook.bullish": "Profits when the underlying rises.",
  "build.outlook.bearish": "Profits when the underlying falls.",
  "build.outlook.neutral":
    "Profits when the underlying stays near its current price.",
  "build.outlook.volatility":
    "Profits from a large move in either direction or from rising volatility.",
  "build.limitedProfit": "Limited Profit",
  "build.unlimitedProfit": "Unlimited Profit",
  "build.limitedLoss": "Limited Loss",
  "build.unlimitedLoss": "Unlimited Loss",

  // --------------------------------------------------------------- Categories
  "category.bullish": "Bullish",
  "category.bearish": "Bearish",
  "category.neutral": "Neutral",
  "category.volatility": "Volatility",

  // ------------------------------------------------------------- Strategy UI
  "builder.title": "Strategy Builder",
  "builder.sub": "Build, compare and stress-test a position",
  "builder.presetAria": "Strategy preset",
  "builder.custom": "Custom strategy",
  "builder.customDesc": "Custom position built from the option chain.",
  "builder.side": "Side",
  "builder.instrument": "Instrument",
  "builder.strike": "Strike",
  "builder.qty": "Qty",
  "builder.entry": "Premium",
  "builder.iv": "IV",
  "builder.pay": "Pay {value}",
  "builder.receive": "Receive {value}",
  "builder.payTitle": "You pay {value} in premium",
  "builder.receiveTitle": "You receive {value} in premium",
  "builder.buy": "Buy",
  "builder.sell": "Sell",
  "builder.call": "Call",
  "builder.put": "Put",
  "builder.stock": "Stock",
  "builder.shares": "{qty} sh",
  "builder.sharesLong": "{qty} shares",
  "builder.empty":
    "No legs yet. Pick a preset or click a + in the option chain.",
  "builder.emptyStrong": "+",
  "builder.addCall": "+ Call ATM",
  "builder.addPut": "+ Put ATM",
  "builder.addStock": "+ 100 shares",
  "builder.reset": "Reset",
  "builder.remove": "Remove leg",
  "builder.expiryHint":
    "This leg expires {days} days after the selected expiration",
  "builder.customBadge": "Custom",

  // ---------------------------------------------------------------- Metrics
  "metrics.title": "Risk Profile",
  "metrics.sub": "Expiration metrics at the selected strike range",
  "metrics.maxProfit": "Max profit",
  "metrics.maxProfitSubUnlimited": "Upside is open-ended",
  "metrics.maxProfitSub": "At expiration",
  "metrics.maxLoss": "Max loss",
  "metrics.maxLossSubUnlimited": "Tail risk is not capped",
  "metrics.maxLossSub": "Defined at expiration",
  "metrics.breakEven": "Break-even",
  "metrics.breakEvenSub": "Underlying price at 0 P/L",
  "metrics.pop": "Prob. of profit",
  "metrics.netCash": "Net premium",
  "metrics.netCashSub": "Premium paid or received",
  "metrics.credit": "{value} credit",
  "metrics.debit": "{value} debit",
  "metrics.riskReward": "Risk / reward",
  "metrics.riskRewardSub": "Max profit vs. max loss",

  // ------------------------------------------------------------------ Chart
  "chart.legendPayoff": "P/L at expiration",
  "chart.legendPayoffPct": "P/L at expiration (% of {capital})",
  "chart.legendTheoretical": "Theoretical value today",
  "chart.legendSpot": "Spot",
  "chart.aria": "Options strategy payoff diagram in {unit}",
  "chart.dollars": "dollars",
  "chart.percentCapital": "percent of capital at risk",
  "chart.spotLabel": "Spot {value}",
  "chart.breakevenTitle": "Break-even {value}",
  "chart.stockPrice": "Stock price",
  // ------------------------------------------------------------------ Table
  "table.note":
    "Expiration P/L and today's theoretical value across the charted price range.",
  "table.notePct": "% is relative to {capital} ({value}).",
  "table.underlying": "Underlying",
  "table.move": "Move",
  "table.atExpiration": "At expiration",
  "table.today": "Today",
  "table.plDollar": "P/L $",
  "table.plPercent": "P/L %",
  "table.valueDollar": "Value $",
  "table.valuePercent": "Value %",
  "table.spot": "SPOT",

  // ------------------------------------------------------------------ Chain
  "chain.title": "Option Chain",
  "chain.sub": "{symbol} · {days} DTE · Simulated quotes",
  "chain.rangeAria": "Strike range",
  "chain.all": "All",
  "chain.hint": "buy · Shift + click to sell",
  "chain.swipe": "Swipe horizontally to see puts →",
  "chain.calls": "CALLS",
  "chain.puts": "PUTS",
  "chain.strike": "STRIKE",
  "chain.last": "Last",
  "chain.bid": "Bid",
  "chain.ask": "Ask",
  "chain.iv": "IV",
  "chain.delta": "Delta",
  "chain.vol": "Vol",
  "chain.oi": "OI",
  "chain.price": "Price",
  "chain.addCall": "Add call",
  "chain.addPut": "Add put",
  "chain.buyCallTitle": "Buy call (Shift-click to sell)",
  "chain.buyPutTitle": "Buy put (Shift-click to sell)",
  "chain.footer":
    "ITM options are shaded. IV, greeks and premiums are generated with a Black-Scholes model for demo purposes.",
  "chain.spot": "Spot {value}",
  "chain.atm": "ATM",

  // -------------------------------------------------------- Knowledge pills
  "knowledge.title": "Strategy insights",
  "knowledge.sub": "A plain-language guide to the position you just picked",
  "knowledge.do": "What you're doing",
  "knowledge.view": "Your market view",
  "knowledge.pnl": "Profit & loss",
  "knowledge.risk": "Your risk",
  "knowledge.time": "Time & volatility",
  "knowledge.tip": "Beginner tip",
  "knowledge.viewBullish":
    "You expect {symbol} to rise above {breakeven}. If it does, the strategy makes money.",
  "knowledge.viewBullishNoBe":
    "You expect {symbol} to rise. The position makes money as the price moves up.",
  "knowledge.viewBearish":
    "You expect {symbol} to fall below {breakeven}. If it does, the strategy makes money.",
  "knowledge.viewBearishNoBe":
    "You expect {symbol} to fall. The position makes money as the price moves down.",
  "knowledge.viewNeutral":
    "You expect {symbol} to stay near {spot}. Big moves in either direction hurt this position.",
  "knowledge.viewVolatility":
    "You expect a big move in {symbol}, up or down. What matters is the size of the move, not the direction.",
  "knowledge.pnlText":
    "Max profit {profit} · Max loss {loss} at expiration.",
  "knowledge.riskLimited":
    "Limited: the most you can lose is {value}. You know your worst case before you enter.",
  "knowledge.riskUnlimited":
    "Unlimited: a strong adverse move can cause losses with no ceiling. Size this position carefully.",
  "knowledge.timeDebit":
    "You pay {value} in premium. Time works against you: every quiet day makes the options worth less.",
  "knowledge.timeCredit":
    "You collect {value} in premium. Time works for you: every quiet day moves the position closer to profit.",
  "knowledge.timeFlat":
    "There is little net premium, so time matters less than where the price finishes.",
  "knowledge.timeStock":
    "The shares do not expire. Time only affects the option legs, which lose value as expiration approaches.",
  "knowledge.timeCalendar":
    "Calendars feed on time: the short near-term option decays faster than the long one. That difference is the engine of the trade.",
  "knowledge.tipBullish":
    "Tip: decide your target and your exit before you enter. A bullish position does not need to be right immediately.",
  "knowledge.tipBearish":
    "Tip: bearish trades often move faster than bullish ones. Take profits on the way down instead of waiting for the bottom.",
  "knowledge.tipNeutral":
    "Tip: neutral strategies win slowly and lose quickly. A surprise move can break the range, so define your exit.",
  "knowledge.tipVolatility":
    "Tip: you need a move large enough to pay for the premium. Rising volatility helps long-option positions.",
  "knowledge.custom":
    "This is a custom position. The insights below are calculated from its legs and risk profile.",

  // Navbar controls
  "controls.theme": "Theme",
  "controls.language": "Language",
};

const es: Dictionary = {
  // ---------------------------------------------------------------- Common
  "common.unlimited": "Ilimitado",
  "common.maxProfit": "Beneficio máximo",
  "common.maxLoss": "Pérdida máxima",
  "common.breakEven": "Punto de equilibrio",
  "common.profit": "Beneficio",
  "common.loss": "Pérdida",
  "common.atExpiration": "Al vencimiento",
  "common.today": "Hoy",
  "common.flat": "Neutro",
  "common.credit": "crédito",
  "common.debit": "débito",
  "common.spot": "Spot",
  "common.dte": "Días",
  "common.legs": "Patas",
  "common.leg": "pata",
  "common.legsLower": "patas",

  // --------------------------------------------------------------- Capital
  "capital.max risk": "riesgo máximo",
  "capital.net premium": "prima neta",
  "capital.notional": "nocional",

  // ------------------------------------------------------------------- App
  "app.brandSub": "Simulador de estrategias de opciones",
  "app.symbolsAria": "Símbolos subyacentes",
  "app.options101": "Opciones 101",
  "app.learn": "Aprende opciones",
  "app.back": "Volver al simulador",
  "app.simulated": "Mercado simulado",
  "app.expiration": "Vencimiento",
  "app.payoffTitle": "Diagrama de beneficios",
  "app.payoffSub":
    "Beneficio y pérdida al vencimiento frente al valor teórico de hoy",
  "app.payoffView": "Vista de beneficios",
  "app.chart": "Gráfico",
  "app.table": "Tabla",
  "app.units": "Unidades de beneficios",
  "app.showMoney": "Mostrar G/P en dólares",
  "app.showPercent": "Mostrar G/P como % de {capital}",
  "app.footer":
    "OptionsLab es un simulador educativo. Las cotizaciones, la volatilidad implícita y las griegas se generan con un modelo de Black-Scholes; no son datos de mercado en vivo.",
  "app.notAdvice": "No es asesoramiento financiero.",
  "app.themeLight": "Cambiar al tema claro",
  "app.themeDark": "Cambiar al tema oscuro",
  "app.language": "Idioma",
  "app.title": "OptionsLab · Simulador de estrategias de opciones",
  "app.description":
    "OptionsLab — simulador interactivo de estrategias de opciones con cadenas, diagramas de beneficios, griegas y métricas de riesgo.",

  // ------------------------------------------------------------- Build menu
  "build.label": "Crear",
  "build.library": "Biblioteca de estrategias",
  "build.close": "Cerrar biblioteca de estrategias",
  "build.previewAt": "Vista previa al vencimiento",
  "build.use": "Usar estrategia",
  "build.legsMeta": "{count} {legWord} · {symbol}",
  "build.meta": "{level} · {group}",
  "build.whatItDoes": "Qué hace",
  "build.outlookLabel": "Visión de mercado",
  "build.levelsAria": "Nivel de dificultad",
  "build.own": "Tienes {qty} acciones",
  "build.short": "Vendes en corto {qty} acciones",
  "build.buy": "Compra",
  "build.sell": "Vende",
  "build.option": "{verb} {qty}{type} a {strike}{term}",
  "build.term": " · +{days}D",
  "build.outlook.bullish": "Gana cuando el subyacente sube.",
  "build.outlook.bearish": "Gana cuando el subyacente baja.",
  "build.outlook.neutral":
    "Gana cuando el subyacente se mantiene cerca de su precio actual.",
  "build.outlook.volatility":
    "Gana con un movimiento grande en cualquier dirección o con una subida de volatilidad.",
  "build.limitedProfit": "Beneficio limitado",
  "build.unlimitedProfit": "Beneficio ilimitado",
  "build.limitedLoss": "Pérdida limitada",
  "build.unlimitedLoss": "Pérdida ilimitada",

  // --------------------------------------------------------------- Categories
  "category.bullish": "Alcista",
  "category.bearish": "Bajista",
  "category.neutral": "Neutral",
  "category.volatility": "Volatilidad",

  // ------------------------------------------------------------- Strategy UI
  "builder.title": "Constructor de estrategias",
  "builder.sub": "Construye, compara y somete a prueba una posición",
  "builder.presetAria": "Estrategia predefinida",
  "builder.custom": "Estrategia personalizada",
  "builder.customDesc": "Posición personalizada creada desde la cadena de opciones.",
  "builder.side": "Lado",
  "builder.instrument": "Instrumento",
  "builder.strike": "Strike",
  "builder.qty": "Cant.",
  "builder.entry": "Prima",
  "builder.iv": "VI",
  "builder.pay": "Pagas {value}",
  "builder.receive": "Cobras {value}",
  "builder.payTitle": "Pagas {value} de prima",
  "builder.receiveTitle": "Cobras {value} de prima",
  "builder.buy": "Comprar",
  "builder.sell": "Vender",
  "builder.call": "Call",
  "builder.put": "Put",
  "builder.stock": "Acciones",
  "builder.shares": "{qty} acc.",
  "builder.sharesLong": "{qty} acciones",
  "builder.empty":
    "Aún no hay patas. Elige una estrategia o pulsa + en la cadena de opciones.",
  "builder.emptyStrong": "+",
  "builder.addCall": "+ Call ATM",
  "builder.addPut": "+ Put ATM",
  "builder.addStock": "+ 100 acciones",
  "builder.reset": "Reiniciar",
  "builder.remove": "Eliminar pata",
  "builder.expiryHint":
    "Esta pata vence {days} días después del vencimiento seleccionado",
  "builder.customBadge": "Personalizada",

  // ---------------------------------------------------------------- Metrics
  "metrics.title": "Perfil de riesgo",
  "metrics.sub": "Métricas al vencimiento en el rango de strikes seleccionado",
  "metrics.maxProfit": "Beneficio máximo",
  "metrics.maxProfitSubUnlimited": "La subida no tiene techo",
  "metrics.maxProfitSub": "Al vencimiento",
  "metrics.maxLoss": "Pérdida máxima",
  "metrics.maxLossSubUnlimited": "El riesgo extremo no está limitado",
  "metrics.maxLossSub": "Definida al vencimiento",
  "metrics.breakEven": "Punto de equilibrio",
  "metrics.breakEvenSub": "Precio del subyacente con G/P cero",
  "metrics.pop": "Prob. de beneficio",
  "metrics.netCash": "Prima neta",
  "metrics.netCashSub": "Prima pagada o cobrada",
  "metrics.credit": "{value} de crédito",
  "metrics.debit": "{value} de débito",
  "metrics.riskReward": "Riesgo / beneficio",
  "metrics.riskRewardSub": "Beneficio máximo frente a pérdida máxima",

  // ------------------------------------------------------------------ Chart
  "chart.legendPayoff": "G/P al vencimiento",
  "chart.legendPayoffPct": "G/P al vencimiento (% de {capital})",
  "chart.legendTheoretical": "Valor teórico hoy",
  "chart.legendSpot": "Spot",
  "chart.aria": "Diagrama de beneficios de la estrategia de opciones en {unit}",
  "chart.dollars": "dólares",
  "chart.percentCapital": "porcentaje del capital en riesgo",
  "chart.spotLabel": "Spot {value}",
  "chart.breakevenTitle": "Equilibrio {value}",
  "chart.stockPrice": "Precio de la acción",

  // ------------------------------------------------------------------ Table
  "table.note":
    "G/P al vencimiento y valor teórico de hoy en el rango de precios del gráfico.",
  "table.notePct": "El % es relativo a {capital} ({value}).",
  "table.underlying": "Subyacente",
  "table.move": "Variación",
  "table.atExpiration": "Al vencimiento",
  "table.today": "Hoy",
  "table.plDollar": "G/P $",
  "table.plPercent": "G/P %",
  "table.valueDollar": "Valor $",
  "table.valuePercent": "Valor %",
  "table.spot": "SPOT",

  // ------------------------------------------------------------------ Chain
  "chain.title": "Cadena de opciones",
  "chain.sub": "{symbol} · {days} días · Cotizaciones simuladas",
  "chain.rangeAria": "Rango de strikes",
  "chain.all": "Todo",
  "chain.hint": "comprar · Mayús + clic para vender",
  "chain.swipe": "Desliza en horizontal para ver los puts →",
  "chain.calls": "CALLS",
  "chain.puts": "PUTS",
  "chain.strike": "STRIKE",
  "chain.last": "Últ.",
  "chain.bid": "Bid",
  "chain.ask": "Ask",
  "chain.iv": "VI",
  "chain.delta": "Delta",
  "chain.vol": "Vol",
  "chain.oi": "OI",
  "chain.price": "Precio",
  "chain.addCall": "Añadir call",
  "chain.addPut": "Añadir put",
  "chain.buyCallTitle": "Comprar call (Mayús+clic para vender)",
  "chain.buyPutTitle": "Comprar put (Mayús+clic para vender)",
  "chain.footer":
    "Las opciones ITM están sombreadas. La VI, las griegas y las primas se generan con un modelo de Black-Scholes con fines de demostración.",
  "chain.spot": "Spot {value}",
  "chain.atm": "ATM",

  // -------------------------------------------------------- Knowledge pills
  "knowledge.title": "Claves de la estrategia",
  "knowledge.sub": "Una guía sencilla de la posición que acabas de elegir",
  "knowledge.do": "Qué estás haciendo",
  "knowledge.view": "Tu visión del mercado",
  "knowledge.pnl": "Ganancia y pérdida",
  "knowledge.risk": "Tu riesgo",
  "knowledge.time": "Tiempo y volatilidad",
  "knowledge.tip": "Consejo para principiantes",
  "knowledge.viewBullish":
    "Esperas que {symbol} suba por encima de {breakeven}. Si lo hace, la estrategia gana dinero.",
  "knowledge.viewBullishNoBe":
    "Esperas que {symbol} suba. La posición gana dinero a medida que el precio sube.",
  "knowledge.viewBearish":
    "Esperas que {symbol} baje por debajo de {breakeven}. Si lo hace, la estrategia gana dinero.",
  "knowledge.viewBearishNoBe":
    "Esperas que {symbol} baje. La posición gana dinero a medida que el precio cae.",
  "knowledge.viewNeutral":
    "Esperas que {symbol} se mantenga cerca de {spot}. Un movimiento grande en cualquier dirección perjudica esta posición.",
  "knowledge.viewVolatility":
    "Esperas un movimiento grande en {symbol}, suba o baje. Lo que importa es el tamaño del movimiento, no la dirección.",
  "knowledge.pnlText":
    "Beneficio máximo {profit} · Pérdida máxima {loss} al vencimiento.",
  "knowledge.riskLimited":
    "Limitado: lo máximo que puedes perder es {value}. Conoces tu peor escenario antes de entrar.",
  "knowledge.riskUnlimited":
    "Ilimitado: un movimiento fuerte en contra puede generar pérdidas sin techo. Dimensiona bien esta posición.",
  "knowledge.timeDebit":
    "Pagas {value} de prima. El tiempo juega en tu contra: cada día tranquilo hace que las opciones valgan menos.",
  "knowledge.timeCredit":
    "Cobras {value} de prima. El tiempo juega a tu favor: cada día tranquilo acerca la posición a la ganancia.",
  "knowledge.timeFlat":
    "Apenas hay prima neta, así que el tiempo importa menos que el precio final.",
  "knowledge.timeStock":
    "Las acciones no caducan. El tiempo solo afecta a las patas de opciones, que pierden valor según se acerca el vencimiento.",
  "knowledge.timeCalendar":
    "Los calendarios se alimentan del tiempo: la opción corta cercana pierde valor más rápido que la larga. Esa diferencia es el motor de la operación.",
  "knowledge.tipBullish":
    "Consejo: define tu objetivo y tu salida antes de entrar. Una posición alcista no tiene que acertar de inmediato.",
  "knowledge.tipBearish":
    "Consejo: las operaciones bajistas suelen moverse más rápido que las alcistas. Toma beneficios en el camino en lugar de esperar al suelo.",
  "knowledge.tipNeutral":
    "Consejo: las estrategias neutrales ganan despacio y pierden rápido. Un movimiento sorpresa puede romper el rango, así que define tu salida.",
  "knowledge.tipVolatility":
    "Consejo: necesitas un movimiento lo bastante grande para pagar la prima. Una subida de volatilidad ayuda a las posiciones largas en opciones.",
  "knowledge.custom":
    "Esta es una posición personalizada. Las claves siguientes se calculan a partir de sus patas y su perfil de riesgo.",

  // Navbar controls
  "controls.theme": "Tema",
  "controls.language": "Idioma",
};

const DICTIONARIES: Record<Language, Dictionary> = { en, es };

interface SettingsContextValue {
  language: Language;
  setLanguage: (language: Language) => void;
  theme: Theme;
  setTheme: (theme: Theme) => void;
  t: (key: string, vars?: Record<string, string | number>) => string;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

function interpolate(
  template: string,
  vars?: Record<string, string | number>,
): string {
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (_match, name: string) =>
    Object.prototype.hasOwnProperty.call(vars, name)
      ? String(vars[name])
      : `{${name}}`,
  );
}

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>("en");
  const [theme, setTheme] = useState<Theme>("dark");

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = language;
    document.title = DICTIONARIES[language]["app.title"];
    const description = document.querySelector('meta[name="description"]');
    if (description) {
      description.setAttribute(
        "content",
        DICTIONARIES[language]["app.description"],
      );
    }
  }, [language]);

  const value = useMemo<SettingsContextValue>(() => {
    const t = (key: string, vars?: Record<string, string | number>) => {
      const template =
        DICTIONARIES[language][key] ?? DICTIONARIES.en[key] ?? key;
      return interpolate(template, vars);
    };
    return { language, setLanguage, theme, setTheme, t };
  }, [language, theme]);

  return (
    <SettingsContext.Provider value={value}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings(): SettingsContextValue {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error("useSettings must be used within SettingsProvider");
  }
  return context;
}
