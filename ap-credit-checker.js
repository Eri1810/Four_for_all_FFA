(() => {
  // Current AP subjects from https://apcentral.collegeboard.org/courses.
  const exams = new Map([
    ['african-american-studies', 'African American Studies'],
    ['art-2d', '2-D Art and Design'],
    ['art-3d', '3-D Art and Design'],
    ['art-history', 'Art History'],
    ['biology', 'Biology'],
    ['business-personal-finance', 'Business with Personal Finance'],
    ['calculus-ab', 'Calculus AB'],
    ['calculus-bc', 'Calculus BC'],
    ['chemistry', 'Chemistry'],
    ['chinese', 'Chinese Language and Culture'],
    ['comparative-government', 'Comparative Government and Politics'],
    ['computer-science-a', 'Computer Science A'],
    ['computer-science-principles', 'Computer Science Principles'],
    ['cybersecurity', 'Cybersecurity'],
    ['drawing', 'Drawing'],
    ['english-language', 'English Language and Composition'],
    ['english-literature', 'English Literature and Composition'],
    ['environmental-science', 'Environmental Science'],
    ['european-history', 'European History'],
    ['french', 'French Language and Culture'],
    ['german', 'German Language and Culture'],
    ['human-geography', 'Human Geography'],
    ['italian', 'Italian Language and Culture'],
    ['japanese', 'Japanese Language and Culture'],
    ['latin', 'Latin'],
    ['macroeconomics', 'Macroeconomics'],
    ['microeconomics', 'Microeconomics'],
    ['music-theory', 'Music Theory'],
    ['networking', 'Networking'],
    ['physics-1', 'Physics 1: Algebra-Based'],
    ['physics-2', 'Physics 2: Algebra-Based'],
    ['physics-c-electricity', 'Physics C: Electricity and Magnetism'],
    ['physics-c-mechanics', 'Physics C: Mechanics'],
    ['precalculus', 'Precalculus'],
    ['psychology', 'Psychology'],
    ['research', 'Research'],
    ['seminar', 'Seminar'],
    ['spanish-language', 'Spanish Language and Culture'],
    ['spanish-literature', 'Spanish Literature and Culture'],
    ['statistics', 'Statistics'],
    ['us-government', 'United States Government and Politics'],
    ['us-history', 'United States History'],
    ['world-history', 'World History: Modern'],
  ]);

  const form = byId('ap-credit-form');
  const compareMode = byId('ap-compare-mode');
  const school = byId('ap-school');
  const exam = byId('ap-exam');
  const score = byId('ap-score');
  const options = byId('ap-school-options');
  const empty = byId('ap-school-empty');
  const status = byId('ap-school-status');
  const result = byId('ap-credit-result');
  const outcomes = {
    course: 'Course credit', elective: 'Elective credit', placement: 'Placement', 'no-credit': 'No credit awarded',
  };
  const courseLabels = { elective: 'Elective code', placement: 'Placement into' };
  const apScores = [1, 2, 3, 4, 5];
  const campuses = AP_SCHOOL_DIRECTORY.campuses.map((campus) => ({
    ...campus,
    search: normalize([campus.name, campus.borough === 'Bronx' ? 'The Bronx' : campus.borough, campus.address, ...campus.aliases].join(' ')),
  })).sort((left, right) => left.name.localeCompare(right.name, 'en'));
  const institutionCount = new Set(campuses.map(campus => campus.institutionId)).size;
  let selected = null;
  let matches = [];
  let activeIndex = -1;

  function normalize(value) {
    return value.toLowerCase().normalize('NFKD').replace(/\p{M}/gu, '')
      .replace(/['’]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  }

  function element(tag, text, className) {
    const node = document.createElement(tag);
    node.textContent = text;
    if (className) node.className = className;
    return node;
  }

  function officialText(text) {
    const node = element('bdi', text);
    node.setAttribute('data-original-content', '');
    return node;
  }

  function sourceLink(label, url) {
    const link = element('a', label);
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    return link;
  }

  function setActive(index) {
    options.children[activeIndex]?.setAttribute('aria-selected', 'false');
    activeIndex = index;
    const option = options.children[activeIndex];
    if (!option) {
      school.removeAttribute('aria-activedescendant');
      return;
    }
    option.setAttribute('aria-selected', 'true');
    school.setAttribute('aria-activedescendant', option.id);
    option.scrollIntoView({ block: 'nearest' });
  }

  function showOptions() {
    const query = selected ? '' : normalize(school.value);
    const words = query.split(' ').filter(Boolean);
    matches = campuses.filter(campus => {
      const borough = normalize(uiText(campus.borough));
      return words.every(word => campus.search.includes(word) || borough.includes(word));
    });
    setActive(-1);
    options.replaceChildren(...matches.map((campus, index) => {
      const option = element('li', '', 'ap-option');
      option.id = 'ap-option-' + campus.id;
      option.dataset.index = index;
      option.setAttribute('role', 'option');
      option.setAttribute('aria-selected', 'false');
      const name = element('strong', '');
      name.append(officialText(campus.name));
      const location = element('small', '', 'muted');
      location.append(element('span', campus.borough), ' · ', officialText(campus.address));
      option.append(name, location);
      return option;
    }));
    options.hidden = matches.length === 0;
    empty.hidden = matches.length > 0;
    school.setAttribute('aria-expanded', String(!options.hidden));
    status.textContent = matches.length === 0 ? 'No matching NYC colleges or campuses.'
      : matches.length === 1 ? '1 matching campus.' : `${matches.length} matching campuses.`;
  }

  function closeOptions() {
    setActive(-1);
    options.hidden = true;
    empty.hidden = true;
    school.setAttribute('aria-expanded', 'false');
  }

  function choose(campus) {
    selected = campus;
    school.value = campus.name;
    school.setCustomValidity('');
    closeOptions();
    result.hidden = true;
  }

  function ruleForScore(policy, apScore) {
    return policy?.rules.find(entry => entry.scores.includes(apScore));
  }

  function minimumQualifyingScore(policy) {
    const qualifyingScores = policy.rules.flatMap(rule => rule.outcome === 'no-credit' ? [] : rule.scores);
    if (!qualifyingScores.length) {
      return apScores.every(value => ruleForScore(policy, value)?.outcome === 'no-credit')
        ? 'No qualifying score' : 'Minimum unverified';
    }
    const minimum = Math.min(...qualifyingScores);
    const priorScoresVerified = apScores.slice(0, minimum - 1).every(value => ruleForScore(policy, value));
    return priorScoresVerified ? String(minimum) : `${minimum} (lowest verified)`;
  }

  function startResult(title, outcome, examId, apScore, campus) {
    const heading = element('h3', title);
    heading.id = 'ap-result-heading';
    result.dataset.outcome = outcome;
    result.replaceChildren(heading);
    if (!examId) return;

    const selection = element('p', '', 'muted');
    if (campus) selection.append(officialText(campus.name), ' · ');
    selection.append(element('span', `AP ${exams.get(examId)}`), ' · ', element('span', `Score ${apScore}`));
    result.append(selection);
  }

  function unverifiedMessage(campus, examId, apScore) {
    return `CreditPath hasn’t verified whether ${campus.name} awards credit or placement for AP ${exams.get(examId)} with a score of ${apScore}.`;
  }

  function appendUnverifiedSource(container, campus, policy) {
    const source = AP_SCHOOL_DIRECTORY.apSources[campus.id];
    const officialPolicy = policy?.source ?? source?.policy;
    const url = officialPolicy ?? source?.contact;
    if (!url) {
      container.append(element('p', 'Contact the college to confirm.', 'help'));
      return;
    }
    const links = element('p', '', 'actions');
    links.append(sourceLink(officialPolicy ? 'View official AP policy' : 'Contact the college', url));
    container.append(links);
  }

  function appendPolicyResult(container, policy, rule, details = element('dl', '', 'ap-details')) {
    for (const [label, value] of [
      [courseLabels[rule.outcome] ?? 'Equivalent course', rule.course],
      ['Credits', rule.credits],
      ['Placement into', rule.placement],
    ]) {
      if (value == null || value === '') continue;
      const fact = element('dd', '');
      fact.append(officialText(String(value)));
      details.append(element('dt', label), fact);
    }
    if (details.children.length) container.append(details);
    if (rule.details) container.append(element('p', rule.details));
    const links = element('p', '', 'actions');
    links.append(sourceLink('Official AP policy', rule.source ?? policy.source));
    if (rule.catalog) links.append(sourceLink('Official course catalog', rule.catalog));
    container.append(links);
  }

  function renderCollege(campus, examId, apScore) {
    const policy = AP_CREDIT_POLICIES[campus.id]?.[examId];
    const rule = ruleForScore(policy, apScore);
    if (!rule) {
      startResult(unverifiedMessage(campus, examId, apScore), 'unverified');
      appendUnverifiedSource(result, campus, policy);
      return;
    }
    startResult(outcomes[rule.outcome], rule.outcome, examId, apScore, campus);
    appendPolicyResult(result, policy, rule);
  }

  function renderComparison(examId, apScore) {
    startResult('Comparison results', 'comparison', examId, apScore);
    const grid = element('div', '', 'ap-comparison-grid');
    for (const campus of campuses) {
      const policy = AP_CREDIT_POLICIES[campus.id]?.[examId];
      if (!policy?.rules.some(rule => rule.scores.length)) continue;
      const rule = ruleForScore(policy, apScore);
      const card = element('article', '', 'panel ap-comparison-card');
      const name = element('h4', '');
      name.append(officialText(campus.name));
      card.append(name);
      const details = element('dl', '', 'ap-details');
      details.append(element('dt', 'Minimum qualifying score'), element('dd', minimumQualifyingScore(policy)));
      if (rule) {
        card.append(element('p', outcomes[rule.outcome]));
        appendPolicyResult(card, policy, rule, details);
      } else {
        card.append(details, element('p', unverifiedMessage(campus, examId, apScore)));
        appendUnverifiedSource(card, campus, policy);
      }
      grid.append(card);
    }
    result.append(grid.children.length ? grid : element('p', 'We haven’t verified this AP credit result yet.'));
  }

  function updateMode() {
    const comparing = compareMode.checked;
    closeOptions();
    school.disabled = comparing;
    byId('ap-school-picker').hidden = comparing;
    byId('ap-compare-coverage').hidden = !comparing;
    byId('ap-submit').textContent = comparing ? 'Compare AP Credit' : 'Check AP Credit';
    result.hidden = true;
  }

  exam.append(...Array.from(exams, ([id, name]) => new Option(name, id)));
  byId('ap-school-help').textContent = `${institutionCount} NYC schools across all five boroughs.`;
  byId('ap-directory-sources').append(...AP_SCHOOL_DIRECTORY.sources.map(({ label, url }) => sourceLink(label, url)));

  school.addEventListener('focus', showOptions);
  school.addEventListener('click', () => { if (options.hidden) showOptions(); });
  school.addEventListener('blur', closeOptions);
  school.addEventListener('input', () => {
    selected = null;
    school.setCustomValidity('');
    result.hidden = true;
    showOptions();
  });
  school.addEventListener('keydown', (event) => {
    const { key } = event;
    if (key === 'ArrowDown' || key === 'ArrowUp') {
      event.preventDefault();
      if (options.hidden) showOptions();
      if (!matches.length) return;
      const next = key === 'ArrowDown' ? activeIndex + 1 : (activeIndex < 0 ? matches.length - 1 : activeIndex - 1);
      setActive(Math.max(0, Math.min(next, matches.length - 1)));
    } else if (key === 'Enter' && activeIndex >= 0) {
      event.preventDefault();
      choose(matches[activeIndex]);
    } else if (key === 'Escape' && !options.hidden) {
      event.preventDefault();
      closeOptions();
    }
  });
  options.addEventListener('mousedown', event => event.preventDefault());
  options.addEventListener('click', (event) => {
    const option = event.target.closest('[role="option"]');
    if (option) choose(matches[Number(option.dataset.index)]);
  });
  const requiredMessages = [
    [school, 'Choose a college or campus from the search results.'],
    [exam, 'Choose an AP exam'],
    [score, 'Choose a score'],
  ];
  for (const [field, message] of requiredMessages) {
    field.addEventListener('invalid', () => {
      if (document.documentElement.lang === 'ar' && field.validity.valueMissing) {
        field.setCustomValidity(uiText(message));
      }
    });
  }
  byId('hub-language').addEventListener('change', () => {
    for (const [field] of requiredMessages) field.setCustomValidity('');
  });
  for (const field of [exam, score]) {
    field.addEventListener('change', () => {
      field.setCustomValidity('');
      result.hidden = true;
    });
  }
  byId('ap-modes').addEventListener('change', updateMode);
  updateMode();
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const apScore = Number(score.value);
    if (compareMode.checked) {
      renderComparison(exam.value, apScore);
    } else {
      const exact = campuses.find(campus => normalize(campus.name) === normalize(school.value));
      if (!selected && exact) choose(exact);
      if (!selected) {
        school.setCustomValidity(uiText('Choose a college or campus from the search results.'));
        school.reportValidity();
        return;
      }
      renderCollege(selected, exam.value, apScore);
    }
    result.hidden = false;
    result.focus();
  });
})();
