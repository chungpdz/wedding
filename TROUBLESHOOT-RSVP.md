# Xử lý lỗi RSVP trả về false

Nếu mở `/api/rsvp` thấy `configured: false`, đây là lỗi **chưa có cấu hình API** chứ không chứng minh Google Sheets đã bị từ chối.

## 1) Local

Tạo `.env.local` **cùng cấp** `package.json` (không phải trong `src/`):

```env
GOOGLE_APPS_SCRIPT_URL=https://script.google.com/macros/s/ID_THUC_TE/exec
GOOGLE_APPS_SCRIPT_TOKEN=KHOA_BI_MAT_TREN_16_KY_TU
```

`GOOGLE_APPS_SCRIPT_TOKEN` phải giống **chính xác** `RSVP_SECRET` trong Apps Script → Project settings → Script properties. Chạy lại `npm run dev`. Không đưa token vào code React và không dùng tiền tố `VITE_`.

## 2) Vercel

Vercel → Project → Settings → Environment Variables: tạo `GOOGLE_APPS_SCRIPT_URL` và `GOOGLE_APPS_SCRIPT_TOKEN`. Chọn đúng Production hoặc Preview mà bạn đang xem. **Redeploy** bản mới để Vercel Functions nhận biến.

Không dùng `npm run preview` hoặc hosting chỉ có file tĩnh để test `/api/rsvp`.

## 3) Dùng status trả về

`MISSING_URL`: thiếu URL.
`INVALID_URL`: URL không đúng `/exec`, chưa thay placeholder hoặc sai định dạng.
`MISSING_TOKEN`: thiếu token.
`INVALID_TOKEN`: token ngắn hơn 16 ký tự hoặc chưa thay placeholder.
`READY`: server đã nhận hai biến, chưa chắc Sheets ghi được.

Nếu sau đó POST báo `AUTH_REJECTED`, hai mã bí mật không trùng. Nếu `SHEETS_WRITE_FAILED`, xem **Executions** trong Apps Script và kiểm tra script gắn vào bảng tính bằng **Extensions → Apps Script**.

## 4) Kiểm tra Google Apps Script

Mở URL `/exec` trên browser. Với mã `Code.gs` trong project, trình duyệt phải trả JSON:

```json
{"ok":true,"service":"Wedding RSVP"}
```

Nếu không nhận được JSON thì kiểm tra **Deploy → Manage deployments**; triển khai Web app ở chế độ **Execute as: Me; Who has access: Anyone**, cấp quyền cần thiết. Sau khi sửa mã Script, tạo **New version** và triển khai lại.

## 5) Không gửi khóa bí mật khi nhờ hỗ trợ

Chỉ cần gửi `status` và `message` trong phản hồi `/api/rsvp` (GET/POST). Không gửi URL Script đầy đủ, `.env.local`, `RSVP_SECRET` hay token.

## 5) Lỗi khi POST: "Chưa nhận được xác nhận từ Google Sheets"

Đây là thông báo bắt lỗi chung trong bản cũ. Bản đã cập nhật phân loại thành `GOOGLE_NON_JSON`, `GOOGLE_HTTP_403`, `GOOGLE_HTTP_404`, `GOOGLE_REDIRECT_404`, `GOOGLE_NETWORK_ERROR`, `GOOGLE_REQUEST_TIMEOUT` và các trạng thái Apps Script khác.

Xem hướng dẫn chi tiết trong `KHAC-PHUC-LOI-GOOGLE-SHEETS-RSVP.md`. Quan trọng: nếu lỗi sau khi Apps Script đã ghi dữ liệu nhưng chưa trả phản hồi, kiểm tra Google Sheet **trước khi gửi lại**.
