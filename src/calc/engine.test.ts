import { describe, it, expect } from 'vitest';
import type { PatientInput } from './types';
import { bmi, idealBodyWeight, adjustedBodyWeight, dosingWeight } from './anthro';
import {
  mifflinStJeor,
  minuteVentilation,
  pennState,
  espenKcalPerKg,
  weightBased,
} from './energy';
import { creatinineToMgDl, cockcroftGault } from './renal';
import { computeProtein } from './protein';
import { computeMacros } from './macros';
import { doseForProduct } from './dosing';
import { computeAll } from './index';
import type { NutritionProduct } from '../data/products';

// Базовий пацієнт на ШВЛ для перевірок.
const patient: PatientInput = {
  sex: 'male',
  age: 60,
  weightKg: 80,
  heightCm: 175,
  temperatureC: 38.5,
  respiratoryRate: 20,
  ventilated: true,
  tidalVolumeMl: 500,
  totalProteinGL: 55,
  creatinineUmolL: 90,
  icuDay: 5,
  stress: 'sepsis',
  renal: 'none',
};

describe('anthro', () => {
  it('BMI', () => {
    expect(bmi(80, 175)).toBeCloseTo(26.12, 1);
  });
  it('IBW (Devine) male 175 cm', () => {
    expect(idealBodyWeight('male', 175)).toBeCloseTo(70.7, 1);
  });
  it('adjusted body weight for obese', () => {
    // height 170 → IBW 66.2; actual 110 → ABW = 66.2 + 0.4*(110-66.2) = 83.72
    expect(adjustedBodyWeight('male', 110, 170)).toBeCloseTo(83.72, 1);
  });
  it('dosingWeight uses adjusted only when BMI >= 30', () => {
    expect(dosingWeight(patient).usedAdjusted).toBe(false);
    const obese = { ...patient, weightKg: 110, heightCm: 170 };
    expect(dosingWeight(obese).usedAdjusted).toBe(true);
  });
});

describe('energy', () => {
  it('Mifflin–St Jeor male', () => {
    expect(mifflinStJeor(patient)).toBeCloseTo(1598.75, 1);
  });
  it('minute ventilation from tidal volume', () => {
    expect(minuteVentilation(patient).ve).toBeCloseTo(10, 3);
    expect(minuteVentilation(patient).estimated).toBe(false);
  });
  it('minute ventilation estimated when Vt absent', () => {
    const noVt = { ...patient, tidalVolumeMl: undefined };
    const mv = minuteVentilation(noVt);
    expect(mv.estimated).toBe(true);
    expect(mv.vtMl).toBeCloseTo(8 * idealBodyWeight('male', 175), 1);
  });
  it('Penn State 2003b for non-obese ventilated patient', () => {
    const r = pennState(patient);
    expect(r.kcal).toBe(2062);
    expect(r.variantLabel).toContain('2003b');
  });
  it('Modified Penn State when age>=60 and BMI>=30', () => {
    const obese = { ...patient, weightKg: 100, heightCm: 165 }; // BMI ~36.7
    const r = pennState(obese);
    expect(r.variantLabel).toContain('Модифікована');
  });
  it('ESPEN kcal/kg ramp by ICU day', () => {
    expect(espenKcalPerKg(1)).toBe(10);
    expect(espenKcalPerKg(2)).toBe(15);
    expect(espenKcalPerKg(3)).toBe(15);
    expect(espenKcalPerKg(4)).toBe(20);
    expect(espenKcalPerKg(6)).toBe(20);
    expect(espenKcalPerKg(7)).toBe(25);
    expect(espenKcalPerKg(20)).toBe(25);
  });
  it('weight-based energy = kcal/kg × weight', () => {
    expect(weightBased(patient).kcal).toBe(1600); // day 5 → 20 × 80
  });
});

describe('renal', () => {
  it('creatinine umol/L → mg/dL', () => {
    expect(creatinineToMgDl(88.4)).toBeCloseTo(1, 3);
  });
  it('Cockcroft–Gault', () => {
    expect(cockcroftGault(patient).crcl).toBe(87);
    expect(cockcroftGault(patient).klass).toBe('mild');
  });
  it('female factor 0.85 lowers CrCl', () => {
    const f = { ...patient, sex: 'female' as const };
    expect(cockcroftGault(f).crcl).toBeLessThan(cockcroftGault(patient).crcl);
  });
});

describe('protein', () => {
  it('base target 1.3 g/kg', () => {
    const p = computeProtein(patient);
    expect(p.perKgMin).toBe(1.3);
    expect(p.gramsMin).toBe(104);
  });
  it('CRRT raises protein to 1.5–2.5', () => {
    const p = computeProtein({ ...patient, renal: 'crrt' });
    expect(p.perKgMin).toBe(1.5);
    expect(p.perKgMax).toBe(2.5);
  });
  it('hypoproteinemia warning when total protein < 60', () => {
    const p = computeProtein(patient);
    expect(p.warnings.some((w) => w.text.includes('гіпопротеїнемія'))).toBe(true);
  });
});

describe('macros', () => {
  it('БЖВ split and energy balance', () => {
    const m = computeMacros(2062, 104, { weightKg: 80 });
    expect(m.proteinKcal).toBe(416);
    expect(m.nonProteinKcal).toBe(1646);
    expect(m.carbG).toBe(247);
    expect(m.fatG).toBe(73);
  });
  it('caps glucose load', () => {
    const m = computeMacros(5000, 50, { weightKg: 60, maxGlucoseMgKgMin: 4 });
    const maxCarb = (4 * 60 * 1440) / 1000; // 345.6
    expect(m.carbG).toBeLessThanOrEqual(Math.round(maxCarb));
    expect(m.warnings.some((w) => w.text.includes('Вуглеводи обмежено'))).toBe(true);
  });
});

describe('dosing', () => {
  const product: NutritionProduct = {
    id: 'test',
    name: 'Test',
    brand: 'x',
    type: 'enteral',
    route: 'зонд',
    unitLabel: 'пляшка 125 мл',
    unitVolumeMl: 125,
    kcalPerUnit: 300,
    proteinPerUnit: 18,
    fatPerUnit: 9,
    carbPerUnit: 30,
    sourceUrl: 'x',
  };
  it('units by energy and coverage', () => {
    const d = doseForProduct(product, 1500, 100);
    expect(d.unitsByEnergy).toBe(5); // 1500/300
    expect(d.recommendedUnits).toBe(5);
    expect(d.deliveredKcal).toBe(1500);
    expect(d.energyCoverage).toBe(100);
    expect(d.deliveredProtein).toBe(90);
  });
});

describe('computeAll integration', () => {
  it('produces consistent full result for Penn State', () => {
    const r = computeAll(patient, 'pennState');
    expect(r.energy.kcal).toBe(2062);
    expect(r.protein.gramsMin).toBe(104);
    expect(r.bmi).toBeCloseTo(26.1, 1);
    expect(r.warnings.length).toBeGreaterThan(0);
  });
  it('weight-based path differs', () => {
    const r = computeAll(patient, 'weightBased');
    expect(r.energy.kcal).toBe(1600);
  });
});
