// Shared by the browser guide and the hosted advisor worker.
globalThis.CreditPathKnowledge = (() => {
  const sources = {
    cpIb: ['International Baccalaureate university recognition', 'https://www.ibo.org/university-admission/find-countries-and-universities-that-recognize-the-ib/'],
    cpAp: ['College Board AP credit and placement', 'https://apstudents.collegeboard.org/getting-credit-placement'],
    cpCollegeNow: ['CUNY College Now', 'https://www.cuny.edu/academics/current-initiatives/p20/college-now/'],
    cpCuny: ['CUNY transfer credits', 'https://www.cuny.edu/admissions/undergraduate/transfer/credits/'],
    cpSuny: ['SUNY transfer admissions', 'https://www.suny.edu/attend/get-started/transfer-students/'],
    cpStep: ['SUNY Transfer Paths', 'https://step.transfer.suny.edu/paths/'],
    cpSunyCredits: ['SUNY course equivalencies', 'https://www.suny.edu/attend/get-started/transfer-students/course-equivalencies/?view=ada'],
    cpAid: ['Federal Student Aid glossary', 'https://studentaid.gov/articles/financial-aid-dictionary/'],
    cpAidTransfer: ['HESC guidance for transfer students', 'https://hesc.ny.gov/adultreturning-students/transfer-students'],
    cpNyu: ['NYU transfer and articulation policies', 'https://bulletins.nyu.edu/nyu/policies/transfer/'],
    cpColumbia: ['Columbia Engineering undergraduate admissions', 'https://www.engineering.columbia.edu/admissions-aid/undergraduate-admissions'],
    cpStony: ['Stony Brook transfer admissions and credit policies', 'https://www.stonybrook.edu/undergraduate-admissions/transfer/'],
    cpCornell: ['Cornell transfer applicants', 'https://admissions.cornell.edu/how-to-apply/transfer-applicants'],
    cpSyracuse: ['Syracuse transfer admissions and credit navigator', 'https://www.syracuse.edu/admissions-aid/application-process/transfer/'],
    cpGrad: ['NYU graduate engineering academic policies', 'https://bulletins.nyu.edu/graduate/engineering/academic-policies/'],
    cpCombined: ['University at Buffalo combined degree example', 'https://publichealth.buffalo.edu/home/mph-program/graduate-admissions/100--online-mph-programs.html'],
    cpDirectory: ['NCES College Navigator', 'https://nces.ed.gov/collegenavigator/'],
    cpNysed: ['NYSED authorization and accreditation', 'https://www.nysed.gov/college-university-evaluation/authorization-and-accreditation'],
  };

  const spanishSummaries = {
    "graduate-credit": "Los créditos de licenciatura no pasan automáticamente a una maestría. Consulta el catálogo del programa para saber qué cursos de posgrado se consideran y cuáles son los límites, las calificaciones y los trámites. ¿Qué programa te interesa?",
    "combined": "Un programa acelerado permite que estudiantes elegibles empiecen cursos de posgrado mientras terminan la licenciatura. Pregunta cuándo solicitarlo, qué créditos pueden aplicarse y cómo cambian la matrícula y la ayuda.",
    "associate-type": "Un AS suele preparar para continuar en una licenciatura. Un AAS suele enfocarse en la preparación laboral y también puede tener acuerdos de transferencia. Revisa los requisitos de la carrera de destino.",
    "associate-timing": "Compara dos opciones: transferirte ahora o terminar primero el título de asociado. Pregunta cuántos cursos satisfacen los requisitos en cada caso y si el acuerdo exige terminar el título.",
    "agreement": "Un acuerdo de articulación explica cómo se aplican cursos o un programa completo en otra institución. Confirma las carreras cubiertas, las calificaciones requeridas y las condiciones de admisión.",
    "electives": "Un crédito electivo puede sumar al total necesario para graduarte si te quedan electivas. Revisa la auditoría de tu carrera para ver si también cumple un requisito específico.",
    "residency": "La residencia académica es la cantidad de cursos o créditos que debes cursar en la institución que otorga el título. Consulta el catálogo para conocer los requisitos generales y de la carrera.",
    "course-policy": "Un curso en línea o de laboratorio puede transferirse si cumple las reglas académicas de la institución de destino. Guarda el programa del curso y pide una evaluación al departamento o a registro académico.",
    "system-transfer": "Puedes solicitar una transferencia entre CUNY y SUNY. Verifica los requisitos de admisión y las equivalencias del campus de destino. Si te transfieres dentro de CUNY, revisa Pathways. Las rutas de SUNY corresponden a los programas participantes.",
    "aid-transfer": "Tu oferta de ayuda puede cambiar al transferirte. Agrega la nueva universidad a la FAFSA del año correspondiente, actualiza el código de TAP si aplica y solicita una oferta de ayuda a la nueva institución.",
    "transfer-scholarships": "Sí, hay becas para estudiantes de transferencia. Consulta las becas de la universidad de destino y confirma si requieren solicitud separada, promedio mínimo o matrícula de tiempo completo.",
    "aid-options": "Pregunta a la oficina de ayuda financiera qué apoyos se ajustan a tu situación. En un posgrado, pregunta al programa por becas, ayudantías y beneficios de matrícula.",
    "adult": "Consulta con admisiones o educación continua sobre el programa y el tipo de matrícula. Si ya estudiaste en la misma institución, pregunta por la readmisión. Para obtener créditos por experiencia previa, pregunta qué documentos evalúan.",
    "nyu": "Puedes solicitar una transferencia a NYU. Consulta la política de la escuela a la que quieres entrar y envía tus expedientes oficiales mediante admisiones. Esa escuela decide qué créditos cuentan para el título.",
    "columbia": "Columbia Engineering recibe solicitudes de transferencia. Consulta las instrucciones de admisión y los requisitos de preparación en matemáticas y ciencias para tu carrera.",
    "stony-brook": "Stony Brook evalúa los cursos de transferencia. Consulta sus reglas para el reconocimiento de créditos, envía tus expedientes oficiales y verifica qué cursos cuentan para la carrera elegida.",
    "cornell": "Empieza por la página de transferencias de Cornell y sigue los requisitos de la facultad que ofrece tu carrera. Pregunta cómo evalúan las descripciones de los cursos y los créditos.",
    "syracuse": "Puedes solicitar una transferencia a Syracuse. Revisa los requisitos de admisión y busca tus cursos en Orange Transfer Credit Navigator. Confirma cómo se aplican a tu carrera."
  };

  const records = [
    ['high-school', 'first-year', /dual enroll|college now|advanced placement|\bap\b|\bclep\b|early college|matrícula dual|doble matrícula|inscripción dual|high school.*(credit|earn)|(credit|earn).*high school|créditos.*secundaria/u,
      'Yes, you can earn college credit in high school. Dual enrollment means taking a college course that can appear on a college transcript. AP credit or placement depends on your exam score and the receiving college’s policy. Ask about College Now if you attend a NYC public high school. For IB or CLEP, check the receiving college’s exam policy. A regular high school class does not by itself earn college credit.', ['cpCollegeNow', 'cpAp'], null,
      'Sí, puedes obtener créditos universitarios en la secundaria. Con la matrícula dual, tomas un curso universitario que puede figurar en un expediente universitario. Para AP, la universidad decide si concede créditos o te permite avanzar según tu puntuación en el examen.'],
    ['ib-credit', 'first-year', /\bib\b|international baccalaureate|bachillerato internacional/u,
      'IB can earn credit or advanced standing if your college recognizes the subject, level and score. Use the IB recognition directory to find the college, then confirm its current policy and how any credit applies to your degree.', ['cpIb'], null,
      'El IB puede darte créditos o permitirte avanzar si la universidad reconoce la asignatura, el nivel y la puntuación. Consulta el directorio oficial del IB y confirma con la universidad cómo se aplicaría el crédito a tu carrera.'],
    ['graduate-credit', 'graduate', /graduate.*(transfer|credit|waiv|polic)|undergraduate.*(master|graduate)|master.*(credit|waiv)|créditos.*(maestría|posgrado)|maestría.*créditos/u,
      'A bachelor’s degree does not automatically carry credits into a master’s degree. Check the receiving graduate program’s catalog for eligible graduate-level coursework, course age, grades, credit limits and approval procedures. A waiver can excuse a requirement without reducing the number of credits you need. Which graduate program are you considering?', ['cpGrad']],
    ['combined', 'graduate', /accelerated.*(master|degree)|combined degree|bachelor.*master/u,
      'An accelerated bachelor’s/master’s is a formal program that lets eligible undergraduates begin graduate coursework while completing their bachelor’s. Ask when to apply, which credits can count, and what tuition and funding apply after the transition.', ['cpCombined']],
    ['associate-type', 'transfer', /\baas\b|\b(aa|as|aes) degree/u,
      'An AS often provides a foundation for transfer in science or a related field. An AAS usually emphasizes preparation for employment and can also have bachelor’s transfer agreements. Check the receiving major’s course requirements before choosing.', ['cpStep', 'cpCuny']],
    ['associate-timing', 'transfer', /associate degree.*transfer|transfer.*associate degree|finish.*associate|complet.*associate|reverse transfer/u,
      'Compare two degree maps: transferring now and finishing your associate first. Ask how many courses in each path satisfy the receiving major and whether an articulation agreement requires the completed degree. If you transfer early, ask both colleges about reverse transfer.', ['cpStep', 'cpCuny']],
    ['agreement', 'transfer', /articulation|guaranteed admission/u,
      'An articulation agreement explains how coursework or a completed program applies at a partner institution. Check the covered majors, required grades and credits, and applicable catalog year. Admission guarantees can have separate conditions.', ['cpStep', 'cpCuny']],
    ['electives', 'transfer', /elective/u,
      'Elective credit can count toward your total credits for graduation if you have room for electives. Check the degree audit to see whether the course fulfills a specific major, prerequisite or general education requirement.', ['cpCuny']],
    ['residency', 'transfer', /academic residency|residency requirement/u,
      'Academic residency is the coursework or credits you must complete through the institution awarding the degree. Check the receiving catalog for overall and major residency requirements.', ['cpCuny', 'cpStep']],
    ['course-policy', 'transfer', /online course|lab course|transfer appeal|minimum.*grade|maximum.*credit|course recency|credit evaluat/u,
      'An online or lab course may transfer if it meets the receiving school’s policy and academic requirements. Keep the syllabus and any lab description, and ask the registrar or department to review the course for your major.', ['cpCuny', 'cpSunyCredits']],
    ['system-transfer', 'transfer', /\b(?:suny|cuny)\b.*\b(?:suny|cuny)\b|transfer.*\bsuny\b|\bsuny\b.*transfer|pathways|out.of.state|international.*transfer|transfer.*international/u,
      'You can apply to transfer between CUNY and SUNY. Start with your destination campus and major. Check its admission requirements and course equivalencies, then ask how accepted credits apply to your degree. For transfers within CUNY, check Pathways and the destination’s requirements. SUNY Transfer Paths apply to aligned programs within SUNY.', ['cpSuny', 'cpSunyCredits']],
    ['aid-transfer', 'aid', /aid.*transfer|transfer.*(financial aid|fafsa|\btap\b)/u,
      'Your aid offer can change when you transfer. Add your new college to the FAFSA for the correct aid year, update your TAP college code if applicable, and ask the new school for a new aid offer. Confirm how the move affects campus grants, scholarships and loans.', ['cpAidTransfer']],
    ['transfer-scholarships', 'aid', /transfer.*scholarship|scholarship.*transfer|becas?.*transfer|transfer.*becas?/u,
      'Yes, transfer students can qualify for scholarships. Check the receiving college’s transfer scholarship page and ask whether awards require a separate application, a minimum GPA or full-time enrollment. Confirm renewal criteria before using the award in your budget.', ['cpAid', 'cpAidTransfer']],
    ['aid-options', 'aid', /enhanced tuition|special circumstances|verification|assistantship|fellowship|emergency aid/u,
      'Ask your institution’s financial aid office which awards or reviews fit your situation. For verification or a change in income, ask what documents the office needs. For graduate funding, ask the program about assistantships, fellowships, tuition benefits and renewal terms.', ['cpAid']],
    ['adult', 'first-year', /returning adult|readmission|non.degree|second bachelor|prior learning|military credit|vocational|workforce program|continuing education/u,
      'Contact admissions or continuing education about the program and enrollment status that fits your goal. For prior learning or military training, ask which documentation the school evaluates and whether any awarded credit applies to the credential. If you previously attended the same school, ask about readmission first.', ['cpNysed']],
    ['nyu', 'transfer', null, 'You can apply for transfer consideration at NYU. Review the receiving NYU school’s transfer and articulation policy and submit official college transcripts through admissions. The receiving school determines which credits can be used toward the degree.', ['cpNyu'], '193900'],
    ['columbia', 'transfer', null, 'You can apply to Columbia Engineering as a transfer student. Follow Columbia’s undergraduate transfer instructions and check the engineering preparation expected for your program. Ask whether your previous math and science coursework meets that preparation and how it might apply after admission.', ['cpColumbia'], '190150'],
    ['stony-brook', 'transfer', null, 'Stony Brook evaluates transfer coursework. Use its transfer credit policies and send official transcripts from each college you attended. Check major prerequisites and ask which community college courses will apply to your intended degree.', ['cpStony'], '196097'],
    ['cornell', 'transfer', null, 'Start with Cornell’s transfer applicant page and follow the requirements for the undergraduate college that offers your major. Ask that college how it reviews course descriptions and determines transferable credit.', ['cpCornell'], '190415'],
    ['syracuse', 'transfer', null, 'You can apply to Syracuse as a transfer student. Start with Syracuse’s transfer requirements, then look for your courses in the Orange Transfer Credit Navigator. Ask your target school how accepted courses apply to the major.', ['cpSyracuse'], '196413'],
  ].map(([id, topic, keywords, summary, sourceIds, institution, spanish]) => ({
    id, topic, keywords, summary, sourceIds, institution, spanish: spanish ?? spanishSummaries[id],
    educationalLevel: topic === 'graduate' ? 'graduate' : topic === 'aid' ? 'cross-level' : 'undergraduate',
    category: institution ? 'institution-policy' : topic,
    coverage: institution ? 'verified-policy' : 'general-guidance',
    verifiedOn: '2026-12-04',
  }));

  const normalize = value => value.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  const contains = (text, name) => (' ' + text + ' ').includes(' ' + name + ' ');
  function makeDirectory(data) {
    return (data?.schools ?? []).map(school => ({
      ...school, terms: [school.name, school.name.replace(/^CUNY |^SUNY /, ''), ...school.aliases]
        .map(normalize).filter(name => name.length >= 2 && name !== 'suny' && name !== 'cuny'),
    }));
  }

  function institutions(text, directory) {
    const normalized = normalize(text);
    const matches = directory.flatMap(school => {
      const terms = school.terms.filter(term => contains(normalized, term));
      if (!terms.length) return [];
      const term = terms.sort((a, b) => b.length - a.length)[0];
      return [{ school, term, start: (' ' + normalized + ' ').lastIndexOf(' ' + term + ' ') }];
    });
    return matches.filter(match => !matches.some(other => other !== match &&
      other.term.length > match.term.length && other.start <= match.start &&
      other.start + other.term.length >= match.start + match.term.length))
      .sort((a, b) => a.start - b.start).map(match => match.school);
  }

  const education = /\b(college|university|transfer|admissions?|student|degree|campus|major|fafsa|tap|credits?|scholarships?|aid|tuition|courses?|school|semester|engineering|calculus|graduate)\b|universidad|carrera|créditos|beca|录取|大学|ခရက်ဒစ်|đại học|université/iu;
  const followUp = /^[¿¡]?(and |what about |how about |will (my|it|they)|does (it|that)|would (it|that)|y |qué tal )/iu;
  const courseSpecific = /\b[a-z]{2,5}\s?\d{2,4}[a-z]?\b|\b(my|this|that) (\w+ ){0,3}(course|class|credits?)\b|\b(calculus|chemistry|biology|physics) credits?\b/iu;
  function retrieve(question, history, directory) {
    const named = institutions(question, directory);
    const place = question.match(/\b(?:colleges|universities|schools) (?:in|near) ([^?!.]+)/iu)?.[1]?.trim();
    const locations = place ? directory.filter(school =>
      normalize(school.city) === normalize(place) || normalize(school.region) === normalize(place)) : [];

    const targetPhrase = question.match(/\b(?:transfer|apply|go|move)\b.*?\bto\s+([^?!.]+)/iu)?.[1];
    const namedTarget = targetPhrase ? institutions(targetPhrase, directory).at(-1) : null;
    const explicitUnknown = Boolean(targetPhrase && !namedTarget && !/^(another|a |the |suny\b|cuny\b|my )/iu.test(targetPhrase));
    const inherited = !named.length && !explicitUnknown && followUp.test(question)
      ? history.slice().reverse().map(turn => institutions(turn, directory).at(-1)).find(Boolean) : null;
    const school = explicitUnknown ? null : namedTarget ?? named.at(-1) ?? inherited;
    const results = records.filter(record => record.keywords?.test(question.toLowerCase()));
    const specific = school && records.find(record => record.institution === school.id);
    const transfer = /transfer|admi|apply|credit|articulation|engineering|traslad|crédit/iu.test(question) || Boolean(inherited);
    const undergraduateTransfer = /transfer|traslad|credit|crédit/iu.test(question) || Boolean(inherited);
    const otherTopic = results.some(record => record.topic !== 'transfer') ||
      /\b(scholarships?|fafsa|tuition|financial aid|graduate|masters?)\b|becas?|maestría/iu.test(question);
    const policy = specific && undergraduateTransfer && !otherTopic ? specific : null;
    return { locations, namedTarget, school, policy, explicitUnknown, courseSpecific: transfer && courseSpecific.test(question),
      records: [...(policy ? [policy] : []), ...results].slice(0, 4), educational: education.test(question) || Boolean(school) || results.length > 0 };
  }

  function localAnswer(context, language) {
    const { school, policy, explicitUnknown, locations, records: found } = context;
    if (locations.length) return {
      text: language === 'es'
        ? 'En esa zona de Nueva York se encuentran ' + locations.slice(0, 8).map(item => item.name).join(', ') +
          '. Consulta College Navigator para comparar los niveles de estudio y ver la lista completa.'
        : 'New York institutions in that area include ' + locations.slice(0, 8).map(item => item.name).join(', ') +
          '. Use College Navigator to compare degree levels and review the full list.',
      sources: ['cpDirectory'], localOnly: true,
    };
    if (school && context.courseSpecific) return {
      text: language === 'es'
        ? `No tengo una equivalencia verificada para ese curso en ${school.name}. Pide una evaluación con el código del curso, la institución de origen y la carrera de destino.`
        : `I don’t have a verified course match for that question at ${school.name}. Ask the receiving school for an evaluation using the sending college, course code and syllabus, grade, and intended major. Which exact course code are you checking?`,
      sources: policy?.sourceIds ?? ['cpDirectory'], localOnly: true,
    };
    if (explicitUnknown) return {
      text: language === 'es' ? 'No pude identificar la universidad de destino en el directorio de Nueva York. ¿Cuál es su nombre oficial y qué carrera te interesa?' : 'I couldn’t identify the receiving college in the New York directory. What is its official name and the program you want to enter?',
      sources: [], localOnly: true,
    };
    if (found.length) return {
      text: found.map(record => language === 'es' && record.spanish ? record.spanish : record.summary).join('\n\n'),
      sources: found.flatMap(record => record.sourceIds),
    };
    if (school) return {
      text: language === 'es' ? `${school.name} figura en el directorio federal para ${school.city}, Nueva York. No tengo una política verificada para esta pregunta. Consulta el catálogo del programa o comunícate con admisiones.` : `${school.name} appears in the federal directory for ${school.city}, NY. I don’t have a verified policy for this question. Find the receiving program in the college catalog and ask admissions or the registrar for the applicable policy.`,
      sources: ['cpDirectory'],
    };
    return null;
  }

  return { sources, records, makeDirectory, institutions, retrieve, localAnswer };
})();
