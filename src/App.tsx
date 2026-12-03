import { useState } from "react";
import CarScene from "./CarScene";
import { cars, colors } from "./cars";

export default function App() {
  const [carId, setCarId] = useState<string | null>(null);
  const [color, setColor] = useState(colors[0]);
  const car = cars.find((c) => c.id === carId);

  if (!car) {
    return (
      <div className="catalog">
        <header className="catalog-head">
          <h1>Автосалон</h1>
          <p>Выберите автомобиль, чтобы увидеть его на сцене</p>
        </header>
        <div className="grid">
          {cars.map((c) => (
            <button key={c.id} className="card" onClick={() => setCarId(c.id)}>
              <span className="card-brand">{c.brand}</span>
              <span className="card-name">{c.name}</span>
              <span className="card-body">{c.body}</span>
              <span className="card-line">{c.specs[1].value}</span>
              <span className="card-line">{c.specs[2].label}: {c.specs[2].value}</span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="layout">
      <main className="stage">
        <button className="back" onClick={() => setCarId(null)}>← Каталог</button>
        <CarScene car={car} color={color.hex} />
        <p className="hint">Вращайте машину мышью, колесо — приближение</p>
      </main>

      <aside className="panel">
        <nav className="tabs" aria-label="Модели">
          {cars.map((c) => (
            <button key={c.id} className={c.id === carId ? "tab active" : "tab"} onClick={() => setCarId(c.id)}>
              {c.name}
            </button>
          ))}
        </nav>

        <p className="brand-name">{car.brand}</p>
        <h1>{car.name}</h1>
        <p className="tagline">{car.tagline}</p>

        <h2>Характеристики</h2>
        <dl className="specs">
          {car.specs.map((s) => (
            <div key={s.label} className="row">
              <dt>{s.label}</dt>
              <dd>{s.value}</dd>
            </div>
          ))}
        </dl>

        <h2>Цвет: {color.name}</h2>
        <div className="swatches">
          {colors.map((c) => (
            <button
              key={c.hex}
              className={c.hex === color.hex ? "swatch active" : "swatch"}
              style={{ background: c.hex }}
              aria-label={c.name}
              aria-pressed={c.hex === color.hex}
              onClick={() => setColor(c)}
            />
          ))}
        </div>

        <button className="cta">Записаться на тест-драйв</button>
      </aside>
    </div>
  );
}
