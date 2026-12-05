(() => {
  const tools = {
    upload: ['upload transcript, upload my transcript, scan pdf, screenshot', 'subir expediente, cargar captura', 'importer un relevé, scanner un PDF', '上传成绩单, 扫描截图', 'tải bảng điểm, quét ảnh', 'အမှတ်စာရင်း တင်, စကင်', 'رفع كشف الدرجات, تحميل السجل, مسح ضوئي', 'zeugnis hochladen, transcript laden, leistungsübersicht, pdf scannen'],
    cost: ['calculate tuition, estimate cost, compare tuition', 'calcular matrícula, calcular costos', 'calculer les frais, coût des études', '计算学费, 比较费用', 'tính học phí, so sánh chi phí', 'ကျောင်းလခ တွက်, စရိတ် နှိုင်းယှဉ်', 'حساب الرسوم, تقدير التكلفة, مقارنة التكاليف', 'studiengebühren berechnen, kosten vergleichen'],
    semester: ['check graduation requirements, degree planning', 'requisitos de graduación, plan de estudios', 'conditions du diplôme, planifier le semestre', '毕业要求, 学期计划', 'điều kiện tốt nghiệp, kế hoạch học kỳ', 'ဘွဲ့ လိုအပ်ချက်, စာသင်နှစ်ဝက်', 'متطلبات التخرج, خطة الفصل', 'abschlussanforderungen, semesterplan, studienplanung'],
    'scholarship-search': ['find scholarships, grants', 'buscar becas, subvenciones', 'trouver des bourses, subventions', '查找奖学金, 补助金', 'tìm học bổng, trợ cấp', 'ပညာသင်ဆု ရှာ', 'البحث عن منح, منح دراسية', 'stipendien finden, zuschüsse'],
    email: ['write an email to my college, email advisor', 'escribir a mi universidad, correo al asesor', 'écrire à mon université, courriel au conseiller', '给大学写邮件, 写信给顾问', 'viết email cho trường, thư cho cố vấn', 'ကောလိပ်ကို အီးမေးလ် ရေး', 'كتابة بريد للجامعة, مراسلة المرشد', 'e-mail an hochschule schreiben, studienberatung anschreiben'],
    deadlines: ['check application deadlines, due dates', 'plazos de solicitud, fechas límite', 'dates limites de candidature, échéances', '申请截止日期, 提醒', 'hạn nộp đơn, thời hạn', 'လျှောက်လွှာ နောက်ဆုံးရက်', 'مواعيد التقديم, المواعيد النهائية', 'bewerbungsfristen prüfen, fristen'],
    appeals: ['appeal my financial aid, sap appeal, academic progress', 'apelar ayuda financiera, apelación sap', 'contester une aide, recours sap', '助学金申诉, 学业进展', 'kháng nghị hỗ trợ tài chính, sap', 'ငွေကြေးထောက်ပံ့မှု အယူခံ', 'استئناف المساعدة المالية, تظلم, تقدم أكاديمي', 'widerspruch studienförderung, sap einspruch'],
    advisor: ['ask about transferring, academic questions', 'preguntar sobre transferencia, orientación', 'questions sur le transfert, conseil', '咨询转学, 学业问题', 'hỏi về chuyển trường, cố vấn', 'ကျောင်းပြောင်းခြင်း မေးမြန်း', 'اسأل عن التحويل, أسئلة أكاديمية', 'fragen zum hochschulwechsel, akademische beratung'],
    aid: ['financial aid, fafsa, tap checklist', 'ayuda financiera, solicitud fafsa', 'aide financière, demande fafsa', '申请助学金, 联邦资助', 'hỗ trợ tài chính, đơn fafsa', 'ငွေကြေးအထောက်အပံ့ လျှောက်', 'المساعدة المالية, تقديم فافسا', 'studienförderung, fafsa beantragen'],
    loans: ['loan calculator, monthly payment', 'calculadora de préstamos, cuota mensual', 'calculatrice de prêt, mensualités', '贷款计算器, 月供', 'tính khoản vay, trả hàng tháng', 'ချေးငွေ တွက်', 'حاسبة القروض, قسط شهري', 'darlehensrechner, monatsrate'],
    'plan-export': ['back up plan, download plan', 'guardar copia del plan', 'sauvegarder le plan', '备份计划', 'sao lưu kế hoạch', 'အစီအစဉ် မိတ္တူ', 'نسخة احتياطية للخطة', 'studienplan sichern'],
    'plan-import': ['restore plan, import plan', 'restaurar plan', 'restaurer le plan', '导入计划', 'nhập kế hoạch', 'အစီအစဉ် ထည့်', 'استيراد الخطة', 'plan importieren'],
    'plan-print': ['print plan, save as pdf', 'imprimir plan, guardar pdf', 'imprimer le plan, enregistrer pdf', '打印计划, 保存PDF', 'in kế hoạch, lưu pdf', 'အစီအစဉ် ပုံနှိပ်', 'طباعة الخطة, حفظ pdf', 'plan drucken, pdf speichern'],
    profiles: ['student profiles, switch profile', 'perfiles, cambiar perfil', 'profils, changer de profil', '学生档案, 切换档案', 'đổi hồ sơ, hồ sơ sinh viên', 'ပရိုဖိုင် ပြောင်း', 'ملفات الطلاب, تبديل الملف', 'studierendenprofile, profil wechseln'],
  };
  const additions = [
    ['deadlines', '#deadlines-panel h2', 'deadlines', /\b(?:check|find|open|show).{0,24}\b(?:due dates|deadlines)\b/iu],
    ['appeals', '#appeals-panel h2', 'appeals', /\b(?:open|show|find).{0,24}\b(?:sap appeal|appeal tracker)\b/iu],
    ['advisor', '#advisor-panel h2', 'advisor', /\b(?:open|find|show).{0,24}\bai advisor\b/iu],
  ];
  for (const [id, selector, page, intent] of additions) {
    CreditPathNavigation.register({ id, selector, page, intent,
      describe: ({ name, translate }) => translate('Open {0}.', [name]) });
  }

  const order = ['en', 'es', 'fr', 'zh', 'vi', 'my', 'ar', 'de'];
  const normalize = value => value.toLowerCase().normalize('NFKD').replace(/\p{M}/gu, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  function score(query, string) {
    const phrase = normalize(string);
    if (!phrase) return 0;
    if (query === phrase) return 5;
    if (phrase.includes(query) || query.includes(phrase) && phrase.length >= 3) return 4;
    const tokens = query.split(' ').filter(word => word.length >= 3);
    return tokens.length && tokens.every(word => phrase.includes(word)) ? 2 : 0;
  }

  function find(input, environment, views) {
    const query = normalize(input);
    if (!query) return views;
    const ranked = new Map();
    for (const view of views) {
      const hit = score(query, view.label);
      if (hit) ranked.set(view.page, { ...view, score: hit });
    }
    for (const [id, terms] of Object.entries(tools)) {
      const result = CreditPathNavigation.resolve(id, environment);
      if (!result) continue;
      const page = result.page ?? 'resources';
      const hit = Math.max(score(query, result.name), ...[terms[order.indexOf(environment.language)] ?? '', terms[0]]
        .flatMap(list => list.split(',')).map(term => score(query, term)));
      if (!hit) continue;
      const key = result.page ? page : id;
      const saved = ranked.get(key);
      const view = views.find(item => item.page === page);
      if (view && (!saved || saved.score <= hit)) ranked.set(key, { ...view, id, score: hit,
        label: result.page ? view.label : result.name });
    }
    return [...ranked.values()].sort((a, b) => b.score - a.score);
  }

  // Only explicit navigation phrases are routed from conversation. Plain academic
  // questions continue to the existing guide and connected provider.
  function navigation(question, environment, views) {
    const phrase = /^(?:\s*[¿¡])?\s*(?:where|find|open|show me|d[oó]nde|abre|busca|o[uù]|ouvrir|trouver|打开|查找|ở đâu|mở|ဘယ်မှာ|ဖွင့်|أين|افتح|ابحث|wo\b|öffne|finde)/iu;
    if (!phrase.test(question)) return null;
    const ranked = find(question, environment, views).find(result => result.id && result.score >= 2);
    if (ranked) return ranked;
    const guide = CreditPathNavigation.guide(question, environment);
    const id = guide?.actions[0];
    const feature = id && CreditPathNavigation.resolve(id, environment);
    return feature ? { id, page: feature.page, label: feature.name } : null;
  }

  globalThis.CreditPathDiscovery = { find, navigation };
})();
