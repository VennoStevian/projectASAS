function escapeCsvField(value) {
  if (value === null || value === undefined) {
    return '';
  }

  let str = String(value);

  // Cegah formula injection saat dibuka di Excel/Spreadsheet
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }

  if (str.includes('"') || str.includes(',') || str.includes('\n') || str.includes('\r')) {
    return `"${str.replace(/"/g, '""')}"`;
  }

  return str;
}

function toCsv(headers, rows) {
  const headerLine = headers.map((h) => escapeCsvField(h.label)).join(',');

  const dataLines = rows.map((row) =>
    headers.map((h) => escapeCsvField(row[h.key])).join(',')
  );

  // Tambahkan BOM (\uFEFF) agar karakter Indonesia/simbol terbaca rapi di Excel
  return '\uFEFF' + [headerLine, ...dataLines].join('\r\n');
}

module.exports = { toCsv };