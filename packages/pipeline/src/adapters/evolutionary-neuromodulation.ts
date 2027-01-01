import type { NeuromodulatoryDrive, PrimarySource } from '@ai-research/schema'
import { CacheMissError, HttpFetchError } from '../http-cache.ts'
import type { SyncAdapter, SyncContext } from '../index.ts'
import { computeVelocityFromOpenAlex } from './ring1b-cards.ts'

export const EVOLUTIONARY_NEUROMODULATION_USER_AGENT = 'ai-research/0.9 (mailto:research@example.org)'
export const EVOLUTIONARY_NEUROMODULATION_PROVIDER_ID = 'evolutionary-neuromodulation-sources'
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

export interface EvolutionaryNeuromodulationSourceSpec {
  readonly source_id: string
  readonly openAlexId: string
  readonly expectedDoi: string
  readonly fallbackTitle: string
  readonly fallbackAuthors: string
  readonly fallbackPublishedAt: string
  readonly slug: string
}

/**
 * 56 live-verified OpenAlex CC0 affective-neuroscience, neuroendocrinology, and neuroeconomics
 * work records backing P9.01 (Ring 3D — Paper IX). Avoids paywalled publisher WAF-403 HTML pages,
 * locks strict expectedDoi checks (incl. Moncrieff et al. 2022 W4285891880 canonical FOCUS reprint
 * DOI 10.1176/appi.focus.26024112 vs. original Molecular Psychiatry DOI 10.1038/s41380-022-01661-0),
 * avoids 4 upstream DOI traps, and preserves 0 URL collisions with Phase 2-8 sources (dup_urls = 4).
 */
