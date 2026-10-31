# Khắc phục lỗi: "Chưa nhận được xác nhận từ Google Sheets"

Thông báo cũ được trả về từ `catch` của `api/rsvp.ts`. API có thể đã nhận form, nhưng phản hồi từ Google Apps Script bị lỗi HTTP, mạng, hết hạn hoặc không phải JSON. `GET /api/rsvp` trả `configured: true` chỉ có nghĩa các biến môi trường hợp lệ, **không đồng nghĩa Sheets đã ghi dữ liệu**.

## 1. Sử dụng bản mã đã sửa

Bản này phân loại lỗi và trả `status` trong `POST /api/rsvp`. Form cũng hiển thị mã lỗi, ví dụ `GOOGLE_NON_JSON`.

Local: cài các gói với `npm install`, chạy `npm run dev` và mở URL Vite đang hiển thị. Sau khi đổi `.env.local`, khởi động lại dev server.

Vercel: upload/commit source code mới, deploy lại. Nếu đổi Environment Variables, phải redeploy để API Functions nhận biến mới.

## 2. Kiểm tra Web App

1. Mở Google Sheet → **Extensions → Apps Script**.
2. Mở **Deploy → Manage deployments** (Triển khai → Quản lý các bản triển khai).
3. Đảm bảo **Execute as: Me** (Thực thi với tư cách: Tôi) và **Who has access: Anyone** (Ai có quyền truy cập: Bất kỳ ai), nếu loại tài khoản cho phép.
4. Dùng URL kết thúc `/exec`, không phải `/dev`.
5. Mở URL `/exec` trong cửa sổ ẩn danh. Với `Code.gs` của dự án, bạn phải thấy:

   ```json
   {"ok":true,"service":"Wedding RSVP"}
   ```

6. Nếu sửa `Code.gs`, dùng **Manage deployments → Edit (bút chì) → Version: New version → Deploy**. Lưu ý `Save` code **không** tự cập nhật phiên bản Web App đã triển khai.
7. Kiểm tra `RSVP_SECRET` tại Apps Script → **Project Settings → Script properties**, phải khớp chính xác `GOOGLE_APPS_SCRIPT_TOKEN` đặt ở server. Không đặt token trong biến `VITE_*` hoặc công khai trên giao diện.

## 3. Lấy mã lỗi chính xác

1. Mở trang thiệp cưới → nhấn F12 (hoặc Inspect) → tab **Network**.
2. Gửi thử form (chỉ một lần).
3. Chọn yêu cầu **POST `/api/rsvp`** → tab **Response**. Sao chép riêng `status`, `message` và HTTP status; **không gửi** URL đầy đủ có query, token, tên khách hoặc thông tin riêng tư.
4. Mở Google Sheet để xem liệu đã có dòng RSVP chưa, nhất là khi có lỗi mạng / redirect.
5. Nếu chạy Vercel, mở **Project → Logs** và lọc Function `/api/rsvp`. Nếu chạy local, đọc log terminal đang chạy Vite.

## 4. Ý nghĩa mã lỗi

| status | Lỗi & cách xử lý |
|---|---|
| `GOOGLE_NON_JSON` | Google trả về HTML hoặc nội dung không phải JSON. Kiểm tra quyền Web App, URL `/exec`, triển khai bản mới và thử mở URL ở chế độ ẩn danh. |
| `GOOGLE_HTTP_401` / `GOOGLE_HTTP_403` | Google không cho phép truy cập. Kiểm tra Execute as Me / Anyone, tài khoản được phép triển khai và URL đúng. |
| `GOOGLE_HTTP_404` | URL triển khai sai, không còn hiệu lực hoặc Google trả 404. Kiểm tra lại `/exec`. |
| `GOOGLE_REDIRECT_404` | Google trả 404 ở URL chuyển hướng `script.googleusercontent.com` kể cả sau thử đọc lại. **Kiểm tra Sheet trước khi gửi lại**, vì Apps Script có thể đã ghi dòng. |
| `GOOGLE_HTTP_429` | Có thể bị giới hạn tần suất. Xem nhật ký Apps Script và chờ trước khi thử lại. |
| `GOOGLE_HTTP_5xx` | Lỗi phía Google/Apps Script. Xem Executions và server logs. |
| `GOOGLE_NETWORK_ERROR` | Lỗi kết nối giữa máy chủ Vercel/Vite và Google. Kiểm tra mạng, URL và server logs. |
| `GOOGLE_REQUEST_TIMEOUT` | Đợi Google quá thời gian cho phép. **Kiểm tra Sheet trước khi gửi lại**. |
| `AUTH_REJECTED` | `GOOGLE_APPS_SCRIPT_TOKEN` và script property `RSVP_SECRET` không khớp. |
| `INPUT_REJECTED` | Apps Script không chấp nhận dữ liệu. Kiểm tra source `Code.gs` đã triển khai đúng phiên bản. |
| `SHEETS_WRITE_FAILED` | Apps Script chạy nhưng không thể ghi Sheet. Mở Apps Script → **Executions** và đảm bảo script được mở từ chính Sheet qua Extensions. |
| `UNCONFIRMED` | Có JSON nhưng thiếu `ok: true` hoặc sai `submissionId`. Kiểm tra Sheet và bản `Code.gs` đang chạy. |

## 5. Vì sao bản này xử lý riêng lỗi redirect 404?

Google Apps Script `ContentService` trả phản hồi bằng cách chuyển hướng tới một URL `script.googleusercontent.com`. Google Issue Tracker đã có báo cáo về việc một số URL phản hồi này tạm thời trả 404 trước khi xuất hiện nội dung. Bản sửa chỉ đọc lại URL phản hồi bằng **GET**, tuyệt đối không gửi lại POST. Mỗi lần tạo RSVP được gắn mã `submissionId`; Apps Script kiểm tra trùng để giảm rủi ro lưu đôi. **Cơ chế này không bảo đảm mọi tình huống lỗi đều được sửa**, nhưng cho biết mã lỗi chính xác hơn.

Nguồn Google: https://developers.google.com/apps-script/guides/content

## 6. Nếu vẫn lỗi

Gửi cho người hỗ trợ: mã lỗi `status` trong Response của **POST** `/api/rsvp`, HTTP status và cho biết đang chạy **localhost hay Vercel**. Không gửi mã bí mật, URL token, hoặc dữ liệu khách mời.
