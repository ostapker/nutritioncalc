import type { NutritionProduct } from './products';

/**
 * Ентеральні продукти, доступні на ринку України.
 * ⚠️ Склад наведено за відкритими джерелами виробника та потребує звірки з чинною
 * інструкцією перед застосуванням. Значення — на одну вказану одиницю.
 */
export const ENTERAL_PRODUCTS: NutritionProduct[] = [
  {
    id: 'nutridrink-protein',
    name: 'Nutridrink Protein (Нутрідрінк Протеїн)',
    brand: 'Nutricia',
    type: 'enteral',
    route: 'Перорально / через зонд',
    unitLabel: 'пляшка 125 мл',
    unitVolumeMl: 125,
    kcalPerUnit: 306,
    proteinPerUnit: 18,
    fatPerUnit: 9.4,
    carbPerUnit: 30.6,
    indications: 'Висококалорійна високобілкова суміш; гіпопротеїнемія, онкологія, кахексія.',
    sourceUrl: 'https://nutricia.ua/product/nutridrink-proteyin-z-nejtralnym-smakom/',
  },
  {
    id: 'nutridrink-compact-fibre',
    name: 'Nutridrink Compact Fibre (Нутрідрінк Компакт із волокнами)',
    brand: 'Nutricia',
    type: 'enteral',
    route: 'Перорально / через зонд',
    unitLabel: 'пляшка 125 мл',
    unitVolumeMl: 125,
    kcalPerUnit: 300,
    proteinPerUnit: 12,
    fatPerUnit: 11.6,
    carbPerUnit: 37,
    indications: 'Компактна висококалорійна суміш із харчовими волокнами для підтримки ШКТ.',
    sourceUrl: 'https://nutricia.ua/product/nutridrink-kompakt-z-harchovymy-voloknamy-zi-smakom-vanili/',
  },
  {
    id: 'nutrison-standard',
    name: 'Nutrison (Нутрізон стандартний)',
    brand: 'Nutricia',
    type: 'enteral',
    route: 'Через зонд',
    unitLabel: 'пакет 500 мл',
    unitVolumeMl: 500,
    kcalPerUnit: 500, // 100 ккал/100 мл
    proteinPerUnit: 20, // 4 г/100 мл
    fatPerUnit: 19.5,
    carbPerUnit: 61.5,
    osmolarity: 255,
    indications: 'Стандартна ізокалорійна (1 ккал/мл) суміш для зондового харчування.',
    sourceUrl: 'https://nutriciamedical.com.ua/product/nutrison',
  },
  {
    id: 'nutrison-energy',
    name: 'Nutrison Energy (Нутрізон Енергія)',
    brand: 'Nutricia',
    type: 'enteral',
    route: 'Через зонд',
    unitLabel: 'пакет 500 мл',
    unitVolumeMl: 500,
    kcalPerUnit: 750, // 150 ккал/100 мл
    proteinPerUnit: 30, // 6 г/100 мл
    fatPerUnit: 29,
    carbPerUnit: 92.5,
    osmolarity: 360,
    indications: 'Висококалорійна (1.5 ккал/мл) суміш при підвищених потребах / обмеженні об\'єму.',
    sourceUrl: 'https://nutriciamedical.com.ua/product/nutrison-energy',
  },
  {
    id: 'nutrini',
    name: 'Nutrini (Нутріні, педіатрична)',
    brand: 'Nutricia',
    type: 'enteral',
    route: 'Через зонд',
    unitLabel: 'пляшка 500 мл',
    unitVolumeMl: 500,
    kcalPerUnit: 500, // 100 ккал/100 мл
    proteinPerUnit: 14, // ~2.8 г/100 мл
    fatPerUnit: 22,
    carbPerUnit: 62.5,
    indications: 'Повноцінне ентеральне харчування для дітей 1–6 років (8–20 кг).',
    sourceUrl: 'https://nutriciamedical.com.ua/product/nutrini',
  },
];
