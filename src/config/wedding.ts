export type EventDetail = {
  date: string;
  lunarDate: string;
  time: string;
  location: string;
  address: string;
  mapUrl: string;
};
export type LoveMoment = {
  eyebrow: string;
  date: string;
  title: string;
  description: string;
  image: string;
};

export type WeddingBankAccount = {
  /** Tên ngân hàng hiển thị, ví dụ: "Vietcombank". */
  bankName: string;
  /** Mã BIN 6 chữ số của ngân hàng (ví dụ 970436). Để trống nếu dùng ảnh QR riêng. */
  bankBin: string;
  /** Số tài khoản nhận lời chúc; lưu dạng chuỗi để giữ số 0 đầu. */
  accountNumber: string;
  /** Tên chủ tài khoản đúng với thông tin ngân hàng. */
  accountHolder: string;
  /** Ưu tiên ảnh QR của ngân hàng: "/images/qr-co-dau.png" hoặc URL HTTPS. */
  qrImage: string;
  /** Nội dung chuyển khoản gợi ý; không cài sẵn số tiền. */
  transferNote: string;
};

/**
 * Edit this one file to personalize the whole invitation.
 * All names/dates/venues/media below are examples, not real event information.
 * Replace /images/*.jpg or set your own HTTPS URLs.
 */
