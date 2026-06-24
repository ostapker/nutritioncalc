import type { FormulaStep, PatientInput } from './types';
import { round } from './anthro';

const SRC_CG = 'Cockcroft DW, Gault MH. Nephron. 1976;16:31-41';

/** Переведення креатиніну мкмоль/л → мг/дл (÷ 88.4). */
export function creatinineToMgDl(umolL: number): number {
  return umolL / 88.4;
}

export type RenalClass = 'normal' | 'mild' | 'moderate' | 'severe' | 'failure';

export interface RenalResult {
  /** Кліренс креатиніну за Cockcroft–Gault, мл/хв */
  crcl: number;
  klass: RenalClass;
  classLabel: string;
  steps: FormulaStep[];
}

function classify(crcl: number): { klass: RenalClass; classLabel: string } {
  if (crcl >= 90) return { klass: 'normal', classLabel: 'Нормальна функція (≥ 90 мл/хв)' };
  if (crcl >= 60) return { klass: 'mild', classLabel: 'Легке зниження (60–89 мл/хв)' };
  if (crcl >= 30) return { klass: 'moderate', classLabel: 'Помірне зниження (30–59 мл/хв)' };
  if (crcl >= 15) return { klass: 'severe', classLabel: 'Виражене зниження (15–29 мл/хв)' };
  return { klass: 'failure', classLabel: 'Ниркова недостатність (< 15 мл/хв)' };
}

/**
 * Кліренс креатиніну за Cockcroft–Gault:
 * CrCl = (140 − вік) × маса × (0.85 якщо жінка) / (72 × креатинін[мг/дл]).
 */
export function cockcroftGault(input: PatientInput): RenalResult {
  const crMgDl = creatinineToMgDl(input.creatinineUmolL);
  const sexFactor = input.sex === 'female' ? 0.85 : 1;
  const crcl = ((140 - input.age) * input.weightKg * sexFactor) / (72 * crMgDl);
  const { klass, classLabel } = classify(crcl);

  const steps: FormulaStep[] = [
    {
      label: 'Креатинін: мкмоль/л → мг/дл',
      formula: 'мг/дл = мкмоль/л ÷ 88.4',
      substituted: `${input.creatinineUmolL} ÷ 88.4`,
      result: `${round(crMgDl, 2)} мг/дл`,
    },
    {
      label: 'Кліренс креатиніну (Cockcroft–Gault)',
      formula: '(140 − вік) × маса × (0.85 ж) / (72 × креатинін[мг/дл])',
      substituted: `(140 − ${input.age}) × ${input.weightKg} × ${sexFactor} / (72 × ${round(crMgDl, 2)})`,
      result: `${round(crcl)} мл/хв`,
      source: SRC_CG,
    },
  ];

  return { crcl: round(crcl), klass, classLabel, steps };
}
