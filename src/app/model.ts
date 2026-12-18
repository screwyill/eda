import { z } from "zod";
export const cities = [
  "Евпатория",
  "Симферополь",
  "Севастополь",
  "Ялта",
  "Москва",
  "Санкт-Петербург",
] as const;
export const equipment = ["Плита", "Аэрогриль", "Мультиварка"];
export const slots = ["Завтрак", "Обед", "Ужин", "Перекус"];
export const days = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];
export const extras: [string, number, number][] = [
  ["Пиво светлое, 0,5 л", 215, 120],
  ["Вино сухое, 150 мл", 125, 110],
  ["Виски, 50 мл", 115, 180],
  ["Водка, 50 мл", 115, 65],
  ["Кальмары, 100 г", 280, 220],
  ["Чипсы, 100 г", 530, 150],
  ["Орехи, 100 г", 600, 260],
  ["Сухарики, 100 г", 420, 90],
  ["Сыр, 100 г", 360, 300],
  ["Солёные огурцы, 100 г", 15, 45],
];
const map = z.record(z.string(), z.number().min(0).max(9999999));
export const schema = z.object({
  city: z.enum(cities),
  budget: z.number().int().min(250).max(1200),
  free: z.boolean(),
  tech: z
    .array(z.boolean())
    .length(3)
    .refine((a) => a.some(Boolean)),
  profile: z.tuple([
    z.number().min(18).max(100),
    z.number().min(120).max(230),
    z.number().min(35).max(300),
    z.number().min(35).max(300),
  ]),
  female: z.boolean(),
  steps: map,
  prices: map,
  offsets: z.record(z.string(), z.number().int().nonnegative()),
  checked: z.array(z.string()),
  hidden: z.array(z.string()),
  custom: z.array(
    z.object({
      name: z.string().min(1).max(100),
      id: z.string(),
      price: z.number().min(0),
    }),
  ),
  log: z.array(
    z.object({
      type: z
        .number()
        .int()
        .min(0)
        .max(extras.length - 1),
      qty: z.number().int().min(1).max(99),
    }),
  ),
});
export type State = z.infer<typeof schema>;
export const initial: State = {
  city: cities[0],
  budget: 500,
  free: true,
  tech: [true, true, false],
  profile: [28, 178, 76, 72],
  female: false,
  steps: {},
  prices: {},
  offsets: {},
  checked: [],
  hidden: [],
  custom: [],
  log: [],
};
export const fmt = (v: number) =>
  new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 2 }).format(v);
