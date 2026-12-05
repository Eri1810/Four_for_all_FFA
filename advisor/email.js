globalThis.CreditPathEmail = (() => {
  // Topics are shared with the Worker. Only a topic and language leave the browser.
  const topics = {
    online: [
      /online|remote|en l[ií]nea|en ligne|在线|trực tuyến|အွန်လိုင်း|online|عن بعد/iu,
      ['Online coursework', 'Cursos en línea', 'Cours en ligne', '在线课程', 'Môn học trực tuyến', 'အွန်လိုင်းဘာသာရပ်'],
      ['Would an online section be accepted, and how would it count toward my degree?', '¿Aceptarían una sección en línea y cómo contaría para mi título?', 'Un cours en ligne serait-il accepté et comment compterait-il dans mon diplôme ?', '请问在线修读的课程是否被认可，如何计入学位？', 'Môn học trực tuyến có được chấp nhận và tính vào bằng tốt nghiệp như thế nào?', 'အွန်လိုင်းသင်တန်းကို လက်ခံပါသလား၊ ဘွဲ့အတွက် မည်သို့ ထည့်တွက်ပါသလဲ။'],
    ],
    associate: [
      /(?:finish|complet|before).*(?:associate|asociado)|associate.*before|diplôme.*avant|副学士|bằng cao đẳng|တွဲဖက်ဘွဲ့|associate.*abschl|الدرجة المتوسطة/iu,
      ['Associate degree before transfer', 'Título asociado antes de transferirme', 'Diplôme avant le transfert', '转学前完成副学士', 'Hoàn thành bằng cao đẳng trước khi chuyển trường', 'ကျောင်းမပြောင်းမီ တွဲဖက်ဘွဲ့'],
      ['Should I complete my associate degree before transferring? Would that change how my credits apply?', '¿Me conviene terminar el título asociado antes de transferirme? ¿Cambiaría cómo se aplican mis créditos?', 'Devrais-je terminer mon diplôme avant de changer d’établissement ? Cela changerait-il la prise en compte de mes crédits ?', '我应该先完成副学士学位再转学吗？这会影响学分认定吗？', 'Tôi có nên hoàn thành bằng cao đẳng trước khi chuyển trường không? Điều đó có ảnh hưởng đến cách tính tín chỉ không?', 'ကျောင်းမပြောင်းမီ တွဲဖက်ဘွဲ့ ပြီးသင့်ပါသလား။ ခရက်ဒစ်တွက်ပုံ ပြောင်းလဲမည်လား။'],
    ],
    aid: [
      /financial aid|scholarship|fafsa|ayuda financiera|beca|aide financière|助学|hỗ trợ tài chính|ငွေကြေးအထောက်အပံ့|studienförder|stipendi|المساعدة المالية|منح دراسية/iu,
      ['Financial aid options', 'Opciones de ayuda financiera', 'Aides financières', '助学金咨询', 'Các lựa chọn hỗ trợ tài chính', 'ငွေကြေးအထောက်အပံ့'],
      ['What financial aid can I apply for, and are there separate applications or deadlines I should check?', '¿Qué ayudas puedo solicitar? ¿Hay solicitudes o plazos adicionales que deba consultar?', 'Quelles aides puis-je demander ? Y a-t-il des dossiers ou des dates limites spécifiques ?', '请问我可以申请哪些资助？是否有单独的申请或截止日期？', 'Tôi có thể xin những khoản hỗ trợ nào? Có đơn riêng hoặc hạn nộp nào cần lưu ý không?', 'မည်သည့်ငွေကြေးထောက်ပံ့မှု လျှောက်ထားနိုင်ပါသလဲ။ သီးခြားလျှောက်လွှာ သို့မဟုတ် နောက်ဆုံးရက် ရှိပါသလား။'],
    ],
    graduate: [
      /graduate admiss|master.?s|ph\.?d|posgrado|maestría|master|研究生|cao học|ဘွဲ့လွန်|master|promovier|الدراسات العليا|ماجستير/iu,
      ['Graduate admissions', 'Admisión a posgrado', 'Admission aux études supérieures', '研究生招生咨询', 'Tuyển sinh sau đại học', 'ဘွဲ့လွန်ဝင်ခွင့်'],
      ['Could you point me to the graduate program’s admission requirements and explain how prior coursework is considered?', '¿Podrían indicarme los requisitos de admisión al posgrado y cómo se evalúan mis cursos previos?', 'Pourriez-vous m’indiquer les conditions d’admission et la prise en compte des cours déjà suivis ?', '请问该研究生项目有哪些入学要求？如何评估之前修读的课程？', 'Xin cho tôi biết yêu cầu tuyển sinh và cách chương trình xét các môn đã học.', 'ဘွဲ့လွန်ဝင်ခွင့်လိုအပ်ချက်နှင့် ယခင်သင်ယူခဲ့သော ဘာသာရပ်များကို စိစစ်ပုံ ပြောပြပေးနိုင်ပါသလား။'],
    ],
    admissions: [
      /admi[st]|apply|application|申请|录取|tuyển sinh|ဝင်ခွင့်|zulassung|bewerbung|شروط القبول|التقديم/iu,
      ['Admission requirements', 'Requisitos de admisión', 'Conditions d’admission', '入学要求', 'Yêu cầu tuyển sinh', 'ဝင်ခွင့်လိုအပ်ချက်'],
      ['What prerequisites, documents, and deadlines should I check before applying?', '¿Qué prerrequisitos, documentos y plazos debo consultar antes de solicitar admisión?', 'Quels prérequis, documents et délais dois-je vérifier avant de déposer ma candidature ?', '申请前应确认哪些先修要求、材料和截止日期？', 'Tôi cần kiểm tra điều kiện tiên quyết, giấy tờ và thời hạn nào trước khi nộp đơn?', 'မလျှောက်မီ မည်သည့် လိုအပ်ချက်၊ စာရွက်စာတမ်းနှင့် နောက်ဆုံးရက်တို့ကို စစ်ဆေးရမလဲ။'],
    ],
    together: [
      /together|concurrent|same semester|prerequi|junt[oa]s|ensemble|同时|cùng kỳ|အတူ|gleichzeitig|voraussetzung|الفصل نفسه|متطلبات مسبقة/iu,
      ['Course scheduling and prerequisites', 'Horarios y prerrequisitos', 'Planning et prérequis', '选课安排与先修要求', 'Lịch học và điều kiện tiên quyết', 'ဘာသာရပ်အစီအစဉ်နှင့် ကြိုတင်လိုအပ်ချက်'],
      ['Can I take these courses in the same term? Are there prerequisites or sequencing rules I should plan for?', '¿Puedo tomar estas materias en el mismo semestre? ¿Hay requisitos previos o un orden obligatorio?', 'Puis-je suivre ces cours le même semestre ? Y a-t-il des prérequis ou un ordre à respecter ?', '这些课程可以在同一学期修读吗？是否有先修或顺序要求？', 'Tôi có thể học các môn này trong cùng kỳ không? Có điều kiện tiên quyết hoặc thứ tự bắt buộc không?', 'ဤဘာသာရပ်များကို တစ်နှစ်ဝက်တည်း တက်နိုင်ပါသလား။ ကြိုတင်လိုအပ်ချက် သို့မဟုတ် အစဉ် သတ်မှတ်ထားပါသလား။'],
    ],
    timing: [
      /graduat|earlier|semester plan|graduarme|terminar antes|diplôm.*tôt|提前毕业|tốt nghiệp|ဘွဲ့ရ|abschluss|früher|التخرج/iu,
      ['Degree completion timeline', 'Plazo para completar el título', 'Calendrier de fin d’études', '学位完成时间', 'Tiến độ tốt nghiệp', 'ဘွဲ့ပြီးဆုံးမည့် အချိန်'],
      ['Could you help me see whether I can finish sooner and which requirements or course sequences would affect my timeline?', '¿Podrían ayudarme a saber si puedo terminar antes y qué requisitos afectarían el plazo?', 'Pourriez-vous m’aider à voir si je peux finir plus tôt et quelles exigences influent sur le calendrier ?', '请问我能否提前完成学业？哪些要求或课程顺序会影响时间安排？', 'Tôi có thể tốt nghiệp sớm hơn không và yêu cầu nào ảnh hưởng đến tiến độ?', 'စောပြီး ဘွဲ့ရနိုင်မလား၊ မည်သည့်လိုအပ်ချက်များက အချိန်ဇယားကို သက်ရောက်မလဲ။'],
    ],
    credit: [
      /transfer|credits?|equivalen|calculus|economics|crédit|cálculo|学分|tín chỉ|ခရက်ဒစ်|requirement|requisito|anrechn|hochschulwechsel|تحويل الساعات|ساعات معتمدة/iu,
      ['Transfer credit review', 'Revisión de créditos de transferencia', 'Évaluation des crédits transférables', '转学分评估', 'Xét chuyển đổi tín chỉ', 'လွှဲပြောင်းခရက်ဒစ် စစ်ဆေးခြင်း'],
      ['Could you confirm which courses would fulfill a degree requirement, which would count as electives, and whether any conditions apply?', '¿Podrían confirmar qué materias cumplirían un requisito del título, cuáles contarían como optativas y si hay condiciones?', 'Pourriez-vous confirmer quels cours satisferaient à une exigence du diplôme, lesquels compteraient comme options et sous quelles conditions ?', '请确认哪些课程可以满足学位要求、哪些可计为选修，以及是否有附加条件。', 'Xin xác nhận môn nào đáp ứng yêu cầu của bằng, môn nào tính tự chọn và có điều kiện gì không.', 'မည်သည့်ဘာသာရပ်က ဘွဲ့လိုအပ်ချက် သို့မဟုတ် ရွေးချယ်ဘာသာအဖြစ် အကျုံးဝင်မည်၊ စည်းကမ်းချက် ရှိမရှိ အတည်ပြုပေးပါ။'],
    ],
  };
  const translatedTopics = {
  "online": {
    "ar": [
      "المقررات عبر الإنترنت",
      "هل تُقبل الدراسة عبر الإنترنت، وكيف تُحتسب ضمن درجتي؟"
    ],
    "de": [
      "Online-Kurse",
      "Würde ein Online-Kurs anerkannt und wie würde er für meinen Abschluss zählen?"
    ]
  },
  "associate": {
    "ar": [
      "إكمال الدرجة المتوسطة قبل التحويل",
      "هل يُفضّل إكمال الدرجة الجامعية المتوسطة قبل التحويل؟ وهل يغيّر ذلك احتساب الساعات؟"
    ],
    "de": [
      "Associate Degree vor dem Hochschulwechsel",
      "Sollte ich meinen Associate Degree vor dem Wechsel abschließen? Würde das ändern, wie meine Credits angerechnet werden?"
    ]
  },
  "aid": {
    "ar": [
      "خيارات المساعدة المالية",
      "ما المساعدات المالية التي يمكنني التقديم لها؟ وهل توجد طلبات منفصلة أو مواعيد نهائية ينبغي مراجعتها؟"
    ],
    "de": [
      "Möglichkeiten der Studienförderung",
      "Welche Förderung kann ich beantragen? Gibt es gesonderte Anträge oder Fristen?"
    ]
  },
  "graduate": {
    "ar": [
      "القبول في الدراسات العليا",
      "هل يمكنكم إرشادي إلى شروط القبول في البرنامج وكيفية تقييم المقررات السابقة؟"
    ],
    "de": [
      "Zulassung zum weiterführenden Studium",
      "Könnten Sie mir die Zulassungsvoraussetzungen des Programms nennen und erklären, wie frühere Studienleistungen berücksichtigt werden?"
    ]
  },
  "admissions": {
    "ar": [
      "شروط القبول",
      "ما الشروط المسبقة والمستندات والمواعيد التي يجب مراجعتها قبل التقديم؟"
    ],
    "de": [
      "Zulassungsvoraussetzungen",
      "Welche Voraussetzungen, Unterlagen und Fristen sollte ich vor der Bewerbung prüfen?"
    ]
  },
  "together": {
    "ar": [
      "مواعيد المقررات والمتطلبات المسبقة",
      "هل يمكنني أخذ هذه المقررات في الفصل نفسه؟ وهل هناك متطلبات أو ترتيب إلزامي؟"
    ],
    "de": [
      "Kursplanung und Voraussetzungen",
      "Kann ich diese Kurse im gleichen Semester belegen? Gibt es Voraussetzungen oder eine feste Reihenfolge?"
    ]
  },
  "timing": {
    "ar": [
      "الجدول الزمني لإكمال الدرجة",
      "هل يمكنني إنهاء دراستي في وقت أقرب؟ وما المتطلبات أو تسلسل المقررات الذي قد يؤثر على موعد التخرج؟"
    ],
    "de": [
      "Zeitplan für den Studienabschluss",
      "Kann ich mein Studium früher abschließen? Welche Anforderungen oder Kursfolgen wirken sich auf den Zeitplan aus?"
    ]
  },
  "credit": {
    "ar": [
      "مراجعة تحويل الساعات المعتمدة",
      "هل يمكنكم تأكيد المقررات التي تستوفي متطلبات الدرجة أو تُحتسب كمقررات اختيارية وأي شروط إضافية؟"
    ],
    "de": [
      "Prüfung der Studienleistungen zur Anrechnung",
      "Könnten Sie bestätigen, welche Kurse Abschlussanforderungen erfüllen, welche als Wahlfächer zählen und welche Bedingungen gelten?"
    ]
  }
};
  const languages = ['en', 'es', 'fr', 'zh', 'vi', 'my'];
  const languageNames = {
    en: 'english|englisch|بالإنجليزية|الإنجليزية|ingl[eé]s|anglais|英语|tiếng anh|အင်္ဂလိပ်',
    ar: 'arabic|arabisch|بالعربية|العربية|árabe|arabe',
    de: 'german|deutsch|بالألمانية|الألمانية|alemán|allemand',
    es: 'spanish|español|espagnol|西班牙语|tiếng tây ban nha|စပိန်',
    fr: 'french|francés|français|法语|tiếng pháp|ပြင်သစ်',
    zh: 'chinese|mandarin|中文|汉语|tiếng trung|တရုတ်',
    vi: 'vietnamese|tiếng việt|越南语|ဗီယက်နမ်',
    my: 'burmese|မြန်မာ|缅甸语|tiếng miến điện',
  };

  function request(text, fallbackLanguage) {
    let language = fallbackLanguage;
    for (const [code, names] of Object.entries(languageNames)) {
      const directive = new RegExp('(?:^|[\\s(])(?:in |en |em |auf |bằng |用)?(?:' + names +
        ')(?=\\s*[).,:;!?]?(?:\\s*$|\\s*[:;]))', 'iu');
      const match = text.match(directive);
      if (!match) continue;
      language = code;
      text = (text.slice(0, match.index) + ' ' + text.slice(match.index + match[0].length))
        .replace(/^\s*(?:please\s+)?(?:write|draft|respond|redacta|escribe|rédigez|schreib(?:e)?|اكتب)\s*[:.,;!?-]*\s*/iu, '')
        .replace(/^\s*[:.,;!?)-]+\s*|\(\s*[).,:;!?]*\s*$|[;,:]\s*$/gu, '').trim();
      break;
    }
    return { text, language };
  }

  function topic(text) {
    return Object.keys(topics).find(key => topics[key][0].test(text));
  }

  function words(key, language) {
    if (typeof key !== 'string' || !Object.hasOwn(topics, key)) return null;
    if (language === 'ar' || language === 'de') {
      const [subject, question] = translatedTopics[key][language];
      return { subject, question };
    }
    const index = Math.max(0, languages.indexOf(language));
    return { subject: topics[key][1][index], question: topics[key][2][index] };
  }

  function exactQuestion(text) {
    if (!text) return '';
    const common = /^(?:can i graduate earlier|will my calculus credits transfer|can i take this course online|should i complete my associate degree before transferring|can these courses fulfill my major requirements|can i take these two courses together|what are the transfer admission requirements|can i receive financial aid after transferring)[?？؟]?$/iu;
    if (common.test(text)) return '';
    if (/[?？؟]$/u.test(text)) return text;
    if (/^(?:can|could|should|will|would|how|what|when|does|do)\b/iu.test(text)) return text + '?';
    return '';
  }

  function polish(text) {
    if (typeof text !== 'string') return '';
    const value = text.trim();
    return value.length <= 430 && /[?？؟]\s*$/u.test(value) && !/[<>@\r\n]|https?:|www\.|\d|\b(?:dear|regards|subject|approved|guaranteed|eligible)\b/iu.test(value)
      && value === CreditPathPrivacy.redact(value) ? value : '';
  }

  return { request, topic, words, exactQuestion, polish };
})();
