import type { PrimarySource } from '@ai-research/schema'
import { CacheMissError, HttpFetchError } from '../http-cache.ts'
import type { SyncAdapter, SyncContext } from '../index.ts'
import { computeVelocityFromOpenAlex } from './ring1b-cards.ts'

export const EVOLUTIONARY_NICHE_FRAMEWORK_USER_AGENT = 'ai-research/0.9 (mailto:research@example.org)'
export const EVOLUTIONARY_NICHE_FRAMEWORK_PROVIDER_ID = 'evolutionary-niche-framework-sources'
export const EVOLUTIONARY_NICHE_FRAMEWORK_CACHE_KEY = 'evolutionary-niche-framework'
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

export interface EvolutionaryNicheFrameworkSourceSpec {
  readonly source_id: string
  readonly openAlexId: string
  readonly expectedDoi: string
  readonly fallbackTitle: string
  readonly fallbackAuthors: string
  readonly fallbackPublishedAt: string
  readonly slug: string
}

/**
 * 48 live-verified, DOI-locked OpenAlex CC0 work records (1948-2023) backing P9.02 (Ring 3D - Paper IX):
 * P1 Evolutionary Niche Construction & Critics (9), P2 Active Inference & Critics (9),
 * P3 Performative Prediction & Power (9), P4 Intergenerational Cultural Imitation (11),
 * and P5 Reflexivity, Lock-In & Eco-Evo Dynamics (10).
 * Direct Work JSON endpoints carry zero credit cost, avoid paywalled WAF-403 publisher HTML pages,
 * lock Hardt et al. (2022) W7133193486 to canonical NeurIPS DOI 10.52202/068431-1669 (arXiv:2203.17232),
 * and avoid 3 verified wrong-paper DOI traps:
 * - 10.48550/arxiv.2011.01885 (Brown et al. 2022 is 10.48550/arxiv.2011.03885)
 * - 10.1016/j.jtbi.2008.11.022 (Whitehead & Richerson 2009 is 10.1016/j.evolhumbehav.2009.02.003)
 * - 10.1093/oxfordjournals.jleo.a036865 (Liebowitz & Margolis 1995 is 10.1093/oxfordjournals.jleo.a036867)
 */
