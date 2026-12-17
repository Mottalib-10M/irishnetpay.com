import { useState, useMemo, useRef } from 'react';
import StickyResult from './calc/StickyResult';
import { calculateSalary, type SalaryResult, type TaxYear } from '../lib/engine';
import { type FilingStatus, TAX_CREDITS, RATES_2027 } from '../lib/tax-rates-2026';

function fmt(n: number): string {
  // Entiers a l'ecran, decimales dans les calculs.
  return n.toLocaleString('en-IE', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
}

function pct(n: number): string {
  return (n * 100).toFixed(1) + '%';
}

/** Valeurs de départ propres à la page (salaire de la page, situation du scénario). */
interface Props { initialGross?: number; initialStatus?: FilingStatus; initialPension?: number }

export default function SalaryCalculator({ initialGross = 50000, initialStatus = 'single', initialPension = 0 }: Props = {}) {
  // Le texte saisi est la source de verite ; les nombres en sont derives. Sans cela
  // un champ vide vaut `Number("") === 0`, l'etat repasse a 0 et React reecrit « 0 »
  // dans le champ : impossible de l'effacer.
  const [grossText, setGrossText] = useState(String(initialGross));
  const [filingStatus, setFilingStatus] = useState<FilingStatus>(initialStatus);
  const [pensionText, setPensionText] = useState(String(initialPension));
  const [creditsText, setCreditsText] = useState('0');
  // Marié, deux revenus : le salaire du conjoint fixe la part de la tranche à 20% (audit de Sami du 2026-10-28).
  const [spouseText, setSpouseText] = useState('');
  // Marié, un revenu : crédit Home Carer seulement si le conjoint au foyer s'occupe d'une personne à charge.
  const [homeCarer, setHomeCarer] = useState(false);
  // Année d'imposition : 2026 par défaut, 2027 selon le Finance (No. 2) Bill 2026 (campagne 2027 bis).
  const [year, setYear] = useState<TaxYear>(2026);

  // Le champ qu'on remplit garde son texte brut ; les autres affichent les
  // milliers separes par la virgule anglaise.
  const [champActif, setChampActif] = useState<string | null>(null);
  const affiche = (texte: string, cle: string) => {
    if (champActif === cle || texte === '') return texte;
    const n = parseFloat(texte.replace(/,/g, ''));
    return Number.isFinite(n) ? Math.round(n).toLocaleString('en-IE') : texte;
  };
  const nettoie = (v: string) => v.replace(/[^\d.,]/g, '');

  const nombre = (s: string, max = Infinity) => {
    const v = parseFloat(s.replace(',', '.'));
    return Number.isFinite(v) && v >= 0 ? Math.min(v, max) : 0;
  };
  const grossAnnual = nombre(grossText);
  // Le plafond s'applique au nombre derive, jamais au texte : borner pendant la
  // frappe faisait apparaitre « 40 » a qui tapait « 500 ».
  const pensionRate = nombre(pensionText, 40);
  const additionalCredits = nombre(creditsText);
  const spouseIncome = spouseText.trim() === '' ? undefined : nombre(spouseText.replace(/,/g, ''));

  const result: SalaryResult = useMemo(() => {
    return calculateSalary({ grossAnnual, filingStatus, pensionRate: pensionRate / 100, additionalCredits, spouseIncome, homeCarer, year });
  }, [grossAnnual, filingStatus, pensionRate, additionalCredits, spouseIncome, homeCarer, year]);

  // Premier écran (RECETTE §5, 2026-10-11) : sur ordinateur, les champs à gauche et le
  // résultat à droite ; le détail mensuel et annuel suit en dessous, sur toute la largeur.
  const res = useRef<HTMLDivElement>(null);
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
      <div className="bg-white rounded-xl shadow-sm border border-border p-5 sm:p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-3">Your Details</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="inp-gross" className="block text-sm font-medium text-gray-700 mb-1">Gross Annual Salary</label>
            <div className="relative">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm" aria-hidden="true">€</span>
              <input id="inp-gross" type="text" value={affiche(grossText, "gross")} onChange={e => setGrossText(nettoie(e.target.value))} onFocus={() => setChampActif("gross")} onBlur={() => setChampActif(null)} inputMode="decimal"
                className="w-full rounded-lg border-gray-300 border pl-7 pr-3 py-2 focus:ring-2 focus:ring-primary focus:border-primary" min={0} step="any" />
            </div>
          </div>
          <div>
            <label htmlFor="inp-status" className="block text-sm font-medium text-gray-700 mb-1">Filing Status</label>
            <div className="relative self-start">
              <select id="inp-status" value={filingStatus} onChange={e => setFilingStatus(e.target.value as FilingStatus)}
                className="w-full appearance-none truncate rounded-lg border-gray-300 border bg-white pl-3 pr-8 py-2 focus:ring-2 focus:ring-primary focus:border-primary">
                <option value="single">Single</option>
                <option value="married_one_income">Married (one income)</option>
                <option value="married_two_incomes">Married (two incomes)</option>
                <option value="single_parent">Single Parent</option>
              </select>
              <svg className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M5 7.5l5 5 5-5" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </div>
          </div>
          <div>
            <label htmlFor="inp-year" className="block text-sm font-medium text-gray-700 mb-1">Tax Year</label>
            <div className="relative self-start">
              <select id="inp-year" value={year} onChange={e => setYear(Number(e.target.value) as TaxYear)}
                className="w-full appearance-none truncate rounded-lg border-gray-300 border bg-white pl-3 pr-8 py-2 focus:ring-2 focus:ring-primary focus:border-primary">
                <option value="2026">2026</option>
                <option value="2027">2027 (Budget 2027)</option>
              </select>
              <svg className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M5 7.5l5 5 5-5" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </div>
          </div>
          {filingStatus === 'married_two_incomes' && (
            <div>
              <label htmlFor="inp-spouse" className="block text-sm font-medium text-gray-700 mb-1">Spouse's Gross Annual Income</label>
              <div className="relative">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm" aria-hidden="true">€</span>
                <input id="inp-spouse" type="text" value={affiche(spouseText, "spouse")} onChange={e => setSpouseText(nettoie(e.target.value))} onFocus={() => setChampActif("spouse")} onBlur={() => setChampActif(null)} inputMode="decimal" aria-describedby="inp-spouse-note"
                  className="w-full rounded-lg border-gray-300 border pl-7 pr-3 py-2 focus:ring-2 focus:ring-primary focus:border-primary" min={0} step="any" />
              </div>
              <p id="inp-spouse-note" className="mt-1 text-xs text-gray-500">
                {spouseIncome === undefined || grossAnnual >= spouseIncome ? 'Taken as the higher earner' : 'Your spouse is the higher earner'}: €{fmt(result.standardRateBand)} of your salary is taxed at 20%.
              </p>
            </div>
          )}
          {filingStatus === 'married_one_income' && (
            <div className="flex items-start gap-2 sm:pt-6">
              <input id="inp-carer" type="checkbox" checked={homeCarer} onChange={e => setHomeCarer(e.target.checked)}
                className="mt-1 h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary" />
              <label htmlFor="inp-carer" className="text-sm text-gray-700">
                Spouse at home cares for a dependent person (child with Child Benefit, person aged 65+ or incapacitated): Home Carer Tax Credit €{fmt((year === 2027 ? RATES_2027.TAX_CREDITS : TAX_CREDITS).home_carer)}
              </label>
            </div>
          )}
          <div>
            <label htmlFor="inp-pension" className="block text-sm font-medium text-gray-700 mb-1">Pension Contribution (%)</label>
            <input id="inp-pension" type="text" value={pensionText} onChange={e => setPensionText(e.target.value.replace(/[^\d.,]/g, ""))} inputMode="decimal"
              className="w-full rounded-lg border-gray-300 border px-3 py-2 focus:ring-2 focus:ring-primary focus:border-primary" min={0} max={40} step="any" />
          </div>
          <div>
            <label htmlFor="inp-credits" className="block text-sm font-medium text-gray-700 mb-1">Extra Tax Credits (annual)</label>
            <div className="relative">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm" aria-hidden="true">€</span>
              <input id="inp-credits" type="text" value={affiche(creditsText, "credits")} onChange={e => setCreditsText(nettoie(e.target.value))} onFocus={() => setChampActif("credits")} onBlur={() => setChampActif(null)} inputMode="decimal"
                className="w-full rounded-lg border-gray-300 border pl-7 pr-3 py-2 focus:ring-2 focus:ring-primary focus:border-primary" min={0} step="any" />
            </div>
          </div>
        </div>
      </div>

      <div ref={res} aria-live="polite" data-resultat className="bg-white rounded-xl shadow-sm border border-border p-5 sm:p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Your Take-Home Pay</h2>

        <div className="grid grid-cols-3 gap-3 mb-6">
          <div className="bg-green-50 rounded-lg p-3 sm:p-4 text-center">
            <p className="text-xs text-gray-500 mb-1">Net Monthly</p>
            <p className="text-xl sm:text-2xl font-bold text-green-600">€{fmt(result.netMonthly)}</p>
          </div>
          <div className="bg-blue-50 rounded-lg p-3 sm:p-4 text-center">
            <p className="text-xs text-gray-500 mb-1">Net Annual</p>
            <p className="text-xl font-bold text-primary">€{fmt(result.netAnnual)}</p>
          </div>
          <div className="bg-gray-50 rounded-lg p-3 sm:p-4 text-center">
            <p className="text-xs text-gray-500 mb-1">Effective Tax Rate</p>
            <p className="text-xl font-bold text-gray-700">{pct(result.effectiveTotalRate)}</p>
          </div>
        </div>

        <div>
          <div className="w-full bg-gray-200 rounded-full h-5 overflow-hidden flex">
            <div className="bg-green-500 h-5 transition-all duration-500"
              style={{ width: `${grossAnnual > 0 ? (result.netAnnual / grossAnnual) * 100 : 0}%` }} />
            <div className="bg-red-400 h-5 transition-all duration-500"
              style={{ width: `${pct(result.effectiveTaxRate)}` }} />
            <div className="bg-orange-400 h-5 transition-all duration-500"
              style={{ width: `${pct(result.effectiveUSCRate)}` }} />
            <div className="bg-blue-400 h-5 transition-all duration-500"
              style={{ width: `${pct(result.effectivePRSIRate)}` }} />
          </div>
          <div className="flex flex-wrap gap-4 text-xs text-gray-500 mt-1">
            <span className="flex items-center gap-1"><span className="w-2 h-2 bg-green-500 rounded-full inline-block" /> Net</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 bg-red-400 rounded-full inline-block" /> Income Tax</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 bg-orange-400 rounded-full inline-block" /> USC</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 bg-blue-400 rounded-full inline-block" /> PRSI</span>
          </div>
        </div>
      </div>
      </div>
      <StickyResult target={res} label="Net Monthly" value={`€${fmt(result.netMonthly)}`} />

      <div className="bg-white rounded-xl shadow-sm border border-border p-5 sm:p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h3 className="text-sm font-semibold text-gray-700 mb-3">Monthly Breakdown</h3>
            <table className="w-full text-sm">
              <tbody>
                <tr className="border-b border-gray-100">
                  <td className="py-1.5 text-gray-600">Gross Monthly</td>
                  <td className="py-1.5 text-right font-medium">€{fmt(result.grossMonthly)}</td>
                </tr>
                {result.pensionMonthly > 0 && (
                  <tr className="border-b border-gray-100">
                    <td className="py-1.5 text-gray-600">Pension</td>
                    <td className="py-1.5 text-right font-medium text-purple-600">−€{fmt(result.pensionMonthly)}</td>
                  </tr>
                )}
                <tr className="border-b border-gray-100">
                  <td className="py-1.5 text-gray-600">Income Tax</td>
                  <td className="py-1.5 text-right font-medium text-red-600">−€{fmt(result.incomeTaxMonthly)}</td>
                </tr>
                <tr className="border-b border-gray-100">
                  <td className="py-1.5 text-gray-600">USC</td>
                  <td className="py-1.5 text-right font-medium text-orange-600">−€{fmt(result.uscMonthly)}</td>
                </tr>
                <tr className="border-b border-gray-100">
                  <td className="py-1.5 text-gray-600">PRSI</td>
                  <td className="py-1.5 text-right font-medium text-blue-600">−€{fmt(result.prsiMonthly)}</td>
                </tr>
                <tr className="border-t-2 border-gray-300">
                  <td className="py-2 font-semibold">Net Monthly</td>
                  <td className="py-2 text-right font-bold text-green-600">€{fmt(result.netMonthly)}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-gray-700 mb-3">Tax Details (Annual)</h3>
            <table className="w-full text-sm">
              <tbody>
                <tr className="border-b border-gray-100">
                  <td className="py-1.5 text-gray-600">Gross Tax</td>
                  <td className="py-1.5 text-right">€{fmt(result.incomeTaxGross)}</td>
                </tr>
                <tr className="border-b border-gray-100">
                  <td className="py-1.5 text-gray-600">Tax Credits</td>
                  <td className="py-1.5 text-right text-green-600">−€{fmt(result.taxCreditsTotal)}</td>
                </tr>
                <tr className="border-b border-gray-100">
                  <td className="py-1.5 text-gray-600">Net Income Tax</td>
                  <td className="py-1.5 text-right font-medium">€{fmt(result.incomeTaxNet)}</td>
                </tr>
                <tr className="border-b border-gray-100">
                  <td className="py-1.5 text-gray-600">Marginal Rate</td>
                  <td className="py-1.5 text-right font-medium">{pct(result.marginalRate)}</td>
                </tr>
                <tr className="border-t border-gray-200">
                  <td className="py-1.5 text-gray-600">Employer PRSI</td>
                  <td className="py-1.5 text-right">€{fmt(result.employerPRSI)}</td>
                </tr>
                <tr className="border-b border-gray-100">
                  <td className="py-1.5 text-gray-600">Total Employer Cost</td>
                  <td className="py-1.5 text-right font-medium">€{fmt(result.totalEmployerCost)}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <p className="text-xs text-gray-500 mt-4 leading-relaxed">
          Estimate based on {year} Irish tax rates, USC bands, and PRSI rates{year === 2027 ? ' (Budget 2027, Finance (No. 2) Bill 2026 as passed by the Dáil)' : ''}. Actual amounts may vary
          based on specific circumstances, additional reliefs, and Revenue determinations. This is not
          tax advice, consult <a href="https://www.revenue.ie" target="_blank" rel="noopener noreferrer" className="underline">Revenue.ie</a> or
          a tax advisor for your individual situation.
        </p>
      </div>
    </div>
  );
}
