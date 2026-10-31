import { useState, type CSSProperties, type ImgHTMLAttributes } from 'react';

type Props = Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'alt'> & {
  src: string;
  alt: string;
  className?: string;
  frameClassName?: string;
  aspectRatio?: string;
  parallax?: boolean;
};

export default function Photo({ src, alt, className = '', frameClassName = '', aspectRatio,
  parallax = false, ...props }: Props) {
  const [error, setError] = useState(false);
  return (
    <div className={`photo-frame ${frameClassName}`} style={aspectRatio ? { aspectRatio } as CSSProperties : undefined}>
      {!error && src ? (
        <img src={src} alt={alt} className={`photo-image ${className}`} data-parallax={parallax ? '' : undefined}
          loading="lazy" decoding="async" onError={() => setError(true)} {...props} />
      ) : (
        <div className="photo-fallback" role="img" aria-label={`${alt} — thay ảnh trong src/config/wedding.ts`}>
          <span className="script">khoảnh khắc đẹp</span><span>THÊM ẢNH CỦA CHÚNG MÌNH</span>
        </div>
      )}
    </div>
  );
}
