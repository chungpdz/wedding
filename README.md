<<<<<<< HEAD
# wedding
=======
# Thiệp cưới hồng phấn — React + GSAP + Google Sheets

Website thiệp cưới bằng **React 19, TypeScript, Vite, Tailwind CSS, GSAP + ScrollTrigger, Lenis, Three.js**. Toàn bộ nội dung hiển thị đã được Việt hóa. Form **Xác nhận tham dự (RSVP)** được thiết kế để gửi về **Google Sheets** qua Google Apps Script và API bảo mật phía máy chủ.

> **Quan trọng:** Mã nguồn đã sẵn sàng tích hợp nhưng hiện **chưa kết nối với Google Sheets cụ thể nào** vì cần tài khoản Google của bạn và URL triển khai Apps Script. Form sẽ báo trạng thái chưa kết nối, **không giả vờ gửi thành công**.

## 1. Chạy website trên máy

Yêu cầu Node.js **20+** và npm:

```bash
npm install
cp .env.example .env.local
npm run dev
```

Mở `http://localhost:5173` (hoặc URL Vite thông báo). Chưa thực hiện bước tích hợp bên dưới thì phần RSVP chưa thể gửi dữ liệu, nhưng bạn vẫn xem được toàn bộ website.

## 2. Tạo Google Sheets nhận xác nhận tham dự

