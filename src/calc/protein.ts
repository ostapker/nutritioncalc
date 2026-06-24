import type { FormulaStep, PatientInput, Warning } from './types';
import { dosingWeight, round } from './anthro';
import { cockcroftGault } from './renal';

const SRC_ESPEN_PROT = 'ESPEN ICU guideline 2019/2023; ASPEN/SCCM 2016 — білок 1.3 г/кг, ЗНТ 1.5–2.5 г/кг';

export interface ProteinResult {
  /** Рекомендований діапазон, г/кг/добу */
  perKgMin: number;
  perKgMax: number;
  /** Маса для розрахунку, кг */
  weightKg: number;
  /** Цільова кількість білка, г/добу (за середнім діапазону) */
  gramsMin: number;
  gramsMax: number;
  steps: FormulaStep[];
  warnings: Warning[];
}

/**
 * Цільовий білок:
 *  - база 1.3 г/кг/добу;
 *  - на нирковій замісній терапії (ГД/CRRT) → 1.5–2.5 г/кг;
 *  - ГНН без ЗНТ із вираженим зниженням CrCl → консервативний орієнтир, попередження;
 *  - гіпопротеїнемія (загальний білок < 60 г/л) → позначити, рекомендувати білкові суміші.
 */
export function computeProtein(input: PatientInput): ProteinResult {
  const warnings: Warning[] = [];
  const { weightKg, usedAdjusted } = dosingWeight(input);

  let perKgMin = 1.3;
  let perKgMax = 1.3;
  let rationale = 'Базова мета для критично хворих: 1.3 г/кг/добу.';

  if (input.renal === 'crrt') {
    perKgMin = 1.5;
    perKgMax = 2.5;
    rationale = 'CRRT: підвищена потреба через втрати білка — 1.5–2.5 г/кг/добу.';
  } else if (input.renal === 'ihd') {
    perKgMin = 1.5;
    perKgMax = 2.0;
    rationale = 'Інтермітуючий гемодіаліз: 1.5–2.0 г/кг/добу.';
  } else {
    // без ЗНТ — перевіряємо ниркову функцію
    const renal = cockcroftGault(input);
    if (renal.klass === 'severe' || renal.klass === 'failure') {
      perKgMin = 1.0;
      perKgMax = 1.3;
      rationale =
        'Виражене зниження функції нирок без ЗНТ: не обмежуйте білок надмірно у гострому стані; ' +
        'орієнтир 1.0–1.3 г/кг, рішення індивідуальне.';
      warnings.push({
        level: 'warning',
        text:
          `CrCl ${renal.crcl} мл/хв без замісної терапії. Білок не слід різко обмежувати лише заради ` +
          'азотемії у критичному стані — оцініть потребу в діалізі.',
      });
    }
  }

  if (input.stress === 'burns') {
    perKgMin = Math.max(perKgMin, 1.5);
    perKgMax = Math.max(perKgMax, 2.0);
    rationale += ' Опіки підвищують потребу в білку (≥ 1.5–2.0 г/кг).';
  }

  const gramsMin = perKgMin * weightKg;
  const gramsMax = perKgMax * weightKg;

  const steps: FormulaStep[] = [
    {
      label: 'Цільовий білок на кг',
      formula: 'залежно від стану та ЗНТ',
      substituted: rationale,
      result: perKgMin === perKgMax ? `${perKgMin} г/кг/добу` : `${perKgMin}–${perKgMax} г/кг/добу`,
      source: SRC_ESPEN_PROT,
    },
    {
      label: 'Цільовий білок',
      formula: 'г/кг × маса тіла',
      substituted: `${perKgMin}–${perKgMax} × ${round(weightKg, 1)} кг${
        usedAdjusted ? ' (скоригована)' : ''
      }`,
      result: `${round(gramsMin)}–${round(gramsMax)} г/добу`,
    },
  ];

  if (input.totalProteinGL < 60) {
    warnings.push({
      level: 'warning',
      text:
        `Загальний білок ${input.totalProteinGL} г/л — гіпопротеїнемія. Розгляньте суміші з високим ` +
        'вмістом білка (напр. Nutridrink Protein) та контроль балансу азоту.',
    });
  }

  return {
    perKgMin,
    perKgMax,
    weightKg,
    gramsMin: round(gramsMin),
    gramsMax: round(gramsMax),
    steps,
    warnings,
  };
}
