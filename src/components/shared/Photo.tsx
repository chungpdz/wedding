import { useState, type CSSProperties, type ImgHTMLAttributes } from 'react';

type Props = Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'alt'> & {
  src: string;
  mobileSrc?: string;
  alt: string;
  className?: string;
  frameClassName?: string;
  aspectRatio?: string;
  parallax?: boolean;
};

export default function Photo({ src, mobileSrc, alt, className = '', frameClassName = '', aspectRatio,
  parallax = false, ...props }: Props) {
  const [error, setError] = useState(false);
  const loading = props.loading ?? 'lazy';
  const decoding = props.decoding ?? 'async';
  const fetchPriority = props.fetchPriority ?? (loading === 'eager' ? 'high' : 'low');
  return (
    <div className={`photo-frame ${frameClassName}`} style={aspectRatio ? { aspectRatio } as CSSProperties : undefined}>
      {!error && src ? (
        <picture>
          {mobileSrc && <source media="(max-width: 700px)" srcSet={mobileSrc} />}
          <img src={src} alt={alt} className={`photo-image ${className}`} data-parallax={parallax ? '' : undefined}
            loading={loading} decoding={decoding} fetchPriority={fetchPriority}
            onError={() => setError(true)} {...props} />
        </picture>
      ) : (
        <div className="photo-fallback" role="img" aria-label={`${alt} — thay ảnh trong src/config/wedding.ts`}>
          <span className="script">khoảnh khắc đẹp</span><span>THÊM ẢNH CỦA CHÚNG MÌNH</span>
        </div>
      )}
    </div>
  );
}
