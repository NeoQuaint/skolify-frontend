import React, { useRef } from 'react';
export default function SwipePager({ children, onNext, onPrevious, ...props }) {
  const gesture = useRef(null);
  const suppressClickUntil = useRef(0);
  const horizontal = (dx, dy) => Math.abs(dx) >= 50 && Math.abs(dx) > Math.abs(dy) * 1.5;
  return <div {...props} style={{ ...props.style, touchAction: 'pan-y pinch-zoom' }}
    onTouchStart={event => {
      suppressClickUntil.current = 0;
      if (event.touches.length !== 1 || event.target.closest('button, a, input, select, textarea')) { gesture.current = null; return; }
      const touch = event.touches[0];
      gesture.current = { x: touch.clientX, y: touch.clientY };
    }}
    onTouchMove={event => {
      if (event.touches.length !== 1) { gesture.current = null; return; }
      const start = gesture.current;
      if (!start) return;
      const dx = event.touches[0].clientX - start.x;
      const dy = event.touches[0].clientY - start.y;
      if (Math.abs(dy) > 20 && Math.abs(dy) > Math.abs(dx)) gesture.current = null;
      else if (horizontal(dx, dy)) suppressClickUntil.current = Date.now() + 700;
    }}
    onTouchCancel={() => { gesture.current = null; }}
    onTouchEnd={event => {
      const start = gesture.current;
      gesture.current = null;
      if (!start || event.touches.length || event.changedTouches.length !== 1) return;
      const dx = event.changedTouches[0].clientX - start.x;
      const dy = event.changedTouches[0].clientY - start.y;
      if (!horizontal(dx, dy)) return;
      suppressClickUntil.current = Date.now() + 700;
      if (dx < 0) onNext(); else onPrevious();
    }}
    onClickCapture={event => {
      if (Date.now() < suppressClickUntil.current) { event.preventDefault(); event.stopPropagation(); }
    }}>{children}</div>;
}
