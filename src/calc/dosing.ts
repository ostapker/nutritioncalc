import type { NutritionProduct } from '../data/products';
import { round } from './anthro';

export interface DoseResult {
  product: NutritionProduct;
  /** Кількість одиниць, щоб покрити цільову калорійність */
  unitsByEnergy: number;
  /** Кількість одиниць, щоб покрити цільовий білок */
  unitsByProtein: number;
  /** Рекомендована кількість (= за енергією) та її показники */
  recommendedUnits: number;
  volumeMl: number;
  deliveredKcal: number;
  deliveredProtein: number;
  deliveredFat: number;
  deliveredCarb: number;
  /** Покриття у % від цілі */
  energyCoverage: number;
  proteinCoverage: number;
}

/**
 * Розрахунок дози продукту під цільову калорійність та білок.
 * Рекомендована кількість орієнтується на енергію; окремо показуємо,
 * скільки одиниць потрібно для білка, та фактичне покриття обох цілей.
 */
export function doseForProduct(
  product: NutritionProduct,
  targetKcal: number,
  targetProteinG: number,
): DoseResult {
  const unitsByEnergy = product.kcalPerUnit > 0 ? targetKcal / product.kcalPerUnit : 0;
  const unitsByProtein = product.proteinPerUnit > 0 ? targetProteinG / product.proteinPerUnit : 0;

  const recommendedUnits = Math.round(unitsByEnergy);
  const u = recommendedUnits;

  const deliveredKcal = u * product.kcalPerUnit;
  const deliveredProtein = u * product.proteinPerUnit;

  return {
    product,
    unitsByEnergy: round(unitsByEnergy, 1),
    unitsByProtein: round(unitsByProtein, 1),
    recommendedUnits,
    volumeMl: round(u * product.unitVolumeMl),
    deliveredKcal: round(deliveredKcal),
    deliveredProtein: round(deliveredProtein),
    deliveredFat: round(u * product.fatPerUnit),
    deliveredCarb: round(u * product.carbPerUnit),
    energyCoverage: targetKcal > 0 ? round((deliveredKcal / targetKcal) * 100) : 0,
    proteinCoverage: targetProteinG > 0 ? round((deliveredProtein / targetProteinG) * 100) : 0,
  };
}
