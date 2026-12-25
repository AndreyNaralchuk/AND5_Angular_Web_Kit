// Values of this site. The framework gets them as props.
export const SITE_NAME = 'AND5 demo';
export const AUTHOR = 'Andrey Naralchuk';
export const NAVIGATION = [
    { href: '/blog/', label: 'Articles' },
    { href: '/tags/', label: 'Tags' },
    { href: '/contact/', label: 'Contact' },
];
export const CONTACT_EMAIL = 'hello@example.com';
export const PROJECTS = [
    {
        id: 'package-md',
        title: '@and5/md',
        description: 'Markdown to HTML: the tool and5-md and the plugins for Astro.',
        details: 'TypeScript, v0.3.1',
    },
    {
        id: 'package-ui',
        title: '@and5/ui',
        description: 'Design tokens and Angular components.',
        details: 'Angular, v0.3.1',
    },
    {
        id: 'package-astro',
        title: '@and5/astro',
        description: 'Site configuration, layouts, home page, SEO.',
        details: 'Astro, v0.3.1',
    },
];
