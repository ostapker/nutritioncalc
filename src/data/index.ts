import { ENTERAL_PRODUCTS } from './enteral';
import { PARENTERAL_PRODUCTS } from './parenteral';
import type { NutritionProduct } from './products';

export * from './products';
export { ENTERAL_PRODUCTS } from './enteral';
export { PARENTERAL_PRODUCTS } from './parenteral';

export const ALL_PRODUCTS: NutritionProduct[] = [...ENTERAL_PRODUCTS, ...PARENTERAL_PRODUCTS];
