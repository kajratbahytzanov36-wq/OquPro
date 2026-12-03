// Фотографии с Unsplash (лицензия Unsplash: бесплатно, можно использовать на сайте).
// Хранятся в public/photos, чтобы сайт не зависел от внешних серверов.
const base = process.env.NEXT_PUBLIC_BASE_PATH || "";
export const photo = name => `${base}/photos/${name}.jpg`;
export const subjectPhoto = { math: "math", russian: "russian", reading: "reading", world: "world", creative: "creative", pe: "pe", digital: "digital" };
const topicPhoto = { "world:0": "lake", "world:1": "tree", "world:2": "kids-smile", "creative:0": "paint", "creative:1": "brushes", "reading:2": "library", "math:3": "lego", "math:4": "apple-books", "russian:2": "library", "digital:1": "digital" };
export const lessonPhoto = (slug, n) => topicPhoto[`${slug}:${n}`] || subjectPhoto[slug];
export const gamePhoto = { memory: "dogs", order: "tree", mathquest: "math", words: "russian", explorer: "forest", emotions: "kids-group" };
export const gradePhoto = ["grade1", "grade2", "grade3", "grade4"];
