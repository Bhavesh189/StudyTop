import { useRef } from 'react';
import CourseCard from './CourseCard.jsx';

// A Netflix-style horizontal row: a heading, a scrollable strip of cards,
// and arrow buttons that move the strip by a page.
export default function CourseRow({ title, subtitle, courses }) {
  const stripRef = useRef(null);
  if (!courses || courses.length === 0) return null;

  function scrollByPage(direction) {
    const strip = stripRef.current;
    if (!strip) return;
    strip.scrollBy({ left: direction * strip.clientWidth * 0.85, behavior: 'smooth' });
  }

  return (
    <section className="row" aria-label={title}>
      <div className="row-head">
        <div>
          <h2 className="row-title">{title}</h2>
          {subtitle && <p className="row-subtitle">{subtitle}</p>}
        </div>
        <div className="row-arrows">
          <button type="button" aria-label={`Scroll ${title} left`} onClick={() => scrollByPage(-1)}>
            ‹
          </button>
          <button type="button" aria-label={`Scroll ${title} right`} onClick={() => scrollByPage(1)}>
            ›
          </button>
        </div>
      </div>
      <div className="row-strip" ref={stripRef}>
        {courses.map((course) => (
          <CourseCard key={course.key} course={course} />
        ))}
      </div>
    </section>
  );
}
