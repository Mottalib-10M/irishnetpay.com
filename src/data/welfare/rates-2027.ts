/**
 * Social welfare rates 2027 announced in Budget 2027 (6 October 2026), next to 2026, for a section added to
 * each payment page (campagne 2027 bis, 2026-12-17). Source: Citizens Information, « Social welfare rates 2027 »
 * (page edited 7 October 2026). The calculators still run on the 2026 rates paid until the January 2027 increase.
 */
import { e, src, table } from './fmt';

type Row = [string, number, number];
const ROWS: Record<string, { name: string; rows: Row[]; note: string }> = {
  'jobseekers-benefit': {
    name: "Jobseeker's Benefit",
    rows: [['Personal rate (maximum)', 254, 264], ['Increase for a qualified adult', 168.6, 175.2], ['Child Support Payment, child under 12', 58, 64], ['Child Support Payment, child 12 or over', 78, 84]],
    note: 'The personal rate is the maximum, paid on average weekly earnings of €300 or more in the relevant tax year; the Department sets the lower graduated rates for 2027 in its Rates of Payment booklet (SW19). Jobseeker’s Pay-Related Benefit is a share of your previous pay and is not part of the €10 increase.',
  },
  'jobseekers-allowance': {
    name: "Jobseeker's Allowance",
    rows: [['Aged 25 and over', 254, 264], ['Under 25', 163.7, 173.7], ['Increase for a qualified adult (25 and over)', 168.6, 175.2], ['Increase for a qualified adult (under 25)', 163.7, 173.7], ['Child Support Payment, child under 12', 58, 64], ['Child Support Payment, child 12 or over', 78, 84]],
    note: 'These are maximum rates: the means test, including the earnings and capital rules on this page, is then taken off the 2027 rate in the same way as in 2026.',
  },
  'illness-benefit': {
    name: 'Illness Benefit',
    rows: [['Personal rate (maximum)', 254, 264], ['Increase for a qualified adult', 168.6, 175.2], ['Child Support Payment, child under 12', 58, 64], ['Child Support Payment, child 12 or over', 78, 84]],
    note: 'The personal rate is the maximum, paid on average weekly earnings of €300 or more in the relevant tax year; the Department sets the lower graduated rates for 2027 in its Rates of Payment booklet (SW19).',
  },
  'maternity-benefit': {
    name: 'Maternity Benefit',
    rows: [['Maternity Benefit', 299, 309], ['Paternity Benefit', 299, 309], ['Adoptive Benefit', 299, 309], ["Parent's Benefit", 299, 309]],
    note: 'The flat weekly rate applies to every week paid from January 2027, including the later weeks of a leave that started in 2026. Maternity Benefit is taxable but not subject to USC or PRSI.',
  },
  'carers-allowance': {
    name: "Carer's Allowance",
    rows: [["Carer's Allowance, under 66", 270, 280], ["Carer's Allowance, 66 and over", 308, 318], ["Carer's Benefit", 271, 281]],
    note: 'These are the maximum rates for caring for one person; the means test is then applied to the 2027 rate. The Carer’s Support Grant stays at €2,000 a year and Domiciliary Care Allowance at €380 a month.',
  },
  'state-pension': {
    name: 'State Pension',
    rows: [['Contributory, personal rate under 80', 299.3, 309.3], ['Contributory, personal rate 80 and over', 309.3, 319.3], ['Contributory, qualified adult under 66', 199.4, 206.1], ['Contributory, qualified adult 66 and over', 268.4, 277.4], ['Non-Contributory, 66 to 79', 288, 298], ['Non-Contributory, 80 and over', 298, 308]],
    note: 'A reduced contributory pension rises in proportion: the percentage worked out from your record on this page is applied to the 2027 maximum of €309.30. The Living Alone Increase rises from €22 to €25 a week and the Fuel Allowance from €38 to €43.',
  },
};

/** Working Family Payment: weekly family income limits by number of children (index 0 = 1 child, last = 8 or more). */
const WFP_2027 = { 2026: [765, 866, 967, 1058, 1184, 1300, 1436, 1532], 2027: [795, 896, 997, 1088, 1214, 1330, 1466, 1562] };

const intro = (name: string) =>
  `<p>Budget 2027, presented on 6 October 2026, raises ${name} from January 2027. The new rates are written into the Social Welfare Bill 2026, passed by the Dáil on 2 December 2026 and before the Seanad in December; the 2026 rates below are paid until the increase.</p>`;
const sourceLine = `<p>Source: ${src('ciRates2027', 'Citizens Information, Social welfare rates 2027')} (page edited 7 October 2026).</p>`;

/** Section « <payment> rates in 2027 » for a payment page, from its slug. */
export function section2027(slug: string) {
  if (slug === 'working-family-payment') {
    const rows = WFP_2027[2026].map((v, i) => [i === 7 ? '8 or more' : String(i + 1), e(v), e(WFP_2027[2027][i])]);
    return {
      h2: 'Working Family Payment income limits in 2027',
      html: `${intro('the Working Family Payment income limits by €30 a week')}
${table(['Children', 'Weekly limit 2026', 'Weekly limit 2027'], rows, 'Working Family Payment: weekly family income limits, 2026 and 2027')}
<p>The payment stays at 60% of the gap between your family income and the limit, so for the same family income a payment worked out on the 2027 limit is €18 a week higher than on the 2026 limit, and families up to €30 a week above the 2026 limit come within the scheme.</p>
${sourceLine}`,
    };
  }
  const d = ROWS[slug];
  return {
    h2: `${d.name} rates in 2027`,
    html: `${intro(`${d.name} rates`)}
${table(['Weekly rate', '2026', '2027'], d.rows.map(([l, a, b]) => [l, e(a), e(b)]), `${d.name}: maximum weekly rates, 2026 and 2027`)}
<p>${d.note}</p>
${sourceLine}`,
  };
}
