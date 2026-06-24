import { useState } from 'react';
import type { EnergyMethod, FormulaStep, FullResult, Warning } from '../calc';
import { Card } from './fields';

function Metric({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-lg bg-slate-50 p-3 text-center">
      <div className="text-xs text-slate-500">{label}</div>
      <div className="text-xl font-bold text-brand-dark">{value}</div>
      {sub ? <div className="text-xs text-slate-400">{sub}</div> : null}
    </div>
  );
}

function WarningsList({ warnings }: { warnings: Warning[] }) {
  if (warnings.length === 0) return null;
  return (
    <ul className="flex flex-col gap-2">
      {warnings.map((w, i) => (
        <li
          key={i}
          className={`rounded-lg border px-3 py-2 text-sm ${
            w.level === 'warning'
              ? 'border-red-200 bg-red-50 text-red-800'
              : 'border-sky-200 bg-sky-50 text-sky-800'
          }`}
        >
          {w.text}
        </li>
      ))}
    </ul>
  );
}

function FormulaSteps({ title, steps }: { title: string; steps: FormulaStep[] }) {
  return (
    <div>
      <h4 className="mb-2 text-sm font-semibold text-slate-600">{title}</h4>
      <ol className="flex flex-col gap-2">
        {steps.map((s, i) => (
          <li key={i} className="rounded-lg border border-slate-100 bg-slate-50/70 p-2.5 text-sm">
            <div className="font-medium text-slate-700">{s.label}</div>
            <div className="mt-0.5 font-mono text-xs text-slate-500">{s.formula}</div>
            <div className="font-mono text-xs text-slate-500">= {s.substituted}</div>
            <div className="mt-0.5 font-semibold text-brand-dark">{s.result}</div>
            {s.source ? <div className="mt-1 text-[11px] text-slate-400">{s.source}</div> : null}
          </li>
        ))}
      </ol>
    </div>
  );
}

interface Props {
  result: FullResult;
  method: EnergyMethod;
  onMethodChange: (m: EnergyMethod) => void;
}

export function Results({ result, method, onMethodChange }: Props) {
  const [showFormulas, setShowFormulas] = useState(false);
  const { energy, protein, macros, renal } = result;

  return (
    <div className="flex flex-col gap-4">
      <Card title="Метод розрахунку енергії">
        <div className="grid grid-cols-2 gap-2">
          {(
            [
              ['pennState', 'Penn State (ШВЛ)'],
              ['weightBased', 'Ваговий (ESPEN)'],
            ] as [EnergyMethod, string][]
          ).map(([m, label]) => (
            <button
              key={m}
              type="button"
              onClick={() => onMethodChange(m)}
              className={`rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                method === m ? 'bg-brand text-white' : 'bg-slate-100 text-slate-600'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        {energy.variantLabel ? (
          <p className="mt-2 text-xs text-slate-500">{energy.variantLabel}</p>
        ) : null}
      </Card>

      <Card title="Цільові показники на добу">
        <div className="grid grid-cols-2 gap-2">
          <Metric label="Калорійність" value={`${energy.kcal}`} sub="ккал/добу" />
          <Metric label="Білок" value={`${protein.gramsMin}–${protein.gramsMax}`} sub="г/добу" />
          <Metric label="Вуглеводи" value={`${macros.carbG}`} sub="г/добу" />
          <Metric label="Жири" value={`${macros.fatG}`} sub="г/добу" />
        </div>
        <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs text-slate-500">
          <div>ІМТ: <b className="text-slate-700">{result.bmi}</b></div>
          <div>Маса розр.: <b className="text-slate-700">{result.dosingWeightKg} кг</b></div>
          <div>CrCl: <b className="text-slate-700">{renal.crcl} мл/хв</b></div>
        </div>
        <p className="mt-2 text-xs text-slate-400">{renal.classLabel}</p>
      </Card>

      {result.warnings.length > 0 ? (
        <Card title="Зауваження">
          <WarningsList warnings={result.warnings} />
        </Card>
      ) : null}

      <Card>
        <button
          type="button"
          onClick={() => setShowFormulas((s) => !s)}
          className="flex w-full items-center justify-between text-sm font-semibold text-slate-700"
        >
          <span>Формули та джерела</span>
          <span className="text-brand">{showFormulas ? '▲ сховати' : '▼ показати'}</span>
        </button>
        {showFormulas ? (
          <div className="mt-3 flex flex-col gap-4">
            <FormulaSteps title="Функція нирок" steps={renal.steps} />
            <FormulaSteps title="Енергія" steps={energy.steps} />
            <FormulaSteps title="Білок" steps={protein.steps} />
            <FormulaSteps title="Розподіл БЖВ" steps={macros.steps} />
          </div>
        ) : null}
      </Card>
    </div>
  );
}
