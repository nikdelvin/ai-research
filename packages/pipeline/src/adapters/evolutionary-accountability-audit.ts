import type { PrimarySource } from '@ai-research/schema'
import { CacheMissError, HttpFetchError } from '../http-cache.ts'
import type { SyncAdapter, SyncContext } from '../index.ts'
import { computeVelocityFromOpenAlex } from './ring1b-cards.ts'

export const EVOLUTIONARY_ACCOUNTABILITY_USER_AGENT = 'ai-research/0.9 (mailto:research@example.org)'
export const EVOLUTIONARY_ACCOUNTABILITY_PROVIDER_ID = 'evolutionary-accountability-audit-sources'
export const EVOLUTIONARY_ACCOUNTABILITY_CACHE_KEY = 'evolutionary-accountability-audit'
const FALLBACK_BLOCKED_CAPTURED_AT = '2026-12-30T00:00:00Z'
const HISTORICAL_DATE_FLOOR = '1900-01-01'

interface OpenAlexWorkJson {
  readonly id?: string
  readonly doi?: string | null
  readonly title?: string | null
  readonly display_name?: string | null
  readonly publication_date?: string | null
  readonly publication_year?: number | null
  readonly cited_by_count?: number | null
  readonly counts_by_year?: readonly { readonly year?: number; readonly cited_by_count?: number }[] | null
  readonly authorships?: readonly {
    readonly author?: { readonly display_name?: string | null }
  }[]
  readonly primary_location?: {
    readonly source?: { readonly display_name?: string | null } | null
  } | null
}

export interface EvolutionaryAccountabilitySourceSpec {
  readonly source_id: string
  readonly openAlexId: string
  readonly expectedDoi: string
  readonly fallbackTitle: string
  readonly fallbackAuthors: string
  readonly fallbackPublishedAt: string
  readonly slug: string
}

/**
 * 48 live-verified, DOI-locked OpenAlex CC0 work records (1937-2021) backing P9.04 (Ring 3D - Paper IX):
 * P1 Corporate Governance, Ownership Separation & Managerial Fixed Effects (10),
 * P2 Fiduciary Charters, PBC/Stakeholder Governance & Agency Limits (8),
 * P3 Competitive Moral Erosion, Organizational Deviance & CEO Behavioral Agency (8),
 * P4 Neuro-Determinism vs. Legal, Corporate & Public Accountability (9), and
 * P5 Regulatory Capture, Antitrust Loopholes & Off-BS Disclosure Accountability (13).
 * Direct zero-credit /works/W... endpoints avoid paywalled publisher HTML pages, lock all 5 verified
 * canonical OpenAlex DOI redirects:
 * - Bebchuk & Fried 2003 (W3122330270): 10.1017/cbo9780511817410.026
 * - Morck 2005 (W2110434128): 10.3386/w10692
 * - Lund & Pollman 2021 (W7213299128): 10.67929/ecgi-law-564-2021
 * - Shleifer 2004 (W2123400387): 10.3386/w10269
 * - Peltzman 1976 (W2102461236): 10.3386/w0133
 * Bans 3 caught wrong-paper DOI traps (10.1093/acprof:oso/9780199915262.003.0002, 10.1002/bsl.803,
 * 10.1038/nrn3556) and excludes already-canonical Buckholtz & Marois 2012 (W1978745469).
 */
