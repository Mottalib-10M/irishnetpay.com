/**
 * Irish Tax Rates & Thresholds 2026
 * Sources: Revenue.ie, Citizens Information, Budget 2026
 * Last updated: 2026-10-01 (figures re-checked: cut-off points, credits, USC bands and PRSI were still those of 2024)
 */

// --- Income Tax ---

/** Standard rate of income tax */
export const STANDARD_RATE = 0.20;
/** Higher rate of income tax */
export const HIGHER_RATE = 0.40;

/** Standard Rate Cut-Off Point (SRCOP) by filing status, annual */
export type FilingStatus = 'single' | 'married_one_income' | 'married_two_incomes' | 'single_parent';

export const SRCOP: Record<FilingStatus, number> = {
  single: 44_000,
  married_one_income: 53_000,
  married_two_incomes: 88_000, // Combined: 53_000 plus up to 35_000 for the second income
  single_parent: 48_000,
};

/**
 * Married couple or civil partners, both with income: the €53,000 band is increased by the lower of €35,000 and the
 * income of the spouse with the lower income. The increase is not transferable between spouses, so one salary never
 * uses the full €88,000 (Revenue, "Tax rates, bands and reliefs", tax relief charts, read on 2026-10-31).
 */
export const MARRIED_BASE_BAND = 53_000;
export const MARRIED_TWO_INCOMES_INCREASE_MAX = 35_000;

// --- Tax Credits (annual) ---

export const TAX_CREDITS = {
  personal_single: 2_000,
  personal_married: 4_000,
  employee_paye: 2_000,
  earned_income: 2_000, // For self-employed (not used for PAYE workers)
  single_parent: 1_900, // Single Person Child Carer Credit
  // Home Carer Tax Credit: married couple or civil partners, one spouse caring at home for a dependent person (a child
  // for whom Child Benefit is paid, a person aged 65 or over, or a permanently incapacitated person). Not automatic:
  // the calculator only adds it when the box is ticked (Revenue, Home Carer Tax Credit, read on 2026-10-31).
  home_carer: 1_950,
};

// --- Universal Social Charge (USC) ---

export interface USCBand {
  max: number;
  rate: number;
}

/** USC bands 2026, standard rates */
export const USC_BANDS: USCBand[] = [
  { max: 12_012, rate: 0.005 },   // 0.5%
  { max: 28_700, rate: 0.02 },    // 2%
  { max: 70_044, rate: 0.03 },    // 3% (4% until 2024)
  { max: Infinity, rate: 0.08 },  // 8%
];

/** USC exemption threshold, no USC if total income ≤ this */
export const USC_EXEMPTION = 13_000;

/** USC surcharge for non-PAYE income > €100,000 */
export const USC_SURCHARGE_RATE = 0.03;
export const USC_SURCHARGE_THRESHOLD = 100_000;

// --- PRSI (Pay Related Social Insurance) ---

/** Employee PRSI rate (Class A): 4.2% from January to September 2026, 4.35% from 1 October 2026. */
export const PRSI_RATE_JAN_SEP = 0.042;
export const PRSI_RATE_OCT_DEC = 0.0435;
/** Rate over the calendar year 2026: nine months at 4.2% and three at 4.35%. */
export const PRSI_RATE = (PRSI_RATE_JAN_SEP * 9 + PRSI_RATE_OCT_DEC * 3) / 12; // 4.2375%

/** PRSI weekly income threshold, below this, no PRSI */
export const PRSI_WEEKLY_THRESHOLD = 352;

/** PRSI credit: tapered relief for low earners */
export const PRSI_CREDIT_MAX = 12; // per week
export const PRSI_CREDIT_TAPER_START = 352.01;
export const PRSI_CREDIT_TAPER_END = 424;

// --- Employer PRSI ---

/** 9% and 11.25% from January to September 2026, 9.15% and 11.4% from 1 October: rates over the calendar year. */
export const EMPLOYER_PRSI_RATE_LOW = (0.09 * 9 + 0.0915 * 3) / 12; // 9.0375% (earnings up to €552 a week)
export const EMPLOYER_PRSI_RATE_HIGH = (0.1125 * 9 + 0.114 * 3) / 12; // 11.2875%
export const EMPLOYER_PRSI_WEEKLY_THRESHOLD = 552;

// --- Minimum Wage ---

/** National minimum wage (per hour) 2026 */
export const MINIMUM_WAGE_HOURLY = 14.15;

/** Living wage (per hour) 2026/27, Living Wage Technical Group, livingwage.ie (read 2026-12-10) */
export const LIVING_WAGE_HOURLY = 16.00;

// --- 2027 (Budget 2027, 6 October 2026) ---
/**
 * Year of assessment 2027. Bands and credits: Finance (No. 2) Bill 2026, sections 2 and 3, as initiated on
 * 19 October 2026 (USC 2% ceiling €30,300; cut-off €46,500 / €50,500 / €55,500; two-income increase €37,500;
 * personal €2,125 / €4,250; employee and earned income €2,125; home carer €2,050). The Single Person Child Carer
 * Credit, the USC exemption and the 0.5% band are not amended. PRSI: 4.35% to 30 September 2027, 4.5% from
 * 1 October 2027 (Department of Finance, Budget 2027 tax policy changes); employer PRSI +0.15 point on the same
 * date and higher-rate threshold €600 a week from 1 January 2027 (Citizens Information, Budget 2027).
 * Minimum wage €14.94 from 1 January 2027 (S.I. No. 533 of 2026).
 */
export const RATES_2027 = {
  SRCOP: { single: 46_500, married_one_income: 55_500, married_two_incomes: 93_000, single_parent: 50_500 } as Record<FilingStatus, number>,
  MARRIED_BASE_BAND: 55_500,
  MARRIED_TWO_INCOMES_INCREASE_MAX: 37_500,
  TAX_CREDITS: { ...TAX_CREDITS, personal_single: 2_125, personal_married: 4_250, employee_paye: 2_125, earned_income: 2_125, home_carer: 2_050 },
  USC_BANDS: [
    { max: 12_012, rate: 0.005 },
    { max: 30_300, rate: 0.02 },
    { max: 70_044, rate: 0.03 },
    { max: Infinity, rate: 0.08 },
  ] as USCBand[],
  PRSI_RATE_JAN_SEP: 0.0435,
  PRSI_RATE_OCT_DEC: 0.045,
  PRSI_RATE: (0.0435 * 9 + 0.045 * 3) / 12, // 4.3875%
  EMPLOYER_PRSI_RATE_LOW: (0.0915 * 9 + 0.093 * 3) / 12,
  EMPLOYER_PRSI_RATE_HIGH: (0.114 * 9 + 0.1155 * 3) / 12,
  EMPLOYER_PRSI_WEEKLY_THRESHOLD: 600,
  MINIMUM_WAGE_HOURLY: 14.94,
};
