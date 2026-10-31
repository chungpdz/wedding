# Hướng dẫn thêm QR mừng cưới — cô dâu và chú rể

## Đã được thêm vào website

- Section mới tên **Lời chúc trăm năm** nằm dưới phần **Xác nhận tham dự**.
- Hai thẻ của cô dâu và chú rể, phù hợp tông hồng phấn.
- Nhấn **Lật thẻ xem mã QR** → xoay 3D → xem QR, thông tin ngân hàng, nút sao chép STK.
- Nhấn **Quay lại** để đóng; dùng được bằng bàn phím, có chế độ giảm chuyển động.
- Chưa có dữ liệu ngân hàng sẽ hiển thị **Chưa cập nhật mã QR**.

## Bước 1. Điền thông tin ngân hàng

Mở `src/config/wedding.ts`, tìm `giftAccounts`:

```ts
giftAccounts: {
  bride: {
    bankName: '',
    bankBin: '',
    accountNumber: '',
    accountHolder: '',
    qrImage: '',
    transferNote: 'MUNG CUOI CO DAU',
  },
  groom: {
    bankName: '',
    bankBin: '',
    accountNumber: '',
    accountHolder: '',
    qrImage: '',
    transferNote: 'MUNG CUOI CHU RE',
  },
}
```

`bride` là cô dâu, `groom` là chú rể. Tên hiển thị được lấy tự động từ `weddingConfig.bride/groom`.

## Bước 2. Chọn một trong hai cách lấy QR

### A. QR xuất từ app ngân hàng (khuyến nghị)

Tải QR nhận tiền từ app ngân hàng của từng người, đặt ảnh vào:

- `public/images/qr-co-dau.png`
- `public/images/qr-chu-re.png`

Sửa `qrImage` lần lượt thành `'/images/qr-co-dau.png'` và `'/images/qr-chu-re.png'`. Điền đúng tên ngân hàng, chủ tài khoản và số tài khoản. Có thể để `bankBin: ''`.

### B. Tự sinh VietQR

Sửa `qrImage: ''`. Điền `bankBin` (mã BIN ngân hàng, đúng 6 chữ số), `accountNumber` và `accountHolder`. QR sẽ được tải qua `https://img.vietqr.io/image/...` theo tài liệu https://www.vietqr.io/qr-dong. `transferNote` là nội dung chuyển khoản gợi ý; QR không đặt sẵn số tiền.

## Bước 3. Kiểm tra và triển khai

1. Chạy `npm run dev`.
2. Mở thiệp, cuộn đến mục **Mừng cưới**, lật từng thẻ.
3. Dùng điện thoại khác mở ứng dụng ngân hàng để **quét thử**, so sánh tên người nhận và số tài khoản, rồi thoát **không cần chuyển tiền**.
4. Xác nhận nút Sao chép hoạt động. Nếu dùng VietQR tự sinh, cần mạng để tải hình ảnh.
5. Đưa source code cập nhật lên Vercel và redeploy. Không cần thay mã Google Apps Script hoặc API RSVP.

> Các trường thông tin chuyển khoản này có thể được mọi khách truy cập website xem. Không đưa OTP, mật khẩu, thông tin đăng nhập hoặc khóa API lên website. Chỉ công bố khi cả hai người đã kiểm tra chính xác tài khoản nhận tiền.