1. Truy cập [Google Sheets](https://sheets.google.com), tạo một bảng tính mới, ví dụ **Khách mời đám cưới**.
2. Trong bảng tính, chọn **Tiện ích mở rộng (Extensions) → Apps Script**.
3. Xóa nội dung `Code.gs` mặc định và **dán toàn bộ tệp `google-apps-script/Code.gs`** trong project này. Nhấn **Lưu**.
4. Mở **Cài đặt dự án (Project Settings) → Thuộc tính tập lệnh (Script properties) → Thêm thuộc tính tập lệnh**. Tạo:

   | Thuộc tính | Giá trị |
   | --- | --- |
   | `RSVP_SECRET` | Một chuỗi ngẫu nhiên dài ít nhất 16 ký tự, ví dụ khóa 32–64 ký tự. **Không chia sẻ công khai.** |

5. Chọn **Triển khai (Deploy) → Bản triển khai mới (New deployment) → Web app**. Chọn:
   - **Execute as / Thực thi với tư cách:** Me (Tôi, chủ sở hữu bảng tính).
   - **Who has access / Ai có quyền truy cập:** Anyone (Bất kỳ ai). Nếu tài khoản không cho chọn Anyone, cần một tài khoản có quyền triển khai Web app công khai.
   - Nhấn **Deploy**, hoàn thành các bước **cấp quyền** Google yêu cầu.
6. Sao chép **Web app URL** có dạng `https://script.google.com/macros/s/.../exec` (**không dùng URL `/dev`**).

Khi nhận xác nhận đầu tiên, Apps Script tự tạo tab **Xác nhận tham dự** với các cột:

| Thời gian gửi | Họ và tên | Tham dự | Số khách | Lời nhắn | Mã xác nhận |
| --- | --- | --- | --- | --- | --- |
| Thời gian thực | Nguyễn Văn A | Có tham dự | 2 | Chúc hai bạn hạnh phúc! | UUID duy nhất |

Đối với người chọn **Không tham dự**, hệ thống ghi **0 người**. Khách có thể thử gửi lại khi gặp lỗi mạng mà không tạo thêm dòng trùng (với cùng mã xác nhận).

### Quyền truy cập Google Sheets

Chỉ những người bạn chia sẻ quyền xem/chỉnh sửa bảng tính mới được xem danh sách khách. **Không cần** công khai quyền xem Google Sheet cho khách mời. Chỉ Web app cần cho phép truy cập công khai để nhận yêu cầu từ trang thiệp cưới.

## 3. Cấu hình môi trường cho website

Trong project, tạo file `.env.local` từ `.env.example`, sau đó sửa:

```env
GOOGLE_APPS_SCRIPT_URL=https://script.google.com/macros/s/ID_WEB_APP_CUA_BAN/exec
GOOGLE_APPS_SCRIPT_TOKEN=CHUOI_BI_MAT_GIONG_RSVP_SECRET
```

`GOOGLE_APPS_SCRIPT_TOKEN` phải **trùng khớp hoàn toàn** với `RSVP_SECRET` ở bước 2.

**Không dùng tiền tố `VITE_`** cho hai biến này, không dán mã bí mật vào `src/` hoặc commit `.env.local` lên GitHub. Khi chỉnh `.env.local`, hãy khởi động lại `npm run dev`.

### Luồng lưu dữ liệu

```text
Khách điền form tiếng Việt
       ↓
POST /api/rsvp (Vercel Function / local Vite middleware)
       ↓
Google Apps Script Web app (kiểm tra RSVP_SECRET)
       ↓
Google Sheets → tab "Xác nhận tham dự"
       ↓
Apps Script xác nhận đã ghi → website hiện "Đã ghi nhận"
```

Trình duyệt **không gọi trực tiếp** Google Apps Script, để tránh CORS và không tiết lộ khóa xác thực. API kiểm tra dữ liệu và chỉ hiện thông báo thành công sau khi Google Apps Script xác nhận đã lưu.

## 4. Chẩn đoán khi `/api/rsvp` trả về `false`

**Bản mới** bổ sung `status` và `message` trong `GET /api/rsvp`. Ví dụ:

```json
{ "configured": false, "status": "MISSING_URL", "message": "Thiếu GOOGLE_APPS_SCRIPT_URL..." }
```

- `MISSING_URL`: chưa khai báo `GOOGLE_APPS_SCRIPT_URL` trên máy chủ.
- `INVALID_URL`: URL sai, vẫn là chuỗi ví dụ, hoặc không có dạng `https://script.google.com/macros/s/.../exec`.
- `MISSING_TOKEN`: thiếu `GOOGLE_APPS_SCRIPT_TOKEN`.
- `INVALID_TOKEN`: khóa bí mật quá ngắn hoặc vẫn là chuỗi ví dụ.
- `READY`: nhận được cấu hình hợp lệ, **chưa có nghĩa là Google Sheet đã nhận dữ liệu**.

Sau khi sửa `.env.local`, **tắt và chạy lại** `npm run dev`. Nếu chạy trên Vercel, thêm hai biến tại **Settings → Environment Variables**, áp dụng cho đúng môi trường (Production/Preview) và **redeploy**.

Có thể mở URL Apps Script `/exec` trực tiếp trên trình duyệt (lệnh GET, không gửi token). Nếu quyền deploy chuẩn, bạn sẽ thấy:

```json
{ "ok": true, "service": "Wedding RSVP" }
```

Nếu Google yêu cầu đăng nhập hoặc hiển thị HTML, triển khai lại **Web app → Execute as Me → Who has access: Anyone**, chọn `/exec` URL của bản deploy mới. Khi cập nhật Code.gs, vào **Deploy → Manage deployments → Edit → New version → Deploy**.

**Thử gửi dữ liệu:**

1. Tới `/api/rsvp`: phải thấy `configured: true` và `status: READY`.
2. Điền form trên website, chọn **Gửi xác nhận tham dự**.
3. Kiểm tra tab **Xác nhận tham dự** trong Google Sheets có dòng mới.
4. Nếu báo `AUTH_REJECTED`, đối chiếu token và thuộc tính script `RSVP_SECRET` (phải trùng 100%).
5. Nếu báo `SHEETS_WRITE_FAILED`, xem **Apps Script → Executions**; đặc biệt kiểm tra script được tạo bằng **Extensions → Apps Script** bên trong bảng tính.
6. Nếu báo `UNCONFIRMED` hoặc lỗi HTML/HTTP, kiểm tra đúng URL `/exec`, chế độ `Anyone` và phiên bản triển khai.

Lưu ý: không chia sẻ `.env.local`, giá trị token hoặc screenshot có hiện mã bí mật. API có thể trả lỗi sau khi Google đã lưu nhưng phản hồi bị thất lạc, nên hãy **kiểm tra Sheet trước khi gửi lại**.

## 5. Deploy website lên Vercel

1. Đưa project lên repository GitHub **không chứa `.env.local`**.
2. Vào [Vercel](https://vercel.com) → **New Project** → import repository, Framework Preset **Vite**.
3. Build command: `npm run build`, Output directory: `dist`.
4. Vào **Project Settings → Environment Variables**, tạo **hai biến phía máy chủ** `GOOGLE_APPS_SCRIPT_URL`, `GOOGLE_APPS_SCRIPT_TOKEN` với giá trị như bước 3.
5. Deploy (hoặc redeploy sau khi thay đổi biến môi trường). Mở `/api/rsvp` trên domain Vercel để kiểm tra trạng thái.
6. Gửi RSVP thử trên trang đã deploy và xác nhận thấy dòng mới trong Google Sheet.

**Lưu ý:** API `/api/rsvp` là Vercel Function. Nếu bạn chỉ upload `dist/` lên một dịch vụ static hosting thông thường thì form **không hoạt động** vì thiếu server API. Sử dụng Vercel (hoặc tự triển khai API tương đương).

## 6. Thay thông tin cá nhân

Chỉnh sửa **`src/config/wedding.ts`**:

| Thuộc tính | Nội dung |
| --- | --- |
| `groom`, `bride` | Tên cô dâu/chú rể |
| `weddingDate` | Ngày cưới theo ISO 8601, ví dụ `2027-03-20T17:00:00+07:00` |
| `ceremony`, `reception` | Giờ, ngày, địa điểm, địa chỉ và link Google Maps |
| `loveStory` | 4 mốc chuyện tình, ảnh, ngày và mô tả |
| `heroImage`, `galleryImages`, `finalImage` | Ảnh cưới |
| `filmPoster`, `weddingVideo`, `isDemoVideo` | Ảnh bìa và video cưới |
| `backgroundMusic` | Nhạc nền (chỉ phát khi khách tự bật) |
| `theme` | Bảng màu hồng phấn |

**Toàn bộ tên, ngày, câu chuyện và địa điểm đang là dữ liệu ví dụ.** Ảnh đang dùng đường dẫn Unsplash để minh họa; thay bằng ảnh thực tế. File ảnh đặt vào `public/images/`, video MP4 trong `public/videos/`, nhạc trong `public/audio/`.

```ts
weddingVideo: '/videos/wedding-film.mp4',
isDemoVideo: false,
backgroundMusic: '/audio/wedding.mp3',
```

## 7. Thẻ mừng cưới lật 3D và mã QR ngân hàng

Sau phần **Xác nhận tham dự**, website có thêm section **Lời chúc trăm năm / Mừng cưới** với hai thẻ **cô dâu** và **chú rể**. Bấm **Lật thẻ xem mã QR** để xoay thẻ 3D 180° trong khoảng 0,9 giây; mặt sau hiển thị QR, ngân hàng, tên người nhận, số tài khoản và nút **Sao chép**. Bấm **Quay lại** để lật về mặt trước. Hỗ trợ máy tính, điện thoại, bàn phím, và `prefers-reduced-motion`.

Toàn bộ thông tin được cấu hình trong **`src/config/wedding.ts`** tại `giftAccounts`:

```ts
// Đây chỉ là cấu trúc mẫu; không sử dụng tài khoản giả để nhận tiền.
giftAccounts: {
  bride: {
    bankName: 'Tên ngân hàng của cô dâu',
    bankBin: '', // Để trống khi dùng ảnh QR xuất từ ứng dụng ngân hàng
    accountNumber: 'SO_TAI_KHOAN_CO_DAU',
    accountHolder: 'TEN_CHU_TAI_KHOAN',
    qrImage: '/images/qr-co-dau.png',
    transferNote: 'MUNG CUOI CO DAU',
  },
  groom: {
    bankName: 'Tên ngân hàng của chú rể',
    bankBin: '',
    accountNumber: 'SO_TAI_KHOAN_CHU_RE',
    accountHolder: 'TEN_CHU_TAI_KHOAN',
    qrImage: '/images/qr-chu-re.png',
    transferNote: 'MUNG CUOI CHU RE',
  }
}
```

### Cách 1: Dùng ảnh QR có sẵn từ ứng dụng ngân hàng (khuyến nghị)

1. Mở ứng dụng ngân hàng → QR nhận tiền → lưu ảnh QR của từng người.
2. Đặt `qr-co-dau.png` và `qr-chu-re.png` trong thư mục `public/images/`.
3. Điền `bankName`, `accountNumber`, `accountHolder` và `qrImage` trong config như trên. Để `bankBin: ''`.
4. Mở website, lật thẻ và quét thử bằng **ứng dụng ngân hàng**; đối chiếu tên người nhận và số tài khoản trước khi công bố.

### Cách 2: Tự sinh mã VietQR từ thông tin ngân hàng

Nếu chưa có ảnh QR, đặt `qrImage: ''`, rồi điền các trường `bankBin` (**mã BIN ngân hàng gồm 6 chữ số**), `accountNumber` (**số tài khoản**), `accountHolder` (**tên chủ tài khoản chính xác**). Website tạo ảnh QR với Quick Link của VietQR từ `img.vietqr.io`. Bạn có thể điền `transferNote` để gợi ý nội dung; **không ấn định số tiền**, khách mời tự lựa chọn.

Mẫu:

```ts
{
  bankName: 'Tên ngân hàng thực tế',
  bankBin: 'MA_BIN_6_SO', // Ví dụ trong tài liệu chính thức: mã 6 chữ số
  accountNumber: 'SO_TAI_KHOAN_THUC_TE',
  accountHolder: 'TEN_CHU_TAI_KHOAN',
  qrImage: '',
  transferNote: 'MUNG CUOI',
}
```

Tài liệu VietQR: https://www.vietqr.io/qr-dong

> **Lưu ý:** Thông tin chuyển khoản (ngân hàng, STK, tên chủ tài khoản, nội dung) sẽ hiển thị công khai trên website, và có thể được gửi đến `img.vietqr.io` khi tạo ảnh động. Nếu không muốn dùng dịch vụ bên ngoài, hãy chọn **cách 1** với ảnh QR tự lưu tại `public/images/`. Không điền mật khẩu ngân hàng, OTP hay khóa API. Khách cần tự kiểm tra tên người nhận trên ứng dụng ngân hàng. Đây là QR chuyển khoản, **không tự động xác minh thanh toán**.

Nếu chưa thiết lập thông tin, thẻ vẫn lật được nhưng ghi rõ **Chưa cập nhật mã QR** — không hiển thị mã thanh toán giả. **Mừng cưới không liên quan đến Google Sheets RSVP**, nên không cần chỉnh Apps Script hay API `/api/rsvp`.

## 8. Cấu trúc chính

```text
api/rsvp.ts                     # API trung gian bảo mật trên Vercel
src/components/RSVP/RSVP.tsx     # Form xác nhận tham dự tiếng Việt
src/components/WeddingGifts/       # Thẻ QR mừng cưới lật 3D
google-apps-script/Code.gs       # Mã nhận và ghi vào Google Sheets
src/config/wedding.ts            # Thông tin cô dâu, chú rể, ảnh, lịch cưới
src/components/                 # Phong bì, story, gallery, video, thông tin tiệc
src/styles/globals.css           # Giao diện hồng phấn & responsive
vite.config.ts                   # Chạy API trên local để dễ test
.env.example                     # Mẫu cấu hình máy chủ
```

## 9. Bảo mật và lưu ý vận hành

- Không chia sẻ URL API riêng hoặc `RSVP_SECRET`/`GOOGLE_APPS_SCRIPT_TOKEN`; không nhúng vào mã chạy phía browser.
- Apps Script cho phép **Anyone** để Web app nhận POST, nhưng chỉ ghi khi khóa hợp lệ.
- Hạn chế công khai Google Sheets; xóa danh sách khách khi không còn cần thiết. Chỉ sử dụng dữ liệu để quản lý lễ cưới như phần đồng ý trên form.
- API đã xác thực dữ liệu, giới hạn kích thước và chống trùng mã xác nhận; chưa có CAPTCHA hoặc rate limiting phân tán. Có thể bổ sung bảo vệ khi công bố rộng rãi.
- API có thể gặp tình huống Google đã ghi nhận nhưng phản hồi bị mất do mạng. Nếu nhận thông báo lỗi, **kiểm tra Sheet trước khi yêu cầu khách gửi lại**.
- Nếu muốn cập nhật ngày, ảnh hoặc địa chỉ, chỉ thay config, không cần chỉnh logic API.

## 10. Các chức năng giao diện

- Phong bì mở bằng GSAP Timeline và CSS 3D.
- Hero ảnh cưới cinematic, scroll parallax và typography.
- Chuyện tình yêu, ngày cưới, đồng hồ đếm ngược, xuất file lịch `.ics`.
- Album cưới có lightbox, chuyển ảnh bằng phím và vuốt.
- Video cưới có play/pause/mute/seek/fullscreen.
- Thông tin lễ cưới và chỉ đường Google Maps khi có địa chỉ.
- Google Sheets RSVP có trạng thái kết nối và phản hồi thực.
- Hai thẻ mừng cưới lật 3D, QR riêng và nút sao chép tài khoản.
- Three.js cánh hoa và layout responsive.

## Tham khảo kỹ thuật

- [Google Apps Script Web Apps](https://developers.google.com/apps-script/guides/web)
- [Google Apps Script Content Service](https://developers.google.com/apps-script/guides/content)
- [Vercel Functions — Node.js](https://vercel.com/docs/functions/runtimes/node-js)

## Cập nhật: Chẩn đoán lỗi Google Sheets trả về 502

Xem [`KHAC-PHUC-LOI-GOOGLE-SHEETS-RSVP.md`](./KHAC-PHUC-LOI-GOOGLE-SHEETS-RSVP.md) nếu form thông báo "Chưa nhận được xác nhận từ Google Sheets". Bản mới cung cấp `status` trên phản hồi POST và chỉ thử đọc lại URL phản hồi Google khi gặp 404 chuyển hướng; không tự động gửi lại yêu cầu ghi dữ liệu.
>>>>>>> 9e73be2 (first commit)
