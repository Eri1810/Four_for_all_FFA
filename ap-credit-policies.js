// Verified policies are keyed by directory ID, then exam ID. Each rule lists the exact covered scores.
// Outcomes: course, elective, placement or no-credit. Include placement alongside an award when published.
const TOURO_AP_SOURCE = 'https://www.touro.edu/consumer-information/undergraduate-transfer-credit-policy/ap/';
const TOURO_LANDER_AP_POLICIES = {
  'calculus-ab': {
    source: TOURO_AP_SOURCE,
    rules: [
      { scores: [1, 2, 3], outcome: 'no-credit' },
      { scores: [4, 5], outcome: 'course', course: 'MATN 121 · Calculus I', credits: 4 },
    ],
  },
};
const TOURO_NYSCAS_AP_POLICIES = {
  'calculus-ab': {
    source: TOURO_AP_SOURCE,
    rules: [
      { scores: [1, 2, 3], outcome: 'no-credit' },
      { scores: [4, 5], outcome: 'elective', course: 'GSMN BLCR · Mathematics blanket credit', credits: 4 },
    ],
  },
};

const BMCC_AP_POLICIES = {
  'calculus-ab': {
    source: 'https://help.bmcc.cuny.edu/37085/kb/article/131093/get-credit-ap-exam-scores',
    // The admissions CPL chart and knowledge base disagree on the award for score 5.
    rules: [
      { scores: [1, 2], outcome: 'no-credit' },
      {
        scores: [3, 4], outcome: 'course', course: 'MAT 301 · Analytic Geometry and Calculus I', credits: 4,
        catalog: 'https://bmcc.catalog.cuny.edu/courses/0888571',
      },
    ],
  },
};
const CSI_AP_POLICIES = {
  'calculus-ab': {
    source: 'https://www.csi.cuny.edu/sites/default/files/pdf/adultlearner/AP_Course_Equivalencies.pdf#page=1',
    // The admissions and adult learner charts disagree on the award for score 3.
    rules: [
      {
        scores: [1, 2], outcome: 'no-credit',
        source: 'https://www.csi.cuny.edu/admissions/applying-csi/advanced-placement-credit',
      },
      {
        scores: [4, 5], outcome: 'course', course: 'MTH 231 · Analytic Geometry and Calculus I', credits: 3,
        catalog: 'https://csi-undergraduate.catalog.cuny.edu/courses/0661141',
      },
    ],
  },
};
const FORDHAM_AP_POLICIES = {
  'calculus-ab': {
    source: 'https://www.fordham.edu/undergraduate-admission/apply/',
    rules: [
      {
        scores: [4, 5], outcome: 'course', course: 'MATH 12AB · Transfer Calculus AB', credits: 3,
        details: 'Credit may satisfy core or major requirements depending on the program.',
        catalog: 'https://bulletin.fordham.edu/courses/math/',
      },
    ],
  },
};

