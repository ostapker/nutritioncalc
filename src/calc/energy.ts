import type { EnergyMethod, FormulaStep, PatientInput, StressCondition, Warning } from './types';
import { bmi, dosingWeight, idealBodyWeight, round } from './anthro';

const SRC_MIFFLIN = 'Mifflin MD et al. Am J Clin Nutr. 1990;51:241-247';
const SRC_PENN = 'Frankenfield D et al. JPEN / J Am Diet Assoc. 2009 (Penn State 2003b / modified)';
const SRC_ESPEN = 'Singer P et al. ESPEN guideline: Clinical nutrition in the ICU. Clin Nutr 2019/2023';

/** Базальний обмін за Mifflin–St Jeor (ккал/добу). */
export function mifflinStJeor(input: PatientInput): number {
  const common = 10 * input.weightKg + 6.25 * input.heightCm - 5 * input.age;
  return common + (input.sex === 'male' ? 5 : -161);
}

/** Базальний обмін за Harris–Benedict (переглянута версія, ккал/добу) — як довідка. */
export function harrisBenedict(input: PatientInput): number {
  if (input.sex === 'male') {
    return 88.362 + 13.397 * input.weightKg + 4.799 * input.heightCm - 5.677 * input.age;
  }
  return 447.593 + 9.247 * input.weightKg + 3.098 * input.heightCm - 4.33 * input.age;
}

/**
 * Хвилинна вентиляція Ve (л/хв) = ЧД × дихальний об'єм (л).
 * Якщо Vt не введено — оцінюємо 8 мл/кг ідеальної маси тіла й позначаємо це.
 */
export function minuteVentilation(input: PatientInput): { ve: number; estimated: boolean; vtMl: number } {
  if (input.tidalVolumeMl && input.tidalVolumeMl > 0) {
    return {
      ve: input.respiratoryRate * (input.tidalVolumeMl / 1000),
      estimated: false,
      vtMl: input.tidalVolumeMl,
    };
  }
  const ibw = idealBodyWeight(input.sex, input.heightCm);
  const vtMl = 8 * ibw;
  return { ve: input.respiratoryRate * (vtMl / 1000), estimated: true, vtMl };
}

export interface EnergyResult {
  method: EnergyMethod;
  /** Цільова калорійність, ккал/добу */
  kcal: number;
  steps: FormulaStep[];
  warnings: Warning[];
  /** Назва обраного варіанту (для Penn State) */
  variantLabel?: string;
}

/**
 * Penn State equation — найкраще валідований предиктор для пацієнтів на ШВЛ,
 * коли непряма калориметрія недоступна. Температура вже врахована у формулі.
 */
export function pennState(input: PatientInput): EnergyResult {
  const warnings: Warning[] = [];
  const steps: FormulaStep[] = [];
  const mifflin = mifflinStJeor(input);
  const { ve, estimated, vtMl } = minuteVentilation(input);
  const patientBmi = bmi(input.weightKg, input.heightCm);
  const useModified = input.age >= 60 && patientBmi >= 30;

  steps.push({
    label: 'Базальний обмін (Mifflin–St Jeor)',
    formula:
      input.sex === 'male'
        ? '10·маса + 6.25·зріст − 5·вік + 5'
        : '10·маса + 6.25·зріст − 5·вік − 161',
    substituted: `10·${input.weightKg} + 6.25·${input.heightCm} − 5·${input.age} ${
      input.sex === 'male' ? '+ 5' : '− 161'
    }`,
    result: `${round(mifflin)} ккал/добу`,
    source: SRC_MIFFLIN,
  });

  steps.push({
    label: 'Хвилинна вентиляція (Ve)',
    formula: 'Ve = ЧД × дихальний об\'єм',
    substituted: `${input.respiratoryRate} × ${round(vtMl)} мл = ${round(input.respiratoryRate * vtMl)} мл/хв`,
    result: `${round(ve, 2)} л/хв${estimated ? ' (оцінка: 8 мл/кг ІМТ)' : ''}`,
  });
  if (estimated) {
    warnings.push({
      level: 'info',
      text:
        'Дихальний об\'єм не введено — Ve оцінено як 8 мл/кг ідеальної маси тіла. ' +
        'Для точності Penn State введіть фактичний дихальний об\'єм.',
    });
  }

  let kcal: number;
  let variantLabel: string;
  if (useModified) {
    variantLabel = 'Модифікована Penn State (вік ≥ 60 та ІМТ ≥ 30)';
    kcal = mifflin * 0.71 + input.temperatureC * 85 + ve * 64 - 3085;
    steps.push({
      label: variantLabel,
      formula: 'REE = Mifflin·0.71 + Tmax·85 + Ve·64 − 3085',
      substituted: `${round(mifflin)}·0.71 + ${input.temperatureC}·85 + ${round(ve, 2)}·64 − 3085`,
      result: `${round(kcal)} ккал/добу`,
      source: SRC_PENN,
    });
  } else {
    variantLabel = 'Penn State 2003b';
    kcal = mifflin * 0.96 + input.temperatureC * 167 + ve * 31 - 6212;
    steps.push({
      label: variantLabel,
      formula: 'REE = Mifflin·0.96 + Tmax·167 + Ve·31 − 6212',
      substituted: `${round(mifflin)}·0.96 + ${input.temperatureC}·167 + ${round(ve, 2)}·31 − 6212`,
      result: `${round(kcal)} ккал/добу`,
      source: SRC_PENN,
    });
  }

  if (!input.ventilated) {
    warnings.push({
      level: 'warning',
      text:
        'Penn State валідована для пацієнтів на ШВЛ. Пацієнт не на ШВЛ — ' +
        'розгляньте ваговий метод (25 ккал/кг) або непряму калориметрію.',
    });
  }

  if (kcal <= 0) {
    warnings.push({
      level: 'warning',
      text: 'Розрахунок дав некоректне (від\'ємне) значення — перевірте введені дані.',
    });
  }

  return { method: 'pennState', kcal: Math.max(0, round(kcal)), steps, warnings, variantLabel };
}