export const weddingConfig = {
  groom: 'Đức Chung',
  bride: 'Hồng Ngọc',
  groomInitial: 'C',
  brideInitial: 'N',
  weddingDate: '2026-12-28T10:00:00+07:00',
  lunarWeddingDate: '20 tháng 11 năm Bính Ngọ',
  lunarWeddingDay: '20',
  lunarWeddingMonth: '11',
  lunarWeddingYear: 'Bính Ngọ',
  invitationSubtitle: 'Cùng chúng mình viết tiếp câu chuyện tình yêu',
  welcomeMessage: 'Thật hạnh phúc khi có bạn chung vui trong ngày trọng đại của chúng mình.',
  quote: 'Giữa hàng triệu người, thật may mắn vì chúng mình đã tìm thấy nhau.',
  heroImage: '/images/anh-cuoi/optimized/WAGO6738.jpg',
  heroMobileImage: '/images/anh-cuoi/optimized/WAGO6536.jpg',
  seoImage: '/images/seo/og-wedding-6536.jpg',
  finalImage: '/images/anh-cuoi/optimized/WAGO6763.jpg',
  filmPoster: '/images/anh-cuoi/optimized/WAGO7180.jpg',
  galleryImages: [
    '/images/anh-cuoi/optimized/WAGO6299.jpg',
    '/images/anh-cuoi/optimized/WAGO6342.jpg',
    '/images/anh-cuoi/optimized/WAGO6395.jpg',
    '/images/anh-cuoi/optimized/WAGO6440.jpg',
    '/images/anh-cuoi/optimized/WAGO6490.jpg',
    '/images/anh-cuoi/optimized/WAGO6528.jpg',
    '/images/anh-cuoi/optimized/WAGO6536.jpg',
    '/images/anh-cuoi/optimized/WAGO6602.jpg',
    '/images/anh-cuoi/optimized/WAGO6670.jpg',
    '/images/anh-cuoi/optimized/WAGO6683.jpg',
    '/images/anh-cuoi/optimized/WAGO6732.jpg',
    '/images/anh-cuoi/optimized/WAGO6738.jpg',
    '/images/anh-cuoi/optimized/WAGO6763.jpg',
    '/images/anh-cuoi/optimized/WAGO6888.jpg',
    '/images/anh-cuoi/optimized/WAGO6892.jpg',
    '/images/anh-cuoi/optimized/WAGO6914.jpg',
    '/images/anh-cuoi/optimized/WAGO6938.jpg',
    '/images/anh-cuoi/optimized/WAGO7092.jpg',
    '/images/anh-cuoi/optimized/WAGO7164.jpg',
    '/images/anh-cuoi/optimized/WAGO7173.jpg',
    '/images/anh-cuoi/optimized/WAGO7180.jpg',
    '/images/anh-cuoi/optimized/WAGO7235.jpg',
    '/images/anh-cuoi/optimized/WAGO7320.jpg',
    '/images/anh-cuoi/optimized/WAGO7330.jpg',
    '/images/anh-cuoi/optimized/WAGO7443.jpg',
    '/images/anh-cuoi/optimized/WAGO7501.jpg',
    '/images/anh-cuoi/optimized/WAGO7515.jpg',
    '/images/anh-cuoi/optimized/WAGO7551.jpg',
    '/images/anh-cuoi/optimized/WAGO7556.jpg',
  ],
  loveStory: [
    {
      eyebrow: '01 / Lần đầu gặp gỡ', date: 'Mùa hè · 2023',
      title: 'Ngày mình gặp nhau',
      description: 'Có những cuộc gặp gỡ tưởng chừng thật tình cờ, nhưng lại trở thành điều đẹp đẽ nhất trong cuộc đời.',
      image: '/images/anh-cuoi/optimized/WAGO6299.jpg',
    },
    {
      eyebrow: '02 / Buổi hẹn đầu tiên', date: 'Mùa thu · 2023',
      title: 'Buổi hẹn đầu tiên',
      description: 'Một buổi hẹn, những câu chuyện không dứt, và cảm giác ấm áp như đã quen nhau từ rất lâu.',
      image: '/images/anh-cuoi/optimized/WAGO6683.jpg',
    },
    {
      eyebrow: '03 / Lời cầu hôn', date: 'Mùa thu · 2026',
      title: 'Lời hẹn ước trọn đời',
      description: 'Giữa vô vàn khoảnh khắc đáng nhớ, chúng mình chọn nắm tay nhau và nói lời hẹn ước trọn đời.',
      image: '/images/anh-cuoi/optimized/WAGO7092.jpg',
    },
    {
      eyebrow: '04 / Hạnh phúc bắt đầu', date: 'Ngày của chúng mình',
      title: 'Một hành trình mới',
      description: 'Và chương mới bắt đầu, bên gia đình, bạn bè và những người luôn dành cho chúng mình tình yêu thương.',
      image: '/images/anh-cuoi/optimized/WAGO7556.jpg',
    },
  ] satisfies LoveMoment[],
  // Mỗi bên có hai sự kiện riêng. Thay địa chỉ và mapUrl bằng thông tin thật.
  groomEvents: {
    ceremony: {
      date: '2026-12-28', lunarDate: '20 tháng 11 năm Bính Ngọ', time: '10:00', location: 'Nhà trai — Đức Chung',
      address: 'Sân bóng Đản Mỗ, Đông Anh, Hà Nội',
      mapUrl: 'https://maps.app.goo.gl/kR5JexYLVrYvjUiR7',
    } satisfies EventDetail,
    reception: {
      date: '2026-12-27', lunarDate: '19 tháng 11 năm Bính Ngọ', time: '16:00', location: 'Nhà trai — Đức Chung',
      address: 'Sân bóng Đản Mỗ, Đông Anh, Hà Nội',
      mapUrl: 'https://maps.app.goo.gl/kR5JexYLVrYvjUiR7',
    } satisfies EventDetail,
  },
  brideEvents: {
    ceremony: {
      date: '2026-12-28', lunarDate: '20 tháng 11 năm Bính Ngọ', time: '10:00', location: 'Nhà gái — Hồng Ngọc',
      address: '248 Việt Hùng, Đông Anh, Hà Nội',
      mapUrl: 'https://maps.app.goo.gl/wEUTeScQgHuHGqsdA',
    } satisfies EventDetail,
    reception: {
      date: '2026-12-27', lunarDate: '19 tháng 11 năm Bính Ngọ', time: '16:00', location: 'Nhà gái — Hồng Ngọc',
      address: '248 Việt Hùng, Đông Anh, Hà Nội',
      mapUrl: 'https://maps.app.goo.gl/wEUTeScQgHuHGqsdA',
    } satisfies EventDetail,
  },
  /**
   * Thông tin này sẽ HIỂN THỊ CÔNG KHAI trên thiệp cưới.
   * Bạn có thể điền QR ảnh do ngân hàng xuất (qrImage) HOẶC mã BIN + STK
   * để tạo QR qua img.vietqr.io. Không cần thêm API key hay thông tin đăng nhập.
   * Để trống tất cả mặc định, tránh hiển thị tài khoản giả.
   */
  giftAccounts: {
    bride: {
      bankName: 'Techcombank', bankBin: '', accountNumber: '1903 7184 9350 17', accountHolder: 'Nguyen Thi Hong Ngoc',
      qrImage: '/images/qr/cropped/qr-co-dau.png',
      transferNote: 'MUNG CUOI CO DAU',
    } satisfies WeddingBankAccount,
    groom: {
      bankName: 'MB Bank', bankBin: '', accountNumber: '0377514496', accountHolder: 'Phung Duc Chung',
      qrImage: '/images/qr/cropped/qr-chu-re.png',
      transferNote: 'MUNG CUOI CHU RE',
    } satisfies WeddingBankAccount,
  },
  // Link YouTube của phim cưới. WeddingFilm sẽ tự chuyển sang URL embed khi mở modal.
  weddingVideo: 'https://www.youtube.com/watch?v=eu4-aZxh3OU',
  isDemoVideo: false,
  // Bài nhạc do bạn cung cấp; phát khi khách nhấn Mở thiệp, có nút bật/tắt.
  backgroundMusic: [
    '/audio/50-ve-sau.mp3',
    '/audio/cuoi-nhau-di-yes-i-do.mp3',
  ],
  backgroundMusicVolume: 0.55, // 0 (im lặng) → 1 (âm lượng đầy đủ).
  theme: {
    primary: '#F8E5E9', secondary: '#D9A1AC', background: '#FFF9F6',
    accent: '#A86C7A', gold: '#C5A37A',
  },
};
