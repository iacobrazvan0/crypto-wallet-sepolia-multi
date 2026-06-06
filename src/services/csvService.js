function escapeCsv(value) {
  if (value === null || value === undefined) return '';

  const stringValue = String(value);

  if (stringValue.includes(',') || stringValue.includes('"') || stringValue.includes('\n')) {
    return `"${stringValue.replaceAll('"', '""')}"`;
  }

  return stringValue;
}

function parseCsvLine(line) {
  const result = [];
  let current = '';
  let insideQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const char = line[i];
    const nextChar = line[i + 1];

    if (char === '"' && insideQuotes && nextChar === '"') {
      current += '"';
      i += 1;
    } else if (char === '"') {
      insideQuotes = !insideQuotes;
    } else if (char === ',' && !insideQuotes) {
      result.push(current);
      current = '';
    } else {
      current += char;
    }
  }

  result.push(current);
  return result;
}

export function downloadWalletsCsv(wallets) {
  const headers = [
    'id',
    'version',
    'name',
    'address',
    'salt',
    'iv',
    'encrypted',
    'createdAt'
  ];

  const rows = wallets.map((item) => headers.map((header) => escapeCsv(item[header])).join(','));
  const csv = [headers.join(','), ...rows].join('\n');

  const blob = new Blob([csv], {
    type: 'text/csv;charset=utf-8;'
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');

  link.href = url;
  link.download = `encrypted_wallets_backup_${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export async function readWalletsCsv(file) {
  const text = await file.text();
  const lines = text.split(/\r?\n/).filter(Boolean);

  if (lines.length < 2) {
    throw new Error('CSV-ul nu conține wallet-uri.');
  }

  const headers = parseCsvLine(lines[0]);
  const required = ['id', 'version', 'name', 'address', 'salt', 'iv', 'encrypted', 'createdAt'];

  const missing = required.filter((header) => !headers.includes(header));
  if (missing.length > 0) {
    throw new Error(`CSV invalid. Lipsesc coloanele: ${missing.join(', ')}`);
  }

  return lines.slice(1).map((line) => {
    const values = parseCsvLine(line);
    const record = {};

    headers.forEach((header, index) => {
      record[header] = values[index] || '';
    });

    record.version = Number(record.version || 2);
    return record;
  });
}

export function downloadHistoryCsv(history, walletName) {
  const headers = [
    'createdAt',
    'type',
    'network',
    'from',
    'to',
    'amountEth',
    'txHash',
    'status'
  ];

  const rows = history.map((item) => headers.map((header) => escapeCsv(item[header])).join(','));
  const csv = [headers.join(','), ...rows].join('\n');

  const blob = new Blob([csv], {
    type: 'text/csv;charset=utf-8;'
  });

  const safeName = walletName.replaceAll(' ', '_').replace(/[^a-zA-Z0-9_-]/g, '');
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');

  link.href = url;
  link.download = `transaction_history_${safeName}_${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
