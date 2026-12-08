export interface TechStackItem {
  name: string;
  icon: string;
  alt: string;
}

export interface Project {
  /** Also the key of the project's texts in the i18n files (e.g. "join.headline-one"). */
  id: string;
  /** URL path without leading slash, e.g. "join". */
  path: string;
  title: string;
  image: { src: string; alt: string };
  techStack: TechStackItem[];
  githubUrl: string;
  liveUrl: string;
  /** Shows the "Featured Project" sticker instead of the logo sticker. */
  featured?: boolean;
  /** Wider decorative underline for long titles. */
  wideUnderline?: boolean;
  /** Fixed aspect ratio for the screenshot, e.g. "4 / 3". */
  imageAspectRatio?: string;
}
