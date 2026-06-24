import type { PatientInput, RenalReplacement, Sex, StressCondition } from '../calc';

export interface FormValues {
  sex: Sex;
  age: string;
  weightKg: string;
  heightCm: string;
  temperatureC: string;
  respiratoryRate: string;
  ventilated: boolean;
  tidalVolumeMl: string;
  totalProteinGL: string;
  creatinineUmolL: string;
  icuDay: string;
  stress: StressCondition;
  renal: RenalReplacement;
}

export const DEFAULT_FORM: FormValues = {
  sex: 'male',
  age: '60',
  weightKg: '80',
  heightCm: '175',
  temperatureC: '38.5',
  respiratoryRate: '18',
  ventilated: true,
  tidalVolumeMl: '',
  totalProteinGL: '60',
  creatinineUmolL: '90',
  icuDay: '4',
  stress: 'sepsis',
  renal: 'none',
};

const REQUIRED_NUMERIC: (keyof FormValues)[] = [
  'age',
  'weightKg',
  'heightCm',
  'temperatureC',
  'respiratoryRate',
  'totalProteinGL',
  'creatinineUmolL',
  'icuDay',
];

/** Перетворює форму на PatientInput. Повертає null, якщо обов'язкові числа некоректні. */
export function toPatientInput(v: FormValues): PatientInput | null {
  for (const key of REQUIRED_NUMERIC) {
    const n = Number(v[key as keyof FormValues] as string);
    if (!Number.isFinite(n) || n <= 0) return null;
  }
  const tidal = Number(v.tidalVolumeMl);
  return {
    sex: v.sex,
    age: Number(v.age),
    weightKg: Number(v.weightKg),
    heightCm: Number(v.heightCm),
    temperatureC: Number(v.temperatureC),
    respiratoryRate: Number(v.respiratoryRate),
    ventilated: v.ventilated,
    tidalVolumeMl: v.tidalVolumeMl !== '' && Number.isFinite(tidal) && tidal > 0 ? tidal : undefined,
    totalProteinGL: Number(v.totalProteinGL),
    creatinineUmolL: Number(v.creatinineUmolL),
    icuDay: Number(v.icuDay),
    stress: v.stress,
    renal: v.renal,
  };
}

export const STRESS_OPTIONS: { value: StressCondition; label: string }[] = [
  { value: 'none', label: 'Без додаткового стрес-фактора' },
  { value: 'sepsis', label: 'Сепсис' },
  { value: 'trauma', label: 'Травма' },
  { value: 'burns', label: 'Опіки' },
  { value: 'postop', label: 'Післяопераційний стан' },
];

export const RENAL_OPTIONS: { value: RenalReplacement; label: string }[] = [
  { value: 'none', label: 'Немає' },
  { value: 'ihd', label: 'Інтермітуючий гемодіаліз' },
  { value: 'crrt', label: 'CRRT (постійна ЗНТ)' },
];

export const SEX_OPTIONS: { value: Sex; label: string }[] = [
  { value: 'male', label: 'Чоловіча' },
  { value: 'female', label: 'Жіноча' },
];
