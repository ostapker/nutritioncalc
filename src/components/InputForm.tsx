import { Card, NumberField, SelectField, ToggleField } from './fields';
import {
  type FormValues,
  RENAL_OPTIONS,
  SEX_OPTIONS,
  STRESS_OPTIONS,
} from './form';

interface Props {
  values: FormValues;
  onChange: (next: FormValues) => void;
}

export function InputForm({ values, onChange }: Props) {
  const set = <K extends keyof FormValues>(key: K, value: FormValues[K]) =>
    onChange({ ...values, [key]: value });

  return (
    <div className="flex flex-col gap-4">
      <Card title="Пацієнт">
        <div className="grid grid-cols-2 gap-3">
          <SelectField label="Стать" value={values.sex} onChange={(v) => set('sex', v)} options={SEX_OPTIONS} />
          <NumberField label="Вік" unit="років" value={values.age} onChange={(v) => set('age', v)} min={0} />
          <NumberField label="Маса тіла" unit="кг" value={values.weightKg} onChange={(v) => set('weightKg', v)} min={0} />
          <NumberField label="Зріст" unit="см" value={values.heightCm} onChange={(v) => set('heightCm', v)} min={0} />
        </div>
      </Card>

      <Card title="Респіраторні та метаболічні дані">
        <div className="grid grid-cols-2 gap-3">
          <NumberField
            label="Температура"
            unit="°C"
            hint="середня/макс за добу"
            value={values.temperatureC}
            onChange={(v) => set('temperatureC', v)}
          />
          <NumberField
            label="Частота дихань"
            unit="/хв"
            value={values.respiratoryRate}
            onChange={(v) => set('respiratoryRate', v)}
          />
          <div className="col-span-2">
            <ToggleField label="На ШВЛ" value={values.ventilated} onChange={(v) => set('ventilated', v)} />
          </div>
          <NumberField
            label="Дихальний об'єм"
            unit="мл"
            hint="необов'язково — уточнює Penn State"
            value={values.tidalVolumeMl}
            onChange={(v) => set('tidalVolumeMl', v)}
          />
          <NumberField label="Доба в реанімації" value={values.icuDay} onChange={(v) => set('icuDay', v)} min={1} />
        </div>
      </Card>

      <Card title="Лабораторні дані та стан">
        <div className="grid grid-cols-2 gap-3">
          <NumberField
            label="Загальний білок"
            unit="г/л"
            value={values.totalProteinGL}
            onChange={(v) => set('totalProteinGL', v)}
          />
          <NumberField
            label="Креатинін"
            unit="мкмоль/л"
            value={values.creatinineUmolL}
            onChange={(v) => set('creatinineUmolL', v)}
          />
          <div className="col-span-2">
            <SelectField
              label="Основний стан / стрес-фактор"
              value={values.stress}
              onChange={(v) => set('stress', v)}
              options={STRESS_OPTIONS}
            />
          </div>
          <div className="col-span-2">
            <SelectField
              label="Ниркова замісна терапія"
              value={values.renal}
              onChange={(v) => set('renal', v)}
              options={RENAL_OPTIONS}
            />
          </div>
        </div>
      </Card>
    </div>
  );
}
