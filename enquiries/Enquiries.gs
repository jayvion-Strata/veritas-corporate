/**
 * Website enquiries -> "Enquiries" tab of this Google Sheet, plus an email to you.
 * Setup is in the operating manual, under "Turn on the enquiry form".
 * It never emails the visitor. You reply yourself.
 */
var TAB = 'Enquiries';
var HEAD = ['Received', 'Name', 'Email', 'Works for', 'Product', 'Where people get stuck', 'Status', 'Next step', 'Notes'];
var MAX_PER_HOUR = 30;

/** Run this once by hand. It makes the tab and asks for permission. */
function setup() {
  getTab_();
  MailApp.sendEmail(Session.getEffectiveUser().getEmail(), 'Enquiry form is ready', 'This is a test. New website enquiries will arrive at this address.');
}

function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents || e.postData.contents.length > 10000) return reply_({ ok: false, error: 'bad request' });
    var d;
    try { d = JSON.parse(e.postData.contents); } catch (x) { return reply_({ ok: false, error: 'bad request' }); }
    if (!d || typeof d !== 'object') return reply_({ ok: false, error: 'bad request' });
    if (text_(d.website, 200)) return reply_({ ok: true }); // hidden field filled in: a bot
    var row = { name: text_(d.name, 100), email: text_(d.email, 200), role: text_(d.role, 60), product: text_(d.product, 200), stuck: text_(d.stuck, 2000) };
    if (!row.name || !row.product || !row.stuck || !/^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]{2,}$/.test(row.email)) return reply_({ ok: false, error: 'missing details' });

    var lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      var cache = CacheService.getScriptCache();
      var n = Number(cache.get('count') || 0);
      if (n >= MAX_PER_HOUR) return reply_({ ok: false, error: 'busy' });
      var key = 'd' + Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, JSON.stringify(row)));
      if (cache.get(key)) return reply_({ ok: true }); // same message sent twice
      getTab_().appendRow([new Date(), safe_(row.name), safe_(row.email), safe_(row.role), safe_(row.product), safe_(row.stuck), 'New', 'Reply within two working days', '']);
      cache.put('count', String(n + 1), 3600);
      cache.put(key, '1', 600);
    } finally { lock.releaseLock(); }

    try { // the enquiry is already saved, so an email problem must not lose it
      MailApp.sendEmail({ to: Session.getEffectiveUser().getEmail(), replyTo: row.email, subject: 'New enquiry: ' + row.product.replace(/[\r\n]+/g, ' '),
        body: 'Name: ' + row.name + '\nEmail: ' + row.email + '\nWorks for: ' + row.role + '\nProduct: ' + row.product + '\n\n' + row.stuck + '\n\nSaved in: ' + SpreadsheetApp.getActiveSpreadsheet().getUrl() });
    } catch (mailError) { console.error('Saved, but the alert email failed: ' + mailError); }
    return reply_({ ok: true });
  } catch (err) {
    console.error(err);
    return reply_({ ok: false, error: 'server' });
  }
}

function doGet() { return reply_({ ok: true, service: 'enquiries' }); }

function getTab_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(TAB) || ss.insertSheet(TAB);
  if (sh.getLastRow() === 0) { sh.appendRow(HEAD); sh.setFrozenRows(1); }
  return sh;
}
function text_(v, max) { return (v === undefined || v === null || typeof v === 'object') ? '' : String(v).trim().slice(0, max); }
/** Stops a message that starts like a formula from running in the Sheet. */
function safe_(s) { return /^[=+\-@\t\r]/.test(s) ? "'" + s : s; }
function reply_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
