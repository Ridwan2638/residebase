import { useEffect, useRef, useState } from "react";

// Fades children up once they scroll into view.
const Reveal = ({ children, delay = 0, className = "" }) => {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <div ref={ref} style={{ "--d": `${delay}ms` }} className={`rb-reveal ${seen ? "is-in" : ""} ${className}`}>{children}</div>;
};

export default Reveal;