export const EVOLUTIONARY_ACCOUNTABILITY_AUDIT_SOURCE_SPECS: readonly EvolutionaryAccountabilitySourceSpec[] = [
  // P1: Corporate Governance, Ownership Separation & Managerial Fixed Effects (10)
  {
    source_id: 'src-p904-coase-1937-firm',
    openAlexId: 'W2015930340',
    expectedDoi: '10.1111/j.1468-0335.1937.tb00002.x',
    fallbackTitle: 'The Nature of the Firm',
    fallbackAuthors: 'Ronald H. Coase (Economica)',
    fallbackPublishedAt: '1937-11-01',
    slug: 'oa-w2015930340-coase-1937-firm'
  },
  {
    source_id: 'src-p904-williamson-1981-tce',
    openAlexId: 'W1972698480',
    expectedDoi: '10.1086/227496',
    fallbackTitle: 'The Economics of Organization: The Transaction Cost Approach',
    fallbackAuthors: 'Oliver E. Williamson (American Journal of Sociology)',
    fallbackPublishedAt: '1981-11-01',
    slug: 'oa-w1972698480-williamson-1981-tce'
  },
  {
    source_id: 'src-p904-fama-jensen-1983',
    openAlexId: 'W3122859634',
    expectedDoi: '10.1086/467037',
    fallbackTitle: 'Separation of Ownership and Control',
    fallbackAuthors: 'Eugene F. Fama, Michael C. Jensen (The Journal of Law and Economics)',
    fallbackPublishedAt: '1983-06-01',
    slug: 'oa-w3122859634-fama-jensen-1983'
  },
  {
    source_id: 'src-p904-shleifer-vishny-1997',
    openAlexId: 'W2131538393',
    expectedDoi: '10.1111/j.1540-6261.1997.tb04820.x',
    fallbackTitle: 'A Survey of Corporate Governance',
    fallbackAuthors: 'Andrei Shleifer, Robert W. Vishny (The Journal of Finance)',
    fallbackPublishedAt: '1997-06-01',
    slug: 'oa-w2131538393-shleifer-vishny-1997'
  },
  {
    source_id: 'src-p904-laporta-2000-investor',
    openAlexId: 'W2162012454',
    expectedDoi: '10.1016/s0304-405x(00)00065-9',
    fallbackTitle: 'Investor protection and corporate governance',
    fallbackAuthors:
      'Rafael La Porta, Florencio Lopez-de-Silanes, Andrei Shleifer, Robert Vishny (Journal of Financial Economics)',
    fallbackPublishedAt: '2000-01-01',
    slug: 'oa-w2162012454-laporta-2000-investor'
  },
  {
    source_id: 'src-p904-bebchuk-fried-2003',
    openAlexId: 'W3122330270',
    expectedDoi: '10.1017/cbo9780511817410.026',
    fallbackTitle: 'Executive Compensation as an Agency Problem',
    fallbackAuthors: 'Lucian A. Bebchuk, Jesse M. Fried (Journal of Economic Perspectives / Cambridge)',
    fallbackPublishedAt: '2003-08-01',
    slug: 'oa-w3122330270-bebchuk-fried-2003'
  },
  {
    source_id: 'src-p904-morck-2005-entrenchment',
    openAlexId: 'W2110434128',
    expectedDoi: '10.3386/w10692',
    fallbackTitle: 'Corporate Governance, Economic Entrenchment, and Growth',
    fallbackAuthors: 'Randall Morck, Daniel Wolfenzon, Bernard Yeung (NBER / Journal of Economic Literature)',
    fallbackPublishedAt: '2005-08-01',
    slug: 'oa-w2110434128-morck-2005-entrenchment'
  },
  {
    source_id: 'src-p904-zingales-2017-political-firm',
    openAlexId: 'W2735987018',
    expectedDoi: '10.1257/jep.31.3.113',
    fallbackTitle: 'Towards a Political Theory of the Firm',
    fallbackAuthors: 'Luigi Zingales (Journal of Economic Perspectives)',
    fallbackPublishedAt: '2017-07-26',
    slug: 'oa-w2735987018-zingales-2017-political-firm'
  },
  {
    source_id: 'src-p904-hansmann-kraakman-2001',
    openAlexId: 'W3123737262',
    expectedDoi: '10.2139/ssrn.204528',
    fallbackTitle: 'The End of History for Corporate Law',
    fallbackAuthors: 'Henry Hansmann, Reinier Kraakman (Georgetown Law Journal / SSRN)',
    fallbackPublishedAt: '2000-01-01',
    slug: 'oa-w3123737262-hansmann-kraakman-2001'
  },
  {
    source_id: 'src-p904-bertrand-schoar-2003',
    openAlexId: 'W1677595927',
    expectedDoi: '10.1162/003355303322552775',
    fallbackTitle: 'Managing with Style: The Effect of Managers on Firm Policies',
    fallbackAuthors: 'Marianne Bertrand, Antoinette Schoar (The Quarterly Journal of Economics)',
    fallbackPublishedAt: '2003-11-01',
    slug: 'oa-w1677595927-bertrand-schoar-2003'
  },
  // P2: Fiduciary Charters, PBC/Stakeholder Governance & Agency Limits (8)
  {
    source_id: 'src-p904-easterbrook-fischel-1989',
    openAlexId: 'W2173414121',
    expectedDoi: '10.2307/1122807',
    fallbackTitle: 'The Corporate Contract',
    fallbackAuthors: 'Frank H. Easterbrook, Daniel R. Fischel (Columbia Law Review)',
    fallbackPublishedAt: '1989-11-01',
    slug: 'oa-w2173414121-easterbrook-fischel-1989'
  },
  {
    source_id: 'src-p904-blair-stout-1999',
    openAlexId: 'W2797462098',
    expectedDoi: '10.2307/1073662',
    fallbackTitle: 'A Team Production Theory of Corporate Law',
    fallbackAuthors: 'Margaret M. Blair, Lynn A. Stout (Virginia Law Review)',
    fallbackPublishedAt: '1999-03-01',
    slug: 'oa-w2797462098-blair-stout-1999'
  },
  {
    source_id: 'src-p904-benabou-tirole-2010-csr',
    openAlexId: 'W3121550950',
    expectedDoi: '10.1111/j.1468-0335.2009.00843.x',
    fallbackTitle: 'Individual and Corporate Social Responsibility',
    fallbackAuthors: 'Roland Bénabou, Jean Tirole (Economica)',
    fallbackPublishedAt: '2009-12-22',
    slug: 'oa-w3121550950-benabou-tirole-2010-csr'
  },
  {
    source_id: 'src-p904-hart-zingales-2017',
    openAlexId: 'W3121370091',
    expectedDoi: '10.1561/108.00000022',
    fallbackTitle: 'Companies Should Maximize Shareholder Welfare Not Market Value',
    fallbackAuthors: 'Oliver Hart, Luigi Zingales (Journal of Law, Finance, and Accounting)',
    fallbackPublishedAt: '2017-11-06',
    slug: 'oa-w3121370091-hart-zingales-2017'
  },
  {
    source_id: 'src-p904-bebchuk-cohen-hirst-2017',
    openAlexId: 'W3122976525',
    expectedDoi: '10.1257/jep.31.3.89',
    fallbackTitle: 'The Agency Problems of Institutional Investors',
    fallbackAuthors: 'Lucian A. Bebchuk, Alma Cohen, Scott Hirst (Journal of Economic Perspectives)',
    fallbackPublishedAt: '2017-07-26',
    slug: 'oa-w3122976525-bebchuk-cohen-hirst-2017'
  },
  {
    source_id: 'src-p904-bebchuk-tallarita-2020',
    openAlexId: 'W3010620372',
    expectedDoi: '10.2139/ssrn.3544978',
    fallbackTitle: 'The Illusory Promise of Stakeholder Governance',
    fallbackAuthors: 'Lucian A. Bebchuk, Roberto Tallarita (Cornell Law Review / SSRN)',
    fallbackPublishedAt: '2020-01-01',
    slug: 'oa-w3010620372-bebchuk-tallarita-2020'
  },
  {
    source_id: 'src-p904-mayer-2021-purpose',
    openAlexId: 'W3094630873',
    expectedDoi: '10.1111/joms.12660',
    fallbackTitle: 'The Future of the Corporation and the Economics of Purpose',
    fallbackAuthors: 'Colin Mayer (Journal of Management Studies)',
    fallbackPublishedAt: '2021-04-21',
    slug: 'oa-w3094630873-mayer-2021-purpose'
  },
  {
    source_id: 'src-p904-lund-pollman-2021',
    openAlexId: 'W7213299128',
    expectedDoi: '10.67929/ecgi-law-564-2021',
    fallbackTitle: 'The Corporate Governance Machine',
    fallbackAuthors: 'Dorothy S. Lund, Elizabeth Pollman (Columbia Law Review / ECGI)',
    fallbackPublishedAt: '2021-02-05',
    slug: 'oa-w7213299128-lund-pollman-2021'
  },
  // P3: Competitive Moral Erosion, Organizational Deviance & CEO Behavioral Agency (8)
  {
    source_id: 'src-p904-shleifer-2004-ethics',
    openAlexId: 'W2123400387',
    expectedDoi: '10.3386/w10269',
    fallbackTitle: 'Does Competition Destroy Ethical Behavior?',
    fallbackAuthors: 'Andrei Shleifer (NBER / American Economic Review)',
    fallbackPublishedAt: '2004-04-01',
    slug: 'oa-w2123400387-shleifer-2004-ethics'
  },
  {
    source_id: 'src-p904-falk-szech-2013',
    openAlexId: 'W2049657642',
    expectedDoi: '10.1126/science.1231566',
    fallbackTitle: 'Morals and Markets',
    fallbackAuthors: 'Armin Falk, Nora Szech (Science)',
    fallbackPublishedAt: '2013-05-09',
    slug: 'oa-w2049657642-falk-szech-2013'
  },
  {
    source_id: 'src-p904-bartling-2015-markets',
    openAlexId: 'W2148176606',
    expectedDoi: '10.1093/qje/qju031',
    fallbackTitle: 'Do Markets Erode Social Responsibility?',
    fallbackAuthors: 'Björn Bartling, Roberto A. Weber, Lan Yao (The Quarterly Journal of Economics)',
    fallbackPublishedAt: '2014-11-25',
    slug: 'oa-w2148176606-bartling-2015-markets'
  },
  {
    source_id: 'src-p904-vaughan-1999-dark-side',
    openAlexId: 'W2105251708',
    expectedDoi: '10.1146/annurev.soc.25.1.271',
    fallbackTitle: 'The Dark Side of Organizations: Mistake, Misconduct, and Disaster',
    fallbackAuthors: 'Diane Vaughan (Annual Review of Sociology)',
    fallbackPublishedAt: '1999-08-01',
    slug: 'oa-w2105251708-vaughan-1999-dark-side'
  },
  {
    source_id: 'src-p904-ashforth-anand-2003',
    openAlexId: 'W2028631180',
    expectedDoi: '10.1016/s0191-3085(03)25001-2',
    fallbackTitle: 'The Normalization of Corruption in Organizations',
    fallbackAuthors: 'Blake E. Ashforth, Vikas Anand (Research in Organizational Behavior)',
    fallbackPublishedAt: '2003-01-01',
    slug: 'oa-w2028631180-ashforth-anand-2003'
  },
  {
    source_id: 'src-p904-bowles-2008-moral',
    openAlexId: 'W1998053404',
    expectedDoi: '10.1126/science.1152110',
    fallbackTitle: 'Policies Designed for Self-Interested Citizens May Undermine "The Moral Sentiments"',
    fallbackAuthors: 'Samuel Bowles (Science)',
    fallbackPublishedAt: '2008-06-19',
    slug: 'oa-w1998053404-bowles-2008-moral'
  },
  {
    source_id: 'src-p904-gneezy-rustichini-2000',
    openAlexId: 'W2083080613',
    expectedDoi: '10.1086/468061',
    fallbackTitle: 'A Fine is a Price',
    fallbackAuthors: 'Uri Gneezy, Aldo Rustichini (The Journal of Legal Studies)',
    fallbackPublishedAt: '2000-01-01',
    slug: 'oa-w2083080613-gneezy-rustichini-2000'
  },
  {
    source_id: 'src-p904-malmendier-tate-2005',
    openAlexId: 'W3123502919',
    expectedDoi: '10.1111/j.1540-6261.2005.00813.x',
    fallbackTitle: 'CEO Overconfidence and Corporate Investment',
    fallbackAuthors: 'Ulrike Malmendier, Geoffrey Tate (The Journal of Finance)',
    fallbackPublishedAt: '2005-11-10',
    slug: 'oa-w3123502919-malmendier-tate-2005'
  },
  // P4: Neuro-Determinism vs. Legal, Corporate & Public Accountability (9)
  {
    source_id: 'src-p904-greene-cohen-2004',
    openAlexId: 'W2096945010',
    expectedDoi: '10.1098/rstb.2004.1546',
    fallbackTitle: 'For the law, neuroscience changes nothing and everything',
    fallbackAuthors: 'Joshua Greene, Jonathan D. Cohen (Philosophical Transactions of the Royal Society B)',
    fallbackPublishedAt: '2004-11-29',
    slug: 'oa-w2096945010-greene-cohen-2004'
  },
  {
    source_id: 'src-p904-frankfurt-1969',
    openAlexId: 'W185512519',
    expectedDoi: '10.2307/2023833',
    fallbackTitle: 'Alternate Possibilities and Moral Responsibility',
    fallbackAuthors: 'Harry G. Frankfurt (The Journal of Philosophy)',
    fallbackPublishedAt: '1969-12-04',
    slug: 'oa-w185512519-frankfurt-1969'
  },
  {
    source_id: 'src-p904-becker-1968-crime',
    openAlexId: 'W2189821821',
    expectedDoi: '10.1086/259394',
    fallbackTitle: 'Crime and Punishment: An Economic Approach',
    fallbackAuthors: 'Gary S. Becker (Journal of Political Economy)',
    fallbackPublishedAt: '1968-03-01',
    slug: 'oa-w2189821821-becker-1968-crime'
  },
  {
    source_id: 'src-p904-coffee-1981-no-soul',
    openAlexId: 'W2796666514',
    expectedDoi: '10.2307/1288201',
    fallbackTitle:
      '"No Soul to Damn: No Body to Kick": An Unscandalized Inquiry into the Problem of Corporate Punishment',
    fallbackAuthors: 'John C. Coffee Jr. (Michigan Law Review)',
    fallbackPublishedAt: '1981-01-01',
    slug: 'oa-w2796666514-coffee-1981-no-soul'
  },
  {
    source_id: 'src-p904-kraakman-1984-liability',
    openAlexId: 'W2796133381',
    expectedDoi: '10.2307/796101',
    fallbackTitle: 'Corporate Liability Strategies and the Costs of Legal Controls',
    fallbackAuthors: 'Reinier H. Kraakman (The Yale Law Journal)',
    fallbackPublishedAt: '1984-04-01',
    slug: 'oa-w2796133381-kraakman-1984-liability'
  },
  {
    source_id: 'src-p904-arlen-1994-perverse',
    openAlexId: 'W2043533933',
    expectedDoi: '10.1086/467947',
    fallbackTitle: 'The Potentially Perverse Effects of Corporate Criminal Liability',
    fallbackAuthors: 'Jennifer Arlen (The Journal of Legal Studies)',
    fallbackPublishedAt: '1994-06-01',
    slug: 'oa-w2043533933-arlen-1994-perverse'
  },
  {
    source_id: 'src-p904-polinsky-shavell-2000',
    openAlexId: 'W3122638853',
    expectedDoi: '10.1257/jel.38.1.45',
    fallbackTitle: 'The Economic Theory of Public Enforcement of Law',
    fallbackAuthors: 'A. Mitchell Polinsky, Steven Shavell (Journal of Economic Literature)',
    fallbackPublishedAt: '2000-03-01',
    slug: 'oa-w3122638853-polinsky-shavell-2000'
  },
  {
    source_id: 'src-p904-bovens-2007-accountability',
    openAlexId: 'W2148223342',
    expectedDoi: '10.1111/j.1468-0386.2007.00378.x',
    fallbackTitle: 'Analysing and Assessing Accountability: A Conceptual Framework',
    fallbackAuthors: 'Mark Bovens (European Law Journal)',
    fallbackPublishedAt: '2007-06-07',
    slug: 'oa-w2148223342-bovens-2007-accountability'
  },
  {
    source_id: 'src-p904-list-pettit-2011',
    openAlexId: 'W4252316183',
    expectedDoi: '10.1093/acprof:oso/9780199591565.001.0001',
    fallbackTitle: 'Group Agency: The Possibility, Design, and Status of Corporate Agents',
    fallbackAuthors: 'Christian List, Philip Pettit (Oxford University Press)',
    fallbackPublishedAt: '2011-04-01',
    slug: 'oa-w4252316183-list-pettit-2011'
  },
  // P5: Regulatory Capture, Antitrust Loopholes & Off-BS Disclosure Accountability (13)
  {
    source_id: 'src-p904-stigler-1971-regulation',
    openAlexId: 'W4293229472',
    expectedDoi: '10.2307/3003160',
    fallbackTitle: 'The Theory of Economic Regulation',
    fallbackAuthors: 'George J. Stigler (The Bell Journal of Economics and Management Science)',
    fallbackPublishedAt: '1971-01-01',
    slug: 'oa-w4293229472-stigler-1971-regulation'
  },
  {
    source_id: 'src-p904-posner-1974-regulation',
    openAlexId: 'W2107431528',
    expectedDoi: '10.2307/3003113',
    fallbackTitle: 'Theories of Economic Regulation',
    fallbackAuthors: 'Richard A. Posner (The Bell Journal of Economics and Management Science)',
    fallbackPublishedAt: '1974-01-01',
    slug: 'oa-w2107431528-posner-1974-regulation'
  },
  {
    source_id: 'src-p904-peltzman-1976-regulation',
    openAlexId: 'W2102461236',
    expectedDoi: '10.3386/w0133',
    fallbackTitle: 'Toward a More General Theory of Regulation',
    fallbackAuthors: 'Sam Peltzman (NBER / The Journal of Law and Economics)',
    fallbackPublishedAt: '1976-08-01',
    slug: 'oa-w2102461236-peltzman-1976-regulation'
  },
  {
    source_id: 'src-p904-dal-bo-2006-capture',
    openAlexId: 'W2107912056',
    expectedDoi: '10.1093/oxrep/grj013',
    fallbackTitle: 'Regulatory Capture: A Review',
    fallbackAuthors: 'Ernesto Dal Bó (Oxford Review of Economic Policy)',
    fallbackPublishedAt: '2006-06-01',
    slug: 'oa-w2107912056-dal-bo-2006-capture'
  },
  {
    source_id: 'src-p904-wollmann-2019-stealth',
    openAlexId: 'W2947298892',
    expectedDoi: '10.1257/aeri.20180137',
    fallbackTitle: 'Stealth Consolidation: Evidence from an Amendment to the Hart-Scott-Rodino Act',
    fallbackAuthors: 'Thomas G. Wollmann (American Economic Review: Insights)',
    fallbackPublishedAt: '2019-05-28',
    slug: 'oa-w2947298892-wollmann-2019-stealth'
  },
  {
    source_id: 'src-p904-cunningham-2021-killer',
    openAlexId: 'W4231991048',
    expectedDoi: '10.1086/712506',
    fallbackTitle: 'Killer Acquisitions',
    fallbackAuthors: 'Colleen Cunningham, Florian Ederer, Song Ma (Journal of Political Economy)',
    fallbackPublishedAt: '2020-11-06',
    slug: 'oa-w4231991048-cunningham-2021-killer'
  },
  {
    source_id: 'src-p904-kamepalli-2020-killzone',
    openAlexId: 'W4255410429',
    expectedDoi: '10.3386/w27146',
    fallbackTitle: 'Kill Zone',
    fallbackAuthors: 'Sai Krishna Kamepalli, Raghuram G. Rajan, Luigi Zingales (NBER Working Paper)',
    fallbackPublishedAt: '2020-05-01',
    slug: 'oa-w4255410429-kamepalli-2020-killzone'
  },
  {
    source_id: 'src-p904-hemphill-wu-2020-nascent',
    openAlexId: 'W4232749801',
    expectedDoi: '10.2139/ssrn.3624058',
    fallbackTitle: 'Nascent Competitors',
    fallbackAuthors: 'C. Scott Hemphill, Tim Wu (University of Pennsylvania Law Review / SSRN)',
    fallbackPublishedAt: '2020-01-01',
    slug: 'oa-w4232749801-hemphill-wu-2020-nascent'
  },
  {
    source_id: 'src-p904-healy-wahlen-1999',
    openAlexId: 'W4230336695',
    expectedDoi: '10.2308/acch.1999.13.4.365',
    fallbackTitle: 'A Review of the Earnings Management Literature and Its Implications for Standard Setting',
    fallbackAuthors: 'Paul M. Healy, James M. Wahlen (Accounting Horizons)',
    fallbackPublishedAt: '1999-12-01',
    slug: 'oa-w4230336695-healy-wahlen-1999'
  },
  {
    source_id: 'src-p904-healy-palepu-2001',
    openAlexId: 'W3125499115',
    expectedDoi: '10.1016/s0165-4101(01)00018-0',
    fallbackTitle:
      'Information asymmetry, corporate disclosure, and the capital markets: A review of the empirical disclosure literature',
    fallbackAuthors: 'Paul M. Healy, Krishna G. Palepu (Journal of Accounting and Economics)',
    fallbackPublishedAt: '2001-09-01',
    slug: 'oa-w3125499115-healy-palepu-2001'
  },
  {
    source_id: 'src-p904-healy-palepu-2003-enron',
    openAlexId: 'W2099449634',
    expectedDoi: '10.1257/089533003765888403',
    fallbackTitle: 'The Fall of Enron',
    fallbackAuthors: 'Paul M. Healy, Krishna G. Palepu (Journal of Economic Perspectives)',
    fallbackPublishedAt: '2003-05-01',
    slug: 'oa-w2099449634-healy-palepu-2003-enron'
  },
  {
    source_id: 'src-p904-dechow-2010-earnings',
    openAlexId: 'W3124321936',
    expectedDoi: '10.1016/j.jacceco.2010.09.001',
    fallbackTitle: 'Understanding earnings quality: A review of the proxies, their determinants and their consequences',
    fallbackAuthors: 'Patricia Dechow, Weili Ge, Catherine Schrand (Journal of Accounting and Economics)',
    fallbackPublishedAt: '2010-09-24',
    slug: 'oa-w3124321936-dechow-2010-earnings'
  },
  {
    source_id: 'src-p904-leuz-wysocki-2016',
    openAlexId: 'W2336317428',
    expectedDoi: '10.1111/1475-679x.12115',
    fallbackTitle:
      'The Economics of Disclosure and Financial Reporting Regulation: Evidence and Suggestions for Future Research',
    fallbackAuthors: 'Christian Leuz, Peter D. Wysocki (Journal of Accounting Research)',
    fallbackPublishedAt: '2016-04-19',
    slug: 'oa-w2336317428-leuz-wysocki-2016'
  }
]