// Название, цена, граммы в упаковке (0 — развес), ккал и БЖУ на 100 г
const foods: [string, number, number, number, number, number, number][] = [
  ["Овсяные хлопья", 90, 500, 352, 12.3, 6.2, 61],
  ["Бананы", 130, 0, 89, 1.1, 0.3, 23],
  ["Ягоды", 250, 300, 45, 0.9, 0.4, 9],
  ["Яйца С1", 125, 550, 143, 12.6, 9.5, 0.7],
  ["Помидоры", 170, 0, 20, 1.1, 0.2, 3.7],
  ["Гречка", 100, 800, 343, 12.6, 3.3, 62],
  ["Куриное филе", 660, 0, 113, 23.6, 1.9, 0.4],
  ["Рис", 95, 800, 344, 6.7, 0.7, 78],
  ["Огурцы", 140, 0, 15, 0.8, 0.1, 2.8],
  ["Масло растительное", 190, 460, 884, 0, 99.8, 0],
  ["Морковь", 70, 0, 35, 1.3, 0.1, 6.9],
  ["Филе судака", 650, 0, 84, 18.4, 0.9, 0],
  ["Картофель", 45, 0, 80, 2, 0.4, 17],
  ["Куриные бёдра", 360, 0, 158, 18.2, 9.7, 0],
  ["Яблоки", 110, 0, 52, 0.4, 0.4, 9.8],
  ["Грецкие орехи", 850, 0, 654, 15, 65, 14],
  ["Творог 5%", 180, 500, 121, 17, 5, 1.8],
  ["Сыр", 280, 300, 350, 24, 27, 0],
  ["Индейка", 650, 0, 114, 19.2, 3.7, 0],
  ["Скумбрия", 450, 0, 191, 18, 13.2, 0],
];
type Ingredients = [number, number][];
const recipes: [string, Ingredients, string][] = [
  [
    "Овсянка с бананом и ягодами",
    [
      [0, 80],
      [1, 110],
      [2, 55],
      [15, 15],
    ],
    "Залейте хлопья двойным объёмом воды. Варите до мягкости. Добавьте нарезанный банан, ягоды и орехи.",
  ],
  [
    "Курица с рисом и овощами",
    [
      [6, 180],
      [7, 90],
      [4, 100],
      [8, 90],
      [9, 10],
    ],
    "Отварите рис. Нарежьте филе и приготовьте с маслом до 74 °C внутри. Подавайте со свежими овощами.",
  ],
  [
    "Судак с картофелем",
    [
      [11, 210],
      [12, 270],
      [9, 14],
      [8, 90],
    ],
    "Нарежьте картофель дольками, смажьте маслом и готовьте 20 минут. Добавьте рыбу и доведите до 63 °C внутри. Подавайте с огурцом.",
  ],
  [
    "Яблоко с грецкими орехами",
    [
      [14, 160],
      [15, 30],
    ],
    "Нарежьте яблоко тонкими дольками. Добавьте орехи.",
  ],
  [
    "Омлет с томатами",
    [
      [3, 165],
      [4, 130],
      [9, 8],
      [5, 45],
    ],
    "Отварите гречку для гарнира. Взбейте яйца, добавьте томаты. Готовьте в смазанной форме до полного схватывания.",
  ],
  [
    "Гречка с курицей и морковью",
    [
      [5, 85],
      [6, 180],
      [10, 120],
      [9, 10],
    ],
    "Отварите гречку. Нарежьте филе и морковь. Готовьте с маслом до 74 °C внутри птицы. Смешайте с крупой.",
  ],
  [
    "Куриные бёдра с картофелем",
    [
      [13, 190],
      [12, 220],
      [9, 7],
    ],
    "Нарежьте картофель. Смажьте бёдра и картофель маслом. Готовьте до мягкости картофеля и 74 °C внутри птицы.",
  ],
  [
    "Творог с бананом",
    [
      [16, 170],
      [1, 95],
    ],
    "Разомните творог вилкой. Добавьте ломтики банана.",
  ],
];
export function plan(s: State, dates: string[]) {
  const [age, height, weight, goal] = s.profile,
    bmr = Math.round(
      10 * weight + 6.25 * height - 5 * age + (s.female ? -161 : 5),
    ),
    tdee = Math.round(bmr * 1.375),
    target = tdee + Math.sign(goal - weight) * 450,
    bmi = (weight / (height / 100) ** 2).toFixed(1);
  const price = (id: number) =>
    s.prices[s.city + id] ??
    Math.round(
      foods[id][1] * [1, 1.03, 1.06, 1.12, 1.22, 1.17][cities.indexOf(s.city)],
    );
  const totals = new Map<number, number>();
  const week = dates.map((date, d) => {
    const steps = s.steps[date] ?? 8450,
      bonus = Math.round(steps * 0.038),
      scale = Math.max(0.7, Math.min(1.6, (target + bonus) / 2000));
    const meals = slots.map((slot, i) => {
      const pool = [
        [0, 4],
        [1, 5],
        [2, 6],
        [3, s.free ? 8 : 7],
      ][i];
      const variants = [
        ...pool,
        i === 1 ? 9 : i === 2 ? 10 : i === 0 ? 11 : 12,
      ];
      const options = variants.map((code) => {
        const image = [0, 1, 2, 3, 4, 5, 6, 7, 3, 1, 2, 0, 3][code];
        let [name, base, method] = recipes[image];
        let parts: Ingredients = base.map(([id, g]) => [id, g]);
        if (code === 8) {
          name = "Фруктовый микс с орехами";
          parts.push([1, 70]);
          method += " Добавьте банан.";
        }
        if (code === 9) {
          name = "Индейка с рисом и овощами";
          parts[0] = [18, 185];
        }
        if (code === 10) {
          name = "Скумбрия с картофелем";
          parts[0] = [19, 150];
        }
        if (code === 11) {
          name = "Овсянка с бананом";
          parts = parts.filter(([id]) => id !== 2);
          method = method.replace(", ягоды", "");
        }
        if (code === 12) {
          name = "Яблоко с ягодами и орехами";
          parts.push([2, 60]);
          method += " Посыпьте ягодами.";
        }
        if (!s.free && image === 4) {
          parts.push([17, 25]);
          name += " и сыром";
          method += " Посыпьте сыром.";
        }
        if (!s.tech[0] && !s.tech[2])
          method = method
            .replace(
              "Варите до мягкости",
              "Готовьте в жаропрочной форме при 160 °C до мягкости",
            )
            .replace(
              /Отварите (рис|гречку)/,
              "Приготовьте $1 с двойным объёмом горячей воды под крышкой в форме при 180 °C",
            );
        let cost = 0;
        const macros = [0, 0, 0, 0];
        const ingredients = parts.map(([id, v]) => {
          const g =
            id === 3
              ? Math.round((v * scale) / 55) * 55
              : Math.round(v * scale);
          const f = foods[id];
          macros.forEach((_, j) => (macros[j] += (Number(f[j + 3]) * g) / 100));
          cost += (price(id) * g) / (f[2] || 1000);
          return { id, g, name: f[0] };
        });
        return {
          slot,
          name,
          method,
          image,
          ingredients,
          macros: macros.map(Math.round),
          cost: Math.round(cost),
        };
      });
      const limit = s.budget * [0.22, 0.33, 0.32, 0.13][i];
      const ranked = options.sort(
        (a, b) => Math.abs(a.cost - limit) - Math.abs(b.cost - limit),
      );
      const affordable = ranked.filter((m) => m.cost <= limit * 1.15);
      const first = affordable.length
        ? ranked.indexOf(affordable[d % affordable.length])
        : 0;
      const meal = ranked[(first + (s.offsets[date + i] || 0)) % ranked.length];
      meal.ingredients.forEach(({ id, g }) =>
        totals.set(id, (totals.get(id) || 0) + g),
      );
      return meal;
    });
    return {
      steps,
      bonus,
      meals,
      macros: [0, 1, 2, 3].map((j) =>
        meals.reduce((a, m) => a + m.macros[j], 0),
      ),
    };
  });
  const items = Array.from(totals, ([id, g]) => {
    const [name, , pack] = foods[id];
    const count = pack ? Math.ceil(g / pack) : g / 1000;
    return {
      id: String(id),
      name,
      qty: pack
        ? `${count} × ${id === 3 ? "10 шт." : pack + " г"}`
        : `${fmt(g)} г`,
      unit: pack ? "уп." : "кг",
      price: price(id),
      cost: Math.round(price(id) * count),
    };
  })
    .filter((x) => !s.hidden.includes(x.id))
    .concat(
      s.custom.map((x) => {
        const p = s.prices[s.city + x.id] ?? x.price;
        return { ...x, qty: "1 шт.", unit: "шт.", price: p, cost: p };
      }),
    );
  return {
    week,
    items,
    bmr,
    tdee,
    target,
    bmi,
    total: items.reduce((a, b) => a + b.cost, 0),
  };
}
export type Meal = ReturnType<typeof plan>["week"][number]["meals"][number];

