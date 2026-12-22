// Data of the home page: types of the AND5_Home... components and the drawn pictures of the topics.

export type HomeLink = { href: string; label: string };

// A link, or a button that opens a list of links.
export type HomeMenuItem = HomeLink | { label: string; items: HomeLink[] };

export type HomeSideGroup = {
    title: string;
    // `count`: small number after the text, for example the number of articles.
    links: (HomeLink & { count?: number })[];
};

// A link on the main picture. The rectangle is in pixels of the picture.
export type HomeSpot = HomeLink & { x: number; y: number; width: number; height: number };

export type HomeArticle = {
    href: string;
    title: string;
    description: string;
    date: Date;
    lang: string;
    minutes: number;
    tags: string[];
    // Thumbnail, best 600 x 334. Without it the card shows the drawn picture of the shelf.
    image?: { src: string; width: number; height: number };
};

export type HomeProject = { id: string; title: string; description: string; details: string; href?: string };

export type HomePicture = 'ai' | 'video' | 'cpp' | 'seo' | 'web' | 'php' | 'tools';

const repeat = (count: number, draw: (index: number) => string): string =>
    Array.from({ length: count }, (_, index) => draw(index)).join('');

// White architecture with a black shadow, SVG content for viewBox="0 0 400 300". The sky is in and5-home.css.
export const HOME_PICTURES: Record<HomePicture, string> = {
    ai:
        '<path d="M130 300V70l150-40v270z" fill="#c9d0d2"/><path d="M280 30l70 44v226h-70z" fill="#fff"/>' +
        repeat(
            8,
            (i) =>
                `<path d="M142 ${96 + i * 28}l126-${30 - i * 3}" stroke="#31494d" stroke-width="10" stroke-dasharray="9 8"/>`,
        ) +
        '<path d="M0 300L0 190 400 270V300z" fill="#101011"/>',
    video:
        '<ellipse cx="130" cy="190" rx="250" ry="104" fill="#fff"/>' +
        '<ellipse cx="120" cy="178" rx="214" ry="76" fill="#101011"/>' +
        '<ellipse cx="116" cy="192" rx="212" ry="78" fill="#e3e8e8"/>' +
        repeat(
            9,
            (i) => `<path d="M${40 + i * 32} 262l${10 + i * 2}-${30 + i * 2}" stroke="#101011" stroke-width="2"/>`,
        ) +
        '<path d="M0 300V236q110 50 200 34v30z" fill="#c9d0d2"/>',
    cpp:
        repeat(7, (i) => {
            const x = 40 + i * 52;
            const y = 262 - i * 34;

            return (
                `<path d="M${x} ${y}h400v34H${x}z" fill="${i % 2 === 1 ? '#fff' : '#e6eaea'}"/>` +
                `<path d="M${x} ${y}h20v34h-20z" fill="#101011"/>`
            );
        }) + '<path d="M0 296h400v4H0z" fill="#101011"/>',
    seo:
        '<path d="M214 300l22-250h30l22 250z" fill="#fff"/><path d="M252 50h14l22 250h-30z" fill="#b9c3c5"/>' +
        '<path d="M190 92h122v22H190zM204 62h94v16h-94z" fill="#101011"/><path d="M248 10h6v44h-6z" fill="#101011"/>' +
        '<path d="M0 0h150L0 220z" fill="#101011"/>',
    web:
        repeat(5, (i) => {
            const x = 70 + (i % 2) * 34;

            return (
                `<path d="M${x} ${46 + i * 50}h250v30H${x}z" fill="#fff"/>` +
                `<path d="M${x + 20} ${76 + i * 50}h210v20H${x + 20}z" fill="#31494d"/>`
            );
        }) + '<path d="M400 0v300H300z" fill="#101011"/>',
    php:
        '<path d="M0 70l400 50v180H0z" fill="#fff"/><path d="M0 70l400 50v14L0 92z" fill="#b9c3c5"/>' +
        repeat(4, (i) => {
            const x = 22 + i * 100;
            const width = 72 - i * 7;
            const y = 170 + i * 10 + width / 2;

            return (
                `<path d="M${x} 300V${y}a${width / 2} ${width / 2} 0 0 1 ${width} 0V300z" fill="#101011"/>` +
                `<path d="M${x} 300V${y}q2-20 12-${width / 3}V300z" fill="#6d7f83"/>`
            );
        }),
    tools:
        '<path d="M0 226L400 96v34L0 260z" fill="#fff"/><path d="M0 260L400 130v30L0 300z" fill="#101011"/>' +
        '<path d="M0 170L400 40" stroke="#101011" stroke-width="7"/>' +
        repeat(6, (i) => `<path d="M${30 + i * 68} ${160 - i * 22}v58" stroke="#101011" stroke-width="6"/>`) +
        '<path d="M220 300l14-112 36-12 14 124z" fill="#c9d0d2"/>',
};
