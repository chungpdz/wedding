export type EventDetail = {
  date: string;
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
  weddingDate: '2027-03-20T17:00:00+07:00',
  invitationSubtitle: 'Cùng chúng mình viết tiếp câu chuyện tình yêu',
  welcomeMessage: 'Thật hạnh phúc khi có bạn chung vui trong ngày trọng đại của chúng mình.',
  quote: 'Giữa hàng triệu người, thật may mắn vì chúng mình đã tìm thấy nhau.',
  heroImage: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1800&q=82',
  finalImage: 'https://images.unsplash.com/photo-1537633552985-df8429e8048b?auto=format&fit=crop&w=1800&q=82',
  filmPoster: 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1500&q=82',
  galleryImages: [
    'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1250&q=80',
    'https://images.unsplash.com/photo-1537633552985-df8429e8048b?auto=format&fit=crop&w=1250&q=80',
    'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1250&q=80',
    'https://images.unsplash.com/photo-1515934751635-c81c6bc9a2d8?auto=format&fit=crop&w=1250&q=80',
    'https://images.unsplash.com/photo-1523438885200-e635ba2c371e?auto=format&fit=crop&w=1250&q=80',
    'https://images.unsplash.com/photo-1465495976277-4387d4b0e4a6?auto=format&fit=crop&w=1250&q=80',
    'https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1250&q=80',
    'https://images.unsplash.com/photo-1545232979-8bf68ee9b1af?auto=format&fit=crop&w=1250&q=80',
  ],
  loveStory: [
    {
      eyebrow: '01 / Lần đầu gặp gỡ', date: 'Mùa xuân · 2023',
      title: 'Ngày mình gặp nhau',
      description: 'Có những cuộc gặp gỡ tưởng chừng thật tình cờ, nhưng lại trở thành điều đẹp đẽ nhất trong cuộc đời.',
      image: 'https://images.unsplash.com/photo-1515934751635-c81c6bc9a2d8?auto=format&fit=crop&w=1050&q=82',
    },
    {
      eyebrow: '02 / Buổi hẹn đầu tiên', date: 'Mùa thu · 2023',
      title: 'Buổi hẹn đầu tiên',
      description: 'Một buổi hẹn, những câu chuyện không dứt, và cảm giác ấm áp như đã quen nhau từ rất lâu.',
      image: 'https://images.unsplash.com/photo-1523438885200-e635ba2c371e?auto=format&fit=crop&w=1050&q=82',
    },
    {
      eyebrow: '03 / Lời cầu hôn', date: 'Mùa hè · 2026',
      title: 'Lời hẹn ước trọn đời',
      description: 'Giữa vô vàn khoảnh khắc đáng nhớ, chúng mình chọn nắm tay nhau và nói lời hẹn ước trọn đời.',
      image: 'https://images.unsplash.com/photo-1465495976277-4387d4b0e4a6?auto=format&fit=crop&w=1050&q=82',
    },
    {
      eyebrow: '04 / Hạnh phúc bắt đầu', date: 'Ngày của chúng mình',
      title: 'Một hành trình mới',
      description: 'Và chương mới bắt đầu, bên gia đình, bạn bè và những người luôn dành cho chúng mình tình yêu thương.',
      image: 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1050&q=82',
    },
  ] satisfies LoveMoment[],
  ceremony: {
    date: '2027-03-20', time: '09:00', location: 'Địa điểm lễ thành hôn', address: '', mapUrl: '',
  } satisfies EventDetail,
  reception: {
    date: '2027-03-20', time: '17:00', location: 'Địa điểm tiệc cưới', address: '', mapUrl: '',
  } satisfies EventDetail,
  /**
   * Thông tin này sẽ HIỂN THỊ CÔNG KHAI trên thiệp cưới.
   * Bạn có thể điền QR ảnh do ngân hàng xuất (qrImage) HOẶC mã BIN + STK
   * để tạo QR qua img.vietqr.io. Không cần thêm API key hay thông tin đăng nhập.
   * Để trống tất cả mặc định, tránh hiển thị tài khoản giả.
   */
  giftAccounts: {
    bride: {
      bankName: '', bankBin: '', accountNumber: '', accountHolder: '',
      qrImage: '', // Ví dụ: '/images/qr-co-dau.png'
      transferNote: 'MUNG CUOI CO DAU',
    } satisfies WeddingBankAccount,
    groom: {
      bankName: '', bankBin: '', accountNumber: '', accountHolder: '',
      qrImage: '', // Ví dụ: '/images/qr-chu-re.png'
      transferNote: 'MUNG CUOI CHU RE',
    } satisfies WeddingBankAccount,
  },
  // Public CC0 demo (a flower, not a wedding film). Replace with /videos/wedding-film.mp4.
  weddingVideo: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
  isDemoVideo: true,
  // Bài nhạc do bạn cung cấp; phát khi khách nhấn Mở thiệp, có nút bật/tắt.
  backgroundMusic: '/audio/cuoi-nhau-di-yes-i-do.mp3',
  backgroundMusicVolume: 0.55, // 0 (im lặng) → 1 (âm lượng đầy đủ).
  theme: {
    primary: '#F8E5E9', secondary: '#D9A1AC', background: '#FFF9F6',
    accent: '#A86C7A', gold: '#C5A37A',
  },
};
