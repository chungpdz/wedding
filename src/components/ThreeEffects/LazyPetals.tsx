import { Component, lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react';
import { useReducedMotion } from '../../hooks/useReducedMotion';

const PetalScene = lazy(() => import('./PetalScene'));
class WebGLErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? null : this.props.children; }
}

export default function LazyPetals() {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (reduced || !ref.current || !window.matchMedia('(min-width: 768px)').matches) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { rootMargin: '100px' });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [reduced]);
  return <div className="petals-mount" ref={ref} aria-hidden="true">
    {visible && !reduced && <WebGLErrorBoundary><Suspense fallback={null}><PetalScene /></Suspense></WebGLErrorBoundary>}
  </div>;
}
