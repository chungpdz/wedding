/**
 * Dán tệp này vào Extensions (Tiện ích mở rộng) -> Apps Script của Google Sheet.
 * Project Settings -> Script Properties -> RSVP_SECRET = khóa bí mật (>= 16 ký tự).
 * Deploy Web app: Execute as Me; Who has access: Anyone.
 */

const RSVP_SHEET_NAME = 'Xác nhận tham dự';
const RSVP_COLUMNS = ['Thời gian gửi', 'Họ và tên', 'Tham dự', 'Số khách', 'Bạn của', 'Lời nhắn', 'Mã xác nhận'];

function doGet() {
  // Không tiết lộ dữ liệu/secret ra công khai.
  return rsvpJson_({ ok: true, service: 'Wedding RSVP' });
}

function doPost(e) {
  const p = (e && e.parameter) || {};
  const secret = PropertiesService.getScriptProperties().getProperty('RSVP_SECRET');
  if (!secret || String(p.secret || '') !== secret) {
    return rsvpJson_({ ok: false, error: 'Unauthorized' });
  }

  const name = String(p.name || '').trim();
  const message = String(p.message || '').trim();
  const attendance = String(p.attendance || '');
  const friendOf = String(p.friendOf || '');
  const guests = Number(p.guests);
  const submissionId = String(p.submissionId || '');
  const valid = name.length > 0 && name.length <= 120 && message.length <= 1000
    && (attendance === 'yes' || attendance === 'no')
    && (friendOf === 'bride' || friendOf === 'groom')
    && Number.isInteger(guests)
    && (attendance === 'yes' ? guests >= 1 && guests <= 10 : guests === 0)
    && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(submissionId);
  if (!valid) return rsvpJson_({ ok: false, error: 'Invalid input' });

  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
    if (!spreadsheet) throw new Error('Apps Script must be bound to a Google Sheet');
    const sheet = spreadsheet.getSheetByName(RSVP_SHEET_NAME) || spreadsheet.insertSheet(RSVP_SHEET_NAME);
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(RSVP_COLUMNS);
      sheet.setFrozenRows(1);
      sheet.getRange(1, 1, 1, RSVP_COLUMNS.length).setFontWeight('bold');
    }

    // Một mã xác nhận không được ghi trùng, kể cả khi khách nhấn gửi lại sau lỗi mạng.
    const last = sheet.getLastRow();
    const duplicate = last > 1 && sheet.getRange(2, 7, last - 1, 1)
      .createTextFinder(submissionId).matchEntireCell(true).findNext();
    if (!duplicate) {
      sheet.appendRow([
        new Date(),
        safeSheetText_(name),
        attendance === 'yes' ? 'Có tham dự' : 'Không tham dự',
        guests,
        friendOf === 'bride' ? 'Cô dâu' : 'Chú rể',
        safeSheetText_(message),
        submissionId,
      ]);
    }
    SpreadsheetApp.flush();
    return rsvpJson_({ ok: true, submissionId: submissionId });
  } catch (error) {
    console.error('RSVP save failed: ' + error);
    return rsvpJson_({ ok: false, error: 'Could not save RSVP' });
  } finally {
    if (lock.hasLock()) lock.releaseLock();
  }
}

// Ngăn tên/lời chúc bắt đầu bằng công thức bị Sheets diễn giải thành công thức.
function safeSheetText_(value) {
  return /^[\s]*[=+\-@]/.test(value) ? "'" + value : value;
}

function rsvpJson_(value) {
  return ContentService.createTextOutput(JSON.stringify(value))
    .setMimeType(ContentService.MimeType.JSON);
}
