import { useRef } from 'react';
import { Clock3, Flower, Heart, MapPin, Navigation } from '../shared/Icons';
import { weddingConfig, type EventDetail } from '../../config/wedding';
import { formatDate } from '../../utils/date';
import { useScrollAnimation } from '../../hooks/useScrollAnimation';

function EventCard({ event, eyebrow, title, ceremony }: { event: EventDetail; eyebrow: string; title: string; ceremony: boolean }) {
  const mapUrl = event.mapUrl || (event.address ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(event.address)}` : '');
  return (
    <article className="event-card" data-reveal>
      <div className="event-card-symbol">{ceremony ? <Heart size={22} strokeWidth={1.3} /> : <span><Flower size="1em" strokeWidth={1} /></span>}</div>
      <span className="eyebrow">{eyebrow}</span>
      <h3>{title}</h3>
      <div className="event-divider" />
      <div className="event-date"><span className="event-calendar-label">DƯƠNG LỊCH</span>{formatDate(event.date)}<span className="event-lunar-date"><b>ÂM LỊCH</b>{event.lunarDate}</span></div>
      <div className="event-time"><Clock3 size={20} />{event.time}</div>
      <div className="event-location"><MapPin size={18} /><div><strong>{event.location}</strong>
        <span>{event.address || 'Địa chỉ sẽ được cập nhật'}</span></div></div>
      {mapUrl ? <a href={mapUrl} target="_blank" rel="noopener noreferrer" className="button-outline event-map"><Navigation size={15} /> XEM BẢN ĐỒ</a> :
        <span className="event-map-pending">Bản đồ sẽ hiển thị khi bổ sung địa chỉ</span>}
      <span className="event-card-flower" aria-hidden="true"><Flower size="1em" strokeWidth={0.8} /></span>
    </article>
  );
}

export default function WeddingDetails() {
  const ref = useRef<HTMLElement>(null);
  useScrollAnimation(ref);
  return (
    <section className="section details-section" id="details" ref={ref}>
      <div className="section-heading" data-reveal>
        <span className="eyebrow">MONG ĐƯỢC ĐÓN TIẾP BẠN</span>
        <span className="script heading-script">ngày vui của chúng mình</span>
        <h2>Thông tin <i>lễ cưới</i></h2>
        <p>Chúng mình vô cùng hạnh phúc khi được đón tiếp bạn.</p>
      </div>
      <div className="events container">
        <EventCard event={weddingConfig.groomEvents.ceremony} eyebrow="NHÀ TRAI · LỄ THÀNH HÔN" title="Lễ thành hôn" ceremony />
        <EventCard event={weddingConfig.groomEvents.reception} eyebrow="NHÀ TRAI · TIỆC CƯỚI" title="Tiệc cưới" ceremony={false} />
        <EventCard event={weddingConfig.brideEvents.ceremony} eyebrow="NHÀ GÁI · LỄ VU QUY" title="Lễ vu quy" ceremony />
        <EventCard event={weddingConfig.brideEvents.reception} eyebrow="NHÀ GÁI · TIỆC CƯỚI" title="Tiệc cưới" ceremony={false} />
      </div>
      <div className="details-note" data-reveal>SỰ HIỆN DIỆN CỦA BẠN LÀ MÓN QUÀ QUÝ GIÁ NHẤT <span><Heart size={18} fill="currentColor" strokeWidth={1.2} /></span></div>
    </section>
  );
}
