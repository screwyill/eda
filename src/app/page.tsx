"use client";
import { useEffect, useState, useRef } from "react";
import Image from "next/image";
import Script from "next/script";
import {
  LayoutGrid,
  Utensils,
  ShoppingBasket,
  Activity,
  UserRound,
  MapPin,
  ChevronDown,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  ArrowUpRight,
  Leaf,
  Milk,
  Footprints,
  Flame,
  Wallet,
  RefreshCw,
  X,
  ScanLine,
  Clock,
  Plus,
  ChefHat,
  Settings2,
} from "lucide-react";
import {
  initial,
  State,
  schema,
  restore,
  cities,
  equipment,
  extras,
  days,
  fmt,
  plan,
  Meal,
} from "./model";
import { Shopping, Sport } from "./tools";
const tabs = ["Главная", "Рацион", "Закупки", "Активность", "Профиль"],
  icons = [LayoutGrid, Utensils, ShoppingBasket, Activity, UserRound];
const dateKey = (date: Date) =>
  [date.getFullYear(), date.getMonth() + 1, date.getDate()].join("-");
const short = (date: Date) =>
  date.toLocaleDateString("ru-RU", { day: "numeric", month: "long" });
function telegram() {
  return (
    window as Window & {
      Telegram?: {
        WebApp?: {
          ready(): void;
          expand(): void;
          HapticFeedback?: { selectionChanged(): void };
        };
      };
    }
  ).Telegram?.WebApp;
}
function Logo() {
  return (
    <svg width="45" height="45" viewBox="0 0 50 50" aria-hidden>
      <path fill="#ff5538" d="M24 12C-3 3-5 46 22 47 50 51 58 11 33 10Z" />
      <path
        fill="#33814b"
        d="M24 11Q18 5 11 7L19 13 11 18Q20 18 24 15L31 21 30 15 41 14 30 10 34 3Q27 2 24 11"
      />
      <g fill="none" stroke="#24221e" strokeLinecap="round" strokeWidth="2.6">
        <path d="M17 24v3M31 24v3M18 33q6 8 13-1" />
      </g>
    </svg>
  );
}
function Sun() {
  return (
    <svg width="44" height="44" viewBox="0 0 48 48" fill="none" aria-hidden>
      <circle cx="24" cy="25" r="12" fill="#ffb82e" />
      <path
        d="M23 3l1 5m13-1-4 6m11 7-5 1m5 13-6-3m-6 13-2-5m-12 5 1-5M5 36l6-4M3 20l5 1M9 7l5 6"
        stroke="#ff9b22"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}
import { Modal } from "./modal";
export default function Page() {
  const [s, set] = useState<State>(initial),
    [tab, T] = useState(0),
    [now, N] = useState<Date | null>(null),
    [selected, D] = useState<number | null>(null),
    [modal, M] = useState<Meal | string>(""),
    [ready, R] = useState(false),
    [offline, O] = useState(false),
    [scan, S] = useState(false);
  const dirty = useRef(false),
    queue = useRef(Promise.resolve());
  function change(p: Partial<State>) {
    dirty.current = true;
    set((prev) => ({ ...prev, ...p }));
  }
  useEffect(() => {
    let active = true;
    let cached: State | undefined;
    const tick = () => {
      const date = new Date();
      N((prev) => (prev && dateKey(prev) === dateKey(date) ? prev : date));
    };
    const clock = setInterval(tick, 30000);
    queueMicrotask(() => {
      if (!active) return;
      tick();
      try {
        const saved = localStorage.scaneda || localStorage.evp_fit_state;
        if (saved && !dirty.current) {
          cached = restore(JSON.parse(saved), dateKey(new Date()));
          set(cached);
        }
      } catch {}
    });
    fetch("/api/state")
      .then((r) => r.json())
      .then((v) => {
        if (!active || dirty.current) return;
        const data = schema.safeParse(v).data;
        if (data && !localStorage.pending) set(data);
        else if (cached) dirty.current = true;
      })
      .catch(() => O(true))
      .finally(() => R(true));
    return () => {
      active = false;
      clearInterval(clock);
    };
  }, []);
  useEffect(() => {
    if (!ready || !dirty.current) return;
    const data = JSON.stringify(s);
    try {
      localStorage.scaneda = data;
      localStorage.pending = "1";
    } catch {}
    const timer = setTimeout(() => {
      queue.current = queue.current.then(async () => {
        try {
          const r = await fetch("/api/state", {
            method: "PUT",
            headers: { "content-type": "application/json" },
            body: data,
            keepalive: true,
          });
          if (!r.ok) throw Error();
          if (localStorage.scaneda === data) delete localStorage.pending;
          O(false);
        } catch {
          O(true);
        }
      });
    }, 300);
    return () => clearTimeout(timer);
  }, [s, ready]);
  const nowDate = now ?? new Date(2026, 0, 5),
    today = (nowDate.getDay() + 6) % 7,
    day = selected ?? today,
    dates = days.map(
      (_, i) =>
        new Date(
          nowDate.getFullYear(),
          nowDate.getMonth(),
          nowDate.getDate() + i - today,
        ),
    ),
    keys = dates.map(dateKey),
    p = plan(s, keys),
    a = p.week[day],
    done = p.items.filter((x) => s.checked.includes(x.id)).length;
  function go(i: number, scanner = false) {
    T(i);
    S(scanner);
    M("");
    window.scrollTo(0, 0);
    telegram()?.HapticFeedback?.selectionChanged();
  }
  const toggle = (
    <button
      className={"diet " + (s.free ? "" : "milk")}
      onClick={() => change({ free: !s.free })}
    >
      {s.free ? <Leaf /> : <Milk />}
      {s.free ? "Без молочки" : "С молочкой"}
    </button>
  );
  const budget = (
    <section className="panel budget">
      <h2>
        <Wallet />
        Бюджет питания
      </h2>
      <div className="row">
        <div className="num">
          {fmt(s.budget)} ₽ <small>/ день</small>
        </div>
        <span className="tier">
          {s.budget <= 450
            ? "Эконом"
            : s.budget <= 750
              ? "Оптимальный"
              : "Комфорт"}
        </span>
      </div>
      <input
        aria-label="Дневной бюджет"
        type="range"
        min="250"
        max="1200"
        step="25"
        value={s.budget}
        style={{
          background: `linear-gradient(to right,var(--accent) ${(s.budget - 250) / 9.5}%,#ebe9e4 0)`,
        }}
        onChange={(e) => change({ budget: +e.target.value })}
      />
      <div className="row muted">
        <span>250 ₽</span>
        <span>1 200 ₽</span>
      </div>
      <div className="row weekly">
        <span>На неделю</span>
        <b>{fmt(s.budget * 7)} ₽</b>
      </div>
    </section>
  );
  const meals = (
    <section className="panel meals">
      <div className="row">
        <h2>
          {tab
            ? "Меню на день"
            : day === today
              ? "Меню на сегодня"
              : "Меню на " + short(dates[day])}
        </h2>
        {tab ? (
          toggle
        ) : (
          <button className="link" onClick={() => go(1)}>
            Вся неделя <ArrowRight />
          </button>
        )}
      </div>
      {a.meals.map((m, i) => (
        <div className="meal" key={i}>
          <button onClick={() => M(m)}>
            <Image width={72} height={65} alt="" src={`/${m.image}.webp`} />
            <span className="grow">
              <small>{m.slot}</small>
              <strong>{m.name}</strong>
            </span>
            <span className="energy">
              {m.macros[0]} ккал{tab === 1 && <small>{m.cost} ₽</small>}
            </span>
            <ChevronRight />
          </button>
          {tab === 1 && (
            <button
              aria-label="Заменить блюдо"
              className="round"
              onClick={() => {
                const k = keys[day] + i;
                change({
                  offsets: { ...s.offsets, [k]: (s.offsets[k] || 0) + 1 },
                });
              }}
            >
              <RefreshCw />
            </button>
          )}
        </div>
      ))}
    </section>
  );
  const macros = (
    <div className="macros">
      {["Белки", "Жиры", "Углеводы"].map((n, i) => (
        <div key={n}>
          <small>
            <i />
            {n}
          </small>
          <b>{a.macros[i + 1]} г</b>
        </div>
      ))}
    </div>
  );
  const dateBar = (
    <div className="dates">
      <button aria-label="Предыдущий день" onClick={() => D((day + 6) % 7)}>
        <ChevronLeft />
      </button>
      <button onClick={() => M("date")}>
        <CalendarDays />
        {now
          ? `${day === today ? "Сегодня" : days[day]}, ${short(dates[day])}`
          : "Сегодня"}
      </button>
      <button aria-label="Следующий день" onClick={() => D((day + 1) % 7)}>
        <ChevronRight />
      </button>
    </div>
  );
  const week = (
    <div className="days">
      {days.map((d, i) => (
        <button
          key={d}
          className={i === day ? "active" : ""}
          onClick={() => {
            D(i);
            M("");
          }}
        >
          {d}
          <br />
          {dates[i].getDate()}
        </button>
      ))}
    </div>
  );
  return (
    <>
      <Script
        src="https://telegram.org/js/telegram-web-app.js?65"
        onReady={() => {
          telegram()?.ready();
          telegram()?.expand();
        }}
      />
      <header>
        <div className="wrap row">
          <button className="brand" onClick={() => go(0)}>
            <Logo />
            Сканеда
          </button>
          <nav>
            {tabs.map((name, i) => {
              const Icon = icons[i];
              return (
                <button
                  key={name}
                  onClick={() => go(i)}
                  className={i === tab ? "active" : ""}
                >
                  <Icon />
                  {name}
                </button>
              );
            })}
          </nav>
          <button className="city" onClick={() => M("city")}>
            <MapPin />
            {s.city}
            <ChevronDown />
          </button>
        </div>
      </header>
      <main className="wrap">
        <div className="row heading">
          <h1>
            {tab ? tabs[tab] : "Мой день"}
            {!tab && <Sun />}
          </h1>
          {[0, 1, 3].includes(tab) && dateBar}
          {tab === 2 && (
            <button className="dark" onClick={() => S(!scan)}>
              <ScanLine />
              {scan ? "К списку" : "Сканировать чек"}
            </button>
          )}
        </div>
        {tab === 0 && (
          <div className="grid">
            <section className="hero">
              <Image
                unoptimized
                width={500}
                height={500}
                className="art"
                loading="eager"
                src="/bowl.webp"
                alt=""
              />
              <div className="heroText">
                <h2>Рацион на {day === today ? "сегодня" : "день"}</h2>
                {toggle}
                <div className="calories">
                  {fmt(a.macros[0])} <small>ккал</small>
                </div>
                <div className="bar">
                  {a.macros.slice(1).map((v, i) => (
                    <i key={i} style={{ flex: v * (i === 1 ? 9 : 4) }} />
                  ))}
                </div>
                {macros}
                <button className="dark" onClick={() => go(1)}>
                  Открыть рацион <ArrowRight />
                </button>
              </div>
            </section>
            <div className="tiles">
              <button className="tile sport" onClick={() => go(3)}>
                <Image
                  unoptimized
                  width={500}
                  height={500}
                  className="art"
                  src="/run.webp"
                  alt=""
                />
                <span className="round">
                  <ArrowUpRight />
                </span>
                <h2>
                  <Footprints />
                  Активность
                </h2>
                <div className="num">
                  {fmt(a.steps)} <small>шагов</small>
                </div>
                <span className="sub">
                  <Flame />
                  {a.bonus} ккал сожжено
                </span>
              </button>
              <button className="tile shop" onClick={() => go(2)}>
                <Image
                  unoptimized
                  width={500}
                  height={500}
                  className="art"
                  src="/bag.webp"
                  alt=""
                />
                <span className="round">
                  <ArrowUpRight />
                </span>
                <h2>
                  <ShoppingBasket />
                  Закупки
                </h2>
                <div className="num">
                  {done} / {p.items.length} <small>куплено</small>
                </div>
                <span className="sub">На неделю · {fmt(p.total)} ₽</span>
              </button>
            </div>
            {meals}
            <div className="stack">
              {budget}
              <button className="receipt" onClick={() => go(2, true)}>
                <ScanLine />
                <span className="grow">
                  Сканировать чек<small>Обновить цены продуктов</small>
                </span>
                <ChevronRight />
              </button>
              <button className="extra" onClick={() => M("extra")}>
                <Plus />
                Еда вне рациона
              </button>
            </div>
          </div>
        )}
        {tab === 1 && (
          <div className="grid">
            <div className="stack">
              {week}
              {meals}
            </div>
            <div className="stack">
              <section className="panel stack">
                <h2>Итого за день</h2>
                <div className="num">{fmt(a.macros[0])} ккал</div>
                {macros}
                <b>
                  Стоимость порций:{" "}
                  {fmt(a.meals.reduce((v, m) => v + m.cost, 0))} ₽
                </b>
                <button className="dark" onClick={() => go(2)}>
                  Список закупки <ArrowRight />
                </button>
                <button onClick={() => M("extra")}>
                  <Plus />
                  Еда вне рациона
                </button>
              </section>
              {budget}
            </div>
          </div>
        )}
        {tab === 2 && <Shopping {...{ s, p, change, scan, S, budget }} />}
        {tab === 3 && (
          <Sport
            {...{ p, day }}
            update={(steps) =>
              change({ steps: { ...s.steps, [keys[day]]: steps } })
            }
          />
        )}
        {tab === 4 && (
          <div className="grid">
            <div className="stack">
              <section className="panel stack">
                <h2>
                  <ChefHat />
                  Моя кухня
                </h2>
                {equipment.map((t, i) => (
                  <label className="row soft" key={t}>
                    {t}
                    <input
                      type="checkbox"
                      checked={s.tech[i]}
                      disabled={
                        s.tech[i] && s.tech.filter(Boolean).length === 1
                      }
                      onChange={() =>
                        change({
                          tech: s.tech.map((v, j) => (j === i ? !v : v)),
                        })
                      }
                    />
                  </label>
                ))}
                <div className="row">Режим питания{toggle}</div>
                <button className="dark" onClick={() => M("prep")}>
                  <Clock />
                  Заготовки за 90 минут
                </button>
              </section>
              <section className="panel stack">
                <h2>Мои данные</h2>
                <p>
                  {offline
                    ? "Нет связи с сервером. Данные сохранены в браузере."
                    : "Настройки сохраняются автоматически в этом браузере и на сервере."}
                </p>
                <button
                  className="soft"
                  onClick={() => {
                    const l = document.createElement("a");
                    l.href = URL.createObjectURL(
                      new Blob(
                        [
                          JSON.stringify({
                            app: "Сканеда",
                            version: 2,
                            state: s,
                          }),
                        ],
                        { type: "application/json" },
                      ),
                    );
                    l.download = "scaneda.json";
                    l.click();
                    setTimeout(() => URL.revokeObjectURL(l.href), 1000);
                  }}
                >
                  Скачать резервную копию
                </button>
                <label className="soft center">
                  Восстановить из файла
                  <input
                    hidden
                    type="file"
                    accept=".json"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      e.target.value = "";
                      if (!f) return;
                      try {
                        const data = restore(
                          JSON.parse(await f.text()).state,
                          dateKey(new Date()),
                        );
                        if (confirm("Заменить текущие данные?")) change(data);
                      } catch {
                        alert("Не удалось прочитать копию Сканеды");
                      }
                    }}
                  />
                </label>
              </section>
            </div>
            <section className="panel stack">
              <h2>
                <Settings2 />
                Расчёт калорий
              </h2>
              <select
                value={+s.female}
                onChange={(e) => change({ female: !!+e.target.value })}
              >
                <option value={0}>Мужчина</option>
                <option value={1}>Женщина</option>
              </select>
              {["Возраст, лет", "Рост, см", "Вес, кг", "Цель, кг"].map(
                (n, i) => (
                  <label className="row" key={n}>
                    {n}
                    <input
                      key={s.profile[i]}
                      type="number"
                      min={[18, 120, 35, 35][i]}
                      max={[100, 230, 300, 300][i]}
                      step={i < 2 ? 1 : 0.1}
                      defaultValue={s.profile[i]}
                      onBlur={(e) => {
                        const profile = [...s.profile] as State["profile"];
                        if (e.target.value && e.target.checkValidity()) {
                          profile[i] = +e.target.value;
                          change({ profile });
                        } else e.target.value = String(profile[i]);
                      }}
                    />
                  </label>
                ),
              )}
              {[
                "Базовый обмен",
                "Суточный расход",
                "Цель без бонуса шагов",
                "ИМТ",
              ].map((n, i) => (
                <div key={n} className="row soft">
                  {n}
                  <b>
                    {[p.bmr, p.tdee, p.target, p.bmi][i]} {i < 3 ? "ккал" : ""}
                  </b>
                </div>
              ))}
              <p>
                Ориентир по формуле Миффлина — Сан Жеора с коэффициентом 1,375.
                Поправка на цель — 450 ккал. Шаги отдельно учитываются при
                расчёте порций.
              </p>
            </section>
          </div>
        )}
      </main>
      {modal && (
        <Modal close={() => M("")}>
          {typeof modal !== "string" ? (
            <>
              <h2>{modal.name}</h2>
              <b>
                {modal.slot} · {modal.macros[0]} ккал · {modal.cost} ₽
              </b>
              <p>
                Б: {modal.macros[1]} г · Ж: {modal.macros[2]} г · У:{" "}
                {modal.macros[3]} г
              </p>
              {modal.ingredients.map((v) => (
                <div key={v.id} className="row soft">
                  {v.name}
                  <b>{v.g} г</b>
                </div>
              ))}
              <h3>Приготовление</h3>
              {modal.slot !== "Перекус" && (
                <p>
                  {s.tech[1] && modal.slot !== "Завтрак"
                    ? "Аэрогриль · 180 °C для рыбы и птицы"
                    : s.tech[2]
                      ? "Мультиварка · режим «Каша» для круп, «Выпечка» для остальных блюд"
                      : s.tech[0]
                        ? "Плита · средний огонь, готовьте под крышкой"
                        : "Аэрогриль · форма для запекания, 170 °C"}
                </p>
              )}
              {modal.method.split(". ").map((v, i) => (
                <div key={i}>
                  {i + 1}. {v}
                </div>
              ))}
            </>
          ) : modal === "city" ? (
            <>
              <h2>Город для цен</h2>
              <p>
                Цены ориентировочные. Свои цены можно указать в закупках для
                каждого города.
              </p>
              {cities.map((city) => (
                <button
                  key={city}
                  className={city === s.city ? "dark" : "soft"}
                  onClick={() => {
                    change({ city });
                    M("");
                  }}
                >
                  {city}
                </button>
              ))}
            </>
          ) : modal === "date" ? (
            <>
              <h2>Текущая неделя</h2>
              {week}
              <button
                className="dark"
                onClick={() => {
                  D(today);
                  M("");
                }}
              >
                Сегодня
              </button>
            </>
          ) : modal === "prep" ? (
            <>
              <h2>Заготовки на 5 дней</h2>
              {[
                "00–15 мин · Вымойте овощи, подготовьте крупы и разделите мясо на порции.",
                "15–45 мин · Приготовьте крупы и первую партию птицы.",
                "45–75 мин · Приготовьте картофель, овощи и рыбу.",
                "75–90 мин · Разложите по контейнерам, быстро охладите. Заморозьте порции на последние дни.",
              ].map((x) => (
                <div className="soft" key={x}>
                  {x}
                </div>
              ))}
            </>
          ) : (
            <>
              <h2>Еда вне рациона</h2>
              <p>Отдельный расчёт, не меняет план.</p>
              {s.log.map((x, i) => (
                <div className="flex" key={i}>
                  <select
                    className="grow"
                    value={x.type}
                    onChange={(e) =>
                      change({
                        log: s.log.map((v, j) =>
                          i === j ? { ...v, type: +e.target.value } : v,
                        ),
                      })
                    }
                  >
                    {extras.map(([n], j) => (
                      <option key={n} value={j}>
                        {n}
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    min="1"
                    max="99"
                    value={x.qty}
                    onChange={(e) =>
                      change({
                        log: s.log.map((v, j) =>
                          i === j
                            ? {
                                ...v,
                                qty: Math.max(
                                  1,
                                  Math.min(99, Math.round(+e.target.value)),
                                ),
                              }
                            : v,
                        ),
                      })
                    }
                  />
                  <button
                    onClick={() =>
                      change({ log: s.log.filter((_, j) => i !== j) })
                    }
                  >
                    <X />
                  </button>
                </div>
              ))}
              <button
                className="soft"
                onClick={() => change({ log: [...s.log, { type: 0, qty: 1 }] })}
              >
                + Добавить позицию
              </button>
              <b>
                Итого:{" "}
                {[1, 2]
                  .map(
                    (k) =>
                      s.log.reduce(
                        (a, v) => a + Number(extras[v.type][k]) * v.qty,
                        0,
                      ) + (k === 1 ? " ккал" : " ₽"),
                  )
                  .join(" · ")}
              </b>
              <button className="dark" onClick={() => M("")}>
                Готово
              </button>
            </>
          )}
        </Modal>
      )}
    </>
  );
}