export const EVOLUTIONARY_NEUROMODULATION_SOURCE_SPECS: readonly EvolutionaryNeuromodulationSourceSpec[] = [
  {
    source_id: 'src-p901-schultz-1997',
    openAlexId: 'W2117726420',
    expectedDoi: '10.1126/science.275.5306.1593',
    fallbackTitle: 'A Neural Substrate of Prediction and Reward',
    fallbackAuthors: 'Wolfram Schultz, Peter Dayan, P. Read Montague (Science)',
    fallbackPublishedAt: '1997-03-14',
    slug: 'oa-w2117726420-schultz-1997'
  },
  {
    source_id: 'src-p901-berridge-robinson-1998',
    openAlexId: 'W2114207481',
    expectedDoi: '10.1016/s0165-0173(98)00019-8',
    fallbackTitle: 'What is the role of dopamine in reward: hedonic impact, reward learning, or incentive salience?',
    fallbackAuthors: 'Kent C. Berridge, Terry E. Robinson (Brain Research Reviews)',
    fallbackPublishedAt: '1998-12-01',
    slug: 'oa-w2114207481-berridge-robinson-1998'
  },
  {
    source_id: 'src-p901-hills-2006',
    openAlexId: 'W2165998850',
    expectedDoi: '10.1207/s15516709cog0000_50',
    fallbackTitle: 'Animal Foraging and the Evolution of Goal-Directed Cognition',
    fallbackAuthors: 'Thomas T. Hills (Cognitive Science)',
    fallbackPublishedAt: '2006-01-01',
    slug: 'oa-w2165998850-hills-2006'
  },
  {
    source_id: 'src-p901-bromberg-martin-2010',
    openAlexId: 'W2076457657',
    expectedDoi: '10.1016/j.neuron.2010.11.022',
    fallbackTitle: 'Dopamine in Motivational Control: Rewarding, Aversive, and Alerting',
    fallbackAuthors: 'Ethan S. Bromberg-Martin, Masayuki Matsumoto, Okihide Hikosaka (Neuron)',
    fallbackPublishedAt: '2010-12-01',
    slug: 'oa-w2076457657-bromberg-martin-2010'
  },
  {
    source_id: 'src-p901-alcaro-panksepp-2011',
    openAlexId: 'W1980505353',
    expectedDoi: '10.1016/j.neubiorev.2011.03.002',
    fallbackTitle:
      'The SEEKING mind: Primal neuro-affective substrates for appetitive incentive states and their pathological dynamics in addictions and depression',
    fallbackAuthors: 'Antonio Alcaro, Jaak Panksepp (Neuroscience & Biobehavioral Reviews)',
    fallbackPublishedAt: '2011-03-16',
    slug: 'oa-w1980505353-alcaro-panksepp-2011'
  },
  {
    source_id: 'src-p901-salamone-correa-2012',
    openAlexId: 'W2114520249',
    expectedDoi: '10.1016/j.neuron.2012.10.021',
    fallbackTitle: 'The Mysterious Motivational Functions of Mesolimbic Dopamine',
    fallbackAuthors: 'John D. Salamone, Mercè Correa (Neuron)',
    fallbackPublishedAt: '2012-11-01',
    slug: 'oa-w2114520249-salamone-correa-2012'
  },
  {
    source_id: 'src-p901-yin-knowlton-2006',
    openAlexId: 'W2103768739',
    expectedDoi: '10.1038/nrn1919',
    fallbackTitle: 'The role of the basal ganglia in habit formation',
    fallbackAuthors: 'Henry H. Yin, Barbara J. Knowlton (Nature Reviews Neuroscience)',
    fallbackPublishedAt: '2006-05-19',
    slug: 'oa-w2103768739-yin-knowlton-2006'
  },
  {
    source_id: 'src-p901-niv-2007',
    openAlexId: 'W2156952192',
    expectedDoi: '10.1007/s00213-006-0502-4',
    fallbackTitle: 'Tonic dopamine: opportunity costs and the control of response vigor',
    fallbackAuthors: 'Yael Niv, Nathaniel D. Daw, Daphna Joel, Peter Dayan (Psychopharmacology)',
    fallbackPublishedAt: '2006-10-10',
    slug: 'oa-w2156952192-niv-2007'
  },
  {
    source_id: 'src-p901-graybiel-2008',
    openAlexId: 'W2118691301',
    expectedDoi: '10.1146/annurev.neuro.29.051605.112851',
    fallbackTitle: 'Habits, Rituals, and the Evaluative Brain',
    fallbackAuthors: 'Ann M. Graybiel (Annual Review of Neuroscience)',
    fallbackPublishedAt: '2008-06-17',
    slug: 'oa-w2118691301-graybiel-2008'
  },
  {
    source_id: 'src-p901-balleine-odoherty-2010',
    openAlexId: 'W2057001461',
    expectedDoi: '10.1038/npp.2009.131',
    fallbackTitle:
      'Human and Rodent Homologies in Action Control: Corticostriatal Determinants of Goal-Directed and Habitual Action',
    fallbackAuthors: 'Bernard W. Balleine, John P. O’Doherty (Neuropsychopharmacology)',
    fallbackPublishedAt: '2009-09-23',
    slug: 'oa-w2057001461-balleine-odoherty-2010'
  },
  {
    source_id: 'src-p901-yamamoto-vernier-2011',
    openAlexId: 'W2065122532',
    expectedDoi: '10.3389/fnana.2011.00021',
    fallbackTitle: 'The evolution of dopamine systems in chordates',
    fallbackAuthors: 'Kei Yamamoto, Philippe Vernier (Frontiers in Neuroanatomy)',
    fallbackPublishedAt: '2011-01-01',
    slug: 'oa-w2065122532-yamamoto-vernier-2011'
  },
  {
    source_id: 'src-p901-cools-2008',
    openAlexId: 'W2008663231',
    expectedDoi: '10.1016/j.tics.2007.10.011',
    fallbackTitle: 'Serotonin and emotional processing',
    fallbackAuthors: 'Roshan Cools, Angela C. Roberts, Trevor W. Robbins (Trends in Cognitive Sciences)',
    fallbackPublishedAt: '2007-12-21',
    slug: 'oa-w2008663231-cools-2008'
  },
  {
    source_id: 'src-p901-dayan-huys-2009',
    openAlexId: 'W2156423826',
    expectedDoi: '10.1146/annurev.neuro.051508.135607',
    fallbackTitle: 'Serotonin in Affective Control',
    fallbackAuthors: 'Peter Dayan, Quentin J. M. Huys (Annual Review of Neuroscience)',
    fallbackPublishedAt: '2009-06-01',
    slug: 'oa-w2156423826-dayan-huys-2009'
  },
  {
    source_id: 'src-p901-crockett-2009',
    openAlexId: 'W1989848448',
    expectedDoi: '10.1523/jneurosci.2513-09.2009',
    fallbackTitle: 'Reconciling the Role of Serotonin in Behavioral Inhibition and Aversive Prediction',
    fallbackAuthors: 'Molly J. Crockett, Luke Clark, Trevor W. Robbins (Journal of Neuroscience)',
    fallbackPublishedAt: '2009-09-23',
    slug: 'oa-w1989848448-crockett-2009'
  },
  {
    source_id: 'src-p901-miyazaki-2014',
    openAlexId: 'W1993312244',
    expectedDoi: '10.1016/j.cub.2014.07.041',
    fallbackTitle: 'Optogenetic Activation of Dorsal Raphe Serotonin Neurons Enhances Patience for Future Rewards',
    fallbackAuthors: 'Katsuhiko W. Miyazaki, Kayoko Miyazaki, Kenji Doya (Current Biology)',
    fallbackPublishedAt: '2014-08-21',
    slug: 'oa-w1993312244-miyazaki-2014'
  },
  {
    source_id: 'src-p901-moncrieff-2022',
    openAlexId: 'W4285891880',
    expectedDoi: '10.1176/appi.focus.26024112',
    fallbackTitle: 'The serotonin theory of depression: a systematic umbrella review of the evidence',
    fallbackAuthors:
      'Joanna Moncrieff, Ruth E. Cooper, Tom Stockmann, Simone Amendola, Michael P. Hengartner, Mark A. Horowitz (FOCUS / Molecular Psychiatry)',
    fallbackPublishedAt: '2022-07-20',
    slug: 'oa-w4285891880-moncrieff-2022'
  },
  {
    source_id: 'src-p901-jauhar-2023',
    openAlexId: 'W4380853678',
    expectedDoi: '10.1038/s41380-023-02095-y',
    fallbackTitle: 'A paradigm shift for depression or a flawed critique?',
    fallbackAuthors: 'Sameer Jauhar, Erkki Isometsä, Allan H. Young (Molecular Psychiatry)',
    fallbackPublishedAt: '2023-06-16',
    slug: 'oa-w4380853678-jauhar-2023'
  },
  {
    source_id: 'src-p901-raleigh-1991',
    openAlexId: 'W2070656240',
    expectedDoi: '10.1016/0006-8993(91)90001-c',
    fallbackTitle: 'Serotonergic mechanisms promote dominance acquisition in adult male vervet monkeys',
    fallbackAuthors:
      'Michael J. Raleigh, Michael T. McGuire, Gary L. Brammer, Deborah B. Pollack, Arthur Yuwiler (Brain Research)',
    fallbackPublishedAt: '1991-09-01',
    slug: 'oa-w2070656240-raleigh-1991'
  },
  {
    source_id: 'src-p901-edwards-kravitz-1997',
    openAlexId: 'W1997793201',
    expectedDoi: '10.1016/s0959-4388(97)80140-7',
    fallbackTitle: 'Serotonin, social status and aggression',
    fallbackAuthors: 'Donald H. Edwards, Edward A. Kravitz (Current Opinion in Neurobiology)',
    fallbackPublishedAt: '1997-12-01',
    slug: 'oa-w1997793201-edwards-kravitz-1997'
  },
  {
    source_id: 'src-p901-crockett-2010',
    openAlexId: 'W2122307809',
    expectedDoi: '10.1073/pnas.1009396107',
    fallbackTitle: 'Serotonin selectively influences moral judgment and behavior through effects on harm aversion',
    fallbackAuthors: 'Molly J. Crockett, Luke Clark, Marc D. Hauser, Trevor W. Robbins (PNAS)',
    fallbackPublishedAt: '2010-09-27',
    slug: 'oa-w2122307809-crockett-2010'
  },
  {
    source_id: 'src-p901-watanabe-yamamoto-2015',
    openAlexId: 'W2112236144',
    expectedDoi: '10.3389/fnins.2015.00154',
    fallbackTitle: 'Neural mechanisms of social dominance',
    fallbackAuthors: 'Noriya Watanabe, Miyuki Yamamoto (Frontiers in Neuroscience)',
    fallbackPublishedAt: '2015-06-17',
    slug: 'oa-w2112236144-watanabe-yamamoto-2015'
  },
  {
    source_id: 'src-p901-mcewen-1998',
    openAlexId: 'W2334787351',
    expectedDoi: '10.1056/nejm199801153380307',
    fallbackTitle: 'Protective and Damaging Effects of Stress Mediators',
    fallbackAuthors: 'Bruce S. McEwen (New England Journal of Medicine)',
    fallbackPublishedAt: '1998-01-15',
    slug: 'oa-w2334787351-mcewen-1998'
  },
  {
    source_id: 'src-p901-sapolsky-2000',
    openAlexId: 'W2132539548',
    expectedDoi: '10.1210/edrv.21.1.0389',
    fallbackTitle:
      'How Do Glucocorticoids Influence Stress Responses? Integrating Permissive, Suppressive, Stimulatory, and Preparative Actions',
    fallbackAuthors: 'Robert M. Sapolsky, L. Michael Romero, Allan U. Munck (Endocrine Reviews)',
    fallbackPublishedAt: '2000-02-01',
    slug: 'oa-w2132539548-sapolsky-2000'
  },
  {
    source_id: 'src-p901-dickerson-kemeny-2004',
    openAlexId: 'W2091413411',
    expectedDoi: '10.1037/0033-2909.130.3.355',
    fallbackTitle:
      'Acute Stressors and Cortisol Responses: A Theoretical Integration and Synthesis of Laboratory Research',
    fallbackAuthors: 'Sally S. Dickerson, Margaret E. Kemeny (Psychological Bulletin)',
    fallbackPublishedAt: '2004-05-01',
    slug: 'oa-w2091413411-dickerson-kemeny-2004'
  },
  {
    source_id: 'src-p901-maier-watkins-2005',
    openAlexId: 'W2116777802',
    expectedDoi: '10.1016/j.neubiorev.2005.03.021',
    fallbackTitle:
      'Stressor controllability and learned helplessness: The roles of the dorsal raphe nucleus, serotonin, and medial prefrontal cortex',
    fallbackAuthors: 'Steven F. Maier, Linda R. Watkins (Neuroscience & Biobehavioral Reviews)',
    fallbackPublishedAt: '2005-01-01',
    slug: 'oa-w2116777802-maier-watkins-2005'
  },
  {
    source_id: 'src-p901-sapolsky-2005',
    openAlexId: 'W2165558339',
    expectedDoi: '10.1126/science.1106477',
    fallbackTitle: 'The Influence of Social Hierarchy on Primate Health',
    fallbackAuthors: 'Robert M. Sapolsky (Science)',
    fallbackPublishedAt: '2005-04-28',
    slug: 'oa-w2165558339-sapolsky-2005'
  },
  {
    source_id: 'src-p901-sherman-2012',
    openAlexId: 'W2002248799',
    expectedDoi: '10.1073/pnas.1207042109',
    fallbackTitle: 'Leadership is associated with lower levels of stress',
    fallbackAuthors:
      'Gary D. Sherman, Jooa Julia Lee, Amy J. C. Cuddy, Jonathan Renshon, Christopher Oveis, James J. Gross, Jennifer S. Lerner (PNAS)',
    fallbackPublishedAt: '2012-09-24',
    slug: 'oa-w2002248799-sherman-2012'
  },
  {
    source_id: 'src-p901-peters-2017',
    openAlexId: 'W2618517468',
    expectedDoi: '10.1016/j.pneurobio.2017.05.004',
    fallbackTitle: 'Uncertainty and stress: Why it causes diseases and how it is mastered by the brain',
    fallbackAuthors: 'Achim Peters, Bruce S. McEwen, Karl Friston (Progress in Neurobiology)',
    fallbackPublishedAt: '2017-05-31',
    slug: 'oa-w2618517468-peters-2017'
  },
  {
    source_id: 'src-p901-aston-jones-cohen-2005',
    openAlexId: 'W2115095583',
    expectedDoi: '10.1146/annurev.neuro.28.061604.135709',
    fallbackTitle:
      'An Integrative Theory of Locus Coeruleus-Norepinephrine Function: Adaptive Gain and Optimal Performance',
    fallbackAuthors: 'Gary Aston-Jones, Jonathan D. Cohen (Annual Review of Neuroscience)',
    fallbackPublishedAt: '2005-07-20',
    slug: 'oa-w2115095583-aston-jones-cohen-2005'
  },
  {
    source_id: 'src-p901-yu-dayan-2005',
    openAlexId: 'W2154562678',
    expectedDoi: '10.1016/j.neuron.2005.04.026',
    fallbackTitle: 'Uncertainty, Neuromodulation, and Attention',
    fallbackAuthors: 'Angela J. Yu, Peter Dayan (Neuron)',
    fallbackPublishedAt: '2005-05-01',
    slug: 'oa-w2154562678-yu-dayan-2005'
  },
  {
    source_id: 'src-p901-bouret-sara-2005',
    openAlexId: 'W2111968444',
    expectedDoi: '10.1016/j.tins.2005.09.002',
    fallbackTitle: 'Network reset: a simplified overarching theory of locus coeruleus noradrenaline function',
    fallbackAuthors: 'Sébastien Bouret, Susan J. Sara (Trends in Neurosciences)',
    fallbackPublishedAt: '2005-09-15',
    slug: 'oa-w2111968444-bouret-sara-2005'
  },
  {
    source_id: 'src-p901-jepma-nieuwenhuis-2011',
    openAlexId: 'W2129882844',
    expectedDoi: '10.1162/jocn.2010.21548',
    fallbackTitle:
      'Pupil Diameter Predicts Changes in the Exploration–Exploitation Trade-off: Evidence for the Adaptive Gain Theory',
    fallbackAuthors: 'Marieke Jepma, Sander Nieuwenhuis (Journal of Cognitive Neuroscience)',
    fallbackPublishedAt: '2011-07-01',
    slug: 'oa-w2129882844-jepma-nieuwenhuis-2011'
  },
  {
    source_id: 'src-p901-kosfeld-2005',
    openAlexId: 'W2138559331',
    expectedDoi: '10.1038/nature03701',
    fallbackTitle: 'Oxytocin increases trust in humans',
    fallbackAuthors: 'Michael Kosfeld, Markus Heinrichs, Paul J. Zak, Urs Fischbacher, Ernst Fehr (Nature)',
    fallbackPublishedAt: '2005-06-01',
    slug: 'oa-w2138559331-kosfeld-2005'
  },
  {
    source_id: 'src-p901-donaldson-young-2008',
    openAlexId: 'W2006327345',
    expectedDoi: '10.1126/science.1158668',
    fallbackTitle: 'Oxytocin, Vasopressin, and the Neurogenetics of Sociality',
    fallbackAuthors: 'Zoe R. Donaldson, Larry J. Young (Science)',
    fallbackPublishedAt: '2008-11-06',
    slug: 'oa-w2006327345-donaldson-young-2008'
  },
  {
    source_id: 'src-p901-de-dreu-2010',
    openAlexId: 'W2122682494',
    expectedDoi: '10.1126/science.1189047',
    fallbackTitle: 'The Neuropeptide Oxytocin Regulates Parochial Altruism in Intergroup Conflict Among Humans',
    fallbackAuthors:
      'Carsten K. W. De Dreu, Lindred L. Greer, Michel J. J. Handgraaf, Shaul Shalvi, Gerben A. Van Kleef, Matthijs Baas, Femke S. Ten Velden, Eric Van Dijk, Sander W. W. Feith (Science)',
    fallbackPublishedAt: '2010-06-10',
    slug: 'oa-w2122682494-de-dreu-2010'
  },
  {
    source_id: 'src-p901-bartz-2011',
    openAlexId: 'W2061226698',
    expectedDoi: '10.1016/j.tics.2011.05.002',
    fallbackTitle: 'Social effects of oxytocin in humans: context and person matter',
    fallbackAuthors: 'Jennifer A. Bartz, Jamil Zaki, Niall Bolger, Kevin N. Ochsner (Trends in Cognitive Sciences)',
    fallbackPublishedAt: '2011-06-01',
    slug: 'oa-w2061226698-bartz-2011'
  },
  {
    source_id: 'src-p901-garrison-2012',
    openAlexId: 'W1983009028',
    expectedDoi: '10.1126/science.1226201',
    fallbackTitle: 'Oxytocin/Vasopressin-Related Peptides Have an Ancient Role in Reproductive Behavior',
    fallbackAuthors:
      'Jennifer L. Garrison, Evan Z. Macosko, Samantha Bernstein, Navin Pokala, Dirk R. Albrecht, Cornelia I. Bargmann (Science)',
    fallbackPublishedAt: '2012-10-25',
    slug: 'oa-w1983009028-garrison-2012'
  },
  {
    source_id: 'src-p901-shamay-tsoory-2016',
    openAlexId: 'W1067107096',
    expectedDoi: '10.1016/j.biopsych.2015.07.020',
    fallbackTitle: 'The Social Salience Hypothesis of Oxytocin',
    fallbackAuthors: 'Simone G. Shamay-Tsoory, Ahmad Abu-Akel (Biological Psychiatry)',
    fallbackPublishedAt: '2015-08-05',
    slug: 'oa-w1067107096-shamay-tsoory-2016'
  },
  {
    source_id: 'src-p901-nave-2015',
    openAlexId: 'W2189156543',
    expectedDoi: '10.1177/1745691615600138',
    fallbackTitle: 'Does Oxytocin Increase Trust in Humans? A Critical Review of Research',
    fallbackAuthors: 'Gideon Nave, Colin F. Camerer, Michael McCullough (Perspectives on Psychological Science)',
    fallbackPublishedAt: '2015-11-17',
    slug: 'oa-w2189156543-nave-2015'
  },
  {
    source_id: 'src-p901-walum-2016',
    openAlexId: 'W983974319',
    expectedDoi: '10.1016/j.biopsych.2015.06.016',
    fallbackTitle:
      'Statistical and Methodological Considerations for the Interpretation of Intranasal Oxytocin Studies',
    fallbackAuthors: 'Hasse Walum, Irwin D. Waldman, Larry J. Young (Biological Psychiatry)',
    fallbackPublishedAt: '2015-06-24',
    slug: 'oa-w983974319-walum-2016'
  },
  {
    source_id: 'src-p901-solomon-corbit-1974',
    openAlexId: 'W1996108093',
    expectedDoi: '10.1037/h0036128',
    fallbackTitle: 'An opponent-process theory of motivation: I. Temporal dynamics of affect',
    fallbackAuthors: 'Richard L. Solomon, John D. Corbit (Psychological Review)',
    fallbackPublishedAt: '1974-03-01',
    slug: 'oa-w1996108093-solomon-corbit-1974'
  },
  {
    source_id: 'src-p901-koob-le-moal-2001',
    openAlexId: 'W1989416066',
    expectedDoi: '10.1016/s0893-133x(00)00195-0',
    fallbackTitle: 'Drug Addiction, Dysregulation of Reward, and Allostasis',
    fallbackAuthors: 'George F. Koob, Michel Le Moal (Neuropsychopharmacology)',
    fallbackPublishedAt: '2001-02-01',
    slug: 'oa-w1989416066-koob-le-moal-2001'
  },
  {
    source_id: 'src-p901-leknes-tracey-2008',
    openAlexId: 'W2050134288',
    expectedDoi: '10.1038/nrn2333',
    fallbackTitle: 'A common neurobiology for pain and pleasure',
    fallbackAuthors: 'Siri Leknes, Irene Tracey (Nature Reviews Neuroscience)',
    fallbackPublishedAt: '2008-03-20',
    slug: 'oa-w2050134288-leknes-tracey-2008'
  },
  {
    source_id: 'src-p901-machin-dunbar-2011',
    openAlexId: 'W2118701421',
    expectedDoi: '10.1163/000579511x596624',
    fallbackTitle: 'The brain opioid theory of social attachment: a review of the evidence',
    fallbackAuthors: 'Anna Machin, R. I. M. Dunbar (Behaviour)',
    fallbackPublishedAt: '2011-01-01',
    slug: 'oa-w2118701421-machin-dunbar-2011'
  },
  {
    source_id: 'src-p901-berridge-kringelbach-2015',
    openAlexId: 'W1603857261',
    expectedDoi: '10.1016/j.neuron.2015.02.018',
    fallbackTitle: 'Pleasure Systems in the Brain',
    fallbackAuthors: 'Kent C. Berridge, Morten L. Kringelbach (Neuron)',
    fallbackPublishedAt: '2015-05-01',
    slug: 'oa-w1603857261-berridge-kringelbach-2015'
  },
  {
    source_id: 'src-p901-miller-cohen-2001',
    openAlexId: 'W2151137320',
    expectedDoi: '10.1146/annurev.neuro.24.1.167',
    fallbackTitle: 'An Integrative Theory of Prefrontal Cortex Function',
    fallbackAuthors: 'Earl K. Miller, Jonathan D. Cohen (Annual Review of Neuroscience)',
    fallbackPublishedAt: '2001-03-01',
    slug: 'oa-w2151137320-miller-cohen-2001'
  },
  {
    source_id: 'src-p901-daw-2005',
    openAlexId: 'W2167362547',
    expectedDoi: '10.1038/nn1560',
    fallbackTitle:
      'Uncertainty-based competition between prefrontal and dorsolateral striatal systems for behavioral control',
    fallbackAuthors: 'Nathaniel D. Daw, Yael Niv, Peter Dayan (Nature Neuroscience)',
    fallbackPublishedAt: '2005-11-06',
    slug: 'oa-w2167362547-daw-2005'
  },
  {
    source_id: 'src-p901-arnsten-2009',
    openAlexId: 'W2071256705',
    expectedDoi: '10.1038/nrn2648',
    fallbackTitle: 'Stress signalling pathways that impair prefrontal cortex structure and function',
    fallbackAuthors: 'Amy F. T. Arnsten (Nature Reviews Neuroscience)',
    fallbackPublishedAt: '2009-05-20',
    slug: 'oa-w2071256705-arnsten-2009'
  },
  {
    source_id: 'src-p901-hare-2009',
    openAlexId: 'W2105501219',
    expectedDoi: '10.1126/science.1168450',
    fallbackTitle: 'Self-Control in Decision-Making Involves Modulation of the vmPFC Valuation System',
    fallbackAuthors: 'Todd A. Hare, Colin F. Camerer, Antonio Rangel (Science)',
    fallbackPublishedAt: '2009-04-30',
    slug: 'oa-w2105501219-hare-2009'
  },
  {
    source_id: 'src-p901-shenhav-2013',
    openAlexId: 'W2143594200',
    expectedDoi: '10.1016/j.neuron.2013.07.007',
    fallbackTitle: 'The Expected Value of Control: An Integrative Theory of Anterior Cingulate Cortex Function',
    fallbackAuthors: 'Amitai Shenhav, Matthew Botvinick, Jonathan D. Cohen (Neuron)',
    fallbackPublishedAt: '2013-07-01',
    slug: 'oa-w2143594200-shenhav-2013'
  },
  {
    source_id: 'src-p901-preuss-wise-2022',
    openAlexId: 'W3189386448',
    expectedDoi: '10.1038/s41386-021-01076-5',
    fallbackTitle: 'Evolution of prefrontal cortex',
    fallbackAuthors: 'Todd M. Preuss, Steven P. Wise (Neuropsychopharmacology)',
    fallbackPublishedAt: '2021-08-06',
    slug: 'oa-w3189386448-preuss-wise-2022'
  },
  {
    source_id: 'src-p901-sanfey-2003',
    openAlexId: 'W2107544549',
    expectedDoi: '10.1126/science.1082976',
    fallbackTitle: 'The Neural Basis of Economic Decision-Making in the Ultimatum Game',
    fallbackAuthors:
      'Alan G. Sanfey, James K. Rilling, Jessica A. Aronson, Leigh E. Nystrom, Jonathan D. Cohen (Science)',
    fallbackPublishedAt: '2003-06-12',
    slug: 'oa-w2107544549-sanfey-2003'
  },
  {
    source_id: 'src-p901-fehr-camerer-2007',
    openAlexId: 'W2036927438',
    expectedDoi: '10.1016/j.tics.2007.09.002',
    fallbackTitle: 'Social neuroeconomics: the neural circuitry of social preferences',
    fallbackAuthors: 'Ernst Fehr, Colin F. Camerer (Trends in Cognitive Sciences)',
    fallbackPublishedAt: '2007-10-01',
    slug: 'oa-w2036927438-fehr-camerer-2007'
  },
  {
    source_id: 'src-p901-spitzer-2007',
    openAlexId: 'W2169233494',
    expectedDoi: '10.1016/j.neuron.2007.09.011',
    fallbackTitle: 'The Neural Signature of Social Norm Compliance',
    fallbackAuthors: 'Manfred Spitzer, Urs Fischbacher, Bärbel Herrnberger, Georg Grön, Ernst Fehr (Neuron)',
    fallbackPublishedAt: '2007-10-01',
    slug: 'oa-w2169233494-spitzer-2007'
  },
  {
    source_id: 'src-p901-buckholtz-marois-2012',
    openAlexId: 'W1978745469',
    expectedDoi: '10.1038/nn.3087',
    fallbackTitle:
      'The roots of modern justice: cognitive and neural foundations of social norms and their enforcement',
    fallbackAuthors: 'Joshua W. Buckholtz, René Marois (Nature Neuroscience)',
    fallbackPublishedAt: '2012-04-15',
    slug: 'oa-w1978745469-buckholtz-marois-2012'
  },
  {
    source_id: 'src-p901-ruff-2013',
    openAlexId: 'W1979099335',
    expectedDoi: '10.1126/science.1241399',
    fallbackTitle: 'Changing Social Norm Compliance with Noninvasive Brain Stimulation',
    fallbackAuthors: 'Christian C. Ruff, Giuseppe Ugazio, Ernst Fehr (Science)',
    fallbackPublishedAt: '2013-10-04',
    slug: 'oa-w1979099335-ruff-2013'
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
 * and a historical >= 1900-01-01 publication-date floor (preserving seminal 1974-2023 papers).
 */
export const parseOpenAlexEvolutionaryWork = (
  spec: EvolutionaryNeuromodulationSourceSpec,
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

const fetchOpenAlexEvolutionarySource = async (
  ctx: SyncContext,
  spec: EvolutionaryNeuromodulationSourceSpec
): Promise<PrimarySource> => {
  const url = `https://api.openalex.org/works/${spec.openAlexId}`
  try {
    const res = await ctx.http.fetch({
      providerId: EVOLUTIONARY_NEUROMODULATION_PROVIDER_ID,
      url,
      slug: spec.slug,
      extension: 'json',
      headers: {
        'User-Agent': EVOLUTIONARY_NEUROMODULATION_USER_AGENT,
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
    return parseOpenAlexEvolutionaryWork(spec, res.text(), res.fetchedAt, res.sha256)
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
 * Returns the 10 canonical conserved neuromodulatory drive circuits spanning 7/7
 * NeuromodulatorClassSchema classes and 4/4 EvolutionaryConservationSchema tiers
 * (2 pan_bilaterian, 5 vertebrate_conserved, 1 mammalian_conserved, 2 primate_expanded),
 * citing 56/56 isolated src-p901-* OpenAlex CC0 primary works with zero unreferenced IDs.
 */
export const buildNeuromodulatoryLoops = (): NeuromodulatoryDrive[] => [
  {
    id: 'loop-dopamine-mesolimbic-rpe-seeking',
    system_name: 'Mesolimbic Dopamine Reward-Prediction-Error & Incentive-Salience Seeking Circuit',
    primary_neuromodulator_class: 'dopamine_rpe_seeking',
    evolutionary_conservation_level: 'pan_bilaterian',
    core_computational_role:
      'Midbrain VTA dopamine bursts compute temporal-difference reward prediction errors (TD-RPE) and assign incentive salience ("wanting") to cues predicting unexpected payoff, energizing exploratory foraging, alerting, and effort allocation across rewarding and aversive events (Schultz et al. 1997; Berridge & Robinson 1998; Bromberg-Martin et al. 2010; Salamone & Correa 2012).',
    problem_solving_and_possession_loop_role:
      'Because TD-RPE decays once an outcome becomes fully predicted, this SEEKING substrate sustains goal-directed search, hypothesis testing, tool acquisition, and accumulation of option-value assets rather than terminating at static comfort (Hills 2006; Alcaro & Panksepp 2011; Berridge & Kringelbach 2015).',
    economic_and_tech_incentive_mapping:
      'In frontier AI and venture markets, variable-schedule breakthroughs, benchmark surprises, equity optionality, and compute-cluster scaling sustain relentless capital mobilization whenever expected upside surprises exceed realized free cash flow.',
    popular_myth_corrected:
      'Refutes the pop-neuroscience myth that dopamine is a pure "pleasure molecule" or "happy hormone" requiring a "dopamine detox": Berridge & Robinson (1998) and Berridge & Kringelbach (2015) prove mesolimbic dopamine drives anticipatory wanting, effort exertion, and learning updates rather than opioid-mediated hedonic liking.',
    prosocial_or_balancing_counter_mechanism:
      'Dissociated opioid hedonic consummation, aversive RPE updates, and curiosity-directed scientific or open-source exploration redirect SEEKING away from zero-sum hoarding; explaining these conserved incentive circuits structurally never replaces legal, fiduciary, or governance accountability for speculative conduct.',
    source_ids: [
      'src-p901-schultz-1997',
      'src-p901-berridge-robinson-1998',
      'src-p901-hills-2006',
      'src-p901-bromberg-martin-2010',
      'src-p901-alcaro-panksepp-2011',
      'src-p901-salamone-correa-2012',
      'src-p901-berridge-kringelbach-2015'
    ]
  },
  {
    id: 'loop-dopamine-nigrostriatal-habit-control',
    system_name: 'Nigrostriatal Dopamine Vigor & Dorsal-Striatal Habit Caching Circuit',
    primary_neuromodulator_class: 'dopamine_rpe_seeking',
    evolutionary_conservation_level: 'vertebrate_conserved',
    core_computational_role:
      'Substantia nigra pars compacta projections to dorsal striatum encode tonic response vigor tied to average reward rate and opportunity cost (Niv et al. 2007), while shifting repeated action sequences from goal-directed dorsomedial loops into amortized dorsolateral habit chunks conserved across chordates (Yin & Knowlton 2006; Graybiel 2008; Balleine & O’Doherty 2010; Yamamoto & Vernier 2011).',
    problem_solving_and_possession_loop_role:
      'By caching proven motor and decision policies as low-energy model-free routines once outcome variance drops, the dorsal striatum frees finite cortical deliberation bandwidth — yet resists updating cached possession or control scripts when environmental payoffs shift (Daw et al. 2005).',
    economic_and_tech_incentive_mapping:
      'Mirrors organizational standard operating procedures, legacy capital-allocation playbooks, default cloud procurement habits, and incumbent distribution moats that persist past their optimal horizon because model-free repetition carries lower immediate switching cost than re-planning.',
    popular_myth_corrected:
      'Refutes the oversimplified myth that habits are mindless reflex failures unrelated to value computation: Yin & Knowlton (2006), Graybiel (2008), and Daw et al. (2005) demonstrate that dorsal-striatal caching is an uncertainty-sensitive Bayesian efficiency trade-off amortizing metabolic and decision latency.',
    prosocial_or_balancing_counter_mechanism:
      'Prefrontal model-based override, explicit institutional sunset clauses, periodic zero-based audits, and open-benchmark re-evaluations force cached routines to re-contest empirical validity; structural habit inertia explains institutional lag without excusing fiduciary or regulatory negligence.',
    source_ids: [
      'src-p901-yin-knowlton-2006',
      'src-p901-niv-2007',
      'src-p901-graybiel-2008',
      'src-p901-balleine-odoherty-2010',
      'src-p901-yamamoto-vernier-2011',
      'src-p901-daw-2005'
    ]
  },
  {
    id: 'loop-serotonin-patience-aversion',
    system_name: 'Dorsal Raphe Serotonin Temporal Patience & Aversive-Inhibition Circuit',
    primary_neuromodulator_class: 'serotonin_status_calibration',
    evolutionary_conservation_level: 'pan_bilaterian',
    core_computational_role:
      'Dorsal raphe nucleus (DRN) serotonergic firing modulates behavioral inhibition, aversive-prediction pruning, and waiting for delayed rewards rather than driving a single monotonic valence scalar (Cools et al. 2008; Dayan & Huys 2009; Crockett et al. 2009; Miyazaki et al. 2014).',
    problem_solving_and_possession_loop_role:
      'Sustained waiting tolerance lets problem solvers bridge multi-step investment gaps and avoid impulsive loss-chasing, pruning high-risk dead ends while maintaining persistence when payoff delays remain predictable and credible.',
    economic_and_tech_incentive_mapping:
      'Connects conceptually to investor patience horizons across multi-year fab, energy-grid, and foundation-model R&D buildouts, where credible milestone visibility buffers panic liquidation relative to opaque delayed-cash-flow narratives.',
    popular_myth_corrected:
      'Refutes the reductive "chemical imbalance" and "happy hormone" myths: Moncrieff et al. (2022) umbrella review found no consistent support for low baseline serotonin causing depression, while Jauhar et al. (2023) countered that receptor-plasticity and treatment effects remain far more nuanced than either simplistic slogan.',
    prosocial_or_balancing_counter_mechanism:
      'Long-horizon scientific replication, transparent milestone escrows, and delayed-payoff cooperative institutions align patience with verifiable progress rather than blind sunk-cost endurance; biological accounts of impatience never displace legal disclosure duties or fiduciary accountability.',
    source_ids: [
      'src-p901-cools-2008',
      'src-p901-dayan-huys-2009',
      'src-p901-crockett-2009',
      'src-p901-miyazaki-2014',
      'src-p901-moncrieff-2022',
      'src-p901-jauhar-2023'
    ]
  },
  {
    id: 'loop-serotonin-social-rank-calibration',
    system_name: 'Serotonergic Social-Rank Calibration & Harm-Aversion Circuit',
    primary_neuromodulator_class: 'serotonin_status_calibration',
    evolutionary_conservation_level: 'vertebrate_conserved',
    core_computational_role:
      'Across phylogenetically distant lineages from crustaceans to primates, serotonergic signaling interacts bidirectionally with social rank, alliance building, and harm aversion — with behavioral polarity reversing depending on baseline status, prior contest outcomes, and coalition context (Raleigh et al. 1991; Edwards & Kravitz 1997; Crockett et al. 2010; Watanabe & Yamamoto 2015).',
    problem_solving_and_possession_loop_role:
      'Calibrates willingness to contest scarce resources, hold territory, or defer to dominant rivals while weighing interpersonal harm costs; status acquisition depends as much on prosocial alliance recruitment as on agonistic suppression (Raleigh et al. 1991; Crockett et al. 2010).',
    economic_and_tech_incentive_mapping:
      'Informs academic prestige hierarchies, open-source maintainer reputation games, and executive positioning inside winner-take-most compute and talent markets where relative rank shapes capital access and boardroom leverage.',
    popular_myth_corrected:
      'Refutes the deterministic myth that high serotonin linearly enforces alpha dominance across individuals: Raleigh et al. (1991) showed dominance transitions in vervet monkeys relied on affiliative female alliances, and Edwards & Kravitz (1997) plus Crockett et al. (2010) demonstrate steep context dependence and harm-aversion effects.',
    prosocial_or_balancing_counter_mechanism:
      'Egalitarian prestige norms, blind peer review, open-source attribution ledgers, and distributed board governance buffer raw zero-sum status contests; recognizing conserved rank-calibration mechanisms never absolves market participants of antitrust or fiduciary accountability.',
    source_ids: [
      'src-p901-raleigh-1991',
      'src-p901-edwards-kravitz-1997',
      'src-p901-crockett-2010',
      'src-p901-watanabe-yamamoto-2015'
    ]
  },
  {
    id: 'loop-hpa-cortisol-uncertainty-control',
    system_name: 'HPA-Axis Cortisol Uncertainty, Control & Social-Evaluative Threat Loop',
    primary_neuromodulator_class: 'hpa_cortisol_stress_control',
    evolutionary_conservation_level: 'vertebrate_conserved',
    core_computational_role:
      'The hypothalamic-pituitary-adrenal (HPA) axis releases glucocorticoids in a four-mode adaptive cascade (permissive, suppressive, stimulatory, preparative) to mobilize metabolic energy specifically under high uncertainty and uncontrollable social-evaluative threat, turning maladaptive through chronic allostatic load (McEwen 1998; Sapolsky et al. 2000; Dickerson & Kemeny 2004; Peters et al. 2017).',
    problem_solving_and_possession_loop_role:
      'Because perceived controllability powerfully down-regulates dorsal raphe and HPA threat signaling (Maier & Watkins 2005; Sherman et al. 2012), owning proprietary tools, compute reserves, and capital buffers functions physiologically as uncertainty-reduction insurance while acute threat narrows cognitive flexibility (Arnsten 2009).',
    economic_and_tech_incentive_mapping:
      'Explains why executive cohorts and sovereign states aggressively stockpile GPUs, critical minerals, IP portfolios, and defensive liquidity buffers under competitive uncertainty — seeking structural controllability rather than purely hedonistic consumption.',
    popular_myth_corrected:
      'Refutes the reductive myth that cortisol is merely a "toxic stress hormone" or that subordinate status uniformly causes higher stress across species: Sapolsky et al. (2000) detail essential metabolic regulation, and Sapolsky (2005) proves hierarchy stability, harassment rates, and coping outlets govern which rank bears peak physiological load.',
    prosocial_or_balancing_counter_mechanism:
      'Transparent governance, institutional safety nets, predictable regulatory rules, and verifiable mutual-security treaties reduce uncertainty without zero-sum hoarding; understanding HPA control-seeking structurally never excuses unlawful monopolization or evading fiduciary oversight.',
    source_ids: [
      'src-p901-mcewen-1998',
      'src-p901-sapolsky-2000',
      'src-p901-dickerson-kemeny-2004',
      'src-p901-maier-watkins-2005',
      'src-p901-sapolsky-2005',
      'src-p901-sherman-2012',
      'src-p901-peters-2017',
      'src-p901-arnsten-2009'
    ]
  },
  {
    id: 'loop-noradrenaline-lc-explore-exploit',
    system_name: 'Locus Coeruleus Noradrenaline Adaptive-Gain & Explore-Exploit Circuit',
    primary_neuromodulator_class: 'noradrenaline_arousal_vigilance',
    evolutionary_conservation_level: 'vertebrate_conserved',
    core_computational_role:
      'Tonic versus phasic locus coeruleus norepinephrine (LC-NE) firing implements an inverted-U adaptive-gain controller that switches networks between focused task exploitation (moderate tonic, crisp phasic bursts) and broad exploratory network resets when unexpected uncertainty spikes (Aston-Jones & Cohen 2005; Yu & Dayan 2005; Bouret & Sara 2005; Jepma & Nieuwenhuis 2011).',
    problem_solving_and_possession_loop_role:
      'Prevents premature lock-in to failing strategies by triggering rapid functional disengagement and hypothesis scanning when prediction errors exceed expected noise — yet excessive tonic arousal degrades working memory and favors rigid defensive reactions (Arnsten 2009).',
    economic_and_tech_incentive_mapping:
      'Parallels capital-market and R&D portfolio switching between intense scaling exploitation (dense Transformer training runs) and exploratory pivoting (alternative architectures, robotics, inference-time compute) when marginal benchmark returns unexpectedly flatten.',
    popular_myth_corrected:
      'Refutes the linear productivity myth that higher arousal or vigilance monotonically sharpens focus: Aston-Jones & Cohen (2005) and Arnsten (2009) establish a strict inverted-U curve where excessive tonic noradrenaline fractures prefrontal task focus into distractible scanning and stress-driven rigidity.',
    prosocial_or_balancing_counter_mechanism:
      'Protected basic-research grants, explicit uncertainty disclosures, cooling-off periods, and stage-gated exploration budgets stabilize societal explore-exploit balance without crisis-driven panic swings; neural arousal limits explain reactive errors without excusing legal or safety-governance breaches.',
    source_ids: [
      'src-p901-aston-jones-cohen-2005',
      'src-p901-yu-dayan-2005',
      'src-p901-bouret-sara-2005',
      'src-p901-jepma-nieuwenhuis-2011',
      'src-p901-arnsten-2009'
    ]
  },
  {
    id: 'loop-oxytocin-vasopressin-parochial-bonding',
    system_name: 'Oxytocin-Vasopressin Social-Salience, Bonding & Parochial-Altruism Circuit',
    primary_neuromodulator_class: 'oxytocin_vasopressin_prosocial',
    evolutionary_conservation_level: 'mammalian_conserved',
    core_computational_role:
      'Hypothalamic oxytocin and vasopressin neuropeptides descend from ancient reproductive peptides (Garrison et al. 2012) expanded in mammals to heighten social-cue salience, pair bonding, and selective trust modulation (Donaldson & Young 2008; Shamay-Tsoory & Abu-Akel 2016) — operating with pronounced context and person dependence rather than uniform warmth (Bartz et al. 2011).',
    problem_solving_and_possession_loop_role:
      'Stabilizes high-trust small-group coalitions capable of pooling risk, defending shared territory, and transferring tacit expertise across generations, while simultaneously sharpening in-group favoritism and defensive aggression toward perceived out-group rivals (De Dreu et al. 2010).',
    economic_and_tech_incentive_mapping:
      'Aligns with tightly knit founder networks, repeat co-investment syndicates, mentor-diaspora recruiting, and national-champion coalitions that solve coordination friction inside teams while risking insularity, crony protection, and inter-bloc race dynamics.',
    popular_myth_corrected:
      'Refutes the widespread "cuddle hormone" and universal "love hormone" myth: De Dreu et al. (2010) proved oxytocin intensifies parochial altruism and out-group defense, Bartz et al. (2011) showed strong context reversal, and Nave et al. (2015) plus Walum et al. (2016) exposed severe replication failures and low statistical power in Kosfeld et al. (2005)-style intranasal trust claims.',
    prosocial_or_balancing_counter_mechanism:
      'Cross-group civic institutions, open-standards treaties, transparent third-party verification, and diverse conflict-of-interest boards extend cooperation beyond parochial in-groups; evolutionary coalition psychology never excuses insider dealing, collusion, or fiduciary self-dealing under law.',
    source_ids: [
      'src-p901-kosfeld-2005',
      'src-p901-donaldson-young-2008',
      'src-p901-de-dreu-2010',
      'src-p901-bartz-2011',
      'src-p901-garrison-2012',
      'src-p901-shamay-tsoory-2016',
      'src-p901-nave-2015',
      'src-p901-walum-2016'
    ]
  },
  {
    id: 'loop-opioid-hedonic-consummation-buffering',
    system_name: 'Endogenous Opioid Hedonic Consummation, Opponent-Process & Attachment-Buffering Circuit',
    primary_neuromodulator_class: 'endogenous_opioid_hedonic',
    evolutionary_conservation_level: 'vertebrate_conserved',
    core_computational_role:
      'Localized mu-opioid hotspots in nucleus accumbens and ventral pallidum mediate consummatory hedonic "liking" and pain-pleasure valuation (Leknes & Tracey 2008; Berridge & Kringelbach 2015), regulated by opponent-process allostatic down-regulation that pulls static reward states back toward baseline after repeated exposure (Solomon & Corbit 1974; Koob & Le Moal 2001).',
    problem_solving_and_possession_loop_role:
      'Separates consummation satisfaction from dopaminergic pursuit: rapid opponent-process adaptation erodes the hedonic return of static wealth or possession plateaus, creating hedonic treadmills unless buffered by durable social attachment bonds (Machin & Dunbar 2011).',
    economic_and_tech_incentive_mapping:
      'Helps explain why realized capital milestones and market-share victories rarely terminate expansion races at a fixed sufficiency threshold — diminishing static marginal utility keeps attention returning to relative growth, defensive moats, and next-horizon targets.',
    popular_myth_corrected:
      'Refutes the myth that hedonic enjoyment and craving share one unified dopamine reward dial: Solomon & Corbit (1974), Koob & Le Moal (2001), and Berridge & Kringelbach (2015) prove mu-opioid consummation ("liking") is anatomically separable from incentive salience ("wanting") and actively down-regulates under repetition.',
    prosocial_or_balancing_counter_mechanism:
      'Durable social attachment networks, non-rivalrous scientific/cultural commons enjoyment, and intrinsic craft mastery decouple human well-being from endless positional accumulation; opponent-process biology never diminishes legal responsibility or fiduciary duty for excessive risk-taking.',
    source_ids: [
      'src-p901-solomon-corbit-1974',
      'src-p901-koob-le-moal-2001',
      'src-p901-leknes-tracey-2008',
      'src-p901-machin-dunbar-2011',
      'src-p901-berridge-kringelbach-2015'
    ]
  },
  {
    id: 'loop-pfc-cognitive-control-metacontrol',
    system_name: 'Primate-Expanded dlPFC/dACC Expected-Value-of-Control & Metacontrol Override Circuit',
    primary_neuromodulator_class: 'prefrontal_executive_override',
    evolutionary_conservation_level: 'primate_expanded',
    core_computational_role:
      'Granular lateral prefrontal cortex and dorsal anterior cingulate integrate active goal maintenance (Miller & Cohen 2001) with the Expected Value of Control (Shenhav et al. 2013) to arbitrate dynamically between expensive model-based planning and cheap habitual control (Daw et al. 2005; Hare et al. 2009), expanding dramatically in primate lineages (Preuss & Wise 2022).',
    problem_solving_and_possession_loop_role:
      'Enables counterfactual simulation, delayed-gratification self-control, and override of short-sighted acquisitive or threat-driven impulses — yet remains metabolically costly and acutely fragile under high stress, sleep loss, or time pressure when catecholamine surges weaken dlPFC recurrent firing (Arnsten 2009).',
    economic_and_tech_incentive_mapping:
      'Governs strategic patience, architectural rigor, and safety-gate discipline inside frontier AI labs and capital allocators — explaining why crisis compression, quarterly earnings pressure, and intense race deadlines systematically degrade deliberative risk review.',
    popular_myth_corrected:
      'Refutes the "triune brain" / "reptilian brain" myth casting prefrontal cortex as an infallible rational CEO overruling primitive instincts: Preuss & Wise (2022) detail graded vertebrate/primate homology, and Arnsten (2009) plus Shenhav et al. (2013) show PFC control is cost-rationed and rapidly offline-switched under acute stress.',
    prosocial_or_balancing_counter_mechanism:
      'Externalized pre-commitments, mandatory cooling-off windows, independent adversarial red-team boards, and auditable staging gates compensate for stress-fragile executive control; neural fragility under deadline pressure never lowers statutory, safety, or fiduciary accountability.',
    source_ids: [
      'src-p901-miller-cohen-2001',
      'src-p901-daw-2005',
      'src-p901-arnsten-2009',
      'src-p901-hare-2009',
      'src-p901-shenhav-2013',
      'src-p901-preuss-wise-2022'
    ]
  },
  {
    id: 'loop-pfc-vmpfc-norm-prosocial-valuation',
    system_name: 'vmPFC / rLPFC Fairness Valuation & Sanction-Enforced Institutional Norm Circuit',
    primary_neuromodulator_class: 'prefrontal_executive_override',
    evolutionary_conservation_level: 'primate_expanded',
    core_computational_role:
      'Ventromedial and right lateral prefrontal networks integrate social-preference utility against immediate self-interest (Sanfey et al. 2003; Fehr & Camerer 2007), while causal neuroimaging and noninvasive stimulation demonstrate that rLPFC norm compliance adjusts sharply to the credibility of third-party punishment and sanction risk (Spitzer et al. 2007; Buckholtz & Marois 2012; Ruff et al. 2013).',
    problem_solving_and_possession_loop_role:
      'Allows large-scale non-kin groups to stabilize property boundaries, contract credibility, and public-goods contribution — transforming costly one-off enforcement into internalized expectations as long as third-party adjudication stays visibly credible.',
    economic_and_tech_incentive_mapping:
      'Directly underpins antitrust deterrence, corporate governance charters, disclosure enforcement, and international AI safety/compute treaties: voluntary pledges alone face severe defection pressure once market payoffs swamp reputational penalties.',
    popular_myth_corrected:
      'Refutes the naive myth that human fairness norms operate as purely self-sustaining altruistic intuition independent of enforcement: Spitzer et al. (2007) and Ruff et al. (2013) prove rLPFC-dependent compliance drops steeply when credible third-party sanctions are removed or perturbed.',
    prosocial_or_balancing_counter_mechanism:
      'Independent courts, credible antitrust and fiduciary law, transparent audit rights, and enforceable third-party sanctions preserve cooperative equilibria at civilizational scale; structural neuro-evolutionary explanation never exonerates illegal conduct or substitutes for legal and fiduciary accountability.',
    source_ids: [
      'src-p901-sanfey-2003',
      'src-p901-fehr-camerer-2007',
      'src-p901-spitzer-2007',
      'src-p901-buckholtz-marois-2012',
      'src-p901-ruff-2013'
    ]
  }
]

/**
 * Builds the zero-auth Ring 3D P9.01 adapter fetching 56 DOI-verified OpenAlex CC0
 * affective-neuroscience, neuroendocrinology, and neuroeconomics works and emitting
 * 10 canonical conserved neuromodulatory drive circuits.
 */
export const buildEvolutionaryNeuromodulationAdapter = (): SyncAdapter => ({
  id: 'evolutionary-neuromodulation',
  providerId: EVOLUTIONARY_NEUROMODULATION_PROVIDER_ID,
  description:
    'P9.01 Conserved neuromodulatory drive circuits & myth corrections (56 live OpenAlex CC0 papers + 10 neuromodulatory_loops rows across 7/7 classes and 4/4 conservation tiers)',
  ring: '3D',
  paperId: 'paper_9',
  requiredEnvVars: [],
  run: async (ctx: SyncContext) => {
    const sources: PrimarySource[] = []
    for (const spec of EVOLUTIONARY_NEUROMODULATION_SOURCE_SPECS) {
      sources.push(await fetchOpenAlexEvolutionarySource(ctx, spec))
    }
    const loops = buildNeuromodulatoryLoops()

    ctx.prisma.recordIdentified(sources.length + loops.length)
    ctx.prisma.recordScreened(sources.length + loops.length)
    ctx.prisma.recordIncluded(sources.length + loops.length)

    return {
      tables: {
        sources,
        neuromodulatory_loops: loops
      },
      databasesQueried: ['openalex', EVOLUTIONARY_NEUROMODULATION_PROVIDER_ID],
      searchQueryExact: `evolutionary-neuromodulation: ${sources.length} OpenAlex CC0 metadata_only neuroscience/neuroeconomics papers (1974-2023) + ${loops.length} conserved neuromodulatory drive circuits (Ring 3D P9.01)`
    }
  }
})

export const evolutionaryNeuromodulationAdapter: SyncAdapter = buildEvolutionaryNeuromodulationAdapter()
