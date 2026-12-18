/**
 * New Life Agency (NLA): New Life Insurance applications and New Life Search inquiries.
 *
 * Paste this into Extensions > Apps Script of a Google Sheet named
 * "NLA - Website Applications", then Deploy > New deployment >
 * Web app (Execute as: Me, Who has access: Anyone). Put the web app URL into
 * SCRIPT_URL in insurance.html and search.html.
 *
 * READ_KEY is a private password that lets the pipeline sync read new rows
 * (doGet). Change it to your own long random string before deploying, and
 * keep it out of the public repo.
 */
var SHEET_NAME = 'Agent Applications';
var READ_KEY = 'CHANGE_ME_TO_A_LONG_RANDOM_STRING';
var HEADERS = ['Submitted at', 'First name', 'Last name', 'Email', 'Phone',
               'Current occupation', 'OK to text?', 'Page'];
var EXEC_SHEET_NAME = 'Executive inquiries';
var EXEC_HEADERS = ['Submitted at', 'First name', 'Last name', 'Company', 'Role',
                    'Email', 'Phone', 'Message', 'Page'];

function sheet_(name, headers) {
  name = name || SHEET_NAME;
  headers = headers || HEADERS;
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(name) || ss.insertSheet(name);
  if (sh.getLastRow() === 0) {
    sh.appendRow(headers);
    sh.setFrozenRows(1);
  }
  return sh;
}

function clean_(v, max) {
  v = String(v || '').trim().slice(0, max || 200);
  // Stop spreadsheet formula injection.
  return /^[=+\-@]/.test(v) ? "'" + v : v;
}

function doPost(e) {
  var p = (e && e.parameter) || {};
  if (p.company) return out_({ ok: true }); // bot trap
  if (!p.email || !p.firstName) return out_({ ok: false, error: 'missing fields' });
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    if (p.form === 'executive') {
      sheet_(EXEC_SHEET_NAME, EXEC_HEADERS).appendRow([
        new Date(),
        clean_(p.firstName), clean_(p.lastName), clean_(p.org), clean_(p.roleTitle),
        clean_(p.email), clean_(p.phone), clean_(p.message, 2000), clean_(p.page)
      ]);
      return out_({ ok: true });
    }
    sheet_().appendRow([
      new Date(),
      clean_(p.firstName), clean_(p.lastName), clean_(p.email), clean_(p.phone),
      clean_(p.occupation), p.okToText === 'Yes' ? 'Yes' : 'No', clean_(p.page)
    ]);
  } finally {
    lock.releaseLock();
  }
  return out_({ ok: true });
}

// Lets the pipeline sync read applications: ...?key=READ_KEY
function doGet(e) {
  var p = (e && e.parameter) || {};
  if (p.key !== READ_KEY) return out_({ ok: false, error: 'unauthorized' });
  var rows = sheet_().getDataRange().getValues();
  var head = rows.shift();
  var tz = Session.getScriptTimeZone();
  var list = rows.map(function (r) {
    var o = {};
    head.forEach(function (h, i) {
      o[h] = r[i] instanceof Date ? Utilities.formatDate(r[i], tz, "yyyy-MM-dd'T'HH:mm:ss") : r[i];
    });
    return o;
  });
  return out_({ ok: true, count: list.length, applications: list });
}

function out_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