const AP_CREDIT_POLICIES = {
  'john-jay': {
    'calculus-ab': {
      source: 'https://www.jjay.cuny.edu/academics/undergraduate-programs/credit-prior-learning/credit-exam/ap-exams',
      rules: [
        {
          scores: [1, 2], outcome: 'no-credit',
          source: 'https://jjay.smartcatalogiq.com/en/2026-2027/undergraduate-bulletin/academic-standards-and-policies/credit-for-prior-learning',
        },
        { scores: [3], outcome: 'course', course: 'MAT 141 · Pre-Calculus', credits: 3 },
        { scores: [4, 5], outcome: 'course', course: 'MAT 151 · Calculus I', credits: 4 },
      ],
    },
    precalculus: {
      source: 'https://www.jjay.cuny.edu/academics/undergraduate-programs/credit-prior-learning/credit-exam/ap-exams',
      rules: [
        {
          scores: [1, 2], outcome: 'no-credit',
          source: 'https://jjay.smartcatalogiq.com/en/2026-2027/undergraduate-bulletin/academic-standards-and-policies/credit-for-prior-learning',
        },
        { scores: [3], outcome: 'course', course: 'MAT 105 · College Algebra', credits: 3 },
        { scores: [4, 5], outcome: 'course', course: 'MAT 141 · Pre-Calculus', credits: 3 },
      ],
    },
  },
  'bronx-community': {
    'calculus-ab': {
      source: 'https://www.bcc.cuny.edu/wp-content/uploads/2026/08/bcc-ap-equivalents-summary-7_20_26-3.pdf',
      rules: [
        {
          scores: [1, 2], outcome: 'no-credit',
          source: 'https://www.bcc.cuny.edu/registrar/transfer-credit-evaluation/',
        },
        {
          scores: [3], outcome: 'course', course: 'MTH 30 · Precalculus Mathematics', credits: 4,
          catalog: 'https://bcc.catalog.cuny.edu/courses/0957971',
        },
        {
          scores: [4, 5], outcome: 'course', course: 'MTH 31 · Analytic Geometry and Calculus I', credits: 4,
          catalog: 'https://bcc.catalog.cuny.edu/courses/0957981',
        },
      ],
    },
    precalculus: {
      source: 'https://www.bcc.cuny.edu/wp-content/uploads/2026/08/bcc-ap-equivalents-summary-7_20_26-3.pdf',
      rules: [
        {
          scores: [1, 2], outcome: 'no-credit',
          source: 'https://www.bcc.cuny.edu/registrar/transfer-credit-evaluation/',
        },
        {
          scores: [3], outcome: 'course', course: 'MTH 28 · College Algebra and Elementary Trigonometry', credits: 3,
          catalog: 'https://bcc.catalog.cuny.edu/courses/1530161',
        },
        {
          scores: [4, 5], outcome: 'course', course: 'MTH 30 · Precalculus Mathematics', credits: 4,
          catalog: 'https://bcc.catalog.cuny.edu/courses/0957971',
        },
      ],
    },
  },
  'city-college': {
    'calculus-ab': {
      source: 'https://www.ccny.cuny.edu/admissions/advanced-placement-ap-equivalencies-guidelines',
      rules: [
        {
          scores: [1, 2], outcome: 'no-credit',
          source: 'https://ccny-undergraduate.catalog.cuny.edu/admissions-and-aid/admissions',
        },
        { scores: [3], outcome: 'elective', course: 'MATH 99902 · Liberal arts elective', credits: 3 },
        { scores: [4, 5], outcome: 'course', course: 'MATH 20100 · Calculus I', credits: 4 },
      ],
    },
    precalculus: {
      source: 'https://www.ccny.cuny.edu/admissions/advanced-placement-ap-equivalencies-guidelines',
      rules: [
        {
          scores: [1, 2], outcome: 'no-credit',
          source: 'https://ccny-undergraduate.catalog.cuny.edu/admissions-and-aid/admissions',
        },
        { scores: [3, 4], outcome: 'elective', course: 'MATH 99902 · Liberal arts elective', credits: 3 },
        { scores: [5], outcome: 'course', course: 'MATH 19500 · Precalculus', credits: 3 },
      ],
    },
  },
  'nyu-cas': {
    'calculus-ab': {
      source: 'https://bulletins.nyu.edu/undergraduate/arts-science/programs/mathematics-ba/mathematics-ba.pdf#page=4',
      rules: [
        {
          scores: [1, 2], outcome: 'no-credit',
          source: 'https://math.nyu.edu/dynamic/undergrad/ba-cas/calculus-vs-mfe/',
        },
        {
          scores: [3], outcome: 'no-credit',
          details: 'A score of 3 meets the prerequisite for Calculus I (MATH-UA 121).',
          source: 'https://math.nyu.edu/dynamic/undergrad/ba-cas/calculus-vs-mfe/',
        },
        {
          scores: [4, 5], outcome: 'course', course: 'MATH-UA 121 · Calculus I', credits: 4,
          placement: 'MATH-UA 122 · Calculus II',
        },
      ],
    },
  },
  'nyu-tandon': {
    'calculus-ab': {
      source: 'https://math.nyu.edu/dynamic/sites/tandon/bs-students/tandon-math-placement/ap-level-and-ib-exam-placement-policies/',
      rules: [
        {
          scores: [1, 2, 3], outcome: 'no-credit',
          source: 'https://bulletins.nyu.edu/nyu/policies/transfer/transfer.pdf#page=2',
        },
        {
          scores: [4, 5], outcome: 'course', course: 'MA-UY 1024 · Calculus I for Engineers', credits: 4,
          placement: 'MA-UY 1124 · Calculus II for Engineers',
          details: 'Applies to students entering Tandon in fall 2024 or later.',
        },
      ],
    },
    precalculus: {
      source: 'https://math.nyu.edu/dynamic/sites/tandon/bs-students/tandon-math-placement/ap-level-and-ib-exam-placement-policies/',
      rules: [
        {
          scores: [1, 2, 3], outcome: 'no-credit',
          source: 'https://bulletins.nyu.edu/nyu/policies/transfer/transfer.pdf#page=2',
        },
        {
          scores: [4, 5], outcome: 'placement', course: 'MA-UY 1024 · Calculus I for Engineers',
          details: 'MA-UY 914 Precalculus counts toward prerequisites only. Applies to students entering Tandon in fall 2024 or later.',
        },
      ],
    },
  },
  'queensborough-community': {
    'calculus-ab': {
      source: 'https://www.qcc.cuny.edu/academics/stnd-ap-exams-creditList.html',
      rules: [
        {
          scores: [1, 2], outcome: 'no-credit',
          source: 'https://www.cuny.edu/admissions/undergraduate/apply/credit/',
        },
        { scores: [3], outcome: 'course', course: 'MA-128 · Calculus for Technical and Business Students', credits: 4 },
        { scores: [4, 5], outcome: 'course', course: 'MA-441 · Analytic Geometry and Calculus I', credits: 4 },
      ],
    },
    precalculus: {
      source: 'https://www.qcc.cuny.edu/academics/stnd-ap-exams-creditList.html',
      rules: [
        {
          scores: [1, 2], outcome: 'no-credit',
          source: 'https://www.cuny.edu/admissions/undergraduate/apply/credit/',
        },
        { scores: [3, 4, 5], outcome: 'course', course: 'MA-440 · Precalculus Mathematics', credits: 4 },
      ],
    },
  },
  'touro-flatbush-lander': TOURO_LANDER_AP_POLICIES,
  'touro-kew-gardens': TOURO_LANDER_AP_POLICIES,
  'touro-lander-women': TOURO_LANDER_AP_POLICIES,
  'touro-flatbush-nyscas': TOURO_NYSCAS_AP_POLICIES,
  'touro-forest-hills': TOURO_NYSCAS_AP_POLICIES,
  'touro-harlem': TOURO_NYSCAS_AP_POLICIES,
  'touro-kings-highway': TOURO_NYSCAS_AP_POLICIES,
  'touro-neptune': TOURO_NYSCAS_AP_POLICIES,
  'touro-starrett-city': TOURO_NYSCAS_AP_POLICIES,
  'touro-times-square': TOURO_NYSCAS_AP_POLICIES,
  'baruch': {
    'calculus-ab': {
      source: 'https://enrollmentmanagement.baruch.cuny.edu/wp-content/uploads/sites/18/2022/03/Advanced-Placement.pdf#page=3',
      rules: [
        {
          scores: [1, 2], outcome: 'no-credit',
          source: 'https://www.cuny.edu/admissions/undergraduate/apply/credit/',
        },
        { scores: [3], outcome: 'elective', course: 'LAS-7000 · Liberal arts elective', credits: 3 },
        {
          scores: [4, 5], outcome: 'course', course: 'MTH 2610 · Calculus I', credits: 4,
          catalog: 'https://baruch-undergraduate.catalog.cuny.edu/courses/0931601/general-aoYks',
        },
      ],
    },
  },
  'bmcc': BMCC_AP_POLICIES,
  'bmcc-inwood': BMCC_AP_POLICIES,
  'college-of-staten-island': CSI_AP_POLICIES,
  'college-of-staten-island-st-george': CSI_AP_POLICIES,
  'cuny-professional-studies': {
    'calculus-ab': {
      source: 'https://sps.cuny.edu/academics/credit-prior-learning/credit-examination',
      rules: [
        { scores: [1, 2], outcome: 'no-credit' },
        {
          scores: [3, 4, 5], outcome: 'course', credits: 3,
          details: 'Fulfills the Math & Quantitative Reasoning Common Core requirement.',
        },
      ],
    },
  },
  'fit': {
    'calculus-ab': {
      source: 'https://www.fitnyc.edu/academics/courses-and-registration/registrar/transfer-credits/ap-exams.php',
      rules: [
        { scores: [1, 2], outcome: 'no-credit' },
        {
          scores: [3, 4, 5], outcome: 'course', course: 'MA 331 · Calculus', credits: 3,
          catalog: 'https://catalog.fitnyc.edu/undergraduate/courses/ma/ma.pdf#page=4',
        },
      ],
    },
  },
  'suny-maritime': {
    'calculus-ab': {
      source: 'https://www.sunymaritime.edu/sites/default/files/2026-11/suny-mc-college-catalog-2026-27.pdf#page=26',
      rules: [
        { scores: [1, 2, 3], outcome: 'no-credit' },
        { scores: [4, 5], outcome: 'course', course: 'MATH 101 · Calculus I', credits: 4 },
      ],
    },
  },
  'york': {
    'calculus-ab': {
      source: 'https://www.york.cuny.edu/registrar/exams/ap-exam',
      rules: [
        {
          scores: [1, 2], outcome: 'no-credit',
          source: 'https://www.cuny.edu/admissions/undergraduate/apply/credit/',
        },
        {
          scores: [3], outcome: 'course', course: 'MATH 120 · Precalculus', credits: 4,
          catalog: 'https://york-undergraduate.catalog.cuny.edu/departments/MATH-YRK/courses',
        },
        {
          scores: [4, 5], outcome: 'course', course: 'MATH 120 · Precalculus and MATH 121 · Calculus I', credits: 4,
          catalog: 'https://york-undergraduate.catalog.cuny.edu/departments/MATH-YRK/courses',
        },
      ],
    },
  },
  'barnard': {
    'calculus-ab': {
      source: 'https://barnard.edu/apscores',
      rules: [
        {
          scores: [4, 5], outcome: 'course', course: 'MATH UN1101 · Calculus I exemption', credits: 3,
          placement: 'Calculus II or Calculus III',
          details: 'Barnard awards exam credit for either Calculus AB or Calculus BC. Taking Calculus I forfeits the AB exam credit.',
          catalog: 'https://barnard.edu/placement-calculus-classes',
        },
      ],
    },
  },
  'cornell-aap-nyc': {
    'calculus-ab': {
      source: 'https://math.cornell.edu/ap',
      rules: [
        {
          scores: [4, 5], outcome: 'course', course: 'MATH 1110 · Calculus I exemption', credits: 4,
          details: 'For non-engineering majors. Your college or major determines how the credit applies. Taking MATH 1106 or MATH 1110 forfeits the exam credit.',
          catalog: 'https://courses.cornell.edu/architecture-art-planning/',
        },
      ],
    },
  },
  'fordham-lincoln-center': FORDHAM_AP_POLICIES,
  'fordham-rose-hill': FORDHAM_AP_POLICIES,
  'northeastern-nyc': {
    'calculus-ab': {
      source: 'https://admissions.northeastern.edu/wp-content/uploads/2026/06/AP-Transfer-Credit-Policy.pdf#page=1',
      rules: [
        {
          scores: [1, 2, 3], outcome: 'no-credit',
          details: 'Applies to Northeastern programs. Continuing Marymount Manhattan students should confirm their program requirements.',
        },
        {
          scores: [4, 5], outcome: 'course', course: 'MATH 1341 · Calculus 1 for Science and Engineering', credits: 4,
          details: 'Applies to Northeastern programs. Continuing Marymount Manhattan students should confirm their program requirements.',
        },
      ],
    },
    precalculus: {
      source: 'https://admissions.northeastern.edu/wp-content/uploads/2026/06/AP-Transfer-Credit-Policy.pdf#page=2',
      rules: [
        {
          scores: [1, 2, 3], outcome: 'no-credit',
          details: 'Applies to Northeastern programs. Continuing Marymount Manhattan students should confirm their program requirements.',
        },
        {
          scores: [4, 5], outcome: 'course', course: 'MATH 1120 · Precalculus', credits: 4,
          details: 'Applies to Northeastern programs. Continuing Marymount Manhattan students should confirm their program requirements.',
        },
      ],
    },
  },
  'pace-nyc': {
    'calculus-ab': {
      source: 'https://www.pace.edu/sites/default/files/2026-08/dyson-advanced-placement-courses.pdf#page=1',
      rules: [
        {
          scores: [1, 2, 3], outcome: 'no-credit',
          source: 'https://www.pace.edu/admission-and-aid/undergraduate-admission/how-apply/direct/ap-ib-university-and-college-credit',
        },
        { scores: [4, 5], outcome: 'course', course: 'MAT 131 · Calculus I', credits: 4 },
      ],
    },
  },
  'vanderbilt-nyc': {
    'calculus-ab': {
      source: 'https://as.vanderbilt.edu/math/calculus/',
      rules: [
        { scores: [1, 2, 3, 4], outcome: 'no-credit' },
        {
          scores: [5], outcome: 'course', course: 'MATH 1300 · Accelerated Single-Variable Calculus I', credits: 4,
          placement: 'MATH 1301 or MATH 1201, depending on major',
          details: 'The department recommends a starting course based on your major. Taking MATH 1201 can reduce the MATH 1300 AP credit.',
        },
      ],
    },
  },
  'yeshiva-beren': {
    'calculus-ab': {
      source: 'https://www.yu.edu/sites/default/files/inline-files/YU_Policy_on_Credit_Advanced%20Form%20_REVISED2-FInal.pdf',
      rules: [
        {
          scores: [1, 2, 3], outcome: 'no-credit',
          details: 'Applies to exams taken after May 2023 under the policy for Stern, Sy Syms, and Yeshiva College.',
        },
        {
          scores: [4, 5], outcome: 'course', course: 'MAT/MATH 1412', credits: 4,
          details: 'Applies to exams taken after May 2023. The policy counts this as Quantitative Skills at Stern and IDS 1010 at Sy Syms.',
        },
      ],
    },
    precalculus: {
      source: 'https://www.yu.edu/sites/default/files/inline-files/YU_Policy_on_Credit_Advanced%20Form%20_REVISED2-FInal.pdf#page=2',
      rules: [
        {
          scores: [1, 2, 3], outcome: 'no-credit',
          details: 'Applies to exams taken after May 2023 under the policy for Stern, Sy Syms, and Yeshiva College.',
        },
        {
          scores: [4, 5], outcome: 'course', course: 'MAT/MATH 1160 · Precalculus', credits: 3,
          details: 'Applies to exams taken after May 2023. The policy counts this as Quantitative Skills at Stern and toward total credits at Sy Syms.',
        },
      ],
    },
  },
  'yeshiva-wilf': {
    'calculus-ab': {
      source: 'https://www.yu.edu/sites/default/files/inline-files/YU_Policy_on_Credit_Advanced%20Form%20_REVISED2-FInal.pdf',
      rules: [
        {
          scores: [1, 2, 3], outcome: 'no-credit',
          details: 'Applies to exams taken after May 2023 under the policy for Stern, Sy Syms, and Yeshiva College.',
        },
        {
          scores: [4, 5], outcome: 'course', course: 'MAT/MATH 1412', credits: 4,
          details: 'Applies to exams taken after May 2023. The policy counts this toward EXQM at Yeshiva College and as IDS 1010 at Sy Syms.',
        },
      ],
    },
    precalculus: {
      source: 'https://www.yu.edu/sites/default/files/inline-files/YU_Policy_on_Credit_Advanced%20Form%20_REVISED2-FInal.pdf#page=2',
      rules: [
        {
          scores: [1, 2, 3], outcome: 'no-credit',
          details: 'Applies to exams taken after May 2023 under the policy for Stern, Sy Syms, and Yeshiva College.',
        },
        {
          scores: [4, 5], outcome: 'course', course: 'MAT/MATH 1160 · Precalculus', credits: 3,
          details: 'Applies to exams taken after May 2023. The policy counts this toward EXQM at Yeshiva College and toward total credits at Sy Syms.',
        },
      ],
    },
  },
  'akron-joffrey': {
    'calculus-ab': {
      source: 'https://bulletin.uakron.edu/undergraduate/important-policies/ap-information/ap-information.pdf',
      rules: [
        { scores: [1, 2], outcome: 'no-credit' },
        { scores: [3, 4, 5], outcome: 'course', course: 'MATH 221 · Analytic Geometry–Calculus I', credits: 4 },
      ],
    },
    precalculus: {
      source: 'https://bulletin.uakron.edu/undergraduate/important-policies/ap-information/ap-information.pdf',
      rules: [
        { scores: [1, 2], outcome: 'no-credit' },
        { scores: [3, 4, 5], outcome: 'course', course: 'MATH 149 · Precalculus Mathematics', credits: 4 },
      ],
    },
  },
  'kent-state-nyc': {
    'calculus-ab': {
      source: 'https://www.kent.edu/credittransfer/ap-chart',
      rules: [
        { scores: [1, 2], outcome: 'no-credit' },
        { scores: [3, 4, 5], outcome: 'course', course: 'MATH 12002 · Analytic Geometry and Calculus I', credits: 5 },
      ],
    },
    precalculus: {
      source: 'https://www.kent.edu/credittransfer/ap-chart',
      rules: [
        { scores: [1, 2], outcome: 'no-credit' },
        { scores: [3, 4, 5], outcome: 'course', course: 'MATH 11010 and MATH 11022', credits: 6 },
      ],
    },
  },
  'long-island-university-brooklyn': {
    'calculus-ab': {
      source: 'https://liu.edu/post/admissions/~/media/5B900F048276462BB8570090908C03DA.ashx#page=1',
      rules: [
        { scores: [4, 5], outcome: 'course', course: 'MTH 140', credits: 4 },
      ],
    },
  },
  'saint-francis-college': {
    'calculus-ab': {
      source: 'https://www.sfc.edu/academics/prior-learning-credits-and-equivalencies/advanced-placement-course-equivalencies',
      rules: [
        { scores: [1, 2], outcome: 'no-credit' },
        { scores: [3, 4, 5], outcome: 'elective', course: 'MAT ELE · Mathematics elective', credits: 3 },
      ],
    },
  },
  'saint-josephs-brooklyn': {
    'calculus-ab': {
      source: 'https://www.sjny.edu/brooklyn/admissions/undergraduate/ap-placement',
      rules: [
        { scores: [1, 2], outcome: 'no-credit' },
        { scores: [3, 4, 5], outcome: 'course', course: 'MAT 205', credits: 3 },
      ],
    },
    precalculus: {
      source: 'https://www.sjny.edu/brooklyn/admissions/undergraduate/ap-placement',
      rules: [
        { scores: [1, 2], outcome: 'no-credit' },
        { scores: [3, 4, 5], outcome: 'course', course: 'MAT 113', credits: 3 },
      ],
    },
  },
  'university-of-mount-saint-vincent': {
    'calculus-ab': {
      source: 'https://mountsaintvincent.edu/academics/resources/registrar/undergraduate-academic-policies/prior-experience-credit/',
      rules: [
        { scores: [1, 2], outcome: 'no-credit' },
        { scores: [3], outcome: 'course', credits: 4, details: 'Fulfills the Mathematics core requirement.' },
        {
          scores: [4, 5], outcome: 'course', credits: 4,
          details: 'Fulfills the Mathematics core requirement and satisfies the Calculus I requirement for a science or math major or a math minor.',
        },
      ],
    },
  },
  'wagner-college': {
    'calculus-ab': {
      source: 'https://wagner.edu/registrar/files/2022/10/Updated-AP-Codes-10-25-20.pdf#page=1',
      rules: [
        { scores: [1, 2, 3], outcome: 'no-credit' },
        { scores: [4, 5], outcome: 'course', course: 'MA 121 · Calculus I' },
      ],
    },
  },
  'school-of-visual-arts': {
    'english-language': {
      source: 'https://qa.sva.edu/admissions/how-to-apply/undergraduate-faq',
      rules: [{ scores: [1, 2, 3, 4, 5], outcome: 'no-credit' }],
    },
  },
};
