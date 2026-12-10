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

// Chạy hàm này một lần trong Apps Script để cập nhật tiêu đề cho sheet hiện tại.
function setupRsvpSheet() {
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  if (!spreadsheet) throw new Error('Apps Script must be bound to a Google Sheet');
  const sheet = spreadsheet.getSheetByName(RSVP_SHEET_NAME) || spreadsheet.insertSheet(RSVP_SHEET_NAME);
  console.log('[RSVP] Bắt đầu kiểm tra cột sheet: ' + RSVP_SHEET_NAME);
  ensureRsvpColumns_(sheet);
  console.log('[RSVP] Hoàn tất kiểm tra cột sheet. Số cột hiện tại: ' + sheet.getLastColumn());
}

// Chạy hàm này nếu sheet đã có dòng cũ bị lệch Bạn của / Lời nhắn / Mã xác nhận.
function repairExistingRsvpRows() {
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  if (!spreadsheet) throw new Error('Apps Script must be bound to a Google Sheet');
  const sheet = spreadsheet.getSheetByName(RSVP_SHEET_NAME);
  if (!sheet || sheet.getLastRow() < 2) return;

  console.log('[RSVP] Bắt đầu sửa các dòng RSVP cũ. Số dòng dữ liệu: ' + (sheet.getLastRow() - 1));
  ensureRsvpColumns_(sheet);
  const lastRow = sheet.getLastRow();
  const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0].map(String);
  const friendOfColumn = headers.indexOf('Bạn của') + 1;
  const messageColumn = headers.indexOf('Lời nhắn') + 1;
  const submissionIdColumn = headers.indexOf('Mã xác nhận') + 1;
  const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  if (!friendOfColumn || !messageColumn || !submissionIdColumn) throw new Error('Không tìm thấy đủ cột RSVP.');

  const rows = sheet.getRange(2, 1, lastRow - 1, sheet.getLastColumn()).getValues();
  let repairedRows = 0;
  rows.forEach((row, index) => {
    const friendOf = String(row[friendOfColumn - 1] || '').trim();
    const message = String(row[messageColumn - 1] || '').trim();
    const submissionId = String(row[submissionIdColumn - 1] || '').trim();
    if (friendOf && friendOf !== 'Cô dâu' && friendOf !== 'Chú rể' && uuidPattern.test(message) && !submissionId) {
      sheet.getRange(index + 2, friendOfColumn, 1, 3).setValues([['', friendOf, message]]);
      repairedRows += 1;
    }
  });
  console.log('[RSVP] Đã sửa dòng cũ: ' + repairedRows);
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
    ensureRsvpColumns_(sheet);

    // Một mã xác nhận không được ghi trùng, kể cả khi khách nhấn gửi lại sau lỗi mạng.
    const last = sheet.getLastRow();
    const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0].map(String);
    const submissionIdColumn = headers.indexOf('Mã xác nhận') + 1;
    const duplicate = last > 1 && submissionIdColumn > 0 && sheet.getRange(2, submissionIdColumn, last - 1, 1)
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
      console.log('[RSVP] Đã thêm RSVP mới. friendOf=' + friendOf + ', guests=' + guests + ', attendance=' + attendance);
    } else {
      console.log('[RSVP] Bỏ qua RSVP trùng submissionId.');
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

// Chuẩn hóa tiêu đề và dữ liệu để sheet cũ không bị lệch cột khi bổ sung "Bạn của".
function ensureRsvpColumns_(sheet) {
  if (sheet.getLastRow() === 0 || sheet.getLastColumn() === 0) {
    sheet.getRange(1, 1, 1, RSVP_COLUMNS.length).setValues([RSVP_COLUMNS]);
    console.log('[RSVP] Đã tạo mới các cột: ' + RSVP_COLUMNS.join(' | '));
  } else {
    const lastRow = sheet.getLastRow();
    const lastColumn = sheet.getLastColumn();
    const headers = sheet.getRange(1, 1, 1, lastColumn).getValues()[0].map(String);
    const rows = lastRow > 1 ? sheet.getRange(2, 1, lastRow - 1, lastColumn).getValues() : [];
    let friendOfIndex = headers.indexOf('Bạn của');
    let messageIndex = headers.indexOf('Lời nhắn');
    const submissionIdIndex = headers.indexOf('Mã xác nhận');
    const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

    // Một số sheet cũ đã đổi nhầm tiêu đề "Lời nhắn" thành "Bạn của".
    // Nếu cột này chứa lời chúc thay vì "Cô dâu/Chú rể", khôi phục đúng ý nghĩa.
    const friendColumnLooksLikeMessage = friendOfIndex >= 0 && rows.some((row) => {
      const value = String(row[friendOfIndex] || '').trim();
      return value && value !== 'Cô dâu' && value !== 'Chú rể';
    });
    const messageColumnIsEmpty = messageIndex < 0 || rows.every((row) => !String(row[messageIndex] || '').trim());
    if (friendColumnLooksLikeMessage && messageColumnIsEmpty) {
      messageIndex = friendOfIndex;
      friendOfIndex = -1;
    }

    const normalizedRows = rows.map((row) => {
      // Dòng được ghi bởi phiên bản cũ có dạng: ... | lời nhắn | UUID,
      // trong khi tiêu đề mới là: ... | Bạn của | Lời nhắn | Mã xác nhận.
      const legacyShift = friendOfIndex >= 0 && messageIndex >= 0 && submissionIdIndex >= 0
        && !['Cô dâu', 'Chú rể'].includes(String(row[friendOfIndex] || '').trim())
        && uuidPattern.test(String(row[messageIndex] || '').trim())
        && !String(row[submissionIdIndex] || '').trim();

      return RSVP_COLUMNS.map((column) => {
        if (column === 'Bạn của') return legacyShift ? '' : (friendOfIndex >= 0 ? row[friendOfIndex] : '');
        if (column === 'Lời nhắn') return legacyShift ? row[friendOfIndex] : (messageIndex >= 0 ? row[messageIndex] : '');
        if (column === 'Mã xác nhận') return legacyShift ? row[messageIndex] : (submissionIdIndex >= 0 ? row[submissionIdIndex] : '');
      const sourceIndex = headers.indexOf(column);
      return sourceIndex >= 0 ? row[sourceIndex] : '';
      });
    });
    sheet.getRange(1, 1, 1, RSVP_COLUMNS.length).setValues([RSVP_COLUMNS]);
    if (normalizedRows.length > 0) {
      sheet.getRange(2, 1, normalizedRows.length, RSVP_COLUMNS.length).setValues(normalizedRows);
    }
    console.log('[RSVP] Đã chuẩn hóa cột. Bạn của=' + (RSVP_COLUMNS.indexOf('Bạn của') + 1)
      + ', Lời nhắn=' + (RSVP_COLUMNS.indexOf('Lời nhắn') + 1)
      + ', Mã xác nhận=' + (RSVP_COLUMNS.indexOf('Mã xác nhận') + 1)
      + ', số dòng xử lý=' + rows.length);
  }
  sheet.setFrozenRows(1);
  sheet.getRange(1, 1, 1, RSVP_COLUMNS.length).setFontWeight('bold');
}

// Ngăn tên/lời chúc bắt đầu bằng công thức bị Sheets diễn giải thành công thức.
function safeSheetText_(value) {
  return /^[\s]*[=+\-@]/.test(value) ? "'" + value : value;
}

function rsvpJson_(value) {
  return ContentService.createTextOutput(JSON.stringify(value))
    .setMimeType(ContentService.MimeType.JSON);
}
