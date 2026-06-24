import type { NutritionProduct } from './products';

/**
 * Парентеральні продукти, доступні на ринку України.
 * ⚠️ Склад наведено за відкритими джерелами виробника та потребує звірки з чинною
 * інструкцією перед застосуванням. "Білок" = амінокислоти (г) у мішку.
 */
export const PARENTERAL_PRODUCTS: NutritionProduct[] = [
  {
    id: 'kabiven-central-1540',
    name: 'Kabiven центральний (Кабівен) 1540 мл',
    brand: 'Fresenius Kabi',
    type: 'parenteral',
    route: 'Центральна вена',
    unitLabel: 'мішок 1540 мл',
    unitVolumeMl: 1540,
    kcalPerUnit: 1400,
    proteinPerUnit: 51, // амінокислоти
    fatPerUnit: 60,
    carbPerUnit: 150, // глюкоза
    osmolarity: 1060,
    indications: 'Трикамерний мішок (АК + глюкоза + ліпіди) для повного ПХ через центральну вену.',
    contraindications: 'Висока осмолярність — лише центральний доступ.',
    sourceUrl: 'https://apteka911.ua/ua/drugs/kabiven-tsentralnyiy-d7084',
  },
  {
    id: 'kabiven-central-1026',
    name: 'Kabiven центральний (Кабівен) 1026 мл',
    brand: 'Fresenius Kabi',
    type: 'parenteral',
    route: 'Центральна вена',
    unitLabel: 'мішок 1026 мл',
    unitVolumeMl: 1026,
    kcalPerUnit: 900,
    proteinPerUnit: 34,
    fatPerUnit: 40,
    carbPerUnit: 100,
    osmolarity: 1060,
    indications: 'Менший об\'єм трикамерного мішка для повного ПХ через центральну вену.',
    contraindications: 'Висока осмолярність — лише центральний доступ.',
    sourceUrl: 'https://apteka911.ua/ua/drugs/kabiven-tsentralnyiy-d7084',
  },
  {
    id: 'nutriflex-lipid-plus-1250',
    name: 'Nutriflex Lipid plus 1250 мл',
    brand: 'B. Braun',
    type: 'parenteral',
    route: 'Центральна вена',
    unitLabel: 'мішок 1250 мл',
    unitVolumeMl: 1250,
    kcalPerUnit: 1265,
    proteinPerUnit: 48,
    fatPerUnit: 50,
    carbPerUnit: 150,
    osmolarity: 1540,
    indications: 'Трикамерний мішок (АК + глюкоза + ліпіди) для повного ПХ.',
    contraindications: 'Лише центральний доступ.',
    sourceUrl: 'https://compendium.com.ua/info/171995/nutriflex-lipid-plus/',
  },
  {
    id: 'aminoven-10-500',
    name: 'Aminoven 10% (Аміновен) 500 мл',
    brand: 'Fresenius Kabi',
    type: 'parenteral',
    route: 'Центральна / периферична вена',
    unitLabel: 'флакон 500 мл',
    unitVolumeMl: 500,
    kcalPerUnit: 200, // лише амінокислоти, 4 ккал/г
    proteinPerUnit: 50, // 100 г/л
    fatPerUnit: 0,
    carbPerUnit: 0,
    indications: 'Розчин амінокислот 10% — джерело білка для ПХ (комбінувати з енергетичними).',
    sourceUrl: 'https://compendium.com.ua/info/169186/aminoven/',
  },
  {
    id: 'smoflipid-20-500',
    name: 'SMOFlipid 20% 500 мл',
    brand: 'Fresenius Kabi',
    type: 'parenteral',
    route: 'Центральна / периферична вена',
    unitLabel: 'флакон 500 мл',
    unitVolumeMl: 500,
    kcalPerUnit: 1000, // 2000 ккал/л
    proteinPerUnit: 0,
    fatPerUnit: 100, // 200 г/л
    carbPerUnit: 0,
    indications: 'Жирова емульсія 20% (соя/МСТ/олива/риб\'ячий жир) — джерело енергії та ЕНЖК.',
    sourceUrl: 'https://compendium.com.ua/info/169187/smoflipid/',
  },
  {
    id: 'glucose-40-500',
    name: 'Глюкоза 40% 500 мл',
    brand: '—',
    type: 'parenteral',
    route: 'Центральна вена',
    unitLabel: 'флакон 500 мл',
    unitVolumeMl: 500,
    kcalPerUnit: 680, // 200 г × 3.4 ккал/г
    proteinPerUnit: 0,
    fatPerUnit: 0,
    carbPerUnit: 200,
    osmolarity: 2020,
    indications: 'Концентрований розчин глюкози як джерело вуглеводів (лише центральний доступ).',
    contraindications: 'Гіперглікемія; висока осмолярність — лише центральний доступ.',
    sourceUrl: 'https://compendium.com.ua/dec/',
  },
];