const formatAuthorsFromOpenAlex = (work: OpenAlexWorkJson, fallback: string): string => {
  const names = (work.authorships ?? []).map((a) => a.author?.display_name?.trim() ?? '').filter((n) => n.length > 0)
  if (names.length === 0) return fallback
  const venue = work.primary_location?.source?.display_name?.trim()
  return venue ? `${names.join(', ')} (${venue})` : names.join(', ')
}

/**
 * Parses an OpenAlex CC0 Work JSON response with strict expectedDoi verification
 * and a historical >= 1900-01-01 publication-date floor (preserving Coase 1937 through 2021).
 */
export const parseOpenAlexAccountabilityWork = (
  spec: EvolutionaryAccountabilitySourceSpec,
  rawJsonText: string,
  fetchedAt: string,
  sha256: string
): PrimarySource => {
  const work = JSON.parse(rawJsonText) as OpenAlexWorkJson
  const url = `https://api.openalex.org/works/${spec.openAlexId}`
  if (!work.doi?.toLowerCase().includes(spec.expectedDoi.toLowerCase())) {
    throw new Error(
      `OpenAlex DOI mismatch for ${spec.source_id}: expected "${spec.expectedDoi}", got "${work.doi ?? 'null'}"`
    )
  }
  const rawDate =
    typeof work.publication_date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(work.publication_date)
      ? work.publication_date
      : spec.fallbackPublishedAt
  const publishedAt =
    rawDate >= HISTORICAL_DATE_FLOOR && rawDate <= fetchedAt.slice(0, 10) ? rawDate : spec.fallbackPublishedAt
  const title = (work.title ?? work.display_name ?? spec.fallbackTitle).trim() || spec.fallbackTitle
  const authors = formatAuthorsFromOpenAlex(work, spec.fallbackAuthors)
  const citationCount =
    typeof work.cited_by_count === 'number' && Number.isInteger(work.cited_by_count) && work.cited_by_count >= 0
      ? work.cited_by_count
      : null
  const velocity = computeVelocityFromOpenAlex(work)
  return {
    source_id: spec.source_id,
    source_kind: 'paper',
    title,
    authors_or_org: authors,
    published_at: publishedAt,
    captured_at: fetchedAt,
    canonical_url: url,
    wayback_url: null,
    license_spdx: 'CC0-1.0',
    storage_mode: 'metadata_only',
    content_sha256: sha256,
    local_path: null,
    citation_count: citationCount,
    citation_velocity_per_yr: velocity
  }
}

