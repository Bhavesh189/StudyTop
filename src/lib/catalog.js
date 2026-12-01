// Course catalogue metadata.
//
// The video lectures themselves live in the StudyTop backend (GET /v) and are
// merged with this metadata at runtime by `enrichCourse`. Keeping the
// editorial copy — descriptions, categories, levels — here means the browse
// experience still renders sensibly if the API is slow to wake up (the
// backend runs on a free tier and can take a minute to spin up after idle).
//
// Ratings below are the course's long-run community average. A signed-in
// learner's own rating is stored locally and blended in at display time
// (see lib/store.js).

export const COURSE_META = {
  1: {
    category: 'Web Development',
    level: 'Beginner',
    tagline: 'Servers, APIs and databases — from zero to a working backend.',
    description:
      'A ground-up backend course for absolute beginners. It starts with how the web really works — requests, responses and servers — then builds up through Node.js and Express to REST APIs and MongoDB. Every concept is followed by a small, working example, so you finish the course having built real endpoints instead of just having watched them.',
    rating: 4.7,
    ratingCount: 312,
    accent: '#C96F2E', // terracotta
    accentSoft: '#3A2415',
  },
  2: {
    category: 'Algorithms & Data Structures',
    level: 'Intermediate',
    tagline: 'The full DSA toolkit in C++ — patterns first, problems second.',
    description:
      'One hundred lectures covering the data structures and algorithms that show up in every technical interview: arrays, strings, linked lists, stacks, queues, trees, graphs, heaps and dynamic programming. Taught in C++ with a pattern-first approach — you learn to recognise the shape of a problem before you write a line of code.',
    rating: 4.8,
    ratingCount: 428,
    accent: '#3E6B4F', // deep green
    accentSoft: '#16281C',
  },
  3: {
    category: 'Web Development',
    level: 'Beginner',
    tagline: 'HTML, CSS, JavaScript and React — the complete frontend path.',
    description:
      'The full frontend journey in one course: semantic HTML, modern CSS layout, JavaScript fundamentals and DOM work, then React — components, state, hooks and routing. It ends with complete, working interfaces built from scratch, so you can look at any website and see how it is put together.',
    rating: 4.8,
    ratingCount: 391,
    accent: '#2E5E6B', // slate teal
    accentSoft: '#14262C',
  },
  4: {
    category: 'Web Development',
    level: 'Advanced',
    tagline: 'The whole MERN stack, end to end, with real projects.',
    description:
      'The flagship course: MongoDB, Express, React and Node taught as one stack, not four separate subjects. You build full applications — auth, APIs, databases, deployment — and finish with portfolio-ready projects that show you can ship a complete product, not just a tutorial clone.',
    rating: 4.9,
    ratingCount: 517,
    accent: '#B98A2F', // ochre
    accentSoft: '#2E2410',
  },
  5: {
    category: 'Security',
    level: 'Intermediate',
    tagline: 'Think like an attacker, report like a professional.',
    description:
      'A practical introduction to bug bounty hunting: how web applications break, how to find the break, and how to write it up so a security team can act on it. Covers reconnaissance, common vulnerability classes, and the workflow of a real report — from first probe to a clean, reproducible submission.',
    rating: 4.7,
    ratingCount: 204,
    accent: '#8C3B2E', // brick red
    accentSoft: '#2C130F',
  },
  6: {
    category: 'Networking',
    level: 'Intermediate',
    tagline: 'Packets, protocols and ports — what actually happens on the wire.',
    description:
      'A thorough walk through computer networking: the OSI and TCP/IP models, IP addressing and subnetting, DNS, HTTP, TLS, and the tools network engineers reach for every day. Aimed at learners who want to understand the layer underneath everything else they build.',
    rating: 4.6,
    ratingCount: 167,
    accent: '#5B5290', // muted indigo
    accentSoft: '#1D1930',
  },
};

export const CATEGORIES = [
  'Web Development',
  'Algorithms & Data Structures',
  'Security',
  'Networking',
];

// The course featured on the home billboard.
export const FEATURED_ID = 4;

// Merge one API record with its editorial metadata. `course` is a raw record
// from GET /v ({ _id, id, name, nLecture, link[], image }). Unknown courses
// (anything added later through the admin panel) still get a usable card.
export function enrichCourse(course) {
  const meta = COURSE_META[course.id] || {};
  const links = Array.isArray(course.link) ? course.link : [];
  const lectureCount = links.length || course.nLecture || 0;
  return {
    id: course.id,
    key: String(course._id || course.id),
    name: course.name,
    lectureCount,
    links,
    image: course.image || null,
    category: meta.category || 'General',
    level: meta.level || 'All levels',
    tagline: meta.tagline || '',
    description: meta.description || '',
    rating: meta.rating || 4.5,
    ratingCount: meta.ratingCount || 0,
    accent: meta.accent || '#8A7A5C',
    accentSoft: meta.accentSoft || '#211D18',
  };
}

// Fallback catalogue used only when the API is unreachable and there is no
// cached copy. It carries the editorial metadata but no video links, so the
// browse pages still render and the player can explain what is wrong.
export function fallbackCatalog() {
  return Object.entries(COURSE_META).map(([id, meta]) => ({
    id: Number(id),
    key: `meta-${id}`,
    name: fallbackName(Number(id)),
    lectureCount: 0,
    links: [],
    image: null,
    category: meta.category,
    level: meta.level,
    tagline: meta.tagline,
    description: meta.description,
    rating: meta.rating,
    ratingCount: meta.ratingCount,
    accent: meta.accent,
    accentSoft: meta.accentSoft,
  }));
}

function fallbackName(id) {
  const names = {
    1: 'Backend Development — Beginner Level',
    2: 'DSA Course in C++',
    3: 'Frontend (HTML, CSS, JS, React)',
    4: 'MERN Stack — Full Course with Projects',
    5: 'Bug Bounty Course',
    6: 'Networking In Depth — Full Course',
  };
  return names[id] || `Course ${id}`;
}