export const EVOLUTIONARY_NICHE_FRAMEWORK_SOURCE_SPECS: readonly EvolutionaryNicheFrameworkSourceSpec[] = [
  // P1: Evolutionary Niche Construction & Critics (9)
  {
    source_id: 'src-p902-odling-smee-1996',
    openAlexId: 'W4229646408',
    expectedDoi: '10.1086/285870',
    fallbackTitle: 'Niche Construction',
    fallbackAuthors: 'F. John Odling-Smee, Kevin N. Laland, Marcus W. Feldman (The American Naturalist)',
    fallbackPublishedAt: '1996-04-01',
    slug: 'oa-w4229646408-odling-smee-1996'
  },
  {
    source_id: 'src-p902-laland-1999',
    openAlexId: 'W2089938084',
    expectedDoi: '10.1073/pnas.96.18.10242',
    fallbackTitle: 'Evolutionary consequences of niche construction and their implications for ecology',
    fallbackAuthors: 'Kevin N. Laland, F. John Odling-Smee, Marcus W. Feldman (PNAS)',
    fallbackPublishedAt: '1999-08-31',
    slug: 'oa-w2089938084-laland-1999'
  },
  {
    source_id: 'src-p902-laland-2000',
    openAlexId: 'W2103596824',
    expectedDoi: '10.1017/s0140525x00002417',
    fallbackTitle: 'Niche construction, biological evolution, and cultural change',
    fallbackAuthors: 'Kevin N. Laland, John Odling-Smee, Marcus W. Feldman (Behavioral and Brain Sciences)',
    fallbackPublishedAt: '2000-02-01',
    slug: 'oa-w2103596824-laland-2000'
  },
  {
    source_id: 'src-p902-odling-smee-2013',
    openAlexId: 'W2113602048',
    expectedDoi: '10.1086/669266',
    fallbackTitle: 'Niche Construction Theory: A Practical Guide for Ecologists',
    fallbackAuthors: 'John Odling-Smee, Douglas H. Erwin, Eric P. Palkovacs et al. (The Quarterly Review of Biology)',
    fallbackPublishedAt: '2013-03-01',
    slug: 'oa-w2113602048-odling-smee-2013'
  },
  {
    source_id: 'src-p902-laland-2016',
    openAlexId: 'W2273028709',
    expectedDoi: '10.1007/s10682-016-9821-z',
    fallbackTitle: 'An introduction to niche construction theory',
    fallbackAuthors: 'Kevin Laland, Blake Matthews, Marcus W. Feldman (Evolutionary Ecology)',
    fallbackPublishedAt: '2016-02-03',
    slug: 'oa-w2273028709-laland-2016'
  },
  {
    source_id: 'src-p902-dawkins-2004',
    openAlexId: 'W2172155812',
    expectedDoi: '10.1023/b:biph.0000036180.14904.96',
    fallbackTitle: 'Extended Phenotype - But Not Too Extended. A Reply to Laland, Turner and Jablonka',
    fallbackAuthors: 'Richard Dawkins (Biology and Philosophy)',
    fallbackPublishedAt: '2004-06-01',
    slug: 'oa-w2172155812-dawkins-2004'
  },
  {
    source_id: 'src-p902-scott-phillips-2014',
    openAlexId: 'W1714942291',
    expectedDoi: '10.1111/evo.12332',
    fallbackTitle: 'The niche construction perspective: A critical appraisal',
    fallbackAuthors: 'Thomas C. Scott-Phillips, Kevin N. Laland, David M. Shuker et al. (Evolution)',
    fallbackPublishedAt: '2014-01-26',
    slug: 'oa-w1714942291-scott-phillips-2014'
  },
  {
    source_id: 'src-p902-parvinen-2005',
    openAlexId: 'W4238470676',
    expectedDoi: '10.1007/s10441-005-2531-5',
    fallbackTitle: 'Evolutionary suicide',
    fallbackAuthors: 'Kalle Parvinen (Acta Biotheoretica)',
    fallbackPublishedAt: '2005-12-01',
    slug: 'oa-w4238470676-parvinen-2005'
  },
  {
    source_id: 'src-p902-rankin-2005',
    openAlexId: 'W2106288092',
    expectedDoi: '10.1111/j.1600-0706.2005.14541.x',
    fallbackTitle: 'The tragedy of the commons in evolutionary biology',
    fallbackAuthors: 'Daniel J. Rankin, Katja Bargum, Hanna Kokko (Trends in Ecology & Evolution / Oikos)',
    fallbackPublishedAt: '2005-11-16',
    slug: 'oa-w2106288092-rankin-2005'
  },
  // P2: Active Inference & Critics (9)
  {
    source_id: 'src-p902-friston-2010-action',
    openAlexId: 'W2130195834',
    expectedDoi: '10.1007/s00422-010-0364-z',
    fallbackTitle: 'Action and behavior: a free-energy formulation',
    fallbackAuthors: 'Karl Friston, Jean Daunizeau, James Kilner, Stefan J. Kiebel (Biological Cybernetics)',
    fallbackPublishedAt: '2010-02-11',
    slug: 'oa-w2130195834-friston-2010-action'
  },
  {
    source_id: 'src-p902-friston-2015',
    openAlexId: 'W2059320470',
    expectedDoi: '10.1080/17588928.2015.1020053',
    fallbackTitle: 'Active inference and epistemic value',
    fallbackAuthors: 'Karl Friston, Francesco Rigoli, Dimitri Ognibene et al. (Cognitive Neuroscience)',
    fallbackPublishedAt: '2015-03-13',
    slug: 'oa-w2059320470-friston-2015'
  },
  {
    source_id: 'src-p902-friston-2017',
    openAlexId: 'W2552810632',
    expectedDoi: '10.1162/neco_a_00912',
    fallbackTitle: 'Active Inference: A Process Theory',
    fallbackAuthors: 'Karl Friston, Thomas FitzGerald, Francesco Rigoli et al. (Neural Computation)',
    fallbackPublishedAt: '2016-11-21',
    slug: 'oa-w2552810632-friston-2017'
  },
  {
    source_id: 'src-p902-constant-2018',
    openAlexId: 'W2797051230',
    expectedDoi: '10.1098/rsif.2017.0685',
    fallbackTitle: 'A variational approach to niche construction',
    fallbackAuthors:
      'Axel Constant, Maxwell J. D. Ramstead, Samuel P. L. Veissiere et al. (Journal of the Royal Society Interface)',
    fallbackPublishedAt: '2018-04-11',
    slug: 'oa-w2797051230-constant-2018'
  },
  {
    source_id: 'src-p902-bruineberg-2018',
    openAlexId: 'W2884852581',
    expectedDoi: '10.1016/j.jtbi.2018.07.002',
    fallbackTitle: 'Free-energy minimization in joint agent-environment systems: A niche construction perspective',
    fallbackAuthors: 'Jelle Bruineberg, Erik Rietveld, Thomas Parr et al. (Journal of Theoretical Biology)',
    fallbackPublishedAt: '2018-07-27',
    slug: 'oa-w2884852581-bruineberg-2018'
  },
  {
    source_id: 'src-p902-da-costa-2020',
    openAlexId: 'W3001808890',
    expectedDoi: '10.1016/j.jmp.2020.102447',
    fallbackTitle: 'Active inference on discrete state-spaces: A synthesis',
    fallbackAuthors: 'Lancelot Da Costa, Thomas Parr, Noor Sajid et al. (Journal of Mathematical Psychology)',
    fallbackPublishedAt: '2020-11-05',
    slug: 'oa-w3001808890-da-costa-2020'
  },
  {
    source_id: 'src-p902-sun-firestone-2020',
    openAlexId: 'W3011152563',
    expectedDoi: '10.1016/j.tics.2020.02.006',
    fallbackTitle: 'The Dark Room Problem',
    fallbackAuthors: 'Zack Sun, Chaz Firestone (Trends in Cognitive Sciences)',
    fallbackPublishedAt: '2020-03-17',
    slug: 'oa-w3011152563-sun-firestone-2020'
  },
  {
    source_id: 'src-p902-biehl-2021',
    openAlexId: 'W3135899442',
    expectedDoi: '10.3390/e23030293',
    fallbackTitle: 'A Technical Critique of Some Parts of the Free Energy Principle',
    fallbackAuthors: 'Martin Biehl, Felix A. Pollock, Ryota Kanai (Entropy)',
    fallbackPublishedAt: '2021-02-27',
    slug: 'oa-w3135899442-biehl-2021'
  },
  {
    source_id: 'src-p902-aguilera-2022',
    openAlexId: 'W3164054634',
    expectedDoi: '10.1016/j.plrev.2021.11.001',
    fallbackTitle: 'How particular is the physics of the free energy principle?',
    fallbackAuthors:
      'Miguel Aguilera, Beren Millidge, Alexander Tschantz, Christopher L. Buckley (Physics of Life Reviews)',
    fallbackPublishedAt: '2021-11-22',
    slug: 'oa-w3164054634-aguilera-2022'
  },
  // P3: Performative Prediction & Power (9)
  {
    source_id: 'src-p902-perdomo-2020',
    openAlexId: 'W3034367601',
    expectedDoi: '10.48550/arxiv.2002.06673',
    fallbackTitle: 'Performative Prediction',
    fallbackAuthors: 'Juan C. Perdomo, Tijana Zrnic, Celestine Mendler-Dünner, Moritz Hardt (ICML 2020 / arXiv)',
    fallbackPublishedAt: '2020-11-21',
    slug: 'oa-w3034367601-perdomo-2020'
  },
  {
    source_id: 'src-p902-mendler-dunner-2020',
    openAlexId: 'W3035048992',
    expectedDoi: '10.48550/arxiv.2006.06887',
    fallbackTitle: 'Stochastic Optimization for Performative Prediction',
    fallbackAuthors: 'Celestine Mendler-Dünner, Juan C. Perdomo, Tijana Zrnic, Moritz Hardt (NeurIPS 2020 / arXiv)',
    fallbackPublishedAt: '2020-12-06',
    slug: 'oa-w3035048992-mendler-dunner-2020'
  },
  {
    source_id: 'src-p902-miller-2021',
    openAlexId: 'W3130512562',
    expectedDoi: '10.48550/arxiv.2102.08570',
    fallbackTitle: 'Outside the Echo Chamber: Optimizing the Performative Risk',
    fallbackAuthors: 'John P. Miller, Juan C. Perdomo, Tijana Zrnic (ICML 2021 / arXiv)',
    fallbackPublishedAt: '2021-07-01',
    slug: 'oa-w3130512562-miller-2021'
  },
  {
    source_id: 'src-p902-brown-2022',
    openAlexId: 'W3099382994',
    expectedDoi: '10.48550/arxiv.2011.03885',
    fallbackTitle: 'Performative Prediction in a Stateful World',
    fallbackAuthors: 'Gavin Brown, Shlomi Hod, Iden Kalemaj (AISTATS 2022 / arXiv)',
    fallbackPublishedAt: '2022-05-03',
    slug: 'oa-w3099382994-brown-2022'
  },
  {
    source_id: 'src-p902-hardt-2022-power',
    openAlexId: 'W7133193486',
    expectedDoi: '10.52202/068431-1669',
    fallbackTitle: 'Performative Power',
    fallbackAuthors: 'Moritz Hardt, Meena Jagadeesan, Celestine Mendler-Dünner (NeurIPS 2022)',
    fallbackPublishedAt: '2022-01-01',
    slug: 'oa-w7133193486-hardt-2022-power'
  },
  {
    source_id: 'src-p902-narang-2023',
    openAlexId: 'W4223571424',
    expectedDoi: '10.48550/arxiv.2201.03398',
    fallbackTitle: 'Multiplayer Performative Prediction: Learning in Decision-Dependent Games',
    fallbackAuthors: 'Adhyyan Narang, Evan Faulkner, Dmitriy Drusvyatskiy et al. (JMLR 2023 / arXiv)',
    fallbackPublishedAt: '2022-05-03',
    slug: 'oa-w4223571424-narang-2023'
  },
  {
    source_id: 'src-p902-hardt-2016',
    openAlexId: 'W2913525780',
    expectedDoi: '10.1145/2840728.2840730',
    fallbackTitle: 'Strategic Classification',
    fallbackAuthors: 'Moritz Hardt, Nimrod Megiddo, Christos Papadimitriou, Mary Wootters (ITCS 2016)',
    fallbackPublishedAt: '2016-01-14',
    slug: 'oa-w2913525780-hardt-2016'
  },
  {
    source_id: 'src-p902-ensign-2018',
    openAlexId: 'W2726816714',
    expectedDoi: '10.48550/arxiv.1706.09847',
    fallbackTitle: 'Runaway Feedback Loops in Predictive Policing',
    fallbackAuthors: 'Danielle Ensign, Sorelle A. Friedler, Scott Neville et al. (FAT* 2018 / arXiv)',
    fallbackPublishedAt: '2018-01-21',
    slug: 'oa-w2726816714-ensign-2018'
  },
  {
    source_id: 'src-p902-taori-hashimoto-2023',
    openAlexId: 'W4295123801',
    expectedDoi: '10.48550/arxiv.2209.03942',
    fallbackTitle: 'Data Feedback Loops: Model-driven Amplification of Dataset Biases',
    fallbackAuthors: 'Rohan Taori, Tatsunori Hashimoto (ICML 2023 / arXiv)',
    fallbackPublishedAt: '2023-07-03',
    slug: 'oa-w4295123801-taori-hashimoto-2023'
  },
  // P4: Intergenerational Cultural Imitation (11)
  {
    source_id: 'src-p902-rogers-1988',
    openAlexId: 'W2060442865',
    expectedDoi: '10.1525/aa.1988.90.4.02a00030',
    fallbackTitle: 'Does Biology Constrain Culture?',
    fallbackAuthors: 'Alan R. Rogers (American Anthropologist)',
    fallbackPublishedAt: '1988-12-01',
    slug: 'oa-w2060442865-rogers-1988'
  },
  {
    source_id: 'src-p902-boyd-richerson-1995',
    openAlexId: 'W1994392563',
    expectedDoi: '10.1016/0162-3095(94)00073-g',
    fallbackTitle: 'Why does culture increase human adaptability?',
    fallbackAuthors: 'Robert Boyd, Peter J. Richerson (Ethology and Sociobiology)',
    fallbackPublishedAt: '1995-03-01',
    slug: 'oa-w1994392563-boyd-richerson-1995'
  },
  {
    source_id: 'src-p902-henrich-boyd-1998',
    openAlexId: 'W2096334794',
    expectedDoi: '10.1016/s1090-5138(98)00018-x',
    fallbackTitle: 'The Evolution of Conformist Transmission and the Emergence of Between-Group Differences',
    fallbackAuthors: 'Joseph Henrich, Robert Boyd (Evolution and Human Behavior)',
    fallbackPublishedAt: '1998-07-01',
    slug: 'oa-w2096334794-henrich-boyd-1998'
  },
  {
    source_id: 'src-p902-henrich-gil-white-2001',
    openAlexId: 'W2091416687',
    expectedDoi: '10.1016/s1090-5138(00)00071-4',
    fallbackTitle:
      'The evolution of prestige: freely conferred deference as a mechanism for enhancing the benefits of cultural transmission',
    fallbackAuthors: 'Joseph Henrich, Francisco J. Gil-White (Evolution and Human Behavior)',
    fallbackPublishedAt: '2001-05-01',
    slug: 'oa-w2091416687-henrich-gil-white-2001'
  },
  {
    source_id: 'src-p902-laland-2004',
    openAlexId: 'W2103702476',
    expectedDoi: '10.3758/bf03196002',
    fallbackTitle: 'Social learning strategies',
    fallbackAuthors: 'Kevin N. Laland (Learning & Behavior)',
    fallbackPublishedAt: '2004-02-01',
    slug: 'oa-w2103702476-laland-2004'
  },
  {
    source_id: 'src-p902-enquist-2007',
    openAlexId: 'W2164750797',
    expectedDoi: '10.1525/aa.2007.109.4.727',
    fallbackTitle: "Critical Social Learning: A Solution to Rogers's Paradox of Nonadaptive Culture",
    fallbackAuthors: 'Magnus Enquist, Kimmo Eriksson, Stefano Ghirlanda (American Anthropologist)',
    fallbackPublishedAt: '2007-12-01',
    slug: 'oa-w2164750797-enquist-2007'
  },
  {
    source_id: 'src-p902-whitehead-richerson-2009',
    openAlexId: 'W2049805009',
    expectedDoi: '10.1016/j.evolhumbehav.2009.02.003',
    fallbackTitle:
      'The evolution of conformist social learning can cause population collapse in realistically variable environments',
    fallbackAuthors: 'Hal Whitehead, Peter J. Richerson (Evolution and Human Behavior)',
    fallbackPublishedAt: '2009-04-22',
    slug: 'oa-w2049805009-whitehead-richerson-2009'
  },
  {
    source_id: 'src-p902-rendell-2010',
    openAlexId: 'W2038900621',
    expectedDoi: '10.1126/science.1184719',
    fallbackTitle: 'Why Copy Others? Insights from the Social Learning Strategies Tournament',
    fallbackAuthors: 'Luke Rendell, Robert Boyd, Daniel Cownden et al. (Science)',
    fallbackPublishedAt: '2010-04-08',
    slug: 'oa-w2038900621-rendell-2010'
  },
  {
    source_id: 'src-p902-muthukrishna-2016',
    openAlexId: 'W766367187',
    expectedDoi: '10.1016/j.evolhumbehav.2015.05.004',
    fallbackTitle:
      'When do we conform? A cross-cultural and experimental investigation of the social learning strategies underlying conformist transmission',
    fallbackAuthors: 'Michael Muthukrishna, Thomas J. H. Morgan, Joseph Henrich (Evolution and Human Behavior)',
    fallbackPublishedAt: '2015-05-30',
    slug: 'oa-w766367187-muthukrishna-2016'
  },
  {
    source_id: 'src-p902-kendal-2018',
    openAlexId: 'W2797686506',
    expectedDoi: '10.1016/j.tics.2018.04.003',
    fallbackTitle: 'Social Learning Strategies: Bridge-Building between Fields',
    fallbackAuthors: 'Rachel L. Kendal, Neeltje J. Boogert, Luke Rendell et al. (Trends in Cognitive Sciences)',
    fallbackPublishedAt: '2018-05-11',
    slug: 'oa-w2797686506-kendal-2018'
  },
  {
    source_id: 'src-p902-mesoudi-thornton-2018',
    openAlexId: 'W2808453012',
    expectedDoi: '10.1098/rspb.2018.0712',
    fallbackTitle: 'What is cumulative cultural evolution?',
    fallbackAuthors: 'Alex Mesoudi, Alex Thornton (Proceedings of the Royal Society B)',
    fallbackPublishedAt: '2018-06-13',
    slug: 'oa-w2808453012-mesoudi-thornton-2018'
  },
  // P5: Reflexivity, Lock-In & Eco-Evo Dynamics (10)
  {
    source_id: 'src-p902-merton-1948',
    openAlexId: 'W4254006061',
    expectedDoi: '10.2307/4609267',
    fallbackTitle: 'The Self-Fulfilling Prophecy',
    fallbackAuthors: 'Robert K. Merton (The Antioch Review)',
    fallbackPublishedAt: '1948-01-01',
    slug: 'oa-w4254006061-merton-1948'
  },
  {
    source_id: 'src-p902-lucas-1976',
    openAlexId: 'W2070720254',
    expectedDoi: '10.1016/s0167-2231(76)80003-6',
    fallbackTitle: 'Econometric policy evaluation: A critique',
    fallbackAuthors: 'Robert E. Lucas Jr. (Carnegie-Rochester Conference Series on Public Policy)',
    fallbackPublishedAt: '1976-01-01',
    slug: 'oa-w2070720254-lucas-1976'
  },
  {
    source_id: 'src-p902-campbell-1979',
    openAlexId: 'W2151557482',
    expectedDoi: '10.1016/0149-7189(79)90048-x',
    fallbackTitle: 'Assessing the impact of planned social change',
    fallbackAuthors: 'Donald T. Campbell (Evaluation and Program Planning)',
    fallbackPublishedAt: '1979-01-01',
    slug: 'oa-w2151557482-campbell-1979'
  },
  {
    source_id: 'src-p902-dimaggio-powell-1983',
    openAlexId: 'W3123282572',
    expectedDoi: '10.2307/2095101',
    fallbackTitle:
      'The Iron Cage Revisited: Institutional Isomorphism and Collective Rationality in Organizational Fields',
    fallbackAuthors: 'Paul J. DiMaggio, Walter W. Powell (American Sociological Review)',
    fallbackPublishedAt: '1983-04-01',
    slug: 'oa-w3123282572-dimaggio-powell-1983'
  },
  {
    source_id: 'src-p902-liebowitz-margolis-1995',
    openAlexId: 'W3124694287',
    expectedDoi: '10.1093/oxfordjournals.jleo.a036867',
    fallbackTitle: 'Path Dependence, Lock-In, and History',
    fallbackAuthors: 'S. J. Liebowitz, Stephen E. Margolis (Journal of Law, Economics, and Organization)',
    fallbackPublishedAt: '1995-04-01',
    slug: 'oa-w3124694287-liebowitz-margolis-1995'
  },
  {
    source_id: 'src-p902-pierson-2000',
    openAlexId: 'W2147111138',
    expectedDoi: '10.2307/2586011',
    fallbackTitle: 'Increasing Returns, Path Dependence, and the Study of Politics',
    fallbackAuthors: 'Paul Pierson (American Political Science Review)',
    fallbackPublishedAt: '2000-06-01',
    slug: 'oa-w2147111138-pierson-2000'
  },
  {
    source_id: 'src-p902-mackenzie-millo-2003',
    openAlexId: 'W3121178381',
    expectedDoi: '10.1086/374404',
    fallbackTitle:
      'Constructing a Market, Performing Theory: The Historical Sociology of a Financial Derivatives Exchange',
    fallbackAuthors: 'Donald MacKenzie, Yuval Millo (American Journal of Sociology)',
    fallbackPublishedAt: '2003-07-01',
    slug: 'oa-w3121178381-mackenzie-millo-2003'
  },
  {
    source_id: 'src-p902-page-2006',
    openAlexId: 'W4243557303',
    expectedDoi: '10.1561/100.00000006',
    fallbackTitle: 'Path Dependence',
    fallbackAuthors: 'Scott E. Page (Quarterly Journal of Political Science)',
    fallbackPublishedAt: '2006-01-15',
    slug: 'oa-w4243557303-page-2006'
  },
  {
    source_id: 'src-p902-weitz-2016',
    openAlexId: 'W2549525793',
    expectedDoi: '10.1073/pnas.1604096113',
    fallbackTitle: 'An oscillating tragedy of the commons in replicator dynamics with game-environment feedback',
    fallbackAuthors: 'Joshua S. Weitz, Ceyhun Eksin, Keith Paarporn et al. (PNAS)',
    fallbackPublishedAt: '2016-11-08',
    slug: 'oa-w2549525793-weitz-2016'
  },
  {
    source_id: 'src-p902-tilman-2020',
    openAlexId: 'W3006462484',
    expectedDoi: '10.1038/s41467-020-14531-6',
    fallbackTitle: 'Evolutionary games with environmental feedbacks',
    fallbackAuthors: 'Andrew R. Tilman, Joshua B. Plotkin, Erol Akçay (Nature Communications)',
    fallbackPublishedAt: '2020-02-14',
    slug: 'oa-w3006462484-tilman-2020'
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
 * and a historical >= 1900-01-01 publication-date floor (preserving seminal 1948-2023 papers).
 */
export const parseOpenAlexNicheFrameworkWork = (
  spec: EvolutionaryNicheFrameworkSourceSpec,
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

const fetchOpenAlexNicheFrameworkSource = async (
  ctx: SyncContext,
  spec: EvolutionaryNicheFrameworkSourceSpec
): Promise<PrimarySource> => {
  const url = `https://api.openalex.org/works/${spec.openAlexId}`
  try {
    const res = await ctx.http.fetch({
      providerId: EVOLUTIONARY_NICHE_FRAMEWORK_CACHE_KEY,
      url,
      slug: spec.slug,
      extension: 'json',
      headers: {
        'User-Agent': EVOLUTIONARY_NICHE_FRAMEWORK_USER_AGENT,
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
    return parseOpenAlexNicheFrameworkWork(spec, res.text(), res.fetchedAt, res.sha256)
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
 * Builds zero-auth Ring 3D P9.02 Adapter #65 fetching 48 DOI-verified OpenAlex CC0 works
 * formalizing Performative Niche Construction, Active Inference, Performative Prediction & Power,
 * Intergenerational Cultural Imitation, and Reflexivity / Lock-In / Eco-Evolutionary Dynamics.
 */
export const buildEvolutionaryNicheFrameworkAdapter = (): SyncAdapter => ({
  id: 'evolutionary-niche-framework',
  providerId: EVOLUTIONARY_NICHE_FRAMEWORK_PROVIDER_ID,
  description:
    'P9.02 Performative Niche Construction, Active Inference & Intergenerational Policy Inheritance corpus (48 live DOI-verified OpenAlex CC0 papers, 1948-2023)',
  ring: '3D',
  paperId: 'paper_9',
  requiredEnvVars: [],
  run: async (ctx: SyncContext) => {
    const sources: PrimarySource[] = []
    for (const spec of EVOLUTIONARY_NICHE_FRAMEWORK_SOURCE_SPECS) {
      sources.push(await fetchOpenAlexNicheFrameworkSource(ctx, spec))
    }

    ctx.prisma.recordIdentified(sources.length)
    ctx.prisma.recordScreened(sources.length)
    ctx.prisma.recordIncluded(sources.length)

    return {
      tables: {
        sources
      },
      databasesQueried: ['openalex', EVOLUTIONARY_NICHE_FRAMEWORK_PROVIDER_ID],
      searchQueryExact: `evolutionary-niche-framework: ${sources.length} OpenAlex CC0 metadata_only works (1948-2023) on niche construction, active inference, performative prediction, cultural imitation, and eco-evolutionary feedbacks (Ring 3D P9.02)`
    }
  }
})

export const evolutionaryNicheFrameworkAdapter: SyncAdapter = buildEvolutionaryNicheFrameworkAdapter()
