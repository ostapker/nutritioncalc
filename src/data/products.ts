export type ProductType = 'enteral' | 'parenteral';

/**
 * Поживний продукт, доступний на ринку України.
 * Склад наведено НА ОДНУ ОДИНИЦЮ (пляшка / мішок / пакет) — див. unitLabel.
 * ⚠️ Значення складу слід звірити з чинною інструкцією виробника перед клінічним застосуванням.
 */
export interface NutritionProduct {
  id: string;
  name: string;
  brand: string;
  type: ProductType;
  /** Шлях введення українською */
  route: string;
  /** Опис однієї одиниці, напр. "пляшка 125 мл" */
  unitLabel: string;
  unitVolumeMl: number;
  kcalPerUnit: number;
  proteinPerUnit: number;
  fatPerUnit: number;
  carbPerUnit: number;
  /** мОсм/л (необов'язково) */
  osmolarity?: number;
  indications?: string;
  contraindications?: string;
  sourceUrl: string;
}
