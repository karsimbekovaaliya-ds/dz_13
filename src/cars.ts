export interface Spec {
  label: string;
  value: string;
}

/** Параметры упрощённой модели (доли длины кузова от -0.5 до 0.5) */
export interface Shape {
  length: number;
  width: number;
  height: number;
  hoodEnd: number;
  roofStart: number;
  roofEnd: number;
  deckStart: number;
  wheelRadius: number;
}

export interface Car {
  id: string;
  brand: string;
  name: string;
  body: string;
  tagline: string;
  specs: Spec[];
  shape: Shape;
  /** Путь к реальной .glb модели из папки public, например "/models/camry.glb" */
  model?: string;
}

export interface PaintColor {
  name: string;
  hex: string;
}

export const colors: PaintColor[] = [
  { name: "Красный", hex: "#b3202a" },
  { name: "Синий", hex: "#1f3f9e" },
  { name: "Серебристый", hex: "#b8bcc4" },
  { name: "Чёрный", hex: "#16171a" },
  { name: "Белый", hex: "#f1f1ee" },
  { name: "Зелёный", hex: "#1d5a43" },
];

export const cars: Car[] = [
  {
    id: "camry",
    brand: "Toyota",
    name: "Camry",
    body: "Седан",
    tagline: "Надёжный седан для семьи и работы",
    specs: [
      { label: "Двигатель", value: "2.5 л, бензин" },
      { label: "Мощность", value: "около 200 л.с." },
      { label: "Разгон 0–100 км/ч", value: "около 8 с" },
      { label: "Привод", value: "Передний" },
      { label: "Коробка", value: "Автомат, 8 ступеней" },
      { label: "Цена", value: "по запросу" },
    ],
    shape: { length: 4.9, width: 1.84, height: 1.45, hoodEnd: 0.2, roofStart: 0.07, roofEnd: -0.2, deckStart: -0.34, wheelRadius: 0.37 },
    // model: "/models/camry.glb",
  },
  {
    id: "lx600",
    brand: "Lexus",
    name: "LX 600",
    body: "Внедорожник",
    tagline: "Премиальный внедорожник для любой дороги",
    specs: [
      { label: "Двигатель", value: "3.4 л, V6 битурбо" },
      { label: "Мощность", value: "около 409 л.с." },
      { label: "Разгон 0–100 км/ч", value: "около 7 с" },
      { label: "Привод", value: "Полный" },
      { label: "Коробка", value: "Автомат, 10 ступеней" },
      { label: "Цена", value: "по запросу" },
    ],
    shape: { length: 5.1, width: 1.99, height: 1.95, hoodEnd: 0.22, roofStart: 0.12, roofEnd: -0.4, deckStart: -0.47, wheelRadius: 0.47 },
    // model: "/models/lx600.glb",
  },
  {
    id: "g63",
    brand: "Mercedes-AMG",
    name: "G 63",
    body: "Внедорожник",
    tagline: "Легендарный Гелендваген в версии AMG",
    specs: [
      { label: "Двигатель", value: "4.0 л, V8 битурбо" },
      { label: "Мощность", value: "около 585 л.с." },
      { label: "Разгон 0–100 км/ч", value: "около 4,5 с" },
      { label: "Привод", value: "Полный" },
      { label: "Коробка", value: "Автомат, 9 ступеней" },
      { label: "Цена", value: "по запросу" },
    ],
    shape: { length: 4.8, width: 1.98, height: 1.95, hoodEnd: 0.24, roofStart: 0.2, roofEnd: -0.42, deckStart: -0.48, wheelRadius: 0.47 },
    // model: "/models/g63.glb",
  },
  {
    id: "m5",
    brand: "BMW",
    name: "M5 Competition",
    body: "Седан",
    tagline: "Спортивный седан с характером трековой машины",
    specs: [
      { label: "Двигатель", value: "4.4 л, V8 битурбо" },
      { label: "Мощность", value: "около 625 л.с." },
      { label: "Разгон 0–100 км/ч", value: "около 3,3 с" },
      { label: "Привод", value: "Полный" },
      { label: "Коробка", value: "Автомат, 8 ступеней" },
      { label: "Цена", value: "по запросу" },
    ],
    shape: { length: 4.97, width: 1.9, height: 1.4, hoodEnd: 0.2, roofStart: 0.04, roofEnd: -0.22, deckStart: -0.35, wheelRadius: 0.37 },
    // model: "/models/m5.glb",
  },
];