// Перенос совместимых данных из исходного evp_fit_state.
export function restore(raw: unknown, today: string): State {
  const current = schema.safeParse(raw);
  if (current.success) return current.data;
  const v = z
    .object({
      dailyBudget: z.number(),
      dairyFreeOnly: z.boolean(),
      priceCity: z.enum(cities),
      stepsCount: z.number(),
      profile: z.object({
        age: z.number(),
        height: z.number(),
        weight: z.number(),
        targetWeight: z.number(),
      }),
      techState: z.object({
        gas: z.boolean(),
        airfryer: z.boolean(),
        multicooker: z.boolean(),
      }),
      referencePrices: map,
      groceryChecked: z.record(z.string(), z.boolean()),
      hiddenGroceryItems: z.record(z.string(), z.boolean()).default({}),
      customGroceryItems: schema.shape.custom,
    })
    .parse(raw);
  const { age, height, weight, targetWeight } = v.profile;
  const { gas, airfryer, multicooker } = v.techState;
  const tech = [gas, airfryer, multicooker];
  const prices: State["prices"] = {},
    checked: string[] = [],
    hidden: string[] = [];
  const products = [
    "oat",
    "banana",
    "berries",
    "eggs",
    "tomato",
    "buckwheat",
    "chicken",
    "rice",
    "cucumber",
    "oilVeg",
    "carrot",
    "fishWhite",
    "potato",
    "chickenThigh",
    "apple",
    "",
    "tvorog",
    "cheese",
    "turkey",
    "fishBlue",
  ];
  products.forEach((key, i) => {
    if (!key) return;
    if (v.referencePrices[key] != null)
      prices[v.priceCity + i] = v.referencePrices[key];
    if (v.groceryChecked["weekly_" + key]) checked.push(String(i));
    if (v.hiddenGroceryItems["weekly_" + key]) hidden.push(String(i));
  });
  const custom = v.customGroceryItems.map((x) => {
    const id = "c" + x.id;
    if (v.groceryChecked[x.id]) checked.push(id);
    return { ...x, id, price: v.referencePrices[x.id] ?? x.price };
  });
  return schema.parse({
    ...initial,
    city: v.priceCity,
    budget: v.dailyBudget,
    profile: [age, height, weight, targetWeight],
    free: v.dairyFreeOnly,
    steps: { [today]: v.stepsCount },
    tech: tech.some(Boolean) ? tech : initial.tech,
    prices,
    checked,
    hidden,
    custom,
  });
}
