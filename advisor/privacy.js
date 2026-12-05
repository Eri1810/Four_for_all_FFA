// Shared with the Worker build. Redaction complements the opt-in notice.
globalThis.CreditPathPrivacy = (() => {
  function redact(text, maximum = 1500) {
    if (typeof text !== 'string') return '';
    return text.slice(0, 16_384)
      .replace(/(?:\b(ssn|social security(?: number)?|student id|date of birth|dob|passport(?: number)?|alien registration(?: number)?)\b\s*(?:is|:|#|=)?\s*)[a-z\d][a-z\d /-]{4,25}/giu, '$1 [redacted]')
      .replace(/\b\d{3}[ -]?\d{2}[ -]?\d{4}\b/g, '[redacted]')
      .replace(/\b[\w.+-]+@[\w.-]+\.[a-z]{2,}\b/gi, '[redacted]')
      .replace(/\b(?:\+?1[-.\s]?)?\(?\d{3}\)?[-.\s]\d{3}[-.\s]\d{4}\b/g, '[redacted]')
      .trim().slice(0, maximum);
  }

  function blocked(text) {
    return /data:(application|image)\/|-----BEGIN |(?:unofficial|official) transcript[\s\S]{100,}|(?:\b[a-z]{2,5} *\d{3,4}\b[^\n]*\n){4,}/iu.test(text);
  }
  return { redact, blocked };
})();
