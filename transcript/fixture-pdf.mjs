// Small PDF fixture writer for fictional sample generation and tests.
function pdfString(value) {
  return value.replaceAll('—', '\\227').replace(/[()]/g, '\\$&');
}

export function makePdf(pages) {
  const objects = [null, '<< /Type /Catalog /Pages 2 0 R >>', '', '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>'];
  const ids = [];
  const stream = (text, props = '') => Buffer.concat([
    Buffer.from('<< /Length ' + text.length + ' ' + props + ' >>\nstream\n'), text, Buffer.from('\nendstream'),
  ]);
  for (const page of pages) {
    const id = objects.length;
    ids.push(id);
    const image = Buffer.isBuffer(page);
    objects.push('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 720 580] /Resources << /Font << /F1 3 0 R >>' +
      (image ? ' /XObject << /Transcript ' + (id + 2) + ' 0 R >>' : '') + ' >> /Contents ' + (id + 1) + ' 0 R >>');
    objects.push(stream(Buffer.from(image ? 'q 720 0 0 450 0 100 cm /Transcript Do Q' :
      page.flatMap((line, index) => {
        const cells = Array.isArray(line) ? line : [line];
        const positions = [37, 146, 415, 500, 555];
        return cells.map((cell, cellIndex) => 'BT /F1 14 Tf ' + positions[cellIndex] + ' ' +
          (540 - 23 * index) + ' Td (' + pdfString(cell) + ') Tj ET');
      }).join('\n'))));
    if (image) objects.push(stream(page, '/Type /XObject /Subtype /Image /Width 1440 /Height 900 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode'));
  }
  objects[2] = '<< /Type /Pages /Count ' + ids.length + ' /Kids [' + ids.map(id => id + ' 0 R').join(' ') + '] >>';
  const chunks = [Buffer.from('%PDF-1.4\n')], offsets = [0];
  let bytes = chunks[0].length;
  for (const [id, data] of objects.entries()) {
    if (!data) continue;
    offsets[id] = bytes;
    const object = Buffer.concat([Buffer.from(id + ' 0 obj\n'), Buffer.from(data), Buffer.from('\nendobj\n')]);
    chunks.push(object);
    bytes += object.length;
  }
  return Buffer.concat([...chunks, Buffer.from('xref\n0 ' + objects.length + '\n0000000000 65535 f \n' +
    offsets.slice(1).map(value => String(value).padStart(10, '0') + ' 00000 n \n').join('') +
    'trailer\n<< /Size ' + objects.length + ' /Root 1 0 R >>\nstartxref\n' + bytes + '\n%%EOF\n')]);
}
