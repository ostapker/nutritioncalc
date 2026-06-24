import type { EnergyMethod, PatientInput, Warning } from './types';
import { bmi, dosingWeight, round } from './anthro';
import { computeEnergy, type EnergyResult, stressFactorRange } from './energy';
import { computeProtein, type ProteinResult } from './protein';
import { computeMacros, type MacroResult } from './macros';
import { cockcroftGault, type RenalResult } from './renal';

export * from './types';
export * from './anthro';
export * from './energy';
export * from './protein';
export * from './macros';
export * from './renal';
export * from './dosing';

export interface FullResult {
  bmi: number;
  dosingWeightKg: number;
  usedAdjustedWeight: boolean;
  energy: EnergyResult;
  protein: ProteinResult;
  macros: MacroResult;
  renal: RenalResult;
  /** Зведені попередження з усіх модулів */
  warnings: Warning[];
}

/**
 * Повний розрахунок: антропометрія → нирки → енергія → білок → БЖВ.
 * Білок беремо як середнє рекомендованого діапазону для розподілу БЖВ.
 */
export function computeAll(input: PatientInput, method: EnergyMethod): FullResult {
  const patientBmi = round(bmi(input.weightKg, input.heightCm), 1);
  const { weightKg, usedAdjusted } = dosingWeight(input);

  const renal = cockcroftGault(input);
  const energy = computeEnergy(input, method);
  const protein = computeProtein(input);

  const meanProtein = (protein.gramsMin + protein.gramsMax) / 2;
  const macros = computeMacros(energy.kcal, meanProtein, { weightKg });

  const warnings: Warning[] = [
    ...energy.warnings,
    ...protein.warnings,
    ...macros.warnings,
  ];

  // Підказка про стрес-фактор для вагового методу (без подвійного врахування у Penn State).
  if (input.stress !== 'none') {
    const sf = stressFactorRange(input.stress);
    if (method === 'weightBased') {
      warnings.push({
        level: 'info',
        text:
          `${sf.label}: за потреби застосуйте стрес-фактор ×${sf.min}–${sf.max} до базальної ` +
          'потреби (ваговий метод цього не робить автоматично).',
      });
    } else {
      warnings.push({
        level: 'info',
        text:
          `${sf.label}: Penn State уже враховує температуру/вентиляцію — не додавайте стрес-фактор ` +
          'поверх, щоб уникнути подвійного підрахунку.',
      });
    }
  }

  return {
    bmi: patientBmi,
    dosingWeightKg: round(weightKg, 1),
    usedAdjustedWeight: usedAdjusted,
    energy,
    protein,
    macros,
    renal,
    warnings,
  };
}