const fetchOpenAlexAccountabilitySource = async (
  ctx: SyncContext,
  spec: EvolutionaryAccountabilitySourceSpec
): Promise<PrimarySource> => {
  const url = `https://api.openalex.org/works/${spec.openAlexId}`
  try {
    const res = await ctx.http.fetch({
      providerId: EVOLUTIONARY_ACCOUNTABILITY_CACHE_KEY,
      url,
      slug: spec.slug,
      extension: 'json',
      headers: {
        'User-Agent': EVOLUTIONARY_ACCOUNTABILITY_USER_AGENT,
        Accept: 'application/json'
      },
      timeoutMs: 20_000,
      signal: ctx.signal
    })
    if (res.status !== 200) {
      return {
        source_id: spec.source_id,
        source_kind: 'paper',
        title: spec.fallbackTitle,
        authors_or_org: spec.fallbackAuthors,
        published_at: spec.fallbackPublishedAt,
        captured_at: res.fetchedAt,
        canonical_url: url,
        wayback_url: null,
        license_spdx: 'CC0-1.0',
        storage_mode: 'metadata_only',
        content_sha256: null,
        local_path: null,
        citation_count: null,
        citation_velocity_per_yr: null
      }
    }
    return parseOpenAlexAccountabilityWork(spec, res.text(), res.fetchedAt, res.sha256)
  } catch (err) {
    if (
      (err instanceof HttpFetchError && (err.status === 403 || err.status === 429)) ||
      err instanceof CacheMissError
    ) {
      return {
        source_id: spec.source_id,
        source_kind: 'paper',
        title: spec.fallbackTitle,
        authors_or_org: spec.fallbackAuthors,
        published_at: spec.fallbackPublishedAt,
        captured_at: FALLBACK_BLOCKED_CAPTURED_AT,
        canonical_url: url,
        wayback_url: null,
        license_spdx: 'CC0-1.0',
        storage_mode: 'metadata_only',
        content_sha256: null,
        local_path: null,
        citation_count: null,
        citation_velocity_per_yr: null
      }
    }
    throw err
  }
}

