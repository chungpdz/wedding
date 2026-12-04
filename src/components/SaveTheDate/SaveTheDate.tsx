import { useEffect, useRef, useState } from 'react';
import { CalendarPlus, Flower, Heart } from '../shared/Icons';
import { weddingConfig } from '../../config/wedding';
import { downloadCalendar, formatDate, getCountdown } from '../../utils/date';
import { useScrollAnimation } from '../../hooks/useScrollAnimation';
import LazyPetals from '../ThreeEffects/LazyPetals';

export default function SaveTheDate() {
  const ref = useRef<HTMLElement>(null);
  const [countdown, setCountdown] = useState(() => getCountdown(weddingConfig.weddingDate));
  useScrollAnimation(ref);
  useEffect(() => {
    const interval = window.setInterval(() => setCountdown(getCountdown(weddingConfig.weddingDate)), 1000);
    return () => window.clearInterval(interval);
  }, []);
  const date = new Date(weddingConfig.weddingDate);
  const day = new Intl.DateTimeFormat('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', day: '2-digit' }).format(date);
  const month = new Intl.DateTimeFormat('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', month: 'long' }).format(date).toUpperCase();
  const year = new Intl.DateTimeFormat('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', year: 'numeric' }).format(date);
  const units = [
    ['NGÀY', countdown.days], ['GIỜ', countdown.hours],
    ['PHÚT', countdown.minutes], ['GIÂY', countdown.seconds],
  ] as const;
  return (
    <section className="section save-section" id="date" ref={ref}>
      <LazyPetals />
      <div className="save-flower flower-left" aria-hidden="true"><Flower size="1em" strokeWidth={0.85} /></div><div className="save-flower flower-right" aria-hidden="true"><Flower size="1em" strokeWidth={0.85} /></div>
      <div className="section-heading save-heading" data-reveal>
        <span className="eyebrow">NGÀY HẠNH PHÚC CỦA CHÚNG MÌNH</span>
        <span className="script heading-script">đừng quên nhé</span>
        <h2>Hẹn <i>ngày</i> chung vui</h2>
        <p>Một ngày đặc biệt sẽ trọn vẹn hơn khi có bạn ở đó.</p>
      </div>
      <div className="save-main container" data-reveal>
        <div className="calendar-card" aria-label={`Dương lịch ${formatDate(weddingConfig.weddingDate)}, âm lịch ${weddingConfig.lunarWeddingDate}`}>
          <div className="calendar-cap">MÃI MÃI BÊN NHAU</div>
          <span className="calendar-date-label">DƯƠNG LỊCH</span>
          <span className="calendar-month">{month}</span>
          <strong className="calendar-day">{day}</strong>
          <span className="calendar-year">{year}</span>
          <span className="calendar-lunar-card" aria-label={`Âm lịch ${weddingConfig.lunarWeddingDate}`}>
            <b>ÂM LỊCH</b>
            <strong>{weddingConfig.lunarWeddingDay}</strong>
            <small>THÁNG {weddingConfig.lunarWeddingMonth}<br />{weddingConfig.lunarWeddingYear}</small>
          </span>
          <div className="calendar-foot"><span><Heart size={17} fill="currentColor" strokeWidth={1.2} /></span> {weddingConfig.groom} & {weddingConfig.bride} <span><Heart size={17} fill="currentColor" strokeWidth={1.2} /></span></div>
        </div>
        <div className="countdown-copy">
          <span className="eyebrow">ĐẾM NGƯỢC ĐẾN NGÀY CHUNG ĐÔI</span>
          <h3>Đợi ngày mình<br /><i>về chung một nhà</i></h3>
          {countdown.ended ? <p className="countdown-ended">Ngày trọng đại đã đến!</p> : (
            <div className="countdown" role="timer" aria-label="Thời gian còn lại đến ngày cưới">
              {units.map(([label, value]) => (
                <div className="countdown-unit" key={label}><strong>{String(value).padStart(2, '0')}</strong><span>{label}</span></div>
              ))}
            </div>
          )}
          <p>Hãy dành ngày {formatDate(weddingConfig.weddingDate)} <strong>(dương lịch)</strong> để cùng chúng mình ghi lại những kỷ niệm đáng nhớ.</p>
          <button type="button" className="button-outline" onClick={() => downloadCalendar(`${weddingConfig.groom} & ${weddingConfig.bride}`, weddingConfig.weddingDate, weddingConfig.groomEvents.reception.address)}>
            <CalendarPlus size={17} /> Lưu vào lịch
          </button>
        </div>
      </div>
    </section>
  );
}
