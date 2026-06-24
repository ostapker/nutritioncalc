import { useMemo, useState } from 'react';
import { doseForProduct } from '../calc';
import { ENTERAL_PRODUCTS, PARENTERAL_PRODUCTS, type NutritionProduct, type ProductType } from '../data';
import { Card } from './fields';

interface Props {
  targetKcal: number;
  /** середина білкового діапазону, г */
  targetProteinG: number;
}

function coverageColor(pct: number): string {
  if (pct >= 90 && pct <= 110) return 'text-emerald-600';
  if (pct >= 75 && pct < 90) return 'text-amber-600';
  return 'text-red-600';
}

function ProductCard({
  product,
  targetKcal,
  targetProteinG,
}: {
  product: NutritionProduct;
  targetKcal: number;
  targetProteinG: number;
}) {
  const d = doseForProduct(product, targetKcal, targetProteinG);
  return (
    <div className="rounded-lg border border-slate-200 p-3">
      <div className="flex items-baseline justify-between gap-2">
        <h3 className="text-sm font-semibold text-slate-800">{product.name}</h3>
        <span className="shrink-0 text-xs text-slate-400">{product.brand}</span>
      </div>
      <p className="text-xs text-slate-500">{product.route} · {product.unitLabel}</p>

      <div className="mt-2 flex items-center justify-between rounded-md bg-brand/10 px-3 py-2">
        <span className="text-sm text-slate-600">Рекомендовано (за енергією)</span>
        <span className="text-lg font-bold text-brand-dark">
          {d.recommendedUnits} × <span className="text-sm font-normal">{product.unitLabel}</span>
        </span>
      </div>

      <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 text-xs text-slate-600">
        <span>Об'єм: <b>{d.volumeMl} мл</b></span>
        <span>Енергія: <b>{d.deliveredKcal} ккал</b> <span className={coverageColor(d.energyCoverage)}>({d.energyCoverage}%)</span></span>
        <span>Білок: <b>{d.deliveredProtein} г</b> <span className={coverageColor(d.proteinCoverage)}>({d.proteinCoverage}%)</span></span>
        <span>Ж/В: <b>{d.deliveredFat}/{d.deliveredCarb} г</b></span>
      </div>

      <p className="mt-2 text-xs text-slate-500">
        Щоб покрити білок окремо: <b>{d.unitsByProtein}</b> од.
      </p>
      {product.osmolarity ? (
        <p className="text-xs text-slate-400">Осмолярність ≈ {product.osmolarity} мОсм/л</p>
      ) : null}
      {product.indications ? <p className="mt-1 text-xs text-slate-400">{product.indications}</p> : null}
      <a
        href={product.sourceUrl}
        target="_blank"
        rel="noreferrer"
        className="mt-1 inline-block text-xs text-brand underline"
      >
        Джерело складу
      </a>
    </div>
  );
}

export function ProductDosing({ targetKcal, targetProteinG }: Props) {
  const [type, setType] = useState<ProductType>('enteral');
  const products = useMemo(
    () => (type === 'enteral' ? ENTERAL_PRODUCTS : PARENTERAL_PRODUCTS),
    [type],
  );

  return (
    <Card title="Дози препаратів">
      <div className="mb-3 grid grid-cols-2 gap-2">
        {(
          [
            ['enteral', 'Ентеральні'],
            ['parenteral', 'Парентеральні'],
          ] as [ProductType, string][]
        ).map(([t, label]) => (
          <button
            key={t}
            type="button"
            onClick={() => setType(t)}
            className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
              type === t ? 'bg-brand text-white' : 'bg-slate-100 text-slate-600'
            }`}
          >
            {label}
          </button>
        ))}
      </div>
      <p className="mb-3 text-xs text-slate-400">
        Дозу розраховано під ціль {targetKcal} ккал / {targetProteinG} г білка. Орієнтир —
        покриття енергії; білкове покриття показано окремо. Часто потрібна комбінація сумішей.
      </p>
      <div className="flex flex-col gap-3">
        {products.map((p) => (
          <ProductCard key={p.id} product={p} targetKcal={targetKcal} targetProteinG={targetProteinG} />
        ))}
      </div>
    </Card>
  );
}