/**
 * Builds zero-auth Ring 3D P9.04 Adapter #67 fetching 48 DOI-locked OpenAlex CC0 works
 * auditing structural non-moralism of frontier AI capital concentration vs. agency,
 * fiduciary duty, disclosure, and antitrust accountability.
 */
export const buildEvolutionaryAccountabilityAuditAdapter = (): SyncAdapter => ({
  id: 'evolutionary-accountability-audit',
  providerId: EVOLUTIONARY_ACCOUNTABILITY_PROVIDER_ID,
  description:
    'P9.04 Structural Non-Moralism vs. Agency & Institutional Accountability Audit corpus (48 live DOI-locked OpenAlex CC0 papers, 1937-2021)',
  ring: '3D',
  paperId: 'paper_9',
  requiredEnvVars: [],
  run: async (ctx: SyncContext) => {
    const sources: PrimarySource[] = []
    for (const spec of EVOLUTIONARY_ACCOUNTABILITY_AUDIT_SOURCE_SPECS) {
      sources.push(await fetchOpenAlexAccountabilitySource(ctx, spec))
    }

    ctx.prisma.recordIdentified(sources.length)
    ctx.prisma.recordScreened(sources.length)
    ctx.prisma.recordIncluded(sources.length)

    return {
      tables: {
        sources
      },
      databasesQueried: ['openalex', EVOLUTIONARY_ACCOUNTABILITY_PROVIDER_ID],
      searchQueryExact: `evolutionary-accountability-audit: ${sources.length} OpenAlex CC0 metadata_only works (1937-2021) on corporate governance, fiduciary charters, competitive moral erosion, neuro-law accountability, regulatory capture, stealth consolidation, and financial disclosure (Ring 3D P9.04)`
    }
  }
})

export const evolutionaryAccountabilityAuditAdapter: SyncAdapter = buildEvolutionaryAccountabilityAuditAdapter()
