export type Project = {
  id: string;
  title: string;
  description: string;
  tech: string[];
  /** Path under /public, e.g. '/images/projects/shop.png'. Leave empty to show a title card. */
  image?: string;
  /** Live website URL for the VISIT WEBSITE button. Only add real URLs (https://...). */
  live?: string;
  github?: string;
};

/**
 * EDIT THIS FILE with your real projects.
 * Add as many entries as you like; the 3D gallery adapts to the length.
 */
export const projects: Project[] = [
  {
    id: 'project-1',
    title: 'My Project 01',
    description: 'Replace this with two sentences: what you built, who it was for, and what problem it solved.',
    tech: ['Next.js', 'TypeScript'],
    image: '',
    live: '',
    github: '',
  },
  {
    id: 'project-2',
    title: 'My Project 02',
    description: 'Replace this with a short description of the project and your part in it.',
    tech: ['React', 'Python'],
    image: '',
    live: '',
    github: '',
  },
  {
    id: 'project-3',
    title: 'My Project 03',
    description: 'Replace this with what the project does and what you learned building it.',
    tech: ['JavaScript', 'SEO'],
    image: '',
    live: '',
    github: '',
  },
];
