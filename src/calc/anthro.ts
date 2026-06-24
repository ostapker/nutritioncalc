import type { PatientInput } from './types';

/** Індекс маси тіла, кг/м². */
export function bmi(weightKg: number, heightCm: number): number {
  const h = heightCm / 100;
  return weightKg / (h * h);
}

/**
 * Ідеальна маса тіла за Devine (метрична форма).
 * Чоловіки: 50 + 0.9 × (зріст_см − 152)
 * Жінки:    45.5 + 0.9 × (зріст_см − 152)
 * Не опускається нижче 0.
 */
export function idealBodyWeight(sex: PatientInput['sex'], heightCm: number): number {
  const base = sex === 'male' ? 50 : 45.5;
  return Math.max(0, base + 0.9 * (heightCm - 152));
}

/**
 * Скоригована маса тіла для пацієнтів з ожирінням (ІМТ ≥ 30):
 * ABW = IBW + 0.4 × (фактична − IBW).
 */
export function adjustedBodyWeight(
  sex: PatientInput['sex'],
  weightKg: number,
  heightCm: number,
): number {
  const ibw = idealBodyWeight(sex, heightCm);
  return ibw + 0.4 * (weightKg - ibw);
}

/**
 * Маса тіла, яку слід використовувати для розрахунків на кг:
 * фактична, якщо ІМТ < 30, інакше скоригована.
 */
export function dosingWeight(input: PatientInput): { weightKg: number; usedAdjusted: boolean } {
  const isObese = bmi(input.weightKg, input.heightCm) >= 30;
  if (isObese) {
    return {
      weightKg: adjustedBodyWeight(input.sex, input.weightKg, input.heightCm),
      usedAdjusted: true,
    };
  }
  return { weightKg: input.weightKg, usedAdjusted: false };
}

export function round(value: number, digits = 0): number {
  const f = Math.pow(10, digits);
  return Math.round(value * f) / f;
}
