import { Flower } from '../shared/Icons';
import { useRef } from 'react';
import { weddingConfig } from '../../config/wedding';
import { useScrollAnimation } from '../../hooks/useScrollAnimation';
import Photo from '../shared/Photo';

export default function FinalScene() {
  const ref = useRef<HTMLElement>(null);
  useScrollAnimation(ref);
  return (
    <section className="final-section" id="forever" ref={ref}>
      <div className="final-background"><Photo src={weddingConfig.finalImage} alt="Ảnh cưới kết thúc câu chuyện" /></div>
      <div className="final-shade" />
      <div className="final-content" data-reveal>
        <span className="eyebrow">KHỞI ĐẦU CHO HẠNH PHÚC DÀI LÂU</span>
        <span className="script final-script">và từ đây...</span>
        <h2>mình mãi <i>bên nhau.</i></h2>
        <span className="final-rule"><Flower size={24} strokeWidth={1.2} /></span>
        <p className="final-names">{weddingConfig.groom} <em>&</em> {weddingConfig.bride}</p>
        <p className="final-thanks">Cảm ơn bạn đã cùng chúng mình viết nên một ngày thật đẹp.</p>
      </div>
    </section>
  );
}