/** Ваговий ESPEN-ramp по добі реанімації, ккал/кг/добу. */
export function espenKcalPerKg(icuDay: number): number {
  if (icuDay <= 1) return 10;
  if (icuDay <= 3) return 15;
  if (icuDay <= 6) return 20;
  return 25;
}

/**
 * Ваговий метод ESPEN: поступове нарощування 10→25 ккал/кг.
 * Використовує скориговану масу тіла при ІМТ ≥ 30.
 */
export function weightBased(input: PatientInput): EnergyResult {
  const warnings: Warning[] = [];
  const steps: FormulaStep[] = [];
  const { weightKg, usedAdjusted } = dosingWeight(input);
  const perKg = espenKcalPerKg(input.icuDay);
  const kcal = perKg * weightKg;

  steps.push({
    label: 'Цільова калорійність на кг (ESPEN, по добі)',
    formula: 'доба 1: 10 · доба 2–3: 15 · доба 4–6: 20 · доба ≥7: 25 ккал/кг',
    substituted: `доба ${input.icuDay} → ${perKg} ккал/кг`,
    result: `${perKg} ккал/кг/добу`,
    source: SRC_ESPEN,
  });
  steps.push({
    label: 'Цільова калорійність',
    formula: 'ккал/кг × маса тіла',
    substituted: `${perKg} × ${round(weightKg, 1)} кг${usedAdjusted ? ' (скоригована)' : ''}`,
    result: `${round(kcal)} ккал/добу`,
    source: SRC_ESPEN,
  });

  if (usedAdjusted) {
    warnings.push({
      level: 'info',
      text: 'ІМТ ≥ 30 — використано скориговану масу тіла для дозування на кг.',
    });
  }
  if (input.icuDay <= 3) {
    warnings.push({
      level: 'info',
      text:
        'Рання фаза (доба ≤ 3): рекомендоване дозволене гіпокалорійне харчування — ' +
        'не перевищуйте 70 % розрахункової потреби.',
    });
  }

  return { method: 'weightBased', kcal: round(kcal), steps, warnings };
}

/** Стрес-фактори (Long/Kreymann) — як довідка для вагового методу. НЕ застосовувати поверх Penn State. */
export function stressFactorRange(stress: StressCondition): { min: number; max: number; label: string } {
  switch (stress) {
    case 'sepsis':
      return { min: 1.2, max: 1.3, label: 'Сепсис' };
    case 'trauma':
      return { min: 1.2, max: 1.35, label: 'Травма' };
    case 'burns':
      return { min: 1.5, max: 2.0, label: 'Опіки' };
    case 'postop':
      return { min: 1.1, max: 1.2, label: 'Післяопераційний стан' };
    default:
      return { min: 1.0, max: 1.0, label: 'Без додаткового стрес-фактора' };
  }
}

export function computeEnergy(input: PatientInput, method: EnergyMethod): EnergyResult {
  return method === 'pennState' ? pennState(input) : weightBased(input);
}
