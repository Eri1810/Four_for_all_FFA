globalThis.CreditPathLocale = (() => {
  const legacy = Object.freeze(['en', 'es', 'fr', 'zh', 'vi', 'my']);
  const languages = Object.freeze({ en: 'English', es: 'Spanish', fr: 'French', zh: 'Simplified Chinese',
    vi: 'Vietnamese', my: 'Burmese', ar: 'Arabic', de: 'German' });
  const locales = { en: 'en-US', es: 'es-US', fr: 'fr-FR', zh: 'zh-CN', vi: 'vi-VN', my: 'my-MM',
    ar: 'ar', de: 'de-DE' };
  function validate(value) {
    return typeof value === 'string' && Object.hasOwn(languages, value) ? value : 'en';
  }
  return { legacy, languages, validate, locale: value => locales[validate(value)],
    direction: value => validate(value) === 'ar' ? 'rtl' : 'ltr' };
})();
