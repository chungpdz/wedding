import { Flower } from '../shared/Icons';
import { useRef } from 'react';
import { weddingConfig } from '../../config/wedding';
import { useScrollAnimation } from '../../hooks/useScrollAnimation';
import Photo from '../shared/Photo';

export default function LoveStory() {
  const ref = useRef<HTMLElement>(null);
  useScrollAnimation(ref);
  return (
    <section className="section story-section" id="story" ref={ref}>
      <div className="story-wash" aria-hidden="true" />
      <div className="section-heading" data-reveal>
        <span className="eyebrow">CHƯƠNG MỘT · NƠI MỌI THỨ BẮT ĐẦU</span>
        <span className="script heading-script">mãi yêu nhau</span>
        <h2>Chuyện <i>tình</i> chúng mình</h2>
        <p>Giữa một thế giới rộng lớn, chúng mình đã tìm thấy nhau.</p>
      </div>
      <div className="story-list container">
        {weddingConfig.loveStory.map((item, index) => (
          <article className={`story-row ${index % 2 ? 'story-row-reverse' : ''}`} key={item.eyebrow}>
            <div className="story-image-wrap" data-reveal>
              <div className="story-photo" data-mask><Photo src={item.image} alt={`Khoảnh khắc: ${item.title}`} parallax /></div>
              <div className="story-number">0{index + 1}</div>
              <div className="story-image-border" aria-hidden="true" />
            </div>
            <div className="story-copy" data-reveal>
              <span className="eyebrow">{item.eyebrow}</span>
              <span className="story-date">{item.date}</span>
              <h3>{item.title}</h3>
              <span className="small-rule" />
              <p>{item.description}</p>
              <div className="story-copy-bottom">CHUYỆN TÌNH VẪN TIẾP DIỄN <span><Flower size={22} strokeWidth={1.1} /></span></div>
            </div>
          </article>
        ))}
      </div>
      <div className="story-closing" data-reveal>
        <svg className="story-drawing" viewBox="0 0 420 35" fill="none" aria-hidden="true"><path d="M2 17.5 C 95 5, 120 33, 210 17.5 S 328 2, 418 17.5" data-draw stroke="#C5A37A" strokeWidth="1" /></svg>
        <span className="script">và rồi...</span>
        <p>{weddingConfig.quote}</p>
      </div>
    </section>
  );
}
