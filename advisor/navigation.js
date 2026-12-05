globalThis.CreditPathNavigation = (() => {
  const features = new Map();
  function register(feature) {
    if (!/^[a-z][a-z0-9-]*$/.test(feature.id) || features.has(feature.id) || !feature.selector ||
        !(feature.intent instanceof RegExp) || feature.intent.global || feature.intent.sticky) {
      throw new Error('Invalid or duplicate CreditPath advisor feature');
    }
    features.set(feature.id, Object.freeze({ ...feature }));
  }

  function find(selector, doc) {
    try {
      const candidates = [...doc.querySelectorAll(selector)].filter(node => !node.matches(':disabled') &&
        !node.closest('[aria-disabled="true"], [data-feature-disabled], [inert]'));
      return candidates.find(node => node.getClientRects().length) ?? candidates[0];
    } catch {
      return undefined;
    }
  }

  function label(node, doc) {
    return (node.getAttribute('aria-labelledby')?.split(/\s+/)
      .map(id => doc.getElementById(id)?.textContent).join(' ').trim() ||
      node.getAttribute('aria-label') ||
      [...(node.labels ?? [])].map(item => {
        const copy = item.cloneNode(true);
        copy.querySelectorAll('select,input,textarea,button,[aria-hidden="true"]').forEach(child => child.remove());
        return copy.textContent;
      }).join(' ').trim() ||
      [...node.querySelectorAll('[data-i18n]')].map(item => item.textContent).join(' ').trim() ||
      node.textContent.trim() || node.getAttribute('title') || '').replace(/\s+/g, ' ').slice(0, 100);
  }

  function resolve(id, environment) {
    const feature = features.get(id);
    if (!feature || feature.available?.(environment) === false) return null;
    const { doc } = environment;
    const node = find(feature.selector, doc);
    if (!node || (feature.openSelector && !find(feature.openSelector, doc))) return null;
    let section = node.closest('section[id$="-panel"]');
    while (section && !environment.canOpen(section.id.slice(0, -6))) {
      section = section.parentElement?.closest('section[id$="-panel"]');
    }
    const page = section?.id.slice(0, -6) || feature.page;
    // The containing routed section can be opened even when it is currently hidden.
    for (let current = node; current; current = current.parentElement) {
      if (current.hidden && current.id !== page + '-panel') return null;
    }
    if (page && !environment.canOpen(page)) return null;
    const name = label(node, doc);
    return name ? { feature, node, name, page } : null;
  }

  function guide(question, environment) {
    const { language, translate } = environment;
    const locating = /\b(where|find|locate|open|show me)\b|dónde|mostrar/iu.test(question);
    const matches = [...features.values()].filter(feature => {
      if (feature.intent.test(question)) return true;
      const name = locating && resolve(feature.id, environment)?.name;
      return name && name.length >= 5 && question.toLowerCase().includes(name.toLowerCase());
    });
    if (!matches.length) return null;
    const actions = matches.map(feature => resolve(feature.id, environment)).filter(Boolean);
    const text = actions.length
      ? actions.map(({ feature, name }) => feature.describe({
        name, nameOf: id => resolve(id, environment)?.name, language, translate,
      })).join('\n\n')
      : environment.unavailableText ?? (language === 'es' ? 'Ese control no está disponible en tu vista actual de CreditPath.'
        : 'That control is unavailable in your current CreditPath view.');
    return { text, actions: actions.map(({ feature }) => feature.id), sources: [] };
  }

  function show(id, environment) {
    const result = resolve(id, environment);
    if (!result) return false;
    const { feature, page } = result;
    if (page) environment.openPage(page);
    if (feature.dialog && !environment.openDialog(feature.dialog)) return false;
    if (feature.dialogOpener) return true;
    const node = resolve(id, environment)?.node;
    if (!node || !node.getClientRects().length) return false;
    node.scrollIntoView({ block: 'center', behavior: 'instant' });
    if (!node.matches('a,button,input,select,textarea,[tabindex]')) node.tabIndex = -1;
    node.focus({ preventScroll: true });
    node.classList.add('advisor-highlight');
    setTimeout(() => node.classList.remove('advisor-highlight'), 2500);
    return true;
  }

  const select = (en, es) => ({ name, language, translate }) => {
    if (language !== 'en' && language !== 'es' && translate) return translate('Open {0}.', [name]);
    return (language === 'es' ? es : en).replace('{control}', '“' + name + '”');
  };
  const definitions = [
    ['profiles', '#profile-button', null, /\b(switch|manage|open|see)\b.{0,25}\bprofiles?\b|cambiar.*perfil/iu, 'Open {control} to choose a saved profile.', 'Abre {control} para elegir un perfil guardado.', { dialogOpener: true, dialog: 'profiles' }],
    ['profile-create', '#profile-create-form button[type="submit"]', null, /\b(reset|restart|start over|wipe|delete)\b.{0,30}\b(plan|data)\b|\b(new|another|separate|reset)\b.{0,12}\b(profile|plan)\b|\b(create|add)\b.{0,25}\bprofiles?\b|reiniciar.*plan|crear.*perfil/iu,
      'CreditPath has no single reset control. To start fresh in a separate profile, open the profile manager, enter a profile name and select {control}. You can export your current plan as a backup.', 'Para empezar un plan separado, abre el gestor de perfiles, escribe un nombre y selecciona {control}.', { openSelector: '#profile-button', dialog: 'profiles', modifiesData: true }],
    ['plan-export', '#export-plan', null, /\b(export|download|back up|backup|save a copy)\b.{0,25}\bplan\b|exportar.*plan/iu, 'Open the plan file dialog and select {control} to save a JSON backup.', 'Abre el cuadro de archivos del plan y selecciona {control}.', { openSelector: '#plan-file-button', dialog: 'plan-file' }],
    ['plan-import', '#plan-import-form button[type="submit"]', null, /\bimport\b.{0,25}\bplan\b|importar.*plan/iu, 'Open the plan file dialog, choose a CreditPath JSON backup and select {control}. Review the confirmation, since import replaces this profile’s saved plan and checklists.', 'Elige una copia JSON y selecciona {control}. La importación reemplaza el plan y las listas del perfil.', { openSelector: '#plan-file-button', dialog: 'plan-file', modifiesData: true, confirmation: true }],
    ['plan-print', '#print-plan-button', null, /\bprint\b|save.*pdf|imprimir/iu, 'Choose {control} and select a printer or save as PDF in your browser.', 'Selecciona {control} y elige una impresora o guarda como PDF.'],
    ['upload', '#pick-course-files', 'transfer', /\b(upload|import|scan|attach)\b.{0,25}\b(transcript|pdf|screenshots?|courses?)\b|subir.*(expediente|pdf)|cargar.*(materias|archivo)/iu, 'Select {control} and choose a transcript PDF or screenshot. Check each course code, grade and credit value before saving the review.', 'Selecciona {control} y elige un PDF o una captura. Revisa los cursos antes de guardarlos.'],
    ['manual-course', '#manual-course', 'transfer', /\b(add|enter)\b.{0,30}\bcourses?\b|agregar.*(curso|materia)/iu, 'Select {control}. Enter the course details and save the reviewed list.', 'Selecciona {control}, introduce los datos y guarda la lista revisada.'],
    ['course-review', '#save-courses', 'transfer', /\b(edit|remove|delete|review|correct)\b.{0,25}\b(imported|uploaded|my|a|courses?)\b.{0,12}\bcourses?\b|review.*(imported|uploaded)\b/iu, 'Review the rows and make corrections or remove a row, then select {control} to save the list.', 'Corrige o elimina filas y selecciona {control} para guardar.', { modifiesData: true, confirmation: true }],
    ['origin', '#current-college', 'transfer', /\b(change|select|choose)\b.{0,25}\b(current|sending|origin) (college|school|university)\b/iu, 'Use {control} to set the institution where you took the courses.', 'Usa {control} para indicar dónde tomaste los cursos.'],
    ['target', '#transfer-school', 'transfer', /\b(change|select|choose|add|switch)\b.{0,25}\b(transfer destination|target (college|school|university)|another (college|school|university))\b|cambiar.*destino/iu, 'Use {control} for your transfer destination. To change where you earned credits, use the current college selector. To compare expenses, use Cost Comparison. To keep another plan, create a separate profile.', 'Usa {control} para elegir tu destino de transferencia. Crea otro perfil si quieres conservar un plan separado.'],
    ['target-major', '#transfer-major', 'transfer', /\b(change|select|choose|switch|edit)\b.{0,25}\bmajor\b|cambiar.*(carrera|especialidad)/iu, 'Use {control} for your transfer plan, then rebuild the transfer plan.', 'Usa {control} y vuelve a generar el plan de transferencia.', { available: context => context.workflow !== 'first-year' }],
    ['first-major', '#first-program', 'first-year', /\b(change|select|choose|switch|edit)\b.{0,25}\bmajor\b|cambiar.*(carrera|especialidad)/iu, 'Use {control} to choose your first-year major.', 'Usa {control} para elegir tu carrera.', { available: context => context.workflow === 'first-year' }],
    ['first-campus', '#first-campus', 'first-year', /\b(change|select|choose|switch)\b.{0,20}\b(first.year|starting|new)\b.{0,12}\b(college|university)\b/iu, 'Use {control} to choose where you want to start college.', 'Usa {control} para elegir dónde quieres empezar.'],
    ['new-chat', '#chat-new', 'advisor', /\b(new|another|fresh|restart)\b.{0,20}\b(chat|conversation)\b|nueva.*conversación|otra conversación/iu, 'Select {control} to start a separate thread. The conversation selector lets you return to earlier threads in this profile.', 'Selecciona {control} para abrir otra conversación.'],
    ['language', '#hub-language', null, /\b(change|switch|choose)\b.{0,20}\blanguage\b|cambiar.*idioma/iu, 'Use {control} to change the website language.', 'Usa {control} para cambiar el idioma.'],
    ['cost', '#finance-panel h2', 'finance', /\b(compare|comparison)\b.{0,35}\b(cost|paths?|tuition)|\bcost comparison\b|comparar.*cost/iu, 'Open {control}, enter tuition and fees, then review each route’s estimated total. Use the same assumptions for residency and aid.', 'Abre {control}, ingresa los gastos y compara los totales estimados.'],
    ['semester', '#plan-panel h2', 'plan', /(?:open|find|show me|where).*semester plan/iu, 'Open {control} to review your proposed terms and requirements.', 'Abre {control} para revisar los semestres.'],
    ['build-plan', '#transfer-destination button[type="submit"]', 'transfer', /\b(build|edit|update)\b.{0,25}\btransfer plan\b/iu, 'Review the courses and receiving program, then select {control} to update the plan.', 'Revisa los cursos y selecciona {control}.', { modifiesData: true }],
    ['aid', '#aid-panel h2', 'aid', /(?:open|find|show me|where).*financial aid(?!.*transfer)/iu, 'Open {control} to see the application checklist and award resources.', 'Abre {control} para ver las ayudas y los pasos.'],
    ['scholarship-search', '#scholarship-search', 'scholarships', /(?:open|find|search|show me|where).*scholarship(?!.*transfer)/iu, 'Use {control} to find scholarships and check the provider’s eligibility and deadlines.', 'Usa {control} para buscar becas y comprobar los requisitos.'],
    ['loans', '#loan-principal', 'loans', /loan calculator|calculate.*loan/iu, 'Use {control} to enter the amount you plan to borrow, then enter the interest rate and repayment term.', 'Usa {control} para ingresar el importe, el interés y el plazo.'],
    ['email', '#email-panel h2', 'email', /\b(email|contact|message)\b.{0,25}\b(advisor|adviser)\b|advisor email/iu, 'Open {control}, use the question field to set the topic, then rebuild and review the draft.', 'Abre {control}, escribe tu pregunta, vuelve a generar el borrador y revísalo.'],
    ['transfer', '#transfer-panel h2', 'transfer', /(?:open|find|show me|where is).*transfer credits/iu, 'Open {control} to view course entry and transfer tools.', 'Abre {control} para ver las herramientas.'],
    ['home', '#overview-panel h1', 'overview', /(?:open|find|show me|where is).*\b(home|dashboard)\b/iu, 'Open {control} to choose a planning workflow.', 'Abre {control} para elegir cómo empezar.'],
  ];
  for (const [id, selector, page, intent, en, es, options] of definitions) {
    register({ id, selector, page, intent, describe: select(en, es), ...options });
  }
  return { register, resolve, guide, show };
})();
