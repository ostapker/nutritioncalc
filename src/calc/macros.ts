import type { FormulaStep, Warning } from './types';
import { round } from './anthro';

const KCAL_PROTEIN = 4;
const KCAL_CARB = 4;
const KCAL_FAT = 9;

export interface MacroResult {
  proteinG: number;
  carbG: number;
  fatG: number;
  proteinKcal: number;
  carbKcal: number;
  fatKcal: number;
  nonProteinKcal: number;
  steps: FormulaStep[];
  warnings: Warning[];
}

export interface MacroOptions {
  /** Частка вуглеводів у непротеїновій енергії (решта — жири). За замовч. 0.6. */
  carbFraction?: number;
  /** Маса тіла для дозових обмежень (кг). */
  weightKg: number;
  /** Верхня межа глюкози, мг/кг/хв (за замовч. 4). */
  maxGlucoseMgKgMin?: number;
  /** Верхня межа ліпідів, г/кг/добу (за замовч. 1.5). */
  maxLipidGKgDay?: number;
}

/**
 * Розподіл БЖВ: спершу білок (фіксована мета), решта енергії — непротеїнова,
 * ділиться між вуглеводами та жирами (за замовч. 60:40), з обмеженнями глюкози
 * (≤ 4 мг/кг/хв) та ліпідів (≤ 1.5 г/кг/добу).
 */
export function computeMacros(
  totalKcal: number,
  proteinG: number,
  opts: MacroOptions,
): MacroResult {
  const warnings: Warning[] = [];
  const carbFraction = opts.carbFraction ?? 0.6;
  const maxGlucose = opts.maxGlucoseMgKgMin ?? 4;
  const maxLipid = opts.maxLipidGKgDay ?? 1.5;

  const proteinKcal = proteinG * KCAL_PROTEIN;
  const nonProteinKcal = Math.max(0, totalKcal - proteinKcal);

  let carbKcal = nonProteinKcal * carbFraction;
  let fatKcal = nonProteinKcal * (1 - carbFraction);

  let carbG = carbKcal / KCAL_CARB;
  let fatG = fatKcal / KCAL_FAT;

  // Обмеження глюкози: мг/кг/хв → г/добу = мг/кг/хв × маса × 1440 / 1000
  const maxCarbG = (maxGlucose * opts.weightKg * 1440) / 1000;
  if (carbG > maxCarbG) {
    carbG = maxCarbG;
    carbKcal = carbG * KCAL_CARB;
    warnings.push({
      level: 'warning',
      text: `Вуглеводи обмежено до ${round(maxCarbG)} г/добу (≤ ${maxGlucose} мг/кг/хв глюкози).`,
    });
  }

  // Обмеження ліпідів: г/кг/добу
  const maxFatG = maxLipid * opts.weightKg;
  if (fatG > maxFatG) {
    fatG = maxFatG;
    fatKcal = fatG * KCAL_FAT;
    warnings.push({
      level: 'warning',
      text: `Жири обмежено до ${round(maxFatG)} г/добу (≤ ${maxLipid} г/кг/добу).`,
    });
  }

  const steps: FormulaStep[] = [
    {
      label: 'Енергія з білка',
      formula: 'білок(г) × 4 ккал',
      substituted: `${round(proteinG)} × 4`,
      result: `${round(proteinKcal)} ккал`,
    },
    {
      label: 'Непротеїнова енергія',
      formula: 'загальна − білкова',
      substituted: `${round(totalKcal)} − ${round(proteinKcal)}`,
      result: `${round(nonProteinKcal)} ккал`,
    },
    {
      label: `Вуглеводи (${round(carbFraction * 100)}% непротеїнової енергії)`,
      formula: 'непротеїнова × частка / 4',
      substituted: `${round(nonProteinKcal)} × ${carbFraction} / 4`,
      result: `${round(carbG)} г (${round(carbKcal)} ккал)`,
    },
    {
      label: `Жири (${round((1 - carbFraction) * 100)}% непротеїнової енергії)`,
      formula: 'непротеїнова × (1−частка) / 9',
      substituted: `${round(nonProteinKcal)} × ${round(1 - carbFraction, 2)} / 9`,
      result: `${round(fatG)} г (${round(fatKcal)} ккал)`,
    },
  ];

  return {
    proteinG: round(proteinG),
    carbG: round(carbG),
    fatG: round(fatG),
    proteinKcal: round(proteinKcal),
    carbKcal: round(carbKcal),
    fatKcal: round(fatKcal),
    nonProteinKcal: round(nonProteinKcal),
    steps,
    warnings,
  };
}
