import { Project, TechStackItem } from './project.model';

/** Route data key that tells the project page which project to show. */
export const PROJECT_ID_ROUTE_KEY = 'projectId';

const ICONS = './assets/icons';

const CSS: TechStackItem = { name: 'CSS', icon: `${ICONS}/CSS.png`, alt: 'CSS styling language logo' };
const HTML: TechStackItem = { name: 'HTML', icon: `${ICONS}/HTML.png`, alt: 'HTML programming language logo' };
const JAVASCRIPT: TechStackItem = { name: 'JavaScript', icon: `${ICONS}/JavaScript.png`, alt: 'JavaScript programming language logo' };

/**
 * Order defines the "next project" sequence.
 * When adding or renaming a project, update src/sitemap.xml too.
 */
export const PROJECTS: Project[] = [
  {
    id: 'join',
    path: 'join',
    title: 'Join',
    image: { src: './assets/img/join.jpg', alt: 'Join project task management application screenshot' },
    techStack: [
      CSS,
      HTML,
      { name: 'Firebase', icon: `${ICONS}/Firebase.png`, alt: 'Firebase platform logo' },
      { name: 'Angular', icon: `${ICONS}/Angular.png`, alt: 'Angular framework logo' },
      { name: 'TypeScript', icon: `${ICONS}/TypeScript.png`, alt: 'TypeScript programming language logo' },
    ],
    githubUrl: 'https://github.com/mapalummi/join',
    liveUrl: 'https://join.marcopalummieri.de/#/login',
    featured: true,
  },
  {
    id: 'el-pollo-loco',
    path: 'elPolloLoco',
    title: 'El Pollo Loco',
    image: { src: './assets/img/ElPolloLoco.png', alt: 'El Pollo Loco game project screenshot' },
    techStack: [JAVASCRIPT, HTML, CSS],
    githubUrl: 'https://github.com/mapalummi/El-Pollo-Loco',
    liveUrl: 'https://el-pollo-loco.marcopalummieri.de/',
    wideUnderline: true,
    imageAspectRatio: '4 / 3',
  },
  {
    id: 'pokedex',
    path: 'pokedex',
    title: 'Pokedex',
    image: { src: './assets/img/Pokedex1.png', alt: 'Pokedex screenshot' },
    techStack: [
      CSS,
      HTML,
      JAVASCRIPT,
      { name: 'API', icon: `${ICONS}/Rest-Api.png`, alt: 'REST API logo' },
    ],
    githubUrl: 'https://github.com/mapalummi/Pokedex',
    liveUrl: 'https://pokedex.marcopalummieri.de/',
  },
];
