(() => {
  const { colleges, programs, source } = CUNY_MAJOR_DIRECTORY;
  const collegeField = byId('major-college');
  const searchField = byId('major-search');
  const programField = byId('major-program');
  const status = byId('major-search-status');
  const result = byId('major-result');
  const collegesById = new Map(colleges.map(college => [college[0], college]));
  const unverified = 'CreditPath hasn’t verified this program’s requirements yet';

  function node(tag, text, className) {
    const element = document.createElement(tag);
    element.textContent = text ?? '';
    if (className) element.className = className;
    if (text) element.dir = 'auto';
    return element;
  }

  function official(text) {
    const element = node('bdi', text);
    element.setAttribute('data-original-content', '');
    return element;
  }

  function link(label, url) {
    const anchor = node('a', label);
    anchor.href = url;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    return anchor;
  }

  function appendLinks(container, sources = []) {
    const seen = new Set();
    const links = node('div', '', 'actions');
    for (const [label, url] of sources) {
      if (!url?.startsWith('https://') || seen.has(url)) continue;
      links.append(link(label, url));
      seen.add(url);
    }
    if (links.children.length) container.append(links);
  }

  function appendList(container, items = []) {
    if (!items.length) return;
    const list = node('ul');
    list.append(...items.map(text => node('li', text)));
    container.append(list);
  }

  function normalize(text) {
    return text.toLowerCase().normalize('NFKD').replace(/\p{M}/gu, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  }

  function labelFor([, name, degree, , variant]) {
    return [name, degree, variant].filter(Boolean).join(' · ');
  }

  function option(id, label) {
    const item = new Option(label, id);
    item.setAttribute('data-original-content', '');
    return item;
  }

  function resetResult() {
    result.hidden = true;
    result.replaceChildren();
    delete result.dataset.verification;
  }

  function updatePrograms() {
    resetResult();
    const college = collegeField.value;
    const query = normalize(searchField.value).split(' ').filter(Boolean);
    const matches = (programs[college] ?? []).filter(program => {
      const text = normalize(labelFor(program) + ' ' + program[2].replaceAll('.', '') + ' ' + program[0]);
      return query.every(word => text.includes(word));
    });
    searchField.disabled = !college;
    programField.replaceChildren(new Option('Choose a major', ''),
      ...matches.map(program => option(program[0], labelFor(program))));
    programField.disabled = matches.length === 0;
    status.textContent = !college ? 'Choose a college first.'
      : matches.length === 0 ? 'No undergraduate majors match your search.'
      : matches.length === 1 ? '1 matching undergraduate major.'
      : `${matches.length} matching undergraduate majors.`;
  }

  function renderEntry(groups, partial) {
    const section = node('section');
    section.append(node('h4', 'Requirements to enter the major'));
    if (!groups?.length) {
      section.append(node('p', 'CreditPath hasn’t verified the entry requirements for this program yet.'));
    } else if (partial) {
      section.append(node('p', 'Some entry requirements still need verification.'));
    }
    for (const group of groups ?? []) {
      const block = node('div', '', 'major-group');
      block.append(node('h5', group.group));
      if (group.scope) block.append(node('p', group.scope, 'help'));
      if (group.noSeparate) block.append(node('p', 'The official source confirms there are no separate entry requirements for the major.'));
      appendList(block, group.items);
      if (group.noGpa) block.append(node('p', 'No minimum GPA listed in the official sources checked.', 'help'));
      appendLinks(block, group.sources);
      section.append(block);
    }
    return section;
  }

  function courseLine([code, title, credits, note, url]) {
    const line = node('div');
    const name = official([code, title].filter(Boolean).join(' · '));
    if (url) {
      const courseLink = link('', url);
      courseLink.append(name);
      line.append(courseLink);
    } else {
      line.append(name);
    }
    line.append(' ', node('span', credits == null ? 'Credit value not verified' : `Credits: ${credits}`, 'help'));
    if (note) line.append(node('p', note, 'help major-course-note'));
    return line;
  }

  function appendCourseGroups(container, groups) {
    for (const group of groups) {
      const block = node('div', '', 'major-group');
      if (group.title) block.append(node('h5', group.title));
      if (group.note) block.append(node('p', group.note, 'help'));
      const courses = node('ul', '', 'major-courses');
      for (const options of group.choices ?? group.courses?.map(course => [course]) ?? []) {
        const item = node('li');
        for (const option of options) {
          item.append(typeof option === 'string' ? node('span', option, 'help') : courseLine(option));
        }
        courses.append(item);
      }
      if (courses.children.length) block.append(courses);
      if (group.groups?.length) appendCourseGroups(block, group.groups);
      container.append(block);
    }
  }

  function renderDegree(degree) {
    const section = node('section');
    section.append(node('h4', 'Courses required to earn the degree'));
    if (!degree) {
      section.append(node('p', 'CreditPath hasn’t verified the degree requirements for this program yet.'));
      return section;
    }
    if (degree.partial) section.append(node('p', 'Some degree requirements still need verification.'));
    if (degree.credits != null) section.append(node('p', `Minimum degree credits: ${degree.credits}`));
    appendList(section, degree.notes);
    if (!degree.groups?.length) return section;

    const details = node('details');
    details.append(node('summary', 'View required courses'));
    appendCourseGroups(details, degree.groups);
    section.append(details);
    return section;
  }

  function renderHonors(campus) {
    const requirements = CUNY_MACAULAY_REQUIREMENTS.campuses[campus] ?? CUNY_MACAULAY_REQUIREMENTS.shared;
    const section = node('section');
    section.append(node('h4', 'Separate Macaulay Honors College requirements'));
    const admission = node('div', '', 'major-group');
    for (const group of requirements.entry) {
      admission.append(node('h5', group.group), node('p', group.scope, 'help'));
      appendList(admission, group.items);
      if (group.noGpa) admission.append(node('p', 'No minimum GPA listed in the official sources checked.', 'help'));
      appendLinks(admission, group.sources);
    }
    const degree = node('div', '', 'major-group');
    degree.append(node('h5', 'Macaulay honors graduation requirements'));
    appendList(degree, requirements.degree.notes);
    appendCourseGroups(degree, requirements.degree.groups ?? []);
    appendLinks(degree, requirements.sources);
    section.append(admission, degree);
    return section;
  }

  function showProgram() {
    resetResult();
    const college = collegeField.value;
    const program = programs[college]?.find(row => row[0] === programField.value);
    if (!program) return;

    const [, collegeName, collegeCatalog, admissions, catalogYear] = collegesById.get(college);
    const honors = college === 'macaulay';
    const homeMatch = honors ? CUNY_MACAULAY_REQUIREMENTS.matches[program[0]] : null;
    const homeCampus = honors ? colleges.find(([, name]) => name === program[4]) : null;
    const policy = homeMatch
      ? CUNY_MAJOR_REQUIREMENTS[homeMatch[0]]?.[homeMatch[1]]
      : CUNY_MAJOR_REQUIREMENTS[college]?.[program[0]];
    const header = node('header');
    const title = node('h3');
    title.id = 'major-result-title';
    title.append(official(labelFor(program)));
    const context = node('p', '', 'muted');
    const year = policy?.year ?? catalogYear;
    context.append(official(collegeName), ' · ',
      node('span', year ? `Catalog year: ${year}` : 'Catalog year unavailable'));
    header.append(title, context);
    const sources = policy?.sources ?? [];
    appendLinks(header, [
      ...sources,
      ...(!sources.some(([label]) => label === 'Official program catalog')
        ? [['Official program catalog', program[3] ?? collegeCatalog]] : []),
      ...(!sources.some(([label]) => label === 'Admissions requirements')
        ? [['College admissions requirements', homeCampus ? homeCampus[3] : admissions]] : []),
      ...(honors ? [['Macaulay home-campus listings', collegeCatalog],
        ['Macaulay admissions requirements', admissions]] : []),
    ]);
    result.append(header);

    if (!policy?.entry?.length && !policy?.degree) {
      result.append(node('p', unverified, 'major-unverified'));
      result.dataset.verification = 'unverified';
    } else {
      result.dataset.verification = policy.entry?.length && !policy.entryPartial && policy.degree && !policy.degree.partial
        ? 'verified' : 'partial';
      result.append(renderEntry(policy.entry, policy.entryPartial), renderDegree(policy.degree));
    }
    if (policy?.pending?.length) {
      const pending = node('section');
      pending.append(node('h4', 'Still to verify'));
      appendList(pending, policy.pending);
      result.append(pending);
    }
    if (honors) {
      const homePending = CUNY_MACAULAY_REQUIREMENTS.pending[program[0]];
      if (typeof homePending === 'string') {
        result.append(node('p', homePending, 'help'));
      } else if (homePending) {
        const notice = node('div', '', 'major-discrepancy');
        notice.append(node('h4', 'Official sources differ'), node('p', homePending.text));
        appendLinks(notice, homePending.sources);
        result.append(notice);
      }
      if (CUNY_MACAULAY_REQUIREMENTS.standardPlans.includes(program[0])) {
        const note = homeCampus?.[0] === 'baruch'
          ? 'These are the standard Baruch requirements. Consult the home-campus catalog for concentration-specific or online degree requirements.'
          : 'These requirements apply to the standard home-campus plan. Joint transfer pathways have separate catalog entries.';
        result.append(node('p', note, 'help'));
      }
      result.append(renderHonors(homeCampus?.[0]));
    }
    const campusDiscrepancies = honors ? CUNY_MACAULAY_REQUIREMENTS.campuses[homeCampus?.[0]]?.discrepancies ?? [] : [];
    for (const discrepancy of [...(policy?.discrepancies ?? []), ...campusDiscrepancies]) {
      const notice = node('div', '', 'major-discrepancy');
      notice.append(node('h4', 'Official sources differ'), node('p', discrepancy.text));
      appendLinks(notice, discrepancy.sources);
      result.append(notice);
    }
    result.hidden = false;
  }

  const directoryLink = link('Official CUNY program listings', source);
  directoryLink.className = 'help';
  status.after(directoryLink);
  collegeField.append(...colleges.map(([id, name]) => option(id, name)));
  collegeField.addEventListener('change', () => {
    searchField.value = '';
    updatePrograms();
  });
  searchField.addEventListener('input', updatePrograms);
  programField.addEventListener('change', showProgram);
  updatePrograms();
})();
