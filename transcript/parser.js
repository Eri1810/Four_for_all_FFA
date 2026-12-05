globalThis.CreditPathTranscript = (() => {
  const TERM = /\b(fall|spring|summer|winter|autumn)\s+(19\d{2}|20\d{2})\b/i;
  const CODE = /^([A-Z]{2,8})[. -]*((?:\d{2,5}(?:\.\d{1,2})?[A-Z]{0,3}|[0-9OISB]{2,5}[A-Z]?))(?=\s|[|¦│┃:–—]|$)/i;
  const BAD_PREFIX = /^(?:id|student|ssn|dob|ref|serial|gpa|page|total|totals|attempt|attempted|earned|credits?|year|level|term|fall|spring|summer|winter|section|class|course|date|degree|requirement|status|reference|report|record|address|balance|account|phone|amount|financial|campus|dept)$/i;
  const STATUS = /(?:\s|^)(previously awarded transfer credit|transfer credit|transferred|currently enrolled|in[ -]progress|incomplete|withdrawn|not completed|no credit|failed|completed|passed|registered|planned|IPR|IP|REG)\s*$/i;
  const GRADE = 'A[+-]?|B[+-]?|C[+-]?|D[+-]?|TC|TR|T[A-D][+-]?|CR|NC|NP|WD|WU|WF|INC|P|F|W|I|S|U';
  const gradeToken = new RegExp('^(?:' + GRADE + ')$');
  const NUMBER = '\\d{1,2}(?:\\.\\d{1,2})?';
  const creditToken = new RegExp('^' + NUMBER + '$');
  const creditThenGrade = new RegExp('(?:^|\\s)(' + NUMBER + ')\\s+(' + GRADE + ')$');
  const gradeThenCredit = new RegExp('(?:^|\\s)(' + GRADE + ')\\s+(' + NUMBER + ')$');
  const failure = /^(?:F|W|WD|WU|WF|NC|NP|U)$/;
  const pending = /^(?:I|INC)$/;
  const eligibility = /^(?:still needed|unfulfilled|not satisfied|remaining requirements?|requirements? remaining|choose (?:one|from)|(?:one|two|three|\d+) (?:classes?|credits?) (?:in|from)|courses? (?:to take|needed)|course options?)\b/i;
  const auditHeading = /^(?:degree audit|degreeworks|degree progress)\b/i;
  const personal = /@|\b(?:ssn|student id|social security|date of birth|home address|phone number)\b|\b\d{3}[- ]\d{2}[- ]\d{4}\b/i;
  const actualCourses = /^(?:(?:courses? )?(?:completed|in[ -]progress|registered|planned|withdrawn|transfer(?:red)?|earned) courses?|courses? (?:completed|in[ -]progress|registered|planned|withdrawn|transferred)|academic history|course (?:history|records?|work)|term coursework)\b/i;

  function progress(status, grade, section, earned) {
    if (failure.test(grade) || /withdraw|failed|no credit|not completed/i.test(status)) return 'unsuccessful';
    if (pending.test(grade) || /incomplete|in[ -]progress|enrolled|^IPR?$|^REG$|registered/i.test(status)) return 'in-progress';
    if (/planned/i.test(status)) return 'planned';
    if (/completed|passed|transfer/i.test(status) || grade || earned > 0) return 'completed';
    return section || 'unknown';
  }

  function columns(text) {
    const separator = /[|¦│┃]/.test(text) ? /[|¦│┃]/ : /\t+| {2,}/;
    return text.split(separator).map(part => part.trim());
  }

  function header(text) {
    const fields = columns(text);
    if (fields.length < 3 || !/^(?:course(?: code| id)?|subject(?: number)?)$/i.test(fields[0]) ||
        !fields.some(field => /^(?:title|description|course title)$/i.test(field))) return null;
    return fields.map(field => {
      if (/^(?:earned(?: (?:credits|hours))?|credits? earned)$/i.test(field)) return 'earned';
      if (/^(?:credits?|units?|hours?|credit hours)$/i.test(field)) return 'credits';
      if (/^(?:attempted(?: (?:credits|hours))?|credits? attempted)$/i.test(field)) return 'attempted';
      if (/^(?:title|description|course title)$/i.test(field)) return 'name';
      if (/^(?:grade|mark|result)$/i.test(field)) return 'grade';
      if (/^(?:status|progress)$/i.test(field)) return 'status';
      return '';
    });
  }

  function number(value) {
    return value && creditToken.test(value) && Number(value) <= 20 ? Number(value) : null;
  }

  function gradeValue(value = '') {
    const normalized = value.trim().replace(/^([A-D])\s+([+-])$/, '$1$2');
    return gradeToken.test(normalized) ? normalized : '';
  }

  function inferFields(cells) {
    // A recognizable separator supplies column boundaries even when the PDF
    // page starts mid-table or OCR misses the header. Preserve empty cells.
    if (cells.length < 2) return null;
    const rest = cells.slice(1);
    const status = rest.at(-1)?.match(STATUS)?.[1] ?? '';
    if (status && status.toLowerCase() === rest.at(-1).toLowerCase()) rest.pop();
    const [name, first = '', second = ''] = rest;
    if (rest.length > 3) return null;
    if (rest.length === 3 && !creditToken.test(first) && !creditToken.test(second) && first && second) return null;
    if (rest.length === 2 && first && !creditToken.test(first) && !gradeValue(first)) return null;
    const reversed = Boolean(gradeValue(first) || !first && creditToken.test(second));
    return { name, status, credits: number(reversed ? second : first), grade: gradeValue(reversed ? first : second) };
  }

  function details(tail, cells, layout, section) {
    let name = tail.replace(/^[\s:|¦│┃·–—=~-]+/, '').trim();
    let status = '', grade = '', credits = null, earned = null, attempted = null;
    if (layout && cells.length === layout.length) {
      const values = Object.fromEntries(layout.map((key, index) => [key, cells[index]]));
      name = values.name ?? '';
      status = values.status ?? '';
      grade = gradeValue(values.grade);
      earned = number(values.earned);
      attempted = number(values.attempted);
      credits = earned ?? number(values.credits) ?? attempted;
    } else {
      const fields = inferFields(cells);
      if (fields) {
        ({ name, grade, credits, status } = fields);
      } else {
        ({ name, grade, credits, status } = compactFields(name));
      }
    }
    grade = gradeValue(grade);
    const state = progress(status, grade, section, earned);
    return { name: name.replace(/[\t|]+/g, ' ').replace(/\s+/g, ' ').trim(),
      credits, grade, progress: state, ...(earned === null ? {} : { earned }),
      ...(attempted === null ? {} : { attempted }) };
  }

  function compactFields(name) {
    let grade = '', credits = null;
    name = name.replace(/\s*[|¦│┃]\s*/g, ' ').replace(/\s+/g, ' ');
    const status = name.match(STATUS)?.[1] ?? '';
    if (status) name = name.replace(STATUS, '').trim();
    // A single rightmost integer may belong to a title or a section number.
    const labelled = name.match(new RegExp('(?:^|\\s)(' + NUMBER + ')\\s*(?:credits?|cr\\.?|units?)\\s*$', 'i'));
    const pair = name.match(creditThenGrade) ?? name.match(gradeThenCredit);
    if (pair) {
      [credits, grade] = creditToken.test(pair[1]) ? [number(pair[1]), pair[2]] : [number(pair[2]), pair[1]];
      name = name.slice(0, pair.index).trim();
    } else if (labelled) {
      credits = number(labelled[1]);
      name = name.slice(0, labelled.index).trim();
      const result = /\s+(\S+)$/.exec(name);
      if (result && gradeToken.test(result[1])) {
        grade = result[1];
        name = name.slice(0, result.index);
      }
    } else {
      const last = name.match(/\s+(\S+)$/);
      if (last && gradeToken.test(last[1]) && !/^I$/.test(last[1])) {
        grade = last[1];
        name = name.slice(0, last.index);
      } else if (last && /^\d{1,2}\.\d{1,2}$/.test(last[1])) {
        credits = number(last[1]);
        name = name.slice(0, last.index);
      }
    }
    return { name, grade, credits, status };
  }

  function parse(text, { ocr = false, normalizeCode, knownCode = () => false, context = {} }) {
    const courses = [];
    let { term = '', section = '', requirements = false, layout = null, audit = false } = context;
    let last = null, alternativeContinues = false;
    for (const raw of text.split(/\r?\n/)) {
      const line = raw.trim().normalize('NFKC').replace(/[−﹣]/g, '-');
      if (!line) continue;
      const continuationOption = alternativeContinues;
      alternativeContinues = false;
      if (/^or\s+[A-Z]{2,8}[ .-]*\d{2,5}\b/i.test(line)) {
        last = null;
        continue;
      }
      if (personal.test(line)) {
        last = null;
        continue;
      }
      if (auditHeading.test(line)) {
        audit = true;
        last = null;
        continue;
      }
      const matchedTerm = line.match(TERM);
      if (matchedTerm && (matchedTerm.index === 0 || /\b(?:term|semester|session)\b/i.test(line.slice(0, matchedTerm.index)))) {
        term = matchedTerm[0].toLowerCase().replace(/^./, letter => letter.toUpperCase());
        last = null;
        continue;
      }
      if (actualCourses.test(line)) {
        requirements = false;
        section = /in[ -]progress|registered/i.test(line) ? 'in-progress'
          : /completed|earned|transfer/i.test(line) ? 'completed'
            : /withdrawn/i.test(line) ? 'unsuccessful' : /planned/i.test(line) ? 'planned' : '';
        last = null;
        continue;
      }
      if (eligibility.test(line) || audit && /^(?:major|program|degree|elective|general education) requirements\b/i.test(line)) {
        requirements = true;
        last = null;
        continue;
      }
      if (requirements) continue;
      const heading = header(line);
      if (heading) {
        layout = heading;
        last = null;
        continue;
      }
      if (/^(?:student|name|id|document|gpa|cumulative|totals?|academic standing|page|address|printed|date|institution|financial|account|fictional|not official|degree audit|transcript)\b/i.test(line) ||
          /^(?:.*\b)?(?:university|community college|academic records)\s*$/i.test(line)) {
        last = null;
        continue;
      }
      const match = line.match(CODE);
      if (!match) {
        if (last?.wrap && /^\p{L}/u.test(line) && line.length <= 100 &&
            !/\b(?:grade|requirements?|contact|college|enrollment|transcript|administrator)\b/i.test(line)) {
          const continuation = details(line, [], null, section);
          const hasFields = Boolean(continuation.grade || continuation.credits !== null ||
            continuation.progress !== 'unknown' && continuation.progress !== section);
          if (continuation.name && (hasFields || /^\s/.test(raw) || /\b(?:to|and|of|for|in)$/i.test(last.row.name))) {
            last.row.name += ' ' + continuation.name;
            if (hasFields) Object.assign(last.row, { grade: continuation.grade, credits: continuation.credits,
              progress: continuation.progress });
            last.wrap = !hasFields;
          }
        }
        continue;
      }
      const [prefix, subject, numeral] = match;
      const tail = line.slice(prefix.length);
      last = null;
      const option = tail.replace(/^[\s:|¦│┃·–—-]+/, '');
      if (/^or\s*$/i.test(option)) alternativeContinues = true;
      if (BAD_PREFIX.test(subject) || /^or(?:\s|$)|\bor\s+[A-Z]{2,8}[ .-]*\d{2,5}|\b(?:still needed|choose from|required courses?)\b/i.test(option)) continue;
      let code = normalizeCode(subject + ' ' + numeral);
      if (ocr && (!code || !/^\d{2}/.test(numeral))) {
        const repair = numeral.toUpperCase().replace(/[OISB]/g, letter => ({ O: '0', I: '1', S: '5', B: '8' })[letter]);
        const candidate = normalizeCode(subject + ' ' + repair);
        code = candidate && knownCode(candidate) ? candidate : '';
      }
      if (!code) continue;
      const record = details(tail, columns(line), layout, section);
      if (!record.name && !record.grade && record.credits === null && !layout) continue;
      if ((continuationOption || audit && !section) && record.progress === 'unknown') continue;
      const row = { ...record, code, term };
      courses.push(row);
      // Only join indented or letter-only continuation text when the row had no terminal fields.
      last = { row, wrap: Boolean(record.name) && record.credits === null && !record.grade };
    }
    return { courses, context: { term, section, requirements, layout, audit } };
  }

  function equivalent(a, b) {
    const title = value => (value ?? '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');
    const same = (a, b) => a === b || a === '' || b === '' || a == null || b == null;
    return a.code === b.code && same(a.term, b.term) && same(a.grade, b.grade) &&
      same(a.institution, b.institution) && same(a.credits, b.credits) && same(a.earned, b.earned) && same(a.attempted, b.attempted) &&
      same(a.progress === 'unknown' ? '' : a.progress, b.progress === 'unknown' ? '' : b.progress) &&
      same(title(a.name), title(b.name));
  }

  const mergeFields = ['name', 'term', 'grade', 'credits', 'progress', 'institution', 'earned', 'attempted'];
  const present = (row, field) => row[field] != null && row[field] !== '' &&
    !(field === 'progress' && row[field] === 'unknown');

  function fillMissing(row, source) {
    let changed = false;
    for (const field of mergeFields) {
      if (!present(row, field) && present(source, field)) {
        row[field] = source[field];
        changed = true;
      }
    }
    return changed;
  }

  function merge(rows, courses, normalizeCode, limit, original) {
    let added = 0, updated = 0, duplicates = 0, conflicts = 0, limited = false;
    const grouped = new Map();
    const candidates = courses.map((row, index) => ({ row, index, quality:
      (present(row, 'term') ? mergeFields.length : 0) + mergeFields.filter(field => present(row, field)).length }));
    candidates.sort((a, b) => b.quality - a.quality);
    for (const candidate of candidates) {
      const { row, index } = candidate;
      const group = grouped.get(row.code) ?? [];
      const matches = group.filter(item => equivalent(row, item.row));
      if (matches.length) {
        duplicates++;
        // A sparse row matching multiple attempts cannot establish which one to enrich.
        if (matches.length === 1) {
          fillMissing(matches[0].row, row);
          matches[0].index = Math.min(matches[0].index, index);
        }
      } else {
        group.push({ row: { ...row }, index });
        grouped.set(row.code, group);
      }
    }
    const byCode = new Map();
    for (const row of rows) {
      const stored = original.get(row);
      for (const record of [row, stored].filter(Boolean)) {
        const code = normalizeCode(record.code);
        if (!code) continue;
        if (!byCode.has(code)) byCode.set(code, new Set());
        byCode.get(code).add(row);
      }
    }
    for (const { row } of [...grouped.values()].flat().sort((a, b) => a.index - b.index)) {
      const prior = [...(byCode.get(row.code) ?? [])];
      const matches = prior.filter(existing =>
        equivalent(row, { ...existing, code: normalizeCode(existing.code) }) ||
        (original.has(existing) && equivalent(row, original.get(existing))));
      if (matches.length) {
        duplicates++;
        const [existing] = matches;
        const snapshot = original.get(existing);
        if (matches.length === 1 && snapshot && snapshot.code === existing.code &&
            mergeFields.every(field => snapshot[field] === existing[field]) && fillMissing(existing, row)) {
          original.set(existing, { ...existing });
          updated++;
        }
        continue;
      }
      if (rows.length >= limit) { limited = true; continue; }
      if (prior.length) conflicts++;
      rows.push(row);
      original.set(row, { ...row });
      byCode.set(row.code, new Set([...prior, row]));
      added++;
    }
    return { added, updated, duplicates, conflicts, limited };
  }

  return { parse, merge };
})();
