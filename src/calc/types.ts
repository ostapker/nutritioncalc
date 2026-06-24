// Доменні типи для калькулятора нутритивної підтримки в реанімації.

export type Sex = 'male' | 'female';

export type RenalReplacement = 'none' | 'ihd' | 'crrt';

export type StressCondition =
  | 'none'
  | 'sepsis'
  | 'trauma'
  | 'burns'
  | 'postop';

export type EnergyMethod = 'pennState' | 'weightBased';

/** Сирі дані, які вводить клініцист. */
export interface PatientInput {
  sex: Sex;
  /** роки */
  age: number;
  /** кг */
  weightKg: number;
  /** см */
  heightCm: number;
  /** °C — середня/максимальна за добу */
  temperatureC: number;
  /** дих/хв — середня за добу */
  respiratoryRate: number;
  /** Чи на ШВЛ */
  ventilated: boolean;
  /** мл — дихальний об'єм (необов'язково; уточнює Penn State) */
  tidalVolumeMl?: number;
  /** г/л — загальний білок */
  totalProteinGL: number;
  /** мкмоль/л — креатинін */
  creatinineUmolL: number;
  /** доба перебування в реанімації (1 = перша) */
  icuDay: number;
  stress: StressCondition;
  renal: RenalReplacement;
}

/** Один крок розрахунку з підставленими числами — для прозорості. */
export interface FormulaStep {
  label: string;
  /** формула із загальними символами */
  formula: string;
  /** формула з підставленими числами пацієнта */
  substituted: string;
  /** результат із одиницями */
  result: string;
  source?: string;
}

export interface Warning {
  level: 'info' | 'warning';
  text: string;
}
