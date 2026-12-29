import type { HumanAiBandwidthBenchmark, PrimarySource } from '@ai-research/schema'
import { CacheMissError, HttpFetchError } from '../http-cache.ts'
import type { SyncAdapter, SyncContext } from '../index.ts'
import { computeVelocityFromOpenAlex } from './ring1b-cards.ts'

export const COGNITION_PROSTHETICS_USER_AGENT = 'ai-research/0.8 (mailto:research@example.org)'
export const COGNITION_PROSTHETICS_PROVIDER_ID = 'cognition-prosthetics-sources'
export const COGNITION_PROSTHETICS_CACHE_KEY = 'cognition-prosthetics'
const FALLBACK_BLOCKED_CAPTURED_AT = '2026-12-29T00:00:00Z'
const HISTORICAL_DATE_FLOOR = '1900-01-01'

/**
 * Epistemic quality-control quarantine list:
 * - kosmyna-2025 / kosmyna-comment-2026: non-peer-reviewed preprint (n=54/n=18) + formal critique (arXiv:2601.00856)
 * - gerlich-eoc-2026: official Societies Expression of Concern (2026-12-21, 10.3390/soc16120475)
 * - wang-fan-retraction-2026: official HSSC Retraction Note (2026-04-22, 10.1057/s41599-026-07310-z)
 * Cataloged in sources.jsonl and Finding #92 for transparency; mechanically banned from human_ai_bandwidth by Pass 4bh.
 */
export const QUARANTINED_P804_SOURCE_IDS = [
  'src-p804-kosmyna-2025',
  'src-p804-kosmyna-comment-2026',
  'src-p804-gerlich-eoc-2026',
  'src-p804-wang-fan-retraction-2026'
] as const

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

export interface CognitionProstheticsSourceSpec {
  readonly source_id: string
  readonly openAlexId: string
  readonly expectedDoi: string
  readonly fallbackTitle: string
  readonly fallbackAuthors: string
  readonly fallbackPublishedAt: string
  readonly slug: string
}

/**
 * 48 live-verified, DOI-locked OpenAlex CC0 work records (1983-2026) backing P8.04:
 * Extended Mind & offloading theory (8), automation bias & complementarity (10),
 * metacognition, retrieval effort & collective homogenization (6), GenAI RCTs & clinical deskilling (10),
 * reading/note-taking media & replications (6), Ironies of Automation / Shadow Learning / online labor (4),
 * and quarantined EoC / Retraction / Preprint-critique audit records (4).
 * Verified upstream DOI traps avoided:
 * - 10.1287/isre.2021.1018 (wrong auction paper vs. Fügener et al. 2021 MISQ 10.25300/misq/2021/16553)
 * - W7126424358 (blog commentary vs. primary Shen & Tamkin 2026 W7124228484 arXiv:2601.20245)
 * - W4413342787 (Bastani correction notice vs. main W4411627694 10.1073/pnas.2422633122)
 */
