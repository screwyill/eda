import { ReactNode, useState, useEffect } from "react";
import { State, plan, fmt, days } from "./model";
import { Modal } from "./modal";
import {
  X,
  Camera,
  Plus,
  Play,
  RotateCcw,
  SkipForward,
  Footprints,
} from "lucide-react";
type Plan = ReturnType<typeof plan>;
type Entry = { name: string; price: number; target: string; on: boolean };
export function Shopping({
  p,
  s,
  change,
  scan,
  S,
  budget,
}: {
  p: Plan;
  s: State;
  change: (patch: Partial<State>) => void;
  scan: boolean;
  S: (v: boolean) => void;
  budget: ReactNode;
}) {
  const [rows, set] = useState<Entry[]>([]),
    [message, msg] = useState(""),
    [busy, B] = useState(false),
    [demo, A] = useState("");
  function add(rows: Entry[]) {
    const prices = { ...s.prices },
      custom = [...s.custom];
    for (const x of rows) {
      if (!x.on) continue;
      if (x.target) prices[s.city + x.target] = x.price;
      else
        custom.push({
          id: "c" + crypto.randomUUID(),
          name: x.name,
          price: x.price,
        });
    }
    change({ prices, custom });
    set([]);
    msg("");
    S(false);
  }
  async function upload(file: File) {
    set([]);
    if (
      file.size > 10485760 ||
      !["image/jpeg", "image/png"].includes(file.type)
    ) {
      msg("Нужен файл JPEG или PNG до 10 МБ");
      return;
    }
    B(true);
    msg("Читаем чек…");
    try {
      const data = await (
        await fetch("/api/receipt", { method: "POST", body: file })
      ).json();
      if (data.error) throw Error(data.error);
      set(
        data.items.map((x: Entry) => ({
          ...x,
          target:
            p.items.find((i) => i.name.toLowerCase() === x.name.toLowerCase())
              ?.id ?? "",
          on: true,
        })),
      );
      msg(
        "Проверьте цены за кг или за упаковку. Снимите отметки с ненужных товаров.",
      );
    } catch (e) {
      msg(e instanceof Error ? e.message : "Не удалось прочитать фото");
    } finally {
      B(false);
    }
  }
  const difference = s.budget * 7 - p.total;
  if (scan)
    return (
      <section className="panel stack narrow">
        <h2>Фото кассового чека</h2>
        <p>
          Фото будет отправлено в Google Gemini для распознавания. Скрывайте
          личные данные. Принимаются JPEG и PNG до 10 МБ.
        </p>
        <label className="soft center upload">
          <Camera />
          Выбрать фото
          <input
            hidden
            disabled={busy}
            type="file"
            accept="image/jpeg,image/png"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) upload(f);
              e.target.value = "";
            }}
          />
        </label>
        <p role="status">{message}</p>
        {rows.map((x, i) => {
          const update = (v: Partial<Entry>) =>
            set(rows.map((r, j) => (i === j ? { ...r, ...v } : r)));
          return (
            <div className="stack soft" key={i}>
              <div className="flex">
                <input
                  type="checkbox"
                  checked={x.on}
                  onChange={() => update({ on: !x.on })}
                />
                <b className="grow">{x.name}</b>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={x.price}
                  onChange={(e) =>
                    update({ price: Math.max(0, +e.target.value) })
                  }
                />{" "}
                ₽
              </div>
              <select
                value={x.target}
                onChange={(e) => update({ target: e.target.value })}
              >
                <option value="">Новый товар</option>
                {p.items.map((i) => (
                  <option key={i.id} value={i.id}>
                    {i.name} / {i.unit}
                  </option>
                ))}
              </select>
            </div>
          );
        })}
        {rows.some((x) => x.on) && (
          <button className="dark" onClick={() => add(rows)}>
            Сохранить выбранные цены
          </button>
        )}
        <button onClick={() => S(false)}>Ввести цены вручную</button>
        <h3>Примеры крымских блюд</h3>
        {[
          "Чебурек с мясом · 480 ккал · Б 18 / Ж 26 / У 42 г",
          "Плов с бараниной · 620 ккал · Б 28 / Ж 32 / У 54 г",
          "Судак с соусом · 310 ккал · Б 42 / Ж 8 / У 6 г",
          "Крымский салат · 140 ккал · Б 3 / Ж 9 / У 12 г",
        ].map((x) => (
          <button className="soft" key={x} onClick={() => A(x)}>
            {x.split(" · ")[0]}
          </button>
        ))}
        <b>{demo}</b>
      </section>
    );
  return (
    <div className="grid">
      <section className="panel stack">
        <div className="row">
          <h2>На неделю</h2>
          <b>{fmt(p.total)} ₽</b>
        </div>
        <p>
          {s.city} · Ориентировочные цены. Меняйте стоимость за кг или упаковку
          в поле справа.
        </p>
        <form
          className="flex"
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            const name = String(f.get("name")).trim();
            if (name) {
              add([
                { name, price: Number(f.get("price")), target: "", on: true },
              ]);
              e.currentTarget.reset();
            }
          }}
        >
          <input
            name="name"
            required
            maxLength={100}
            placeholder="Свой продукт"
            className="grow"
          />
          <input
            name="price"
            type="number"
            step=".01"
            min="0"
            placeholder="Цена ₽"
            required
          />
          <button className="dark" aria-label="Добавить">
            <Plus />
          </button>
        </form>
        {p.items.map((x) => (
          <div className="flex item" key={x.id}>
            <label className="flex grow">
              <input
                type="checkbox"
                checked={s.checked.includes(x.id)}
                onChange={(e) =>
                  change({
                    checked: e.target.checked
                      ? [...s.checked, x.id]
                      : s.checked.filter((v) => v !== x.id),
                  })
                }
              />
              <span>
                {x.name}
                <small>
                  {x.qty} · {fmt(x.cost)} ₽
                </small>
              </span>
            </label>
            <input
              aria-label={"Цена: " + x.name}
              type="number"
              key={x.price}
              min="0"
              step=".01"
              defaultValue={x.price}
              onBlur={(e) => {
                if (e.target.checkValidity() && e.target.value)
                  change({
                    prices: { ...s.prices, [s.city + x.id]: +e.target.value },
                  });
                else e.target.value = String(x.price);
              }}
            />
            <small>₽/{x.unit}</small>
            <button
              aria-label={"Удалить " + x.name}
              onClick={() =>
                change({
                  checked: s.checked.filter((v) => v !== x.id),
                  ...(x.id.startsWith("c")
                    ? { custom: s.custom.filter((v) => v.id !== x.id) }
                    : { hidden: [...s.hidden, x.id] }),
                })
              }
            >
              <X />
            </button>
          </div>
        ))}
        {s.hidden.length > 0 && (
          <button className="soft" onClick={() => change({ hidden: [] })}>
            Вернуть скрытые продукты
          </button>
        )}
        {s.checked.length > 0 && (
          <button onClick={() => change({ checked: [] })}>
            Очистить отметки
          </button>
        )}
      </section>
      <div className="stack">
        {budget}
        <section className="panel stack">
          <h3>
            {difference < 0 ? "Сверх бюджета" : "Остаток бюджета"}:{" "}
            {fmt(Math.abs(difference))} ₽
          </h3>
          <details>
            <summary>Меню недели</summary>
            {p.week.map((a, i) => (
              <p key={i}>
                <b>{days[i]}</b> · {a.meals.map((m) => m.name).join(", ")}
              </p>
            ))}
          </details>
          <details>
            <summary>Стоимость продуктов</summary>
            {p.items.map((x) => (
              <p className="row" key={x.id}>
                {x.name}
                <b>{fmt(x.cost)} ₽</b>
              </p>
            ))}
          </details>
        </section>
      </div>
    </div>
  );
}
const programs: [string, string, number, number][][] = [
  [
    ["Верх тела", "Жим гантелей, тяга, махи, сгибания рук", 45, 30],
    ["Ноги и корпус", "Приседания, румынская тяга, выпады, планка", 50, 30],
    ["Силовой интенсив", "Трастеры и приседания с паузой", 40, 20],
    ["Плечи и руки", "Жим, разведения, разгибания", 45, 25],
  ],
  [
    ["Всё тело", "Отжимания, приседания, берпи, планка", 40, 20],
    ["Пресс", "Скручивания, велосипед, боковая планка", 45, 15],
    ["Утренняя зарядка", "Прыжки, отжимания, приседания, выпады", 30, 15],
  ],
  [
    ["Дыхание 4–7–8", "Вдох 4 с, пауза 7 с, выдох 8 с", 19, 5],
    ["Квадратное дыхание", "Вдох, пауза, выдох, пауза по 4 секунды", 16, 4],
    ["Перезагрузка", "Расслабьте плечи и шею. Дышите спокойно", 60, 10],
  ],
];
function Timer({ program }: { program: [string, string, number, number] }) {
  const [name, , work, rest] = program,
    [t, set] = useState(0),
    [run, R] = useState(false),
    period = work + rest,
    total = period * 4 - rest,
    done = t >= total,
    phase = t % period >= work,
    left = done ? 0 : (phase ? period : work) - (t % period);
  useEffect(() => {
    if (!run || done) return;
    let last = Date.now();
    const id = setInterval(() => {
      const elapsed = Math.floor((Date.now() - last) / 1000);
      if (elapsed > 0) {
        last += elapsed * 1000;
        set((value) => Math.min(total, value + elapsed));
      }
    }, 100);
    return () => clearInterval(id);
  }, [run, done, total]);
  return (
    <>
      <h2>{name}</h2>
      <h3 className="center">
        {done
          ? "Готово!"
          : `${phase ? "Отдых" : "Подход"} · ${Math.floor(t / period) + 1} из 4`}
      </h3>
      <div
        className="timer"
        style={{
          background: `conic-gradient(var(--accent) ${(100 * left) / (phase ? rest : work)}%,#eee 0)`,
        }}
      >
        <b>
          {String(Math.floor(left / 60)).padStart(2, "0")}:
          {String(left % 60).padStart(2, "0")}
        </b>
      </div>
      <div className="row">
        <button
          aria-label="Сбросить"
          onClick={() => {
            R(false);
            set(0);
          }}
        >
          <RotateCcw />
        </button>
        <button
          className="dark"
          onClick={() => {
            if (done) set(0);
            R(done || !run);
          }}
        >
          {done ? "Повторить" : run ? "Пауза" : "Старт"}
        </button>
        <button
          aria-label="Дальше"
          disabled={done}
          onClick={() => set(t + left)}
        >
          <SkipForward />
        </button>
      </div>
    </>
  );
}
export function Sport({
  p,
  day,
  update,
}: {
  p: Plan;
  day: number;
  update: (n: number) => void;
}) {
  const [tab, T] = useState(0),
    [timer, M] = useState(-1),
    a = p.week[day];
  return (
    <div className="grid">
      <section className="panel stack">
        <h2>
          <Footprints />
          Шаги · {days[day]}
        </h2>
        <div className="num">
          {fmt(a.steps)} <small>/ 10 000</small>
        </div>
        <input
          aria-label="Шаги"
          type="range"
          min="0"
          max="25000"
          step="50"
          value={a.steps}
          onChange={(e) => update(+e.target.value)}
        />
        <b>+{a.bonus} ккал к норме</b>
        <div className="chart">
          {p.week.map((x, i) => (
            <span key={i}>
              {fmt(x.steps)}
              <i
                style={{
                  height: Math.max(2, x.steps / 180),
                  background: day === i ? "var(--accent)" : "#c5b2ee",
                }}
              />
              {days[i]}
            </span>
          ))}
        </div>
        <p>
          Начальный ориентир — 8 450 шагов. Введите фактические значения для
          каждого дня ползунком.
        </p>
      </section>
      <section className="panel stack">
        <h2>Тренировки</h2>
        <div className="days">
          {["Гантели", "Свой вес", "Медитации"].map((v, i) => (
            <button
              className={i === tab ? "active" : ""}
              onClick={() => T(i)}
              key={v}
            >
              {v}
            </button>
          ))}
        </div>
        {programs[tab].map(([n, d, w, r], i) => (
          <button className="soft row" key={n} onClick={() => M(i)}>
            <span>
              {n}
              <small>
                {d} · 4 × {w} с, отдых {r} с
              </small>
            </span>
            <Play />
          </button>
        ))}
      </section>
      {timer >= 0 && (
        <Modal close={() => M(-1)}>
          <Timer program={programs[tab][timer]} />
        </Modal>
      )}
    </div>
  );
}
