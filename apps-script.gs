/**
 * Google Apps Script untuk RSVP & Ucapan undangan digital.
 * Tempel di Google Sheets > Extensions > Apps Script, lalu Deploy sebagai Web app.
 * Lihat README.md untuk langkah lengkapnya.
 */
const SHEET_NAME = 'Ucapan';

function getSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    sh = ss.insertSheet(SHEET_NAME);
    sh.appendRow(['Waktu', 'Nama', 'Kehadiran', 'Ucapan']);
    sh.setFrozenRows(1);
  }
  return sh;
}

// Cegah teks yang diawali = + - @ dibaca sebagai rumus oleh Sheets
function safe_(v) {
  v = String(v || '').trim();
  return /^[=+\-@]/.test(v) ? "'" + v : v;
}

// Dipanggil saat undangan dibuka: mengembalikan semua ucapan
function doGet() {
  const rows = getSheet_().getDataRange().getValues().slice(1);
  const data = rows
    .filter(function (r) { return r[1]; })
    .map(function (r) {
      return {
        time: r[0] instanceof Date ? r[0].toISOString() : String(r[0]),
        name: String(r[1]),
        attend: String(r[2]),
        message: String(r[3])
      };
    });
  return ContentService.createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}

// Dipanggil saat tamu menekan tombol Kirim
function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const d = JSON.parse(e.postData.contents);
    const name = safe_(d.name).slice(0, 60);
    const message = safe_(d.message).slice(0, 300);
    const attend = d.attend === 'Hadir' ? 'Hadir' : 'Tidak Hadir';
    if (name && message) {
      getSheet_().appendRow([new Date(), name, attend, message]);
    }
  } finally {
    lock.releaseLock();
  }
  return ContentService.createTextOutput(JSON.stringify({ ok: true }))
    .setMimeType(ContentService.MimeType.JSON);
}