export const COGNITION_PROSTHETICS_SOURCE_SPECS: readonly CognitionProstheticsSourceSpec[] = [
  {
    source_id: 'src-p804-clark-chalmers-1998',
    openAlexId: 'W393180982',
    expectedDoi: '10.1093/analys/58.1.7',
    fallbackTitle: 'The Extended Mind',
    fallbackAuthors: 'Andy Clark, David John Chalmers (Analysis)',
    fallbackPublishedAt: '1998-01-01',
    slug: 'oa-w393180982-clark-chalmers-1998'
  },
  {
    source_id: 'src-p804-wegner-1987',
    openAlexId: 'W2049890080',
    expectedDoi: '10.1007/978-1-4612-4634-3_9',
    fallbackTitle: 'Transactive Memory: A Contemporary Analysis of the Group Mind',
    fallbackAuthors: 'Daniel M. Wegner (Springer eBooks)',
    fallbackPublishedAt: '1987-01-01',
    slug: 'oa-w2049890080-wegner-1987'
  },
  {
    source_id: 'src-p804-risko-gilbert-2016',
    openAlexId: 'W4243906228',
    expectedDoi: '10.1016/j.tics.2016.07.002',
    fallbackTitle: 'Cognitive Offloading',
    fallbackAuthors: 'Evan F. Risko, Sam J. Gilbert (Trends in Cognitive Sciences)',
    fallbackPublishedAt: '2016-08-16',
    slug: 'oa-w4243906228-risko-gilbert-2016'
  },
  {
    source_id: 'src-p804-sparrow-2011',
    openAlexId: 'W1964596829',
    expectedDoi: '10.1126/science.1207745',
    fallbackTitle: 'Google Effects on Memory: Cognitive Consequences of Having Information at Our Fingertips',
    fallbackAuthors: 'Betsy Sparrow, Jenny Liu, Daniel M. Wegner (Science)',
    fallbackPublishedAt: '2011-07-14',
    slug: 'oa-w1964596829-sparrow-2011'
  },
  {
    source_id: 'src-p804-camerer-2018',
    openAlexId: 'W2886512263',
    expectedDoi: '10.1038/s41562-018-0399-z',
    fallbackTitle:
      'Evaluating the replicability of social science experiments in Nature and Science between 2010 and 2015',
    fallbackAuthors: 'Colin F. Camerer, Anna Dreber, Felix Holzmeister et al. (Nature Human Behaviour)',
    fallbackPublishedAt: '2018-08-27',
    slug: 'oa-w2886512263-camerer-2018'
  },
  {
    source_id: 'src-p804-ward-2021',
    openAlexId: 'W3207200409',
    expectedDoi: '10.1073/pnas.2105061118',
    fallbackTitle: 'People mistake the internet’s knowledge for their own',
    fallbackAuthors: 'Adrian F. Ward (PNAS)',
    fallbackPublishedAt: '2021-10-22',
    slug: 'oa-w3207200409-ward-2021'
  },
  {
    source_id: 'src-p804-dahmani-bohbot-2020',
    openAlexId: 'W3015865106',
    expectedDoi: '10.1038/s41598-020-62877-0',
    fallbackTitle: 'Habitual use of GPS negatively impacts spatial memory during self-guided navigation',
    fallbackAuthors: 'Louisa Dahmani, Véronique D. Bohbot (Scientific Reports)',
    fallbackPublishedAt: '2020-04-14',
    slug: 'oa-w3015865106-dahmani-bohbot-2020'
  },
  {
    source_id: 'src-p804-grinschgl-2021',
    openAlexId: 'W3138692432',
    expectedDoi: '10.1177/17470218211008060',
    fallbackTitle: 'Consequences of cognitive offloading: Boosting performance but diminishing memory',
    fallbackAuthors: 'Sandra Grinschgl, Frank Papenmeier, Hauke S. Meyerhoff (QJEP)',
    fallbackPublishedAt: '2021-04-04',
    slug: 'oa-w3138692432-grinschgl-2021'
  },
  {
    source_id: 'src-p804-parasuraman-riley-1997',
    openAlexId: 'W2063052894',
    expectedDoi: '10.1518/001872097778543886',
    fallbackTitle: 'Humans and Automation: Use, Misuse, Disuse, Abuse',
    fallbackAuthors: 'Raja Parasuraman, Victor A. Riley (Human Factors)',
    fallbackPublishedAt: '1997-06-01',
    slug: 'oa-w2063052894-parasuraman-riley-1997'
  },
  {
    source_id: 'src-p804-skitka-1999',
    openAlexId: 'W2081011876',
    expectedDoi: '10.1006/ijhc.1999.0252',
    fallbackTitle: 'Does automation bias decision-making?',
    fallbackAuthors: 'Linda J. Skitka, Kathleen L. Mosier, Mark D. Burdick (IJHCS)',
    fallbackPublishedAt: '1999-11-01',
    slug: 'oa-w2081011876-skitka-1999'
  },
  {
    source_id: 'src-p804-parasuraman-manzey-2010',
    openAlexId: 'W1979004942',
    expectedDoi: '10.1177/0018720810376055',
    fallbackTitle: 'Complacency and Bias in Human Use of Automation: An Attentional Integration',
    fallbackAuthors: 'Raja Parasuraman, Dietrich Manzey (Human Factors)',
    fallbackPublishedAt: '2010-06-01',
    slug: 'oa-w1979004942-parasuraman-manzey-2010'
  },
  {
    source_id: 'src-p804-goddard-2012',
    openAlexId: 'W2281090488',
    expectedDoi: '10.1136/amiajnl-2011-000089',
    fallbackTitle: 'Automation bias: a systematic review of frequency, effect mediators, and mitigators',
    fallbackAuthors: 'Kate Goddard, Abdul Roudsari, Jeremy C Wyatt (JAMIA)',
    fallbackPublishedAt: '2012-01-01',
    slug: 'oa-w2281090488-goddard-2012'
  },
  {
    source_id: 'src-p804-gaube-2021',
    openAlexId: 'W3130937151',
    expectedDoi: '10.1038/s41746-021-00385-9',
    fallbackTitle: 'Do as AI say: susceptibility in deployment of clinical decision-aids',
    fallbackAuthors: 'Susanne Gaube, Harini Suresh, Martina Raue et al. (npj Digital Medicine)',
    fallbackPublishedAt: '2021-02-19',
    slug: 'oa-w3130937151-gaube-2021'
  },
  {
    source_id: 'src-p804-bucinca-2021',
    openAlexId: 'W3159250634',
    expectedDoi: '10.1145/3449287',
    fallbackTitle:
      'To Trust or to Think: Cognitive Forcing Functions Can Reduce Overreliance on AI in AI-assisted Decision-making',
    fallbackAuthors: 'Zana Buçinca, Maja Barbara Malaya, Krzysztof Z. Gajos (PACMHCI)',
    fallbackPublishedAt: '2021-04-13',
    slug: 'oa-w3159250634-bucinca-2021'
  },
  {
    source_id: 'src-p804-vasconcelos-2023',
    openAlexId: 'W4366003124',
    expectedDoi: '10.1145/3579605',
    fallbackTitle: 'Explanations Can Reduce Overreliance on AI Systems During Decision-Making',
    fallbackAuthors: 'Helena Vasconcelos, Matthew Jörke, Madeleine Grunde-McLaughlin et al. (PACMHCI)',
    fallbackPublishedAt: '2023-04-14',
    slug: 'oa-w4366003124-vasconcelos-2023'
  },
  {
    source_id: 'src-p804-jabbour-2023',
    openAlexId: 'W4389947931',
    expectedDoi: '10.1001/jama.2023.22295',
    fallbackTitle:
      'Measuring the Impact of AI in the Diagnosis of Hospitalized Patients: A Randomized Clinical Vignette Survey Study',
    fallbackAuthors: 'Sarah Jabbour, David F. Fouhey, Stephanie D. Shepard et al. (JAMA)',
    fallbackPublishedAt: '2023-12-19',
    slug: 'oa-w4389947931-jabbour-2023'
  },
  {
    source_id: 'src-p804-vaccaro-2024',
    openAlexId: 'W4403839497',
    expectedDoi: '10.1038/s41562-024-02024-1',
    fallbackTitle: 'When combinations of humans and AI are useful: A systematic review and meta-analysis',
    fallbackAuthors: 'Michelle Vaccaro, Abdullah Almaatouq, Thomas W. Malone (Nature Human Behaviour)',
    fallbackPublishedAt: '2024-10-28',
    slug: 'oa-w4403839497-vaccaro-2024'
  },
  {
    source_id: 'src-p804-sharma-2024',
    openAlexId: 'W4387892136',
    expectedDoi: '10.48550/arxiv.2310.13548',
    fallbackTitle: 'Towards Understanding Sycophancy in Language Models',
    fallbackAuthors: 'Mrinank Sharma, Meg Tong, Tomasz Korbak et al. (ICLR)',
    fallbackPublishedAt: '2024-05-31',
    slug: 'oa-w4387892136-sharma-2024'
  },
  {
    source_id: 'src-p804-kruger-dunning-1999',
    openAlexId: 'W2146006411',
    expectedDoi: '10.1037/0022-3514.77.6.1121',
    fallbackTitle:
      "Unskilled and unaware of it: How difficulties in recognizing one's own incompetence lead to inflated self-assessments.",
    fallbackAuthors: 'Justin Kruger, David Alan Dunning (JPSP)',
    fallbackPublishedAt: '1999-12-01',
    slug: 'oa-w2146006411-kruger-dunning-1999'
  },
  {
    source_id: 'src-p804-roediger-karpicke-2006',
    openAlexId: 'W2163569782',
    expectedDoi: '10.1111/j.1467-9280.2006.01693.x',
    fallbackTitle: 'Test-Enhanced Learning: Taking Memory Tests Improves Long-Term Retention',
    fallbackAuthors: 'Henry Lederer Roediger III, Jeffrey D. Karpicke (Psychological Science)',
    fallbackPublishedAt: '2006-03-01',
    slug: 'oa-w2163569782-roediger-karpicke-2006'
  },
  {
    source_id: 'src-p804-pyc-rawson-2009',
    openAlexId: 'W2168292591',
    expectedDoi: '10.1016/j.jml.2009.01.004',
    fallbackTitle:
      'Testing the retrieval effort hypothesis: Does greater difficulty correctly recalling information lead to higher levels of memory?',
    fallbackAuthors: 'Mary A. Pyc, Katherine A. Rawson (Journal of Memory and Language)',
    fallbackPublishedAt: '2009-02-28',
    slug: 'oa-w2168292591-pyc-rawson-2009'
  },
  {
    source_id: 'src-p804-fugener-2021',
    openAlexId: 'W3201195645',
    expectedDoi: '10.25300/misq/2021/16553',
    fallbackTitle: 'Will Humans-in-the-Loop Become Borgs? Merits and Pitfalls of Working with AI',
    fallbackAuthors: 'Andreas Fügener, Jörn Grahl, Alok Kumar Gupta et al. (MIS Quarterly)',
    fallbackPublishedAt: '2021-09-01',
    slug: 'oa-w3201195645-fugener-2021'
  },
  {
    source_id: 'src-p804-doshi-hauser-2024',
    openAlexId: 'W4400578758',
    expectedDoi: '10.1126/sciadv.adn5290',
    fallbackTitle: 'Generative AI enhances individual creativity but reduces the collective diversity of novel content',
    fallbackAuthors: 'Anil Rajnikant Doshi, Oliver P. Hauser (Science Advances)',
    fallbackPublishedAt: '2024-07-12',
    slug: 'oa-w4400578758-doshi-hauser-2024'
  },
  {
    source_id: 'src-p804-anderson-2024',
    openAlexId: 'W4391556516',
    expectedDoi: '10.1145/3635636.3656204',
    fallbackTitle: 'Homogenization Effects of Large Language Models on Human Creative Ideation',
    fallbackAuthors: 'Barrett R. Anderson, Jash Hemant Shah, Max Kreminski (Creativity and Cognition)',
    fallbackPublishedAt: '2024-06-23',
    slug: 'oa-w4391556516-anderson-2024'
  },
  {
    source_id: 'src-p804-lee-2025-chi',
    openAlexId: 'W4409885395',
    expectedDoi: '10.1145/3706598.3713778',
    fallbackTitle:
      'The Impact of Generative AI on Critical Thinking: Self-Reported Reductions in Cognitive Effort and Confidence Effects From a Survey of Knowledge Workers',
    fallbackAuthors: 'Hao-Ping Lee, Advait Sarkar, Lev Tankelevitch et al. (CHI)',
    fallbackPublishedAt: '2025-04-25',
    slug: 'oa-w4409885395-lee-2025-chi'
  },
  {
    source_id: 'src-p804-fernandes-2025',
    openAlexId: 'W4415002361',
    expectedDoi: '10.1016/j.chb.2025.108779',
    fallbackTitle: 'AI makes you smarter but none the wiser: The disconnect between performance and metacognition',
    fallbackAuthors: 'Daniela Fernandes, Steeven Villa, Salla Nicholls et al. (Computers in Human Behavior)',
    fallbackPublishedAt: '2025-10-09',
    slug: 'oa-w4415002361-fernandes-2025'
  },
  {
    source_id: 'src-p804-kazemitabaar-2023',
    openAlexId: 'W4321162272',
    expectedDoi: '10.1145/3544548.3580919',
    fallbackTitle:
      'Studying the effect of AI Code Generators on Supporting Novice Learners in Introductory Programming',
    fallbackAuthors: 'Majeed Kazemitabaar, Justin Chow, Carl Ka To et al. (CHI)',
    fallbackPublishedAt: '2023-04-19',
    slug: 'oa-w4321162272-kazemitabaar-2023'
  },
  {
    source_id: 'src-p804-prather-2024',
    openAlexId: 'W4401379837',
    expectedDoi: '10.1145/3632620.3671116',
    fallbackTitle: 'The Widening Gap: The Benefits and Harms of Generative AI for Novice Programmers',
    fallbackAuthors: 'James E. Prather, Brent N. Reeves, Juho Leinonen et al. (ICER)',
    fallbackPublishedAt: '2024-08-12',
    slug: 'oa-w4401379837-prather-2024'
  },
  {
    source_id: 'src-p804-fan-2025',
    openAlexId: 'W4405211386',
    expectedDoi: '10.1111/bjet.13544',
    fallbackTitle:
      'Beware of metacognitive laziness: Effects of generative artificial intelligence on learning motivation, processes, and performance',
    fallbackAuthors: 'Yizhou Fan, Luzhen Tang, Huixiao Le et al. (BJET)',
    fallbackPublishedAt: '2024-12-10',
    slug: 'oa-w4405211386-fan-2025'
  },
  {
    source_id: 'src-p804-kestin-2025',
    openAlexId: 'W4411505840',
    expectedDoi: '10.1038/s41598-025-97652-6',
    fallbackTitle:
      'AI tutoring outperforms in-class active learning: an RCT introducing a novel research-based design in an authentic educational setting',
    fallbackAuthors: 'Greg Kestin, Kelly Miller, Anna Klales et al. (Scientific Reports)',
    fallbackPublishedAt: '2025-06-03',
    slug: 'oa-w4411505840-kestin-2025'
  },
  {
    source_id: 'src-p804-bastani-2025',
    openAlexId: 'W4411627694',
    expectedDoi: '10.1073/pnas.2422633122',
    fallbackTitle: 'Generative AI without guardrails can harm learning: Evidence from high school mathematics',
    fallbackAuthors: 'Hamsa Bastani, Osbert Bastani, Alp Sungu et al. (PNAS)',
    fallbackPublishedAt: '2025-06-25',
    slug: 'oa-w4411627694-bastani-2025'
  },
  {
    source_id: 'src-p804-budzyn-2025',
    openAlexId: 'W4413186556',
    expectedDoi: '10.1016/s2468-1253(25)00133-5',
    fallbackTitle:
      'Endoscopist deskilling risk after exposure to artificial intelligence in colonoscopy: a multicentre, observational study',
    fallbackAuthors: 'Krzysztof Budzyń, Marcin Romańczyk, Diana Kitala et al. (Lancet Gastro Hepatol)',
    fallbackPublishedAt: '2025-08-12',
    slug: 'oa-w4413186556-budzyn-2025'
  },
  {
    source_id: 'src-p804-shen-tamkin-2026',
    openAlexId: 'W7124228484',
    expectedDoi: '10.48550/arxiv.2601.20245',
    fallbackTitle: 'How AI Impacts Skill Formation',
    fallbackAuthors: 'Judy Hanwen Shen, Alex Tamkin (arXiv)',
    fallbackPublishedAt: '2026-01-28',
    slug: 'oa-w7124228484-shen-tamkin-2026'
  },
  {
    source_id: 'src-p804-becker-metr-2025',
    openAlexId: 'W4414690271',
    expectedDoi: '10.48550/arxiv.2507.09089',
    fallbackTitle: 'Measuring the Impact of Early-2025 AI on Experienced Open-Source Developer Productivity',
    fallbackAuthors: 'Joel Becker, Nate Rush, Elizabeth A. Barnes et al. (arXiv)',
    fallbackPublishedAt: '2025-07-12',
    slug: 'oa-w4414690271-becker-metr-2025'
  },
  {
    source_id: 'src-p804-mangen-2013',
    openAlexId: 'W2099907817',
    expectedDoi: '10.1016/j.ijer.2012.12.002',
    fallbackTitle: 'Reading linear texts on paper versus computer screen: Effects on reading comprehension',
    fallbackAuthors: 'Anne Mangen, Bente Rigmor Walgermo, Kolbjørn Brønnick (IJER)',
    fallbackPublishedAt: '2013-01-01',
    slug: 'oa-w2099907817-mangen-2013'
  },
  {
    source_id: 'src-p804-mueller-oppenheimer-2014',
    openAlexId: 'W2095632701',
    expectedDoi: '10.1177/0956797614524581',
    fallbackTitle: 'The Pen Is Mightier Than the Keyboard: Advantages of Longhand Over Laptop Note Taking',
    fallbackAuthors: 'Pam A. Mueller, Daniel M. Oppenheimer (Psychological Science)',
    fallbackPublishedAt: '2014-04-23',
    slug: 'oa-w2095632701-mueller-oppenheimer-2014'
  },
  {
    source_id: 'src-p804-delgado-2018',
    openAlexId: 'W2891420747',
    expectedDoi: '10.1016/j.edurev.2018.09.003',
    fallbackTitle:
      "Don't throw away your printed books: A meta-analysis on the effects of reading media on reading comprehension",
    fallbackAuthors: 'Pablo Delgado, Cristina Vargas, Rakefet Ackerman et al. (EdResRev)',
    fallbackPublishedAt: '2018-09-15',
    slug: 'oa-w2891420747-delgado-2018'
  },
  {
    source_id: 'src-p804-clinton-2019',
    openAlexId: 'W2909700022',
    expectedDoi: '10.1111/1467-9817.12269',
    fallbackTitle: 'Reading from paper compared to screens: A systematic review and meta-analysis',
    fallbackAuthors: 'Virginia Clinton-Lisell (JRR)',
    fallbackPublishedAt: '2019-01-13',
    slug: 'oa-w2909700022-clinton-2019'
  },
  {
    source_id: 'src-p804-urry-2021',
    openAlexId: 'W3129046511',
    expectedDoi: '10.1177/0956797620965541',
    fallbackTitle:
      'Don’t Ditch the Laptop Just Yet: A Direct Replication of Mueller and Oppenheimer’s (2014) Study 1 Plus Mini Meta-Analyses Across Similar Studies',
    fallbackAuthors: 'Heather L. Urry, Chelsea S. Crittle, Victoria A. Floerke et al. (Psychological Science)',
    fallbackPublishedAt: '2021-02-04',
    slug: 'oa-w3129046511-urry-2021'
  },
  {
    source_id: 'src-p804-firth-2019',
    openAlexId: 'W2944285188',
    expectedDoi: '10.1002/wps.20617',
    fallbackTitle: 'The “online brain”: how the Internet may be changing our cognition',
    fallbackAuthors: 'Joseph Firth, John Blake Torous, Brendon Stubbs et al. (World Psychiatry)',
    fallbackPublishedAt: '2019-05-06',
    slug: 'oa-w2944285188-firth-2019'
  },
  {
    source_id: 'src-p804-bainbridge-1983',
    openAlexId: 'W2008653298',
    expectedDoi: '10.1016/0005-1098(83)90046-8',
    fallbackTitle: 'Ironies of automation',
    fallbackAuthors: 'Lisanne Bainbridge (Automatica)',
    fallbackPublishedAt: '1983-11-01',
    slug: 'oa-w2008653298-bainbridge-1983'
  },
  {
    source_id: 'src-p804-endsley-1995',
    openAlexId: 'W2146948159',
    expectedDoi: '10.1518/001872095779049543',
    fallbackTitle: 'Toward a Theory of Situation Awareness in Dynamic Systems',
    fallbackAuthors: 'Mica Robertson Endsley (Human Factors)',
    fallbackPublishedAt: '1995-03-01',
    slug: 'oa-w2146948159-endsley-1995'
  },
  {
    source_id: 'src-p804-beane-2019',
    openAlexId: 'W2783431373',
    expectedDoi: '10.1177/0001839217751692',
    fallbackTitle: 'Shadow Learning: Building Robotic Surgical Skill When Approved Means Fail',
    fallbackAuthors: 'Matt Beane (ASQ)',
    fallbackPublishedAt: '2018-01-09',
    slug: 'oa-w2783431373-beane-2019'
  },
  {
    source_id: 'src-p804-hui-reshef-zhou-2024',
    openAlexId: 'W4402758071',
    expectedDoi: '10.1287/orsc.2023.18441',
    fallbackTitle:
      'The Short-Term Effects of Generative Artificial Intelligence on Employment: Evidence from an Online Labor Market',
    fallbackAuthors: 'Xiang Hui, Oren Reshef, Luofeng Zhou (Organization Science)',
    fallbackPublishedAt: '2024-09-24',
    slug: 'oa-w4402758071-hui-reshef-zhou-2024'
  },
  {
    source_id: 'src-p804-kosmyna-2025',
    openAlexId: 'W4417258000',
    expectedDoi: '10.48550/arxiv.2506.08872',
    fallbackTitle:
      'Your Brain on ChatGPT: Accumulation of Cognitive Debt when Using an AI Assistant for Essay Writing Task',
    fallbackAuthors: 'Nataliya Kosmyna, Eugene Hauptmann, Ye Yuan et al. (arXiv)',
    fallbackPublishedAt: '2025-06-10',
    slug: 'oa-w4417258000-kosmyna-2025'
  },
  {
    source_id: 'src-p804-kosmyna-comment-2026',
    openAlexId: 'W7119232951',
    expectedDoi: '10.48550/arxiv.2601.00856',
    fallbackTitle: 'Comment on: Your Brain on ChatGPT',
    fallbackAuthors: 'Miloš Stanković, Ella Hirche, Sarah Kollatzsch et al. (arXiv)',
    fallbackPublishedAt: '2026-01-01',
    slug: 'oa-w7119232951-kosmyna-comment-2026'
  },
  {
    source_id: 'src-p804-gerlich-eoc-2026',
    openAlexId: 'W7253818710',
    expectedDoi: '10.3390/soc16120475',
    fallbackTitle: 'Expression of Concern: Gerlich, M. AI Tools in Society',
    fallbackAuthors: 'Societies Editorial Office (Societies)',
    fallbackPublishedAt: '2026-12-21',
    slug: 'oa-w7253818710-gerlich-eoc-2026'
  },
  {
    source_id: 'src-p804-wang-fan-retraction-2026',
    openAlexId: 'W7155241087',
    expectedDoi: '10.1057/s41599-026-07310-z',
    fallbackTitle: "Retraction Note: The effect of ChatGPT on students' learning performance",
    fallbackAuthors: 'Jin Wang, Wenxiang Fan (HSSC)',
    fallbackPublishedAt: '2026-04-22',
    slug: 'oa-w7155241087-wang-fan-retraction-2026'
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
 * and a historical >= 1900-01-01 publication-date floor (preserving seminal 1983-2026 works).
 */
export const parseOpenAlexProstheticsWork = (
  spec: CognitionProstheticsSourceSpec,
  rawJsonText: string,
  fetchedAt: string,
  sha256: string
): PrimarySource => {
  const work = JSON.parse(rawJsonText) as OpenAlexWorkJson
  const url = `https://api.openalex.org/works/${spec.openAlexId}`
  if (!work.doi || !work.doi.toLowerCase().includes(spec.expectedDoi.toLowerCase())) {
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

/**
 * Emits 18 balanced cognitive_prosthetic_rct rows (human_metric_unit: 'effect_pct')
 * completing 11/11 categories and 6/6 units reserved by P8.02.
 * Strict 9 positive synergy / 9 negative atrophy, automation-bias, overconfidence, and homogenization split.
 * Zero fake Hedges' g -> % conversions; zero quarantined source IDs; honest E1 vs. E4 discrimination.
 */
export const buildCognitiveProstheticRctRows = (): HumanAiBandwidthBenchmark[] => [
  {
    obs_id: 'rct-bastani-2025-gpt-base-practice',
    subsystem_id: 'sub-symbolic-formal-math-reasoning',
    task_or_channel_name: 'High school math assisted practice score gain (GPT Base without guardrails)',
    channel_category: 'cognitive_prosthetic_rct',
    human_metric_value: 48.0,
    human_metric_unit: 'effect_pct',
    human_ci_or_range_low: null,
    human_ci_or_range_high: null,
    ai_comparator_model_id: null,
    ai_metric_value: null,
    ai_metric_unit: null,
    silicon_to_human_ratio: null,
    evidence_tier: 'E1_DISCLOSED_EXACT',
    population_or_phenomenon_notes:
      'Regime 1 (Assisted In-Task Synergy): Field RCT across nearly 1,000 high school mathematics students (Bastani et al. 2025 PNAS). Unrestricted GPT Base raised assisted practice performance by +48% vs. control before causing post-removal unassisted harm.',
    counter_evidence_and_limits:
      'Large assisted-practice uplift masks a crutch effect once removed (-17% unassisted exam score in the paired arm); classroom setting uses GPT-4-era chat interface rather than later reasoning tutors, and individual heterogeneity depends on prior math fluency (Bastani et al. 2025; Risko & Gilbert 2016).',
    source_id: 'src-p804-bastani-2025',
    independent_source_id: 'src-p804-risko-gilbert-2016'
  },
  {
    obs_id: 'rct-bastani-2025-gpt-tutor-practice',
    subsystem_id: 'sub-symbolic-formal-math-reasoning',
    task_or_channel_name: 'High school math assisted practice score gain (GPT Tutor with guardrails)',
    channel_category: 'cognitive_prosthetic_rct',
    human_metric_value: 127.0,
    human_metric_unit: 'effect_pct',
    human_ci_or_range_low: null,
    human_ci_or_range_high: null,
    ai_comparator_model_id: null,
    ai_metric_value: null,
    ai_metric_unit: null,
    silicon_to_human_ratio: null,
    evidence_tier: 'E1_DISCLOSED_EXACT',
    population_or_phenomenon_notes:
      'Regime 1 (Assisted In-Task Synergy): Field RCT across nearly 1,000 high school mathematics students (Bastani et al. 2025 PNAS). Pedagogically scaffolded GPT Tutor withheld direct answers and prompted student reasoning, lifting practice performance +127% with zero unassisted exam loss.',
    counter_evidence_and_limits:
      'Scaffolded tutor preserved baseline exam performance rather than yielding large net unassisted transfer gains above control, and requires deliberate instructional-design constraints that commercial default chatbots typically omit; single-school Turkish curriculum limits cross-age generalization (Roediger & Karpicke 2006).',
    source_id: 'src-p804-bastani-2025',
    independent_source_id: 'src-p804-roediger-karpicke-2006'
  },
  {
    obs_id: 'rct-bastani-2025-gpt-base-unassisted-exam',
    subsystem_id: 'sub-symbolic-formal-math-reasoning',
    task_or_channel_name: 'High school math post-removal unassisted exam score loss (GPT Base crutch)',
    channel_category: 'cognitive_prosthetic_rct',
    human_metric_value: -17.0,
    human_metric_unit: 'effect_pct',
    human_ci_or_range_low: null,
    human_ci_or_range_high: null,
    ai_comparator_model_id: null,
    ai_metric_value: null,
    ai_metric_unit: null,
    silicon_to_human_ratio: null,
    evidence_tier: 'E1_DISCLOSED_EXACT',
    population_or_phenomenon_notes:
      'Regime 2 (Post-Removal Skill Atrophy & Crutch-vs.-Tutor Divergence): Field RCT (Bastani et al. 2025 PNAS). Students who practiced with unrestricted GPT Base scored 17% worse on subsequent closed-book, unassisted math exams relative to no-AI controls.',
    counter_evidence_and_limits:
      'Applies specifically to unassisted closed-book retention after short-term practice with an unguarded answer-giving chatbot; does not measure performance when AI remains permanently available, and was completely neutralized in the pedagogically safeguarded GPT Tutor arm (Pyc & Rawson 2009 retrieval-effort contrast).',
    source_id: 'src-p804-bastani-2025',
    independent_source_id: 'src-p804-pyc-rawson-2009'
  },
  {
    obs_id: 'rct-kestin-2025-harvard-physics-gain',
    subsystem_id: 'sub-symbolic-formal-math-reasoning',
    task_or_channel_name: 'Harvard physics crossover RCT median learning-gain ratio vs. active class',
    channel_category: 'cognitive_prosthetic_rct',
    human_metric_value: 133.3,
    human_metric_unit: 'effect_pct',
    human_ci_or_range_low: null,
    human_ci_or_range_high: null,
    ai_comparator_model_id: null,
    ai_metric_value: null,
    ai_metric_unit: null,
    silicon_to_human_ratio: null,
    evidence_tier: 'E1_DISCLOSED_EXACT',
    population_or_phenomenon_notes:
      'Regime 1 (Assisted In-Task Synergy): Authentic university crossover RCT in Harvard introductory physics (Kestin et al. 2025 Sci Rep, n=316, p<1e-8). Research-based custom AI tutor raised median post-pre score gain from +0.75 (3.5-2.75) to +1.75 (4.5-2.75) out of 5 = 2.333x (+133.3% relative gain).',
    counter_evidence_and_limits:
      'Represents a tightly engineered pedagogical tutor on a single two-lesson introductory physics unit at an elite university rather than general-purpose chatbots; long-term delayed retention beyond the immediate post-test and transfer to open-ended problems remain untested (Clark & Chalmers 1998 coupling boundary).',
    source_id: 'src-p804-kestin-2025',
    independent_source_id: 'src-p804-clark-chalmers-1998'
  },
  {
    obs_id: 'rct-kestin-2025-harvard-physics-time',
    subsystem_id: 'sub-symbolic-formal-math-reasoning',
    task_or_channel_name: 'Harvard physics crossover RCT time-on-task speedup vs. active class',
    channel_category: 'cognitive_prosthetic_rct',
    human_metric_value: 18.3,
    human_metric_unit: 'effect_pct',
    human_ci_or_range_low: null,
    human_ci_or_range_high: null,
    ai_comparator_model_id: null,
    ai_metric_value: null,
    ai_metric_unit: null,
    silicon_to_human_ratio: null,
    evidence_tier: 'E1_DISCLOSED_EXACT',
    population_or_phenomenon_notes:
      'Regime 1 (Assisted In-Task Synergy): Harvard physics crossover RCT (Kestin et al. 2025 Sci Rep). Median completion time fell from 60 minutes in active-learning class to 49 minutes with the structured AI tutor (+18.3% time speedup alongside +133.3% median gain).',
    counter_evidence_and_limits:
      'Self-paced session duration excludes instructor and engineering preparation time required to build domain-specific prompts and worked rubrics; novelty effects during two-session exposure may attenuate across full-semester deployments (Bastani et al. 2025 design-dependency comparison).',
    source_id: 'src-p804-kestin-2025',
    independent_source_id: 'src-p804-bastani-2025'
  },
  {
    obs_id: 'rct-shen-tamkin-2026-coding-skill-quiz',
    subsystem_id: 'sub-symbolic-formal-math-reasoning',
    task_or_channel_name: 'Junior async Python Trio library mastery quiz loss after AI-assisted coding',
    channel_category: 'cognitive_prosthetic_rct',
    human_metric_value: -15.4,
    human_metric_unit: 'effect_pct',
    human_ci_or_range_low: null,
    human_ci_or_range_high: null,
    ai_comparator_model_id: null,
    ai_metric_value: null,
    ai_metric_unit: null,
    silicon_to_human_ratio: null,
    evidence_tier: 'E1_DISCLOSED_EXACT',
    population_or_phenomenon_notes:
      'Regime 2 (Post-Removal Skill Atrophy & Crutch-vs.-Tutor Divergence): Randomized controlled experiment (Shen & Tamkin 2026 arXiv:2601.20245, n=52 developers learning unfamiliar Trio library). AI-assisted arm scored 4.15 points lower out of 27 (-15.4%, d=0.738, p=0.010) on immediate post-task quiz.',
    counter_evidence_and_limits:
      'Small sample (n=52) on a single unfamiliar Python library; 3 of 6 qualitative interaction patterns involving conceptual questioning and verification preserved quiz scores while pure delegation drove the decline, and completion speed showed no statistically significant gain (Beane 2019 Shadow Learning parallel).',
    source_id: 'src-p804-shen-tamkin-2026',
    independent_source_id: 'src-p804-beane-2019'
  },
  {
    obs_id: 'rct-kazemitabaar-2023-novice-code-completion',
    subsystem_id: 'sub-written-text-vwfa-reading',
    task_or_channel_name: 'Novice introductory-programming task completion rate gain (Codex RCT)',
    channel_category: 'cognitive_prosthetic_rct',
    human_metric_value: 15.0,
    human_metric_unit: 'effect_pct',
    human_ci_or_range_low: null,
    human_ci_or_range_high: null,
    ai_comparator_model_id: null,
    ai_metric_value: null,
    ai_metric_unit: null,
    silicon_to_human_ratio: null,
    evidence_tier: 'E1_DISCLOSED_EXACT',
    population_or_phenomenon_notes:
      'Regime 1 (Assisted In-Task Synergy): Controlled RCT with novice learners aged 10-17 in introductory Python (Kazemitabaar et al. 2023 CHI, n=69). Codex code-generator access lifted task completion rate 1.15x (+15.0%) with no statistically significant retention deficit on 1-week delayed post-tests.',
    counter_evidence_and_limits:
      'Small youth cohort (n=69) on short introductory Python exercises with an early Codex model; learners with lower baseline self-regulation risk widened gaps under unguided code generation (Prather et al. 2024 ICER widening-gap counter-evidence).',
    source_id: 'src-p804-kazemitabaar-2023',
    independent_source_id: 'src-p804-prather-2024'
  },
  {
    obs_id: 'rct-kazemitabaar-2023-novice-code-score',
    subsystem_id: 'sub-written-text-vwfa-reading',
    task_or_channel_name: 'Novice introductory-programming code-authoring score gain (Codex RCT)',
    channel_category: 'cognitive_prosthetic_rct',
    human_metric_value: 80.0,
    human_metric_unit: 'effect_pct',
    human_ci_or_range_low: null,
    human_ci_or_range_high: null,
    ai_comparator_model_id: null,
    ai_metric_value: null,
    ai_metric_unit: null,
    silicon_to_human_ratio: null,
    evidence_tier: 'E1_DISCLOSED_EXACT',
    population_or_phenomenon_notes:
      'Regime 1 (Assisted In-Task Synergy): Controlled RCT (Kazemitabaar et al. 2023 CHI, n=69). Codex-assisted novices achieved 1.8x code-authoring scores (+80.0%) during assisted practice without harming immediate or 1-week delayed code-modification retention tests.',
    counter_evidence_and_limits:
      'Contrasts sharply with Shen & Tamkin (2026) (-15.4% quiz loss on unfamiliar Trio library) and Prather et al. (2024) metacognitive divergence among struggling novices; short syntactic tasks may under-expose deep debugging and architecture-level learning losses.',
    source_id: 'src-p804-kazemitabaar-2023',
    independent_source_id: 'src-p804-shen-tamkin-2026'
  },
  {
    obs_id: 'rct-becker-metr-2025-oss-dev-slowdown',
    subsystem_id: 'sub-symbolic-formal-math-reasoning',
    task_or_channel_name: 'Experienced open-source developer task speed loss (METR early-2025 RCT)',
    channel_category: 'cognitive_prosthetic_rct',
    human_metric_value: -18.8,
    human_metric_unit: 'effect_pct',
    human_ci_or_range_low: -39.0,
    human_ci_or_range_high: -1.6,
    ai_comparator_model_id: null,
    ai_metric_value: null,
    ai_metric_unit: null,
    silicon_to_human_ratio: null,
    evidence_tier: 'E1_DISCLOSED_EXACT',
    population_or_phenomenon_notes:
      'Regime 2/3 (Expert Verification Drag & Ironies of Automation): Randomized controlled trial on experienced OSS maintainers across 246 real repository issues (Becker et al. 2025 / METR arXiv:2507.09089). Signed throughput sign convention: -18.8% slowdown (95% CI [-39.0, -1.6]; equivalently +19% longer completion time).',
    counter_evidence_and_limits:
      'Tests early-2025 AI coding tools (primarily Cursor Pro + Claude 3.5/3.7 Sonnet) on mature repositories where maintainers held deep tacit context; later-2025/2026 follow-up cohorts in P4.24 showed wide CIs crossing positive territory (+4% to +18% point estimates), underscoring rapid model/workflow drift (Bainbridge 1983).',
    source_id: 'src-p804-becker-metr-2025',
    independent_source_id: 'src-p804-bainbridge-1983'
  },
  {
    obs_id: 'rct-becker-metr-2025-perception-illusion',
    subsystem_id: 'sub-inner-speech-articulatory-loop',
    task_or_channel_name: 'Experienced OSS developer perceived-vs-measured speedup calibration deficit',
    channel_category: 'cognitive_prosthetic_rct',
    human_metric_value: -38.8,
    human_metric_unit: 'effect_pct',
    human_ci_or_range_low: null,
    human_ci_or_range_high: null,
    ai_comparator_model_id: null,
    ai_metric_value: null,
    ai_metric_unit: null,
    silicon_to_human_ratio: null,
    evidence_tier: 'E1_DISCLOSED_EXACT',
    population_or_phenomenon_notes:
      'Regime 4 (Metacognitive Overconfidence Illusion): In Becker et al. (2025) / METR early-2025 RCT, developers self-estimated AI sped them up by +20.0% while measured completion speed declined -18.8%, yielding a -38.8 percentage-point calibration deficit (equivalently +38.8 pp overestimation illusion in P4.24).',
    counter_evidence_and_limits:
      'Measures a single self-estimate vs. elapsed wall-clock time on early-2025 tools; developers may partially conflate reduced typing/cognitive friction or higher enjoyment with net task speed, and subsequent model improvements narrow the sign gap even if self-assessment bias persists (Kruger & Dunning 1999).',
    source_id: 'src-p804-becker-metr-2025',
    independent_source_id: 'src-p804-kruger-dunning-1999'
  },
  {
    obs_id: 'rct-fernandes-2025-lsat-performance-gain',
    subsystem_id: 'sub-symbolic-formal-math-reasoning',
    task_or_channel_name: 'LSAT logical-reasoning task score gain with AI assistance (Fernandes 2025)',
    channel_category: 'cognitive_prosthetic_rct',
    human_metric_value: 15.0,
    human_metric_unit: 'effect_pct',
    human_ci_or_range_low: null,
    human_ci_or_range_high: null,
    ai_comparator_model_id: null,
    ai_metric_value: null,
    ai_metric_unit: null,
    silicon_to_human_ratio: null,
    evidence_tier: 'E1_DISCLOSED_EXACT',
    population_or_phenomenon_notes:
      'Regime 1 (Assisted In-Task Synergy): Experimental study on LSAT logical-reasoning items (Fernandes et al. 2025 CHB, Study 1 N=246; Study 2 N=452). AI assistance improved actual performance by ~+3/20 items (+15.0 pp), paired with an even larger +4/20 item metacognitive overestimation.',
    counter_evidence_and_limits:
      'Controlled online crowd-sourced LSAT vignette items differ from iterative real-world legal/analytical work with external verification; performance benefit depends on baseline AI accuracy exceeding human accuracy on the tested reasoning subset (Ward 2021 transactive-knowledge attribution error parallel).',
    source_id: 'src-p804-fernandes-2025',
    independent_source_id: 'src-p804-ward-2021'
  },
  {
    obs_id: 'rct-fernandes-2025-metacognitive-overestimation',
    subsystem_id: 'sub-inner-speech-articulatory-loop',
    task_or_channel_name: 'LSAT metacognitive calibration deficit with AI assistance (Fernandes 2025)',
    channel_category: 'cognitive_prosthetic_rct',
    human_metric_value: -20.0,
    human_metric_unit: 'effect_pct',
    human_ci_or_range_low: null,
    human_ci_or_range_high: null,
    ai_comparator_model_id: null,
    ai_metric_value: null,
    ai_metric_unit: null,
    silicon_to_human_ratio: null,
    evidence_tier: 'E1_DISCLOSED_EXACT',
    population_or_phenomenon_notes:
      'Regime 4 (Metacognitive Overconfidence Illusion): In Fernandes et al. (2025 CHB), AI-assisted participants overestimated their 20-item LSAT score by ~+4 items (-20.0 pp signed calibration deficit = measured minus perceived), flattening and reversing the classic Kruger-Dunning competence-awareness gradient.',
    counter_evidence_and_limits:
      'Measures immediate post-task self-estimates without financial calibration incentives or delayed feedback; higher AI literacy correlated with slightly better calibration in some subgroups, though even fluent users misattributed machine accuracy to self-competence (Kruger & Dunning 1999).',
    source_id: 'src-p804-fernandes-2025',
    independent_source_id: 'src-p804-kruger-dunning-1999'
  },
  {
    obs_id: 'rct-jabbour-2023-standard-ai-explain',
    subsystem_id: 'sub-vision-ventral-object-face',
    task_or_channel_name: 'Hospitalized-patient diagnostic accuracy gain (standard AI + explanation, JAMA)',
    channel_category: 'cognitive_prosthetic_rct',
    human_metric_value: 4.4,
    human_metric_unit: 'effect_pct',
    human_ci_or_range_low: 2.0,
    human_ci_or_range_high: 6.9,
    ai_comparator_model_id: null,
    ai_metric_value: null,
    ai_metric_unit: null,
    silicon_to_human_ratio: null,
    evidence_tier: 'E1_DISCLOSED_EXACT',
    population_or_phenomenon_notes:
      'Regime 3 (Clinical & Decision Automation Bias — Control Synergy Arm): Randomized clinical vignette survey of 457 clinicians (Jabbour et al. 2023 JAMA). Standard accurate AI predictions plus image explanations raised diagnostic accuracy +4.4 pp (95% CI [2.0, 6.9]) above the 73.0% no-AI baseline.',
    counter_evidence_and_limits:
      'Accurate-AI synergy coexists with severe vulnerability whenever the model carries systematic errors (-11.3 pp / -9.1 pp in paired arms); online clinical vignette surveys omit longitudinal bedside cues and real malpractice accountability (Goddard et al. 2012 JAMIA automation-bias review).',
    source_id: 'src-p804-jabbour-2023',
    independent_source_id: 'src-p804-goddard-2012'
  },
  {
    obs_id: 'rct-jabbour-2023-biased-ai-automation-bias',
    subsystem_id: 'sub-vision-ventral-object-face',
    task_or_channel_name: 'Hospitalized-patient diagnostic accuracy loss (systematically biased AI, JAMA)',
    channel_category: 'cognitive_prosthetic_rct',
    human_metric_value: -11.3,
    human_metric_unit: 'effect_pct',
    human_ci_or_range_low: -15.5,
    human_ci_or_range_high: -7.2,
    ai_comparator_model_id: null,
    ai_metric_value: null,
    ai_metric_unit: null,
    silicon_to_human_ratio: null,
    evidence_tier: 'E1_DISCLOSED_EXACT',
    population_or_phenomenon_notes:
      'Regime 3 (Clinical & Decision Automation Bias): Randomized clinical vignette survey of 457 clinicians (Jabbour et al. 2023 JAMA). Systematically biased AI predictions depressed diagnostic accuracy by -11.3 pp (95% CI [-15.5, -7.2]) relative to 73.0% unassisted clinician baseline.',
    counter_evidence_and_limits:
      'Systematically biased vignettes represent an adversarial stress test rather than base-rate deployed clinical error frequency, and participants evaluated static radiology vignettes without EHR trend history or peer consultation (Parasuraman & Manzey 2010 attentional complacency model).',
    source_id: 'src-p804-jabbour-2023',
    independent_source_id: 'src-p804-parasuraman-manzey-2010'
  },
  {
    obs_id: 'rct-jabbour-2023-biased-ai-with-explain',
    subsystem_id: 'sub-vision-ventral-object-face',
    task_or_channel_name: 'Hospitalized-patient diagnostic accuracy loss (biased AI + image explanations, JAMA)',
    channel_category: 'cognitive_prosthetic_rct',
    human_metric_value: -9.1,
    human_metric_unit: 'effect_pct',
    human_ci_or_range_low: -13.2,
    human_ci_or_range_high: -4.9,
    ai_comparator_model_id: null,
    ai_metric_value: null,
    ai_metric_unit: null,
    silicon_to_human_ratio: null,
    evidence_tier: 'E1_DISCLOSED_EXACT',
    population_or_phenomenon_notes:
      'Regime 3 (Clinical & Decision Automation Bias): Randomized clinical vignette survey (Jabbour et al. 2023 JAMA, n=457). Adding saliency image explanations to biased AI failed to meaningfully rescue clinicians (-9.1 pp, 95% CI [-13.2, -4.9]; +2.3 pp vs. no explanation, not statistically significant).',
    counter_evidence_and_limits:
      'Standard post-hoc saliency heatmaps differ from cognitive forcing functions or cost-aware explanations that actively trigger analytic scrutiny (Buçinca et al. 2021; Vasconcelos et al. 2023), showing explanation format matters critically rather than proving all XAI fails.',
    source_id: 'src-p804-jabbour-2023',
    independent_source_id: 'src-p804-bucinca-2021'
  },
  {
    obs_id: 'rct-budzyn-2025-colonoscopy-deskilling',
    subsystem_id: 'sub-vision-ventral-object-face',
    task_or_channel_name: 'Unassisted colonoscopy adenoma detection rate drop post-AI exposure (multicentre)',
    channel_category: 'cognitive_prosthetic_rct',
    human_metric_value: -6.0,
    human_metric_unit: 'effect_pct',
    human_ci_or_range_low: -10.5,
    human_ci_or_range_high: -1.6,
    ai_comparator_model_id: null,
    ai_metric_value: null,
    ai_metric_unit: null,
    silicon_to_human_ratio: null,
    evidence_tier: 'E4_EMPIRICAL_FORENSIC',
    population_or_phenomenon_notes:
      'Regime 2 (Post-Removal Skill Atrophy — Observational E4): Multicentre observational before-after study of 1,443 non-AI-assisted colonoscopies across 4 Polish centers (Budzyń et al. 2025 Lancet Gastro Hepatol). Unassisted ADR fell from 28.4% pre-AI to 22.4% post-AI (-6.0 pp; adjusted OR 0.69).',
    counter_evidence_and_limits:
      'Observational before-after design (tagged E4_EMPIRICAL_FORENSIC, NOT randomized E1) cannot fully rule out secular patient-mix shifts, fatigue, or unmeasured confounders, nor does it show net patient harm when AI remains turned on; requires longer washout tracking (Gaube et al. 2021 clinical-aid susceptibility).',
    source_id: 'src-p804-budzyn-2025',
    independent_source_id: 'src-p804-gaube-2021'
  },
  {
    obs_id: 'rct-doshi-hauser-2024-individual-novelty',
    subsystem_id: 'sub-written-text-vwfa-reading',
    task_or_channel_name: 'Short-story individual novelty rating gain with 5 GenAI ideas (Sci Adv RCT)',
    channel_category: 'cognitive_prosthetic_rct',
    human_metric_value: 8.1,
    human_metric_unit: 'effect_pct',
    human_ci_or_range_low: null,
    human_ci_or_range_high: null,
    ai_comparator_model_id: null,
    ai_metric_value: null,
    ai_metric_unit: null,
    silicon_to_human_ratio: null,
    evidence_tier: 'E1_DISCLOSED_EXACT',
    population_or_phenomenon_notes:
      'Regime 1 (Assisted In-Task Synergy): Online creative-writing RCT (Doshi & Hauser 2024 Science Advances, n=293 writers; 600+ evaluators). Access to 5 GenAI story ideas raised individual story novelty scores by +8.1% (p<0.001) and usefulness by +9.0%, concentrated among less-creative baseline writers.',
    counter_evidence_and_limits:
      'Individual novelty gain trades off against collective story homogenization (-8.9% to -10.7% diversity loss across the pool in the paired row) and concentrates among lower-baseline-creativity writers rather than top human authors; short eight-sentence fiction limits transfer to long-form creative production (Anderson et al. 2024).',
    source_id: 'src-p804-doshi-hauser-2024',
    independent_source_id: 'src-p804-anderson-2024'
  },
  {
    obs_id: 'rct-doshi-hauser-2024-collective-homogenization',
    subsystem_id: 'sub-written-text-vwfa-reading',
    task_or_channel_name: 'Collective story-pool diversity loss via pairwise similarity jump (Sci Adv RCT)',
    channel_category: 'cognitive_prosthetic_rct',
    human_metric_value: -8.9,
    human_metric_unit: 'effect_pct',
    human_ci_or_range_low: -10.7,
    human_ci_or_range_high: -8.9,
    ai_comparator_model_id: null,
    ai_metric_value: null,
    ai_metric_unit: null,
    silicon_to_human_ratio: null,
    evidence_tier: 'E1_DISCLOSED_EXACT',
    population_or_phenomenon_notes:
      'Regime 5 (Individual-vs.-Collective Homogenization): Online creative-writing RCT (Doshi & Hauser 2024 Science Advances, n=293). While individual stories improved, pairwise similarity rose b=+0.718 (1 GenAI idea) to +0.871 (5 GenAI ideas) relative to an ~8.10 baseline span (~-8.9% to -10.7% collective diversity loss; signed point -8.9%, range [-10.7, -8.9]).',
    counter_evidence_and_limits:
      'Derived relative to the study control similarity span (~8.10) because the primary abstract reports regression coefficients (b=+0.718/+0.871) on a 10-point similarity scale rather than raw percentages; higher-temperature prompting, diverse multi-model ensembles, or human editorial curation may mitigate homogenization (Fügener et al. 2021).',
    source_id: 'src-p804-doshi-hauser-2024',
    independent_source_id: 'src-p804-fugener-2021'
  }
]

const fetchOpenAlexProstheticsSource = async (
  ctx: SyncContext,
  spec: CognitionProstheticsSourceSpec
): Promise<PrimarySource> => {
  const url = `https://api.openalex.org/works/${spec.openAlexId}`
  try {
    const res = await ctx.http.fetch({
      providerId: COGNITION_PROSTHETICS_CACHE_KEY,
      url,
      slug: spec.slug,
      extension: 'json',
      headers: {
        'User-Agent': COGNITION_PROSTHETICS_USER_AGENT,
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
    return parseOpenAlexProstheticsWork(spec, res.text(), res.fetchedAt, res.sha256)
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
 * Builds zero-auth Ring 3C P8.04 Adapter #60 fetching 48 live DOI-verified OpenAlex CC0 works
 * (incl. 4 quarantined EoC/Retraction/Preprint-critique audit records) and emitting 18 balanced
 * cognitive_prosthetic_rct rows (9 positive / 9 negative, effect_pct) completing 11/11 categories
 * and 6/6 units in human_ai_bandwidth.
 */
export const buildCognitionProstheticsAdapter = (): SyncAdapter => ({
  id: 'cognition-prosthetics',
  providerId: COGNITION_PROSTHETICS_PROVIDER_ID,
  description:
    'P8.04 Cognitive prosthetics, Extended Mind vs. offloading, automation bias & skill formation corpus (48 OpenAlex CC0 works + 18 balanced cognitive_prosthetic_rct rows; 4 quarantined QC records excluded from metrics)',
  ring: '3C',
  paperId: 'paper_8',
  requiredEnvVars: [],
  run: async (ctx: SyncContext) => {
    const sources: PrimarySource[] = []
    for (const spec of COGNITION_PROSTHETICS_SOURCE_SPECS) {
      sources.push(await fetchOpenAlexProstheticsSource(ctx, spec))
    }
    const rctRows = buildCognitiveProstheticRctRows()
    const total = sources.length + rctRows.length

    ctx.prisma.recordIdentified(total)
    ctx.prisma.recordScreened(total)
    ctx.prisma.recordIncluded(total)

    return {
      tables: {
        sources,
        human_ai_bandwidth: rctRows
      },
      databasesQueried: ['openalex', COGNITION_PROSTHETICS_PROVIDER_ID],
      searchQueryExact: `cognition-prosthetics: ${sources.length} OpenAlex CC0 metadata_only works (1983-2026; 4 quarantined QC records) + ${rctRows.length} cognitive_prosthetic_rct rows (Ring 3C P8.04)`
    }
  }
})

export const cognitionProstheticsAdapter: SyncAdapter = buildCognitionProstheticsAdapter()
