import { useMemo, useState } from 'react';
import { computeAll, type EnergyMethod } from './calc';
import { Disclaimer } from './components/Disclaimer';
import { InputForm } from './components/InputForm';
import { Results } from './components/Results';
import { ProductDosing } from './components/ProductDosing';
import { DEFAULT_FORM, type FormValues, toPatientInput } from './components/form';

export default function App() {
  const [form, setForm] = useState<FormValues>(DEFAULT_FORM);
  const [method, setMethod] = useState<EnergyMethod>('pennState');

  const patient = useMemo(() => toPatientInput(form), [form]);
  const result = useMemo(
    () => (patient ? computeAll(patient, method) : null),
    [patient, method],
  );

  const targetProteinG = result
    ? Math.round((result.protein.gramsMin + result.protein.gramsMax) / 2)
    : 0;

  return (
    <div className="mx-auto flex min-h-screen max-w-xl flex-col gap-4 px-3 pb-12 pt-4">
      <header>
        <h1 className="text-lg font-bold text-brand-dark">
          Калькулятор харчування в реанімації
        </h1>
        <p className="text-sm text-slate-500">
          Калорійність, БЖВ та дози ентеральних/парентеральних препаратів
        </p>
      </header>

      <Disclaimer />

      <InputForm values={form} onChange={setForm} />

      {result ? (
        <>
          <Results result={result} method={method} onMethodChange={setMethod} />
          <ProductDosing targetKcal={result.energy.kcal} targetProteinG={targetProteinG} />
        </>
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-500">
          Заповніть усі обов'язкові поля коректними значеннями (&gt; 0), щоб побачити розрахунок.
        </div>
      )}

      <footer className="mt-2 text-center text-xs text-slate-400">
        Розрахунки за Mifflin–St Jeor, Penn State, ESPEN/ASPEN, Cockcroft–Gault.
        Не для самостійного застосування пацієнтами.
      </footer>
    </div>
  );
}
