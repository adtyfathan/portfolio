"use client";

import * as React from "react";

/**
 * Iceberg — "Impact in Action" horizontal scroll showcase section.
 *
 * Reverse-engineered from https://www.icebergdoc.org/ (#impact-in-action /
 * .home-projects) and rebuilt as a zero-dependency, self-contained React
 * component (no GSAP or paid Club plugins required).
 *
 * Architecture & motion choreography:
 * 1. Sticky Horizontal Runway (Desktop >= 1025px):
 *    The section pins at `top: 0` for `100svh` while vertical scroll translates
 *    the horizontal track (intro copy + editorial project cards + 4 chalk SVGs)
 *    right-to-left with silky rAF exponential smoothing (~GSAP `scrub: 0.1`).
 * 2. Full-Bleed Background Crossfade & Vertical Parallax:
 *    A base image + one full-bleed background per project sit behind the stage.
 *    As each card crosses 55% from the left edge of the viewport, its matching
 *    background fades in (`opacity: 0 -> 1`) and reverses on scroll-back. The
 *    background stack also parallaxes vertically on section entry (`-50% -> 0`)
 *    and exit (`0 -> +50%`).
 * 3. Architectural Guides & Screen-Blended Grain:
 *    Three 1px white vertical hairlines (`opacity: 0.2`) divide the viewport at
 *    16.65%, 50%, and 83.35%, paired with a top-left `mix-blend-mode: screen`
 *    texture overlay.
 * 4. Hand-Drawn Chalk Scribble SVGs:
 *    Four ultra-fine (`stroke-width: 0.2`) white SVG drawings sit along the
 *    horizontal track, combining horizontal scroll parallax (`-100% -> 0%`)
 *    with a looping stroke-draw animation (1s power4-like ease + 1–2s pause).
 * 5. Editorial Project Cards (67% Image / 33% Content):
 *    On hover (`pointer: fine`), the photo slowly zooms to `1.2x` (`1.2s`), the
 *    white footer flips to Iceberg Orange (`#ff6a41`), all typography flips to
 *    white, and the impact description reveals line-by-line (`y: 50% -> 0`,
 *    stagger `50ms`) via zero-dependency DOM line measurement.
 * 6. Adaptive Vertical CTA Bar / Floating Mobile Pill:
 *    On desktop, a full-height orange sidebar slides in from the right edge
 *    (`scaleX: 0 -> 1`), widens on hover (`98px -> 115px` @ 2024px), and spins
 *    its circular `+` icon `180deg`. On tablet/mobile (<= 1024px), the track
 *    switches to inertia pointer-drag and the CTA becomes a fixed bottom pill.
 *
 * Self-contained: React is the only import. Respects `prefers-reduced-motion`.
 */

export interface ImpactInActionProject {
    /** Unique identifier for React keys and callbacks. */
    id: string;
    /** Card heading (rendered uppercase). */
    title: string;
    /** Hover-revealed impact statement (line-by-line staggered reveal). */
    impact: string;
    /** Sector / discipline label shown bottom-left above location. */
    scope: string;
    /** City or region name. */
    city: string;
    /** Optional country name (prefixed with ", "). */
    country?: string;
    /** Launch or founding year. */
    year: string | number;
    /** Card thumbnail image (occupies top 67% on desktop). */
    image: string;
    /** Full-bleed section background crossfaded in as this card passes 55% vw. */
    backgroundImage: string;
    /** Destination link. Omit or set `comingSoon` for a non-navigating card. */
    href?: string;
    /** Renders card as a non-link and keeps the impact text visible. */
    comingSoon?: boolean;
}

export interface ImpactInActionProps {
    /** HTML id attribute on the outer section. @default "impact-in-action" */
    id?: string;
    /** Editorial intro copy shown before the first card (and above track on mobile). */
    introText?: string;
    /** List of projects displayed in the horizontal showcase. */
    projects?: ImpactInActionProject[];
    /** Base full-bleed background shown before the first card activates. */
    defaultBackground?: string;
    /** Top-left screen-blended texture overlay URL, or null to disable. */
    textureImage?: string | null;
    /** Label for the right-edge vertical bar (desktop) / floating pill (mobile). */
    ctaLabel?: string;
    /** Href for the CTA button. */
    ctaHref?: string;
    /** Optional click handler for the CTA button (prevents default navigation if provided without href). */
    onCtaClick?: (event: React.MouseEvent<HTMLAnchorElement>) => void;
    /** Optional click handler when a project card is clicked. */
    onProjectClick?: (
        project: ImpactInActionProject,
        event: React.MouseEvent<HTMLAnchorElement>,
    ) => void;
    /** Toggle the 4 decorative chalk-scribble SVGs on desktop. @default true */
    showScribbles?: boolean;
    /** Toggle the 3 architectural vertical guide lines. @default true */
    showVerticalLines?: boolean;
    /** Optional CSS font-family override. */
    fontFamily?: string;
    /** Additional className appended to the outer section. */
    className?: string;
}

const DEFAULT_INTRO_TEXT =
    "Projects across the globe that challenge the status quo and reimagine what’s possible. From regenerative economy to sustainable technology and community-driven solutions, these initiatives reveal the power of collective action in building a resilient, sustainable future.";

const DEFAULT_BACKGROUND_URL =
    "https://www.icebergdoc.org/assets/images/projects.jpg";

const DEFAULT_TEXTURE_URL =
    "https://www.icebergdoc.org/assets/images/texture-projects.png";

export const DEFAULT_PROJECTS: ImpactInActionProject[] = [
    {
        id: "wardrobe-theory-project",
        title: "Wardrobe Theory Project",
        impact:
            "WTP helps individuals and organizations reimagine their relationship to clothing and consumption through systems, storytelling, analysis, and community-based events.",
        scope: "Fashion Publishing / Design",
        city: "Des Moines, Iowa",
        country: "United States",
        year: "2024",
        image:
            "https://admin.icebergdoc.org/wp-content/uploads/2025/07/WTP-Lifestyle-81-scaled.jpg",
        backgroundImage:
            "https://admin.icebergdoc.org/wp-content/uploads/2025/07/Colin-Behr-42-scaled.jpg",
        href: "https://www.icebergdoc.org/impact-in-action/wardrobe-theory-project",
    },
    {
        id: "positive-money",
        title: "Positive Money",
        impact:
            "Redesign the global economic system for social justice and a livable planet",
        scope: "Economics",
        city: "London",
        country: "United Kingdom",
        year: "2010",
        image:
            "https://admin.icebergdoc.org/wp-content/uploads/2024/11/project1-scaled.jpg",
        backgroundImage:
            "https://admin.icebergdoc.org/wp-content/uploads/2024/11/project1-bg-scaled.jpg",
        href: "https://www.icebergdoc.org/impact-in-action/positive-money",
    },
    {
        id: "time-use-initiative",
        title: "Time use initiative",
        impact:
            "The global initiative promoting time policies and the right to time to reduce time inequality and enhance health and overall wellbeing.",
        scope: "Human Wellfare",
        city: "Barcelona",
        country: "Spain",
        year: "2014",
        image:
            "https://admin.icebergdoc.org/wp-content/uploads/2024/11/project2-scaled.jpg",
        backgroundImage:
            "https://admin.icebergdoc.org/wp-content/uploads/2024/11/project2-bg-scaled.jpg",
        href: "https://www.icebergdoc.org/impact-in-action/time-use-initiative",
    },
    {
        id: "escuela-de-cateura",
        title: "Escuela de cateura",
        impact:
            "School and orchestra which uses instruments made from waste to combine recycling and social inclusion.",
        scope: "Recycling, education, social inclusion",
        city: "Asunción",
        country: "Paraguay",
        year: "2006",
        image:
            "https://admin.icebergdoc.org/wp-content/uploads/2024/11/project3-1.jpg",
        backgroundImage:
            "https://admin.icebergdoc.org/wp-content/uploads/2024/11/project3-bg-1-scaled.jpg",
        href: "https://www.icebergdoc.org/impact-in-action/escuela-de-cateura",
    },
    {
        id: "ghana-bamboo-bikes-initiative",
        title: "Ghana Bamboo Bikes Initiative",
        impact:
            "A bamboo bicycle company that promotes low-carbon transport and road safety measures for vulnerable road users.",
        scope: "Mobility",
        city: "Kumasi",
        country: "Ghana",
        year: "2010",
        image:
            "https://admin.icebergdoc.org/wp-content/uploads/2024/11/project4-1.jpg",
        backgroundImage:
            "https://admin.icebergdoc.org/wp-content/uploads/2024/11/project4-bg-1-scaled.jpg",
        href: "https://www.icebergdoc.org/impact-in-action/ghana-bamboo-bikes-initiative",
    },
    {
        id: "vtaiwan",
        title: "Vtaiwan",
        impact:
            "A decentralized open consultation process, bringing together Taiwan's citizens and government to deliberate on national issues.",
        scope: "Democracy",
        city: "Taipei",
        country: "Taiwan",
        year: "2014",
        image:
            "https://admin.icebergdoc.org/wp-content/uploads/2024/11/project5-1.jpg",
        backgroundImage:
            "https://admin.icebergdoc.org/wp-content/uploads/2024/11/project5-bg-1-scaled.jpg",
        href: "https://www.icebergdoc.org/impact-in-action/vtaiwan",
    },
];

// Exact hand-drawn chalk scribble vectors extracted from icebergdoc.org
const SCRIBBLE_PATHS: readonly {
    id: number;
    viewBox: string;
    linecap: "round" | "square";
    d: string;
}[] = [
    {
        id: 1,
        viewBox: "0 0 378 229",
        linecap: "round",
        d: "M349.377 25.923c-60.835 30.288-122.504 57.98-185.451 83.639-33.655 13.719-43.905 17.343-75.174 29.908-1.867.75-19.738 7.838-24.825 10.642-11.69 6.444 25.32-8.535 37.675-13.59 58.746-24.037 116.882-49.861 174.44-76.601 21.35-9.92 33.613-15.825 54.175-26.21 9.624-4.86 20.742-7.821 28.484-15.32 5.782-5.601-15.263 5.177-22.71 8.24-19.765 8.13-36.709 15.501-56.46 24.114-49.201 21.456-98.255 43.224-148.052 63.286-15.634 6.299-31.041 12.36-46.882 17.999-22.355 7.957.057-1.61 1.588-2.244 51.2-21.205 103.728-39.481 155.998-57.83 43.427-15.245 88.28-28.064 130.855-45.646 1.467-.605 5.66-2.489 4.074-2.458-3.863.073-7.573 1.552-11.291 2.596-16.882 4.743-44.847 13.806-60.429 19.203-71.24 24.672-141.214 53.536-210.5 83.184-18.195 7.786-35.067 15.165-52.844 23.572-5.677 2.686-22.743 10.184-16.586 8.936 9.756-1.978 18.441-7.503 27.513-11.596 32.528-14.673 33.025-15.442 69.078-31.196 59.198-25.868 119.388-47.688 180.988-67.12 4.016-1.267 44.007-13.834 55.398-16.837 16.288-4.293-31.224 12.637-46.931 18.714-57.529 22.26-115.068 44.563-171.932 68.477-27.627 11.619-47.165 20.283-74.251 32.365-9.567 4.268-37.515 18.413-28.77 12.649 12.687-8.362 26.883-14.181 40.386-21.154 17.988-9.29 62.461-32.132 79.572-40.871 4.633-2.366 78.992-40.258 84.772-42.91 6.922-3.174 16.226-13.553 21.414-7.967 4.805 5.175-9.069 10.921-14.552 15.356-17.56 14.202-36.062 27.204-54.389 40.401-31.205 22.471-74.955 52.994-108.928 74.61-5.676 3.612-11.322 7.407-17.523 10.02-1.24.523 1.06-2.555 2.029-3.49 8.647-8.342 25.154-18.879 33.703-24.243 26.633-16.712 46.633-27.699 75.393-41.975 32.794-16.279 58.006-27.318 91.853-40.824 14.296-5.704 44.263-17.513 61.786-21.412 12.229-2.72 12.499-.546 3.335 6.698-23.619 18.67-53.738 31.305-80.625 44.057-49.458 23.457-99.657 45.482-149.957 67.072-5.31 2.279-21.134 9.262-16.1 6.424 4.866-2.744 28.78-13.459 29.245-13.664 48.177-21.268 97.208-40.492 145.918-60.489 17.176-7.051 36.253-14.879 53.18-22.914 4.333-2.057 44.327-23.627 1.889-3.115-33.346 16.117-76.396 38.57-108.877 54.151-16.192 7.767-60.596 29.872-17.834 3.027 25.742-16.161 68.06-39.919 95.194-54.618 8.584-4.65 17.206-9.242 26.013-13.456 3.65-1.746 14.446-5.428 11.931-2.26-4.263 5.374-27.61 23-29.509 24.402-18.664 13.788-43.058 30.282-62.238 42.6-46.843 30.085-96.06 62.789-148.89 81.661-5.018 1.792-13.128 7.186-15.781 2.561-2.74-4.776 6.08-9.338 10.237-12.94 35.494-30.752 80.246-52.022 121.592-73.322 44.467-22.908 90.201-47.454 137.525-64.225 2.285-.81 17.644-7.496 8.245 1.714-18.137 17.77-42.055 32.013-62.724 46.409-44.957 31.31-90.656 62.193-138.129 89.605-7.752 4.476-15.561 8.901-23.697 12.636-4.119 1.891-8.564 5.376-12.939 4.181-2.415-.66-.17-5.243 1.039-7.432 3.508-6.351 8.227-11.972 12.795-17.61 34.992-43.191 76.522-81.963 104.648-130.446 4.168-7.185 9.704-14.625 9.747-22.935.016-3.255-6.834-3.384-9.621-1.705-12.088 7.283-22.171 17.508-32.524 27.095-27.147 25.144-57.118 57.8-82.344 84.943-6.789 7.305-36.208 39.491-46.626 50.368-3.915 4.087-14.91 16.582-12.549 11.438 3.773-8.222 11.317-14.121 17.246-20.952 27.972-32.223 12.286-13.609 44.213-50.714A4738.513 4738.513 0 0 0 216.048 29.227c1.352-1.682 17.219-21.24 20.884-26.806 6.273-9.527-16.209 16.075-23.819 24.572-28.409 31.72-56.3 63.89-85.021 95.333-23.838 26.098-47.188 54.517-73.808 77.921-12.964 11.398 23.728-25.19 37.004-36.222 46.702-38.81 96.463-73.473 151.293-99.837 9.92-4.77 19.554-11.435 30.497-12.672 6.937-.785-12.057 7.068-18.393 9.993-47.853 22.088-96.958 41.708-146.002 60.973-13.336 5.238-39.504 15.535-54.916 20.539-3.847 1.249-14.827 3.823-12.109.832 4.875-5.365 23.221-15.387 26.466-17.22 26.036-14.717 53.026-27.989 81.078-38.462 18.226-6.805 46.346-15.643 65.641-19.59 8.111-1.66 30.379-5.465 40.503-1.665 10.108 3.794-1.028 12.109-3.761 13.62-12.224 6.763-36.691 12.476-49.196 14.924-42.311 8.285-86.182 11.005-129.217 12.285-6.027.179-12.065.3-18.09.036-2.393-.104-6.494 1.179-7.096-1.139-.556-2.143 4.008-1.949 6.153-2.495 13.381-3.408 32.906-5.788 45.562-7.221 48.373-5.477 96.709-6.451 145.015.608 14.065 2.056 39.131 6.059 53.498 12.985 15.138 7.298-2.454 8.333-8.081 8.723-19.758 1.37-50.848-1.183-69.248-2.68-9.823-.799-49.31-4.146-63.256-7.275-1.008-.226-3.07-2.216-2.044-2.329 9.165-1.008 18.439-.566 27.66-.487 16.938.144 33.882.388 50.804 1.157 22.74 1.034 82.012 3.996 106.981 10.791 21.516 5.856 17.301 13.758.145 20.194-19.074 7.207-72.125 15.516-89.07 18.146-19.929 3.093-99.373 13.992-119.347 16.154-17.169 1.858-34.374 3.57-51.628 4.315-21.021.908-44.686 2.063-64.792-6.77-33.236-14.6-6.978-50.327 10.898-64.718 22.889-18.426 42.516-26.294 71.731-32.38 15.519-3.234 31.402-4.945 47.25-5.43 68.161-2.085 31.355 5.647 99 8.999",
    },
    {
        id: 2,
        viewBox: "0 0 249 230",
        linecap: "square",
        d: "M181.535 13.834c0-11.864-11.438-13.747-21.183-12.765-11.955 1.204-22.959 5.331-33.457 11.102-21.038 11.565-39.904 27.42-56.643 44.496C40.906 86.606 13.319 121.85 3.444 163.434c-2.405 10.125-5.395 24.723 1.022 34.16 5.798 8.527 17.3 8.999 25.914 5.008 10.575-4.899 19.031-15.097 26.574-23.526 17.688-19.767 33.986-40.782 50.847-61.247 12.981-15.755 26.902-30.975 38.998-47.437 1.756-2.39 15.116-19.229 2.898-18.37-10.866.765-22.082 8.003-30.453 14.215-19.719 14.633-34.815 35.039-47.906 55.535-11.559 18.098-22.688 37.731-27.128 58.987-.882 4.224-4.042 21.019 6.244 16.026 2.579-1.252 4.929-2.971 7.14-4.795 6.249-5.159 16.093-15.548 21.31-21.183 20.861-22.533 40.909-45.849 61.416-68.705 6.604-7.36 13.621-14.59 19.862-22.29.718-.887 2.598-3.575 1.598-3.027-2.269 1.244-6.965 6.104-7.927 7.097-24.804 25.589-44.06 56.186-66.723 83.601-1.641 1.985-7.092 8.368-9.377 10.612-.596.586-1.171 1.332-1.982 1.535-.326.081-.358-.668-.234-.981 1.365-3.455 7.361-12.974 8.396-14.576 5.963-9.231 14.812-21.98 21.268-30.559 11.964-15.901 24.847-31.009 39.041-44.965 8.205-8.068 14.268-13.484 23.121-20.48.262-.206 9.939-8.008 12.893-8.63 2.843-.599-2.494 5.31-4.326 7.565-3.901 4.8-16.134 18.856-19.35 22.61-16.643 19.432-32.803 39.259-49.269 58.838-8.88 10.559-17.765 21.308-27.427 31.178-10.676 10.905 2.2-9.668 2.387-9.974 13.105-21.387 28.386-41.412 45.306-59.925 10.551-11.543 23.947-24.812 35.673-35.29 5.805-5.186 15.38-13.078 22.462-17.687 1.283-.836 2.638-1.632 4.112-2.046 2.18-.612-1.855 4.187-3.281 5.946-16.948 20.898-34.394 41.328-50.826 62.652-10.45 13.562-20.444 27.466-30.9 41.023-2.096 2.717-8.686 11.116-11.55 14.192-1.349 1.45-3.565 3.515-1.748-.298 5.725-12.01 13.893-23.531 21.758-34.118 23.143-31.15 49.189-60.583 77.656-86.968 5.442-5.044 11.083-9.999 17.218-14.214 1.474-1.012-2.45 2.609-3.75 3.836-15.647 14.768-30.004 30.678-43.75 47.224-15.998 19.257-31.236 39.123-46.713 58.795-5.881 7.476-13.965 17.775-20.33 25.317-.835.99-8.219 9.522-10.23 11.082-.353.274-1.385.466-1.342.021.167-1.714 1.052-3.292 1.812-4.837 3.425-6.972 11.418-20.508 15.088-26.255 17.024-26.662 36.845-51.492 59.541-73.563 14.566-14.167 30.402-27.297 47.522-38.274 3.21-2.058 6.451-4.102 9.888-5.754 1.346-.647 3.015-1.76 4.347-1.087.895.453-.164 2.088-.724 2.92-1.941 2.883-4.376 5.404-6.649 8.034-19.238 22.255-38.616 44.212-56.963 67.234-18.871 23.68-37.086 47.887-56.26 71.326-3.059 3.741-11.576 15.016-10.08 10.421.711-2.181 6.61-12.2 6.735-12.403 6.127-9.939 13.869-21.273 20.714-30.431 16.58-22.183 34.394-43.518 54-63.1 10.459-10.445 17.309-16.407 28.514-25.21 3.09-2.428 6.208-4.83 9.462-7.033 1.31-.887 2.623-2.371 4.198-2.216.92.09-.6 1.788-1.172 2.515-5.931 7.52-12.805 14.247-19.18 21.395-19.485 21.849-38.05 44.416-56.302 67.299-10.961 13.741-21.427 28.231-33.457 41.086-.812.867-3.758 3.843-1.535.128 2.339-3.908 9.546-13.947 11.508-16.58 12.052-16.171 24.77-31.87 39.041-46.158 13.392-13.409 23.559-22.18 38.657-33.606 6.715-5.083 19.751-14.732 28.79-18.391 6.792-2.75 5.121.782 2.6 5.093-4.279 7.315-14.122 18.814-18.817 24.443-23.762 28.491-48.081 56.481-71.475 85.284-5.3 6.526-10.536 13.104-15.813 19.648-4.976 6.173-9.216 13.1-15.215 18.285-1.688 1.458.783-4.468 1.833-6.436 4.935-9.254 13.624-22.702 19.179-30.517 24.222-34.076 51.667-66.628 84.773-92.444 7.884-6.148 20.476-14.299 29.962-18.966 20.108-9.894-1.653 1.463 11.721-3.538",
    },
    {
        id: 3,
        viewBox: "0 0 323 198",
        linecap: "round",
        d: "M201.613 28.537c-2.5 10.934-4.967 23.208-8.698 33.85-3.469 9.891-8.257 19.552-13.926 28.364-5.306 8.248-14.871 20.193-21.166 27.508-10.945 12.718-22.604 25.264-35.692 35.821-11.244 9.069-22.068 16.279-34.428 23.908-6.411 3.958-12.847 7.896-19.517 11.398-5.65 2.966-16.388 8.425-23.952 8.355-2.188-.02-6.59-2.469-7.198-5.013-.412-1.724-.003-3.597.514-5.292 2.24-7.343 8.352-16.284 12.212-22.023 19.8-29.444 42.841-56.961 66.991-82.91 24.129-25.926 50.824-52.212 82.117-69.477.004-.002 12.283-6.577 15.254-5.313 1.061.451.641 2.362.257 3.45-1.693 4.798-9.825 14.906-11.912 17.652-21.744 28.625-44.23 56.708-61.957 88.116-4.081 7.232-11.528 21.545-14.182 30.336-.781 2.585-.98 8.439 1.671 7.927 3.294-.637 13.606-9.453 14.311-10.069 18.555-16.247 35.702-34.333 52.016-52.788 12.184-13.782 22.421-25.948 32.822-40.984 3.698-5.346 7.3-10.786 10.369-16.517 2.603-4.863 7.921-16.926 7.155-23.524-.648-5.582-6.144-8.699-11.312-8.27-4.797.4-9.451 2.103-13.882 3.986-16.258 6.908-30.972 17.258-44.968 27.808-31.143 23.474-60.038 50.88-80.49 84.366-5.555 9.096-11.674 19.799-13.346 30.7-.493 3.216-.885 6.801.493 9.748 2.867 6.133 12.062 5.098 16.624 3.942 7.972-2.02 19.567-8.706 26.309-13.069 9.877-6.392 18.803-14.205 27.229-22.366 9.741-9.435 17.828-17.78 27.294-27.765 5.565-5.87 11.126-11.747 16.56-17.739 3.383-3.73 17.332-19.17 21.081-25.408 3.272-5.444-1.468-3.836-4.242-2.443-5.856 2.941-17.855 11.706-22.28 15.254-10.495 8.414-21.802 18.923-31.15 28.45-13.48 13.739-27.493 28.441-37.877 44.776-1.688 2.655-5.297 8.48-2.228 9.169 1.43.322 2.963-.35 4.284-.985 5.057-2.43 14.523-9.639 18.296-12.597 26.819-21.026 52.534-43.594 78.754-65.364 1.687-1.401 3.493-2.682 5.013-4.263.473-.493-1.248.571-1.821.942-6.256 4.052-12.254 8.645-18.039 13.305-12.158 9.792-20.821 17.462-32.435 28.193a738.569 738.569 0 0 0-15.533 14.761c-1.673 1.639-12.814 12.665-15.553 16.668-.236.345-.239 1.322.171 1.242 1.343-.259 2.474-1.193 3.599-1.971 9.831-6.787 18.832-15.073 27.83-22.88 6.59-5.718 14.586-12.748 21.145-18.66 2.016-1.817 4.043-3.624 5.999-5.506 1.328-1.278-2.985 2.17-4.371 3.385-15.66 13.73-30.476 28.387-46.018 42.247-3.296 2.94-15.168 13.457-20.095 16.625-.646.415-2.382 1.146-2.271.386.256-1.761 1.757-3.112 2.871-4.499 2.459-3.066 5.131-5.959 7.819-8.827 20.051-21.388 42.903-40.478 66.649-57.63 3.136-2.264 6.59-4.654 2.357-.514-10.886 10.647-22.222 20.856-33.164 31.45-12.27 11.88-18.496 18.099-30.7 29.993-4.496 4.382-8.965 8.791-13.518 13.112-2.996 2.842-5.976 5.708-9.127 8.376-1.143.968-3.83 4.001-3.728 2.507.151-2.196 2.487-3.643 3.921-5.313 3.242-3.778 6.581-7.48 10.09-11.012 19.326-19.45 40.411-37.087 62.665-53.088 20.598-14.811 34.797-23.619 56.494-36.42 9.522-5.618 38.56-21.618 29.179-15.768-18.224 11.364-10.137 5.672-31.879 19.753-27.396 17.743-53.919 36.687-80.253 55.958-14.396 10.536-38.532 28.681-53.687 39.12-6.114 4.212-12.175 8.552-18.682 12.126-2.462 1.353-5.405 3.541-8.034 2.549-1.66-.626-.028-3.724.879-5.248 2.61-4.391 6.073-8.229 9.426-12.083 17.337-19.929 37.76-37.629 58.658-53.688 18.312-14.071 38.299-27.446 58.015-39.42 9.725-5.905 19.67-11.445 29.629-16.946 5.261-2.905 26.943-14.767 36.164-18.21.448-.167 1.701.167 1.349.493-2.678 2.479-5.869 4.34-8.848 6.448-20.274 14.355-40.627 28.522-60.607 43.298-30.118 22.324-59.57 45.501-90.151 67.141-1.53 1.083-11.915 8.303-15.125 9.898-4.377 2.175 6.091-7.7 9.705-10.99 39.334-35.818 81.062-69.925 126.721-97.414 14.996-9.028 36.91-20.515 53.345-27.593 5.219-2.248 10.544-4.338 16.046-5.763 1.709-.443 6.026-1.37 5.292.235-1.637 3.583-5.766 5.394-8.934 7.734C297.917 35.4 270.04 53.08 261.32 58.766c-26.498 17.28-37.925 24.834-64.399 42.847-8.577 5.836-52.312 36.01-62 42.569-8.508 5.759-16.977 11.58-25.645 17.096-3.408 2.169-23.69 15.192-31.064 16.411-1.245.205-2.95-1.446-2.678-2.678.693-3.141 2.943-5.8 5.078-8.206 15.518-17.489 36.834-30.818 56.622-42.697 45.426-27.27 94.958-47.842 145.103-64.678 5.041-1.693 10.122-3.291 15.275-4.606 1.693-.432 5.18-2.369 5.206-.621.031 2.085-3.357 2.492-5.163 3.534-3.943 2.276-8.007 4.336-12.062 6.406-46.952 23.972-94.444 47.004-141.739 70.291-13.69 6.741-39.445 19.647-54.973 26.008-4.382 1.796-8.763 3.916-13.454 4.564-1.4.193-3.564-.795-3.62-2.207-.109-2.713 1.613-5.298 3.234-7.477 8.244-11.076 28.824-29.89 37.406-37.277 34.935-30.072 72.29-57.589 112.046-80.96 21.075-12.39 35.792-19.594 57.651-28.58 5.596-2.3 11.254-4.482 17.032-6.276 1.866-.58 4.536-2.3 5.806-.814 1.07 1.252-2.365 2.347-3.792 3.17-5.434 3.134-11.102 5.846-16.711 8.655-36.731 18.4-73.798 36.085-110.332 54.888-27.15 13.974-45.255 23.728-71.555 38.091-16.827 9.19-33.603 19.795-51.138 27.701-4.496 2.027 8.504-5.02 12.94-7.177 22.372-10.877 45.511-19.796 69.52-26.394 30.789-8.461 62.489-13.334 94.307-15.596 3.327-.237 15.819-.853 20.652-.729.548.014 1.659-.202 1.607.343-.056.591-1.113.43-1.693.557-1.659.366-3.339.629-5.013.921-28.477 4.977-57.234 7.936-85.951 11.12-46.374 5.138-93.693 9.161-138.89 21.359-4.322 1.166-8.656 2.352-12.833 3.963-1.783.687-3.872 1.313-4.949 2.892-.472.693.91 1.678 1.735 1.821 3.612.626 7.326.447 10.996.386 14.99-.252 33.845-1.951 48.241-3.278 32.725-3.017 65.318-7.098 97.97-10.776 40.196-4.528 81.063-9.476 121.601-7.798 3.357.139 12.814.382 9.877 2.013-1.715.953-3.753 1.169-5.678 1.543-6.479 1.259-20.485 3.005-26.394 3.642-39.582 4.265-79.405 5.893-119.008 10.026-14.143 1.476-29.962 3.199-44.154 5.763-3.204.579-6.444 1.121-9.513 2.207-.408.144-.718 1.153-.3 1.264 2.033.537 4.198.405 6.3.321 10.906-.434 31.245-2.826 40.533-3.942 35.12-4.218 70.172-9.074 105.233-13.754 28.12-3.753 56.196-7.5 84.109-12.425",
    },
    {
        id: 4,
        viewBox: "0 0 341 303",
        linecap: "square",
        d: "M168.347 67.148c7.201-9.22 9.901-12.73 17.702-22.441 8.521-10.605 32.448-43.368 26.214-31.28-5.41 10.486-14.178 18.88-21.652 28.016-24.997 30.553-51.2 60.063-77.959 89.082-29.236 31.707-61.84 61.205-89.329 94.455-1.094 1.323-4.574 4.396-2.86 4.284 2.492-.162 4.08-2.885 5.992-4.488 4.31-3.614 8.445-7.432 12.664-11.152a3986.204 3986.204 0 0 1 102.266-87.179c28.235-23.256 55.286-45.268 84.222-67.458a1063.436 1063.436 0 0 1 27.303-20.264c7.098-5.09 26.735-21.518 22.06-14.145-2.049 3.232-5.744 5.066-8.715 7.48-7.016 5.702-14.173 11.23-21.243 16.865-34.73 27.687-69.392 55.437-102.674 84.866-27.346 24.18-45.246 41.194-71.286 66.642-9.555 9.338-19.036 18.753-28.392 28.289-6.124 6.242-24.911 24.021-17.294 19.721 4.419-2.495 8.07-6.154 11.983-9.385 17.785-14.684 51.627-44.075 66.384-56.781 41.766-35.961 83.703-71.666 126.028-106.967 9.187-7.663 39.659-32.7 49.975-42.705 2.675-2.595 7.994-5.112 7.013-8.705-.795-2.911-6.038 1.197-8.647 2.72-10.205 5.96-19.928 12.726-29.549 19.585-35.701 25.45-67.003 50.43-100.836 78.746-36.122 30.232-76.636 62.142-107.508 98.331-7.993 9.369 18.864-15.855 27.915-24.209 46.497-42.914 93.14-85.408 141.824-125.871 15.156-12.597 30.558-24.898 45.958-37.197 9.747-7.785 19.697-15.314 29.481-23.053 3.743-2.96 8.628-4.963 11.098-9.044 1.925-3.18-6.276 3.995-9.328 6.12-20.54 14.307-33.712 24.121-54.06 40.87-68.594 56.457-133.216 119.876-188.803 189.248a238.908 238.908 0 0 0-12.46 17.001c-1.074 1.614-4.228 5.904-2.383 5.304 3.409-1.107 5.476-4.631 8.034-7.14 13.972-13.704 27.084-28.256 40.716-42.297 32.745-33.728 56.646-57.776 90.895-91.667 36.7-36.317 76.974-70.986 111.729-109.279 1.187-1.308 3.899-5.237 2.179-4.828-5.05 1.2-9.271 4.713-13.617 7.548-10.263 6.695-20.224 13.846-30.162 21.013-42.959 30.977-83.893 64.104-122.215 100.711-24.268 23.181-53.933 54.328-76.665 79.562-7.052 7.828-13.838 15.894-20.562 24.004-.791.955-15.409 19.276-2.451 4.897 49.07-54.455 96.311-109.625 148.836-160.96 23.151-22.628 47.337-44.199 70.129-67.187 3.804-3.836 11.08-6.86 10.621-12.24-.356-4.183-7.705 3.466-11.166 5.848-10.893 7.5-21.367 15.6-31.796 23.733-43.078 33.59-83.841 69.571-121.125 109.551-26.391 28.298-54.33 59.165-74.419 92.55-8.488 14.106 1.861 4.161 6.877-.408 31.716-28.89 61.462-59.534 94.095-87.518 27.108-23.246 58.374-48.272 87.423-69.362a506.204 506.204 0 0 1 28.46-19.245c10.876-6.82 22.144-12.717 5.379 1.973-18.125 15.88-65.764 51.861-79.661 62.629-46.463 36.001-93.28 71.743-136.922 111.183-69.495 62.805 141.547-123.093 217.332-178.165 5.898-4.286 24.263-16.083 18.655-11.424-35.215 29.256-72.848 55.787-108.597 84.39-32.264 25.816-58.631 47.266-88.649 75.143-10.213 9.484-20.163 19.264-29.753 29.376a238.161 238.161 0 0 0-16.613 19.517c-1.932 2.535-7.768 7.794-4.63 8.364 4.224.767 7.301-4.558 10.621-7.276 7.274-5.955 14.154-12.375 21.107-18.701 41.807-38.032 83.094-76.514 125.619-113.767 42.932-37.609 86.863-73.978 130.249-111.047 3.114-2.66 11.232-4.719 9.124-8.228-2.073-3.45-6.737 4.427-9.941 6.868a1302.42 1302.42 0 0 0-29.958 23.529C192.808 87.364 125.366 143.449 71.256 209c-4.158 5.037-14.872 20.251-8.987 17.408 5.75-2.777 10.506-7.271 15.523-11.22 13.16-10.358 48.963-40.965 59.439-49.778C199.935 112.667 264.819 62.807 328.35 11.114c60.703-49.393-131.347 85.596-192.548 134.372-26.119 20.816-52.352 43.116-77.346 65.418-5.186 4.626-10.207 9.433-15.252 14.212-1.13 1.07-4.453 4.34-3.268 3.332 4.224-3.588 8.275-7.375 12.392-11.084C118.374 157.863 184.224 97.318 256.45 45.251c7.625-5.497 15.459-10.71 23.421-15.708 3.172-1.992 8.591-8.727 9.941-5.237 1.446 3.74-5.681 5.685-8.783 8.229-14.996 12.295-40.937 31.004-55.286 41.48-39.86 29.102-79.534 58.199-117.994 89.151-11.436 9.204-22.666 18.659-33.975 28.017-6.167 5.103-12.177 10.398-18.451 15.369-2.986 2.365 5.684-5.072 8.579-7.549 72.56-62.082 148.436-120.625 228.225-173.2 58.007-38.224-112.898 81.053-167.356 124.171-27.118 21.471-46.53 37.793-71.219 60.846-27.159 25.249-16.58 18.754 0 5.252C127.183 156.113 201.36 97.71 279.873 44.163c5.47-3.73-10.958 7.434-16.341 11.288-50.739 36.334-99.552 74.85-145.772 116.828-27.129 24.638-53.913 50.211-77.142 78.678-6.105 7.482-12.377 15.056-16.613 23.732-.992 2.032-.318 7.215 1.838 6.529 7.516-2.391 13.566-8.186 19.541-13.329 24.046-20.696 87.306-84.245 104.581-101.323 21.99-21.739 43.908-43.551 65.975-65.213 22.723-22.306 89.915-90.095 68.835-66.234-9.418 10.661-19.899 20.337-29.821 30.533-7.105 7.3-85.272 86.534-97.636 103.226-1.896 2.56 6.665-.531 9.26-2.38 10.968-7.817 87.797-71.71 95.389-77.862 57.648-46.718 14.967-11.433 54.945-42.977 2.654-2.094 11.056-5.76 7.762-6.528-3.742-.872-6.611 3.918-9.804 6.052-9.02 6.028-17.977 12.154-26.826 18.428-86.217 61.132-169.876 125.6-242.387 202.85-10.103 10.763-39.903 42.377-27.099 35.021 6.333-3.638 11.306-9.265 16.613-14.28 11.483-10.853 65.995-65.904 72.989-72.762 50.644-49.664 102.657-97.666 156.938-143.348 10.596-8.918 21.469-17.501 32.205-26.249 10.526-8.576 12.712-10.088-20.153 14.552-36.469 27.343-78.315 58.942-113.296 87.451-19.162 15.617-38.069 31.559-56.579 47.941-.52.46-50.575 44.809-58.555 58.346-8.301 14.084 26.91-18.697 39.354-29.309 43.207-36.844 85.38-74.863 128.751-111.523 12.751-10.778 39.41-32.95 54.197-45.017 11.953-9.755-23.645 19.825-35.541 29.648-34.212 28.253-68.453 56.48-100.904 86.771a1086.716 1086.716 0 0 0-32 31.145c-8.16 8.269-16.213 16.662-23.83 25.432-3.092 3.56-7.438 6.85-8.239 11.493-.44 2.548 4.853-1.991 6.877-3.604 8.371-6.674 16.195-14.007 24.17-21.149 41.525-37.186 82.552-74.888 124.394-111.727 1.862-1.64 46.98-40.922 54.605-48.145 1.997-1.892 6.697-3.843 5.379-6.257-1.235-2.26-4.835 1.885-7.013 3.265-7.718 4.89-15.164 10.201-22.605 15.504-68.066 48.513-137.078 100.47-194.454 161.572-2.96 3.152-7.554 6.025-7.83 10.337-.178 2.793 5.167-2.282 7.422-3.944 7.74-5.706 15.034-11.991 22.468-18.089 34.043-27.923 67.667-56.105 103.219-82.146 15.653-11.466 46.29-32.864 64.001-44.065 2.976-1.883 9.863-8.442 9.328-4.965-.661 4.289-6.478 5.793-9.873 8.501-9.567 7.631-19.367 14.966-29.005 22.508-30.926 24.203-50.016 39.081-80.273 64.738-11.942 10.126-23.759 20.403-35.337 30.941-1.999 1.819-29.2 26.991-34.18 34.817-4.037 6.346 13.038-7.665 18.792-12.512 34.568-29.119 67.817-59.805 102.198-89.151 32.709-27.919 66.862-54.465 98.657-83.438 3.451-3.145 8.06-5.752 9.668-10.132.799-2.176-4.66.82-6.672 1.972-8.623 4.961-16.944 10.611-25.192 16.252-30.738 21.019-55.294 39.441-84.7 63.174-16.087 12.984-31.957 26.246-47.524 39.849-4.947 4.323-48.442 43.297-57.737 55.353-7.082 9.186 19.978-11.922 29.141-19.04 45.888-35.646 91.4-71.776 137.33-107.375 10.706-8.298 21.529-16.45 32.069-24.957 2.722-2.198 11.186-6.9 7.693-7.14-4.496-.31-7.919 4.331-11.642 6.868-22.565 15.377-48.904 35.69-69.448 52.498a1735.27 1735.27 0 0 0-46.571 39.509c-6.373 5.599-51.14 44.046-60.257 59.569-10.806 18.401 41.037-12.04 60.937-19.788",
    },
];

const DESKTOP_MIN_WIDTH = 1025;
/** Smoothing factor per 60fps frame matching GSAP ScrollTrigger `scrub: 0.1`. */
const SCRUB_EASE = 0.14;
/** Inertia decay per 60fps frame for mobile/tablet horizontal drag. */
const DRAG_FRICTION = 0.92;
/** Pointer movement threshold (px) before a tap is treated as a drag. */
const DRAG_CLICK_THRESHOLD = 6;

const clamp = (value: number, min: number, max: number) =>
    Math.min(max, Math.max(min, value));

const IIA_CSS = `
.iia-root {
  --iia-white: #ffffff;
  --iia-black: #000000;
  --iia-orange: #ff6a41;
  --iia-orange-badge: #e55129;
  --iia-gray: #a6a6a6;
  --iia-bp-2xl: 2024;
  --iia-bp-xl: 1440;
  --iia-bp-lg: 1280;
  --iia-bp-md: 1024;
  --iia-bp-sm: 768;
  --iia-bp-xs: 393;
  --iia-vw: 100vw;
  position: relative;
  width: 100%;
  background-color: var(--iia-black);
  color: var(--iia-black);
  font-family: var(--iia-font, var(--font-sans, "Neue Montreal", Arial, sans-serif));
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  text-rendering: geometricPrecision;
  line-height: 1;
}

.iia-root *,
.iia-root *::before,
.iia-root *::after {
  box-sizing: border-box;
}

.iia-root a {
  text-decoration: none;
  color: inherit;
}

.iia-stage {
  position: sticky;
  top: 0;
  width: 100%;
  height: 100svh;
  min-height: 100svh;
  overflow: hidden;
  display: flex;
  align-items: center;
  background-color: var(--iia-black);
}

@media (max-width: 1024px) {
  .iia-stage {
    position: relative;
    top: auto;
    height: auto;
    min-height: 100dvh;
    align-items: flex-start;
    padding-top: calc(44 / var(--iia-bp-sm) * var(--iia-vw));
  }
}

@media (max-width: 767px) {
  .iia-stage {
    padding-top: calc(44 / var(--iia-bp-xs) * var(--iia-vw));
  }
}

/* Layer 0: Full-bleed crossfading background stack */
.iia-bg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  overflow: hidden;
  will-change: transform;
  z-index: 0;
}

.iia-bg-img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  display: block;
  object-fit: cover;
  opacity: 0;
  transition: opacity 0.55s ease;
  will-change: opacity, transform;
  user-select: none;
  pointer-events: none;
}

.iia-bg-img[data-base="true"] {
  opacity: 1 !important;
}

@media (max-width: 1024px) {
  .iia-bg-img:not([data-base="true"]) {
    display: none;
  }
}

/* Layer 1: Top-left screen-blended grain texture */
.iia-texture {
  position: absolute;
  top: 0;
  left: 0;
  width: calc(337 / var(--iia-bp-2xl) * var(--iia-vw));
  height: calc(402 / var(--iia-bp-2xl) * var(--iia-vw));
  display: block;
  object-fit: cover;
  mix-blend-mode: screen;
  pointer-events: none;
  user-select: none;
  z-index: 1;
}

@media (max-width: 1024px) {
  .iia-texture {
    display: none;
  }
}

/* Layer 2: Architectural vertical guide lines */
.iia-lines {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  transform: translateZ(0);
  z-index: 1;
}

.iia-line-guide {
  position: absolute;
  top: 0;
  display: block;
  width: 1px;
  height: 100%;
  background-color: var(--iia-white);
  opacity: 0.2;
  transform: translateX(-50%);
}

.iia-line-guide:nth-child(1) {
  left: calc(337 / var(--iia-bp-2xl) * var(--iia-vw));
}

.iia-line-guide:nth-child(2) {
  left: calc(1012 / var(--iia-bp-2xl) * var(--iia-vw));
}

.iia-line-guide:nth-child(3) {
  right: calc(337 / var(--iia-bp-2xl) * var(--iia-vw));
}

@media (max-width: 1024px) {
  .iia-lines {
    display: flex;
    justify-content: space-between;
    padding: 0 calc(16 / var(--iia-bp-sm) * var(--iia-vw));
  }

  .iia-line-guide {
    position: static;
    transform: none;
  }
}

@media (max-width: 767px) {
  .iia-lines {
    padding: 0 calc(16 / var(--iia-bp-xs) * var(--iia-vw));
  }
}

/* Layer 3: Content + horizontal track */
.iia-content {
  position: relative;
  width: 100%;
  z-index: 2;
}

.iia-text-mobile {
  display: none;
}

@media (max-width: 1024px) {
  .iia-text-mobile {
    display: block;
    position: relative;
    color: var(--iia-white);
    font-size: calc(22 / var(--iia-bp-sm) * var(--iia-vw));
    font-weight: 650;
    letter-spacing: -0.01em;
    line-height: 110%;
    margin-bottom: 10vh;
    max-width: calc(450 / var(--iia-bp-sm) * var(--iia-vw));
    width: 85%;
    padding: 0 calc(25 / var(--iia-bp-sm) * var(--iia-vw));
  }
}

@media (max-width: 767px) {
  .iia-text-mobile {
    font-size: calc(22 / var(--iia-bp-xs) * var(--iia-vw));
    max-width: calc(350 / var(--iia-bp-xs) * var(--iia-vw));
    padding: 0 calc(25 / var(--iia-bp-xs) * var(--iia-vw));
  }
}

.iia-list {
  display: flex;
  overflow: hidden;
  width: 100%;
}

@media (max-width: 1024px) {
  .iia-list {
    padding-bottom: 20vh;
    touch-action: pan-y;
    cursor: grab;
    user-select: none;
  }

  .iia-list[data-dragging="true"] {
    cursor: grabbing;
  }
}

.iia-track {
  position: relative;
  display: inline-flex;
  flex-wrap: nowrap;
  align-items: stretch;
  gap: calc(800 / var(--iia-bp-2xl) * var(--iia-vw));
  padding-left: calc(169 / var(--iia-bp-2xl) * var(--iia-vw));
  will-change: transform;
}

@media (max-width: 1024px) {
  .iia-track {
    gap: calc(240 / var(--iia-bp-sm) * var(--iia-vw));
    padding-left: calc(113 / var(--iia-bp-sm) * var(--iia-vw));
    padding-right: calc(113 / var(--iia-bp-sm) * var(--iia-vw));
    z-index: 10;
  }
}

@media (max-width: 767px) {
  .iia-track {
    gap: calc(40 / var(--iia-bp-xs) * var(--iia-vw));
    padding-left: calc(25 / var(--iia-bp-xs) * var(--iia-vw));
    padding-right: calc(25 / var(--iia-bp-xs) * var(--iia-vw));
  }
}

.iia-text {
  flex: none;
  color: var(--iia-white);
  font-size: calc(30 / var(--iia-bp-2xl) * var(--iia-vw));
  font-weight: 650;
  letter-spacing: -0.01em;
  line-height: 110%;
  width: calc(523 / var(--iia-bp-2xl) * var(--iia-vw));
}

@media (max-width: 1024px) {
  .iia-text {
    display: none;
  }
}

/* Hand-drawn chalk SVGs placed along the horizontal track */
.iia-draw {
  position: absolute;
  display: block;
  color: var(--iia-white);
  pointer-events: none;
  will-change: transform;
  z-index: 0;
}

.iia-draw svg {
  display: block;
  width: 100%;
  height: auto;
  will-change: transform;
}

.iia-draw--1 {
  left: calc(970 / var(--iia-bp-2xl) * var(--iia-vw));
  top: 20%;
  width: calc(455 / var(--iia-bp-2xl) * var(--iia-vw));
}

.iia-draw--2 {
  left: calc(2700 / var(--iia-bp-2xl) * var(--iia-vw));
  top: 40%;
  width: calc(455 / var(--iia-bp-2xl) * var(--iia-vw));
}

.iia-draw--3 {
  left: calc(5100 / var(--iia-bp-2xl) * var(--iia-vw));
  top: 60%;
  width: calc(455 / var(--iia-bp-2xl) * var(--iia-vw));
}

.iia-draw--4 {
  left: calc(7000 / var(--iia-bp-2xl) * var(--iia-vw));
  top: -10%;
  width: calc(455 / var(--iia-bp-2xl) * var(--iia-vw));
}

@media (max-width: 1024px) {
  .iia-draw {
    display: none;
  }
}

/* Project Card (67% photo / 33% white editorial footer) */
.iia-card {
  position: relative;
  z-index: 2;
  flex: none;
  display: flex;
  flex-direction: column;
  width: calc(590 / var(--iia-bp-2xl) * var(--iia-vw));
  height: min(62svh, 72vw);
  min-height: 62svh;
  max-height: 72vw;
  color: var(--iia-black);
  mix-blend-mode: normal;
  outline: none;
}

.iia-card:focus-visible {
  outline: 2px solid var(--iia-orange);
  outline-offset: 4px;
}

@media (max-width: 1024px) {
  .iia-card {
    height: auto;
    min-height: 40svh;
    max-height: none;
    width: calc(328 / var(--iia-bp-sm) * var(--iia-vw));
  }
}

@media (max-width: 767px) {
  .iia-card {
    width: calc(300 / var(--iia-bp-xs) * var(--iia-vw));
  }
}

.iia-card-image {
  display: block;
  width: 100%;
  height: 67%;
  flex: 0 0 67%;
  overflow: hidden;
  background-color: #141414;
}

@media (max-width: 1024px) {
  .iia-card-image {
    aspect-ratio: 322 / 311;
    height: auto;
    flex: none;
  }
}

.iia-card-image img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transform-origin: center;
  transition: transform 1.2s ease-in-out;
  will-change: transform;
  user-select: none;
  -webkit-user-drag: none;
}

.iia-card-content {
  width: 100%;
  height: 33%;
  flex: 1 0 33%;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  background-color: var(--iia-white);
  padding: calc(16 / var(--iia-bp-2xl) * var(--iia-vw))
    calc(20 / var(--iia-bp-2xl) * var(--iia-vw));
  transition: background-color 0.3s ease-in-out;
  overflow: hidden;
}

@media (max-width: 1024px) {
  .iia-card-content {
    flex: none;
    height: calc(196 / var(--iia-bp-sm) * var(--iia-vw));
    padding: calc(10 / var(--iia-bp-sm) * var(--iia-vw))
      calc(8 / var(--iia-bp-sm) * var(--iia-vw));
  }
}

@media (max-width: 767px) {
  .iia-card-content {
    height: calc(166 / var(--iia-bp-xs) * var(--iia-vw));
    padding: calc(10 / var(--iia-bp-xs) * var(--iia-vw))
      calc(8 / var(--iia-bp-xs) * var(--iia-vw));
  }
}

.iia-card-top {
  width: 90%;
}

.iia-card-title {
  font-size: calc(30 / var(--iia-bp-2xl) * var(--iia-vw));
  font-weight: 600;
  letter-spacing: -0.01em;
  line-height: 110%;
  text-transform: uppercase;
  transition: color 0.3s ease-in-out;
}

@media (max-width: 2023px) {
  .iia-card-title {
    font-size: calc(32 / var(--iia-bp-2xl) * var(--iia-vw));
  }
}

@media (max-width: 1439px) {
  .iia-card-title {
    font-size: calc(24 / var(--iia-bp-xl) * var(--iia-vw));
  }
}

@media (max-width: 1279px) {
  .iia-card-title {
    font-size: calc(28 / var(--iia-bp-lg) * var(--iia-vw));
  }
}

@media (max-width: 1024px) {
  .iia-card-title {
    font-size: calc(28 / var(--iia-bp-sm) * var(--iia-vw));
  }
}

@media (max-width: 767px) {
  .iia-card-title {
    font-size: calc(28 / var(--iia-bp-xs) * var(--iia-vw));
  }
}

.iia-card-impact {
  position: relative;
  color: var(--iia-gray);
  font-size: calc(16 / var(--iia-bp-2xl) * var(--iia-vw));
  font-weight: 600;
  line-height: 120%;
  margin-top: calc(8 / var(--iia-bp-2xl) * var(--iia-vw));
  transition: color 0.3s ease-in-out;
}

@media (max-width: 1439px) {
  .iia-card-impact {
    font-size: calc(14 / var(--iia-bp-xl) * var(--iia-vw));
  }
}

@media (max-width: 1279px) {
  .iia-card-impact {
    font-size: calc(13 / var(--iia-bp-lg) * var(--iia-vw));
  }
}

@media (max-width: 1024px) {
  .iia-card-impact {
    display: none;
    font-size: calc(16 / var(--iia-bp-sm) * var(--iia-vw));
    margin-top: calc(4 / var(--iia-bp-sm) * var(--iia-vw));
  }
}

@media (max-width: 767px) {
  .iia-card-impact {
    font-size: calc(16 / var(--iia-bp-xs) * var(--iia-vw));
    margin-top: calc(4 / var(--iia-bp-xs) * var(--iia-vw));
  }
}

.iia-measure {
  position: absolute;
  inset: 0;
  visibility: hidden;
  pointer-events: none;
}

.iia-split-line {
  display: block;
  opacity: 0;
  transform: translateY(50%);
  will-change: transform, opacity;
  /* On mouse-out: fade out cleanly first, then snap Y back to 50% once invisible */
  transition:
    opacity 0.4s ease,
    transform 0s linear 0.4s;
}

.iia-card-scope {
  color: var(--iia-black);
  font-size: calc(16 / var(--iia-bp-2xl) * var(--iia-vw));
  font-weight: 600;
  line-height: 120%;
  transition: color 0.3s ease-in-out;
}

@media (max-width: 2023px) {
  .iia-card-scope {
    font-size: calc(20 / var(--iia-bp-2xl) * var(--iia-vw));
  }
}

@media (max-width: 1439px) {
  .iia-card-scope {
    font-size: calc(14 / var(--iia-bp-xl) * var(--iia-vw));
  }
}

@media (max-width: 1279px) {
  .iia-card-scope {
    font-size: calc(14 / var(--iia-bp-lg) * var(--iia-vw));
  }
}

@media (max-width: 1024px) {
  .iia-card-scope {
    font-size: calc(16 / var(--iia-bp-sm) * var(--iia-vw));
  }
}

@media (max-width: 767px) {
  .iia-card-scope {
    font-size: calc(16 / var(--iia-bp-xs) * var(--iia-vw));
  }
}

.iia-card-location,
.iia-card-year {
  color: var(--iia-black);
  font-size: calc(16 / var(--iia-bp-2xl) * var(--iia-vw));
  font-weight: 400;
  line-height: 120%;
  transition: color 0.3s ease-in-out;
}

@media (max-width: 2023px) {
  .iia-card-location,
  .iia-card-year {
    font-size: calc(20 / var(--iia-bp-2xl) * var(--iia-vw));
  }
}

@media (max-width: 1439px) {
  .iia-card-location,
  .iia-card-year {
    font-size: calc(14 / var(--iia-bp-xl) * var(--iia-vw));
  }
}

@media (max-width: 1279px) {
  .iia-card-location,
  .iia-card-year {
    font-size: calc(14 / var(--iia-bp-lg) * var(--iia-vw));
  }
}

@media (max-width: 1024px) {
  .iia-card-location,
  .iia-card-year {
    font-size: calc(16 / var(--iia-bp-sm) * var(--iia-vw));
  }
}

@media (max-width: 767px) {
  .iia-card-location,
  .iia-card-year {
    font-size: calc(16 / var(--iia-bp-xs) * var(--iia-vw));
  }
}

/* Coming soon card keeps impact lines visible */
@media (max-width: 1024px) {
  .iia-card[data-coming-soon="true"] .iia-card-impact {
    display: block;
  }
}

.iia-card[data-coming-soon="true"] .iia-split-line {
  opacity: 1 !important;
  transform: translateY(0) !important;
}

/* Hover / focus editorial flip on fine-pointer devices */
@media (pointer: fine) {
  .iia-card:hover,
  .iia-card:focus-visible {
    color: var(--iia-white);
  }

  .iia-card:hover .iia-card-image img,
  .iia-card:focus-visible .iia-card-image img {
    transform: scale(1.2);
  }

  .iia-card:hover .iia-card-content,
  .iia-card:focus-visible .iia-card-content {
    background-color: var(--iia-orange);
  }

  .iia-card:hover .iia-card-impact,
  .iia-card:hover .iia-card-scope,
  .iia-card:hover .iia-card-location,
  .iia-card:hover .iia-card-year,
  .iia-card:focus-visible .iia-card-impact,
  .iia-card:focus-visible .iia-card-scope,
  .iia-card:focus-visible .iia-card-location,
  .iia-card:focus-visible .iia-card-year {
    color: var(--iia-white);
  }

  .iia-card:hover .iia-split-line,
  .iia-card:focus-visible .iia-split-line {
    opacity: 1;
    transform: translateY(0);
    transition:
      opacity 0.4s cubic-bezier(0.22, 1, 0.36, 1) var(--iia-stagger, 0ms),
      transform 0.4s cubic-bezier(0.22, 1, 0.36, 1) var(--iia-stagger, 0ms);
  }
}

/* Layer 4: Desktop Vertical Orange CTA Sidebar */
.iia-vbtn-desktop {
  position: absolute;
  top: 0;
  right: 0;
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  transform-origin: center right;
  transform: scaleX(0);
  pointer-events: none;
  transition: transform 0.4s cubic-bezier(0.22, 1, 0.36, 1);
  will-change: transform;
}

.iia-vbtn-desktop[data-visible="true"] {
  transform: scaleX(1);
  pointer-events: auto;
}

.iia-vbtn-desktop .iia-vbtn-link {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100dvh;
  width: calc(98 / var(--iia-bp-2xl) * var(--iia-vw));
  background-color: var(--iia-orange);
  transition: width 0.3s ease-in-out;
  z-index: 10;
}

.iia-vbtn-desktop .iia-vbtn-inner {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: calc(40 / var(--iia-bp-2xl) * var(--iia-vw));
  font-size: calc(14 / var(--iia-bp-2xl) * var(--iia-vw));
  font-weight: 600;
  letter-spacing: -0.01em;
  line-height: 100%;
  text-transform: uppercase;
  white-space: nowrap;
  color: var(--iia-orange-badge);
  transform: rotate(-90deg);
  opacity: 0;
  transition: opacity 0.6s cubic-bezier(0.22, 1, 0.36, 1);
  will-change: transform, opacity;
}

.iia-vbtn-desktop[data-visible="true"] .iia-vbtn-inner {
  opacity: 1;
  transition-delay: 0.12s;
}

.iia-vbtn-inner span {
  color: var(--iia-white);
}

.iia-vbtn-desktop .iia-vbtn-inner svg {
  width: calc(35 / var(--iia-bp-2xl) * var(--iia-vw));
  height: auto;
  flex: none;
  transition: transform 0.4s ease-in-out;
  will-change: transform;
}

@media (max-width: 1439px) {
  .iia-vbtn-desktop .iia-vbtn-inner {
    font-size: calc(12 / var(--iia-bp-xl) * var(--iia-vw));
  }
}

@media (max-width: 1279px) {
  .iia-vbtn-desktop .iia-vbtn-inner {
    font-size: calc(12 / var(--iia-bp-lg) * var(--iia-vw));
  }
}

@media (pointer: fine) {
  .iia-vbtn-desktop .iia-vbtn-link:hover,
  .iia-vbtn-desktop .iia-vbtn-link:focus-visible {
    width: calc(115 / var(--iia-bp-2xl) * var(--iia-vw));
  }

  .iia-vbtn-desktop .iia-vbtn-link:hover .iia-vbtn-inner svg,
  .iia-vbtn-desktop .iia-vbtn-link:focus-visible .iia-vbtn-inner svg {
    transform: rotate(180deg);
  }
}

@media (max-width: 1024px) {
  .iia-vbtn-desktop {
    display: none;
  }
}

/* Mobile / Tablet Floating Orange Pill CTA */
.iia-vbtn-mobile {
  display: none;
}

@media (max-width: 1024px) {
  .iia-vbtn-mobile {
    position: fixed;
    left: 0;
    bottom: 10vh;
    width: 100%;
    z-index: 900;
    display: flex;
    align-items: center;
    justify-content: center;
    opacity: 0;
    visibility: hidden;
    pointer-events: none;
    transition:
      opacity 0.6s cubic-bezier(0.22, 1, 0.36, 1),
      visibility 0.6s cubic-bezier(0.22, 1, 0.36, 1);
  }

  .iia-vbtn-mobile[data-visible="true"] {
    opacity: 1;
    visibility: visible;
  }

  .iia-vbtn-mobile .iia-vbtn-link {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border-radius: 9999em;
    background-color: var(--iia-orange);
    pointer-events: auto;
  }

  .iia-vbtn-mobile .iia-vbtn-inner {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: calc(10 / var(--iia-bp-sm) * var(--iia-vw));
    padding: calc(10 / var(--iia-bp-sm) * var(--iia-vw))
      calc(20 / var(--iia-bp-sm) * var(--iia-vw))
      calc(10 / var(--iia-bp-sm) * var(--iia-vw))
      calc(10 / var(--iia-bp-sm) * var(--iia-vw));
    font-size: calc(12 / var(--iia-bp-sm) * var(--iia-vw));
    font-weight: 600;
    letter-spacing: -0.01em;
    line-height: 100%;
    text-transform: uppercase;
    white-space: nowrap;
    color: var(--iia-orange-badge);
  }

  .iia-vbtn-mobile .iia-vbtn-inner svg {
    width: calc(22.5 / var(--iia-bp-sm) * var(--iia-vw));
    height: auto;
    flex: none;
  }
}

@media (max-width: 767px) {
  .iia-vbtn-mobile .iia-vbtn-inner {
    gap: calc(10 / var(--iia-bp-xs) * var(--iia-vw));
    padding: calc(10 / var(--iia-bp-xs) * var(--iia-vw))
      calc(20 / var(--iia-bp-xs) * var(--iia-vw))
      calc(10 / var(--iia-bp-xs) * var(--iia-vw))
      calc(10 / var(--iia-bp-xs) * var(--iia-vw));
    font-size: calc(12 / var(--iia-bp-xs) * var(--iia-vw));
  }

  .iia-vbtn-mobile .iia-vbtn-inner svg {
    width: calc(22.5 / var(--iia-bp-xs) * var(--iia-vw));
  }
}

@media (prefers-reduced-motion: reduce) {
  .iia-bg-img,
  .iia-card-image img,
  .iia-card-content,
  .iia-card-title,
  .iia-card-impact,
  .iia-card-scope,
  .iia-card-location,
  .iia-card-year,
  .iia-split-line,
  .iia-vbtn-desktop,
  .iia-vbtn-desktop .iia-vbtn-link,
  .iia-vbtn-desktop .iia-vbtn-inner,
  .iia-vbtn-desktop .iia-vbtn-inner svg,
  .iia-vbtn-mobile {
    transition-duration: 0.01ms !important;
    transition-delay: 0ms !important;
  }
}
`;

function PlusCircleIcon() {
    return (
        <svg viewBox="0 0 36 35" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <rect x="0.900391" y="0.25" width="34.5" height="34.5" rx="17.25" fill="currentColor" />
            <path
                d="M18.1504 12.25V22.75M12.9004 17.5H23.4004"
                stroke="white"
                strokeWidth="2"
                strokeLinecap="square"
            />
        </svg>
    );
}

/**
 * Zero-dependency visual line splitter (replaces Club GSAP SplitText).
 * Measures each word's `offsetTop` in a hidden clone that shares the exact
 * font metrics and container width, grouping words into rendered visual lines.
 */
function SplitImpactText({ text }: { text: string }) {
    const containerRef = React.useRef<HTMLDivElement>(null);
    const measureRef = React.useRef<HTMLDivElement>(null);
    const [lines, setLines] = React.useState<string[]>(() => [text]);

    const words = React.useMemo(() => {
        const trimmed = text.trim();
        return trimmed ? trimmed.split(/\s+/) : [];
    }, [text]);

    React.useLayoutEffect(() => {
        const container = containerRef.current;
        const measure = measureRef.current;
        if (!container || !measure || words.length === 0) return;

        const computeLines = () => {
            const spans = measure.querySelectorAll<HTMLSpanElement>("[data-iia-word]");
            if (spans.length === 0) return;

            const grouped: string[] = [];
            let currentTop = spans[0].offsetTop;
            let currentLine: string[] = [];

            spans.forEach((span) => {
                const top = span.offsetTop;
                if (Math.abs(top - currentTop) > 2 && currentLine.length > 0) {
                    grouped.push(currentLine.join(" "));
                    currentLine = [span.textContent ?? ""];
                    currentTop = top;
                } else {
                    currentLine.push(span.textContent ?? "");
                }
            });

            if (currentLine.length > 0) {
                grouped.push(currentLine.join(" "));
            }

            if (grouped.length > 0) {
                setLines((prev) =>
                    prev.length === grouped.length &&
                    prev.every((line, i) => line === grouped[i])
                        ? prev
                        : grouped,
                );
            }
        };

        computeLines();

        const ro = new ResizeObserver(computeLines);
        ro.observe(container);

        let alive = true;
        const onFonts = () => {
            if (alive) computeLines();
        };
        if (document.fonts?.ready) {
            document.fonts.ready.then(onFonts);
        }
        document.fonts?.addEventListener?.("loadingdone", onFonts);

        return () => {
            alive = false;
            ro.disconnect();
            document.fonts?.removeEventListener?.("loadingdone", onFonts);
        };
    }, [words]);

    return (
        <div ref={containerRef} className="iia-card-impact">
            <div ref={measureRef} className="iia-measure" aria-hidden="true">
                {words.map((word, idx) => (
                    <React.Fragment key={idx}>
                        <span data-iia-word="" style={{ display: "inline-block" }}>
                            {word}
                        </span>
                        {idx < words.length - 1 ? " " : null}
                    </React.Fragment>
                ))}
            </div>
            {lines.map((line, idx) => (
                <span
                    key={`${idx}-${line.slice(0, 12)}`}
                    className="iia-split-line"
                    style={{ "--iia-stagger": `${idx * 50}ms` } as React.CSSProperties}
                >
                    {line}
                </span>
            ))}
        </div>
    );
}

interface CardProps {
    project: ImpactInActionProject;
    cardRef: (node: HTMLElement | null) => void;
    wasDraggedRef: React.RefObject<boolean>;
    onProjectClick?: (
        project: ImpactInActionProject,
        event: React.MouseEvent<HTMLAnchorElement>,
    ) => void;
}

function ImpactProjectCard({
    project,
    cardRef,
    wasDraggedRef,
    onProjectClick,
}: CardProps) {
    const isLink = !project.comingSoon && Boolean(project.href || onProjectClick);

    const inner = (
        <>
            <div className="iia-card-image">
                <img src={project.image} alt={project.title} loading="eager" draggable={false} />
            </div>
            <div className="iia-card-content">
                <div className="iia-card-top">
                    <div className="iia-card-title">{project.title}</div>
                    <SplitImpactText text={project.impact} />
                </div>
                <div className="iia-card-bottom">
                    <div className="iia-card-scope">{project.scope}</div>
                    <div className="iia-card-location">
                        <span>{project.city}</span>
                        {project.country ? <span>, {project.country}</span> : null}
                    </div>
                    <div className="iia-card-year">{project.year}</div>
                </div>
            </div>
        </>
    );

    if (!isLink) {
        return (
            <div
                ref={cardRef}
                className="iia-card"
                data-coming-soon={project.comingSoon ? "true" : undefined}
            >
                {inner}
            </div>
        );
    }

    return (
        <a
            ref={cardRef}
            href={project.href ?? "#"}
            className="iia-card"
            draggable={false}
            onClick={(event) => {
                if (wasDraggedRef.current) {
                    event.preventDefault();
                    return;
                }
                if (onProjectClick) {
                    onProjectClick(project, event);
                } else if (!project.href) {
                    event.preventDefault();
                }
            }}
        >
            {inner}
        </a>
    );
}

export function ImpactInAction({
    id = "impact-in-action",
    introText = DEFAULT_INTRO_TEXT,
    projects = DEFAULT_PROJECTS,
    defaultBackground = DEFAULT_BACKGROUND_URL,
    textureImage = DEFAULT_TEXTURE_URL,
    ctaLabel = "All initiatives",
    ctaHref = "https://www.icebergdoc.org/impact-in-action",
    onCtaClick,
    onProjectClick,
    showScribbles = true,
    showVerticalLines = true,
    fontFamily,
    className,
}: ImpactInActionProps) {
    const rootRef = React.useRef<HTMLElement>(null);
    const bgContainerRef = React.useRef<HTMLDivElement>(null);
    const bgImgRefs = React.useRef<(HTMLImageElement | null)[]>([]);
    const listRef = React.useRef<HTMLDivElement>(null);
    const trackRef = React.useRef<HTMLDivElement>(null);
    const cardRefs = React.useRef<(HTMLElement | null)[]>([]);
    const drawRefs = React.useRef<(HTMLDivElement | null)[]>([]);
    const drawSvgRefs = React.useRef<(SVGSVGElement | null)[]>([]);
    const drawPathRefs = React.useRef<(SVGPathElement | null)[]>([]);
    const desktopCtaRef = React.useRef<HTMLDivElement>(null);
    const desktopCtaLinkRef = React.useRef<HTMLAnchorElement>(null);
    const mobileCtaRef = React.useRef<HTMLDivElement>(null);

    const [isDesktop, setIsDesktop] = React.useState(true);
    const [reducedMotion, setReducedMotion] = React.useState(false);
    const [runwayScrollPx, setRunwayScrollPx] = React.useState(0);
    const [isDragging, setIsDragging] = React.useState(false);

    // Refs used inside high-frequency rAF / pointer handlers (zero React re-renders)
    const scrollDistanceRef = React.useRef(0);
    const currentXRef = React.useRef(0);
    const dragXRef = React.useRef(0);
    const dragVelocityRef = React.useRef(0);
    const dragPointerRef = React.useRef<{
        active: boolean;
        pointerId: number;
        startX: number;
        lastX: number;
        lastTime: number;
        moved: boolean;
    }>({
        active: false,
        pointerId: -1,
        startX: 0,
        lastX: 0,
        lastTime: 0,
        moved: false,
    });
    const wasDraggedRef = React.useRef(false);

    // 1. Track viewport breakpoint, --iia-vw (real clientWidth), and reduced-motion preference
    React.useEffect(() => {
        const mqMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
        const syncMotion = () => setReducedMotion(mqMotion.matches);
        syncMotion();
        mqMotion.addEventListener("change", syncMotion);

        const syncViewport = () => {
            const clientWidth = document.documentElement.clientWidth || window.innerWidth;
            if (rootRef.current) {
                rootRef.current.style.setProperty("--iia-vw", `${clientWidth}px`);
            }
            setIsDesktop(window.innerWidth >= DESKTOP_MIN_WIDTH);
        };

        syncViewport();
        window.addEventListener("resize", syncViewport, { passive: true });

        return () => {
            mqMotion.removeEventListener("change", syncMotion);
            window.removeEventListener("resize", syncViewport);
        };
    }, []);

    // 2. Measure desktop horizontal travel distance (exact Iceberg formula):
    //    trackWidth - window.innerWidth + verticalButtonWidth + (800 / 2024) * window.innerWidth
    React.useLayoutEffect(() => {
        if (!isDesktop) {
            scrollDistanceRef.current = 0;
            setRunwayScrollPx(0);
            return;
        }

        const track = trackRef.current;
        if (!track) return;

        const measure = () => {
            const vw = window.innerWidth;
            const ctaWidth = desktopCtaLinkRef.current?.offsetWidth ?? (98 / 2024) * vw;
            const rawDistance =
                track.offsetWidth - vw + ctaWidth + (800 / 2024) * vw;
            const distance = Math.max(0, Math.round(rawDistance));
            scrollDistanceRef.current = distance;
            setRunwayScrollPx((prev) => (prev === distance ? prev : distance));
        };

        measure();
        const ro = new ResizeObserver(measure);
        ro.observe(track);
        if (desktopCtaLinkRef.current) ro.observe(desktopCtaLinkRef.current);
        window.addEventListener("resize", measure, { passive: true });

        return () => {
            ro.disconnect();
            window.removeEventListener("resize", measure);
        };
    }, [isDesktop, projects.length]);

    // 3. Desktop rAF choreography: horizontal track scrub, background crossfade,
    //    entry/exit vertical parallax, chalk SVG horizontal parallax, and CTA reveal
    React.useEffect(() => {
        if (!isDesktop) {
            if (bgContainerRef.current) bgContainerRef.current.style.transform = "";
            const baseBg = bgImgRefs.current[0];
            if (baseBg) baseBg.style.transform = "";
            return;
        }

        let frame = 0;

        const tick = () => {
            frame = requestAnimationFrame(tick);

            const root = rootRef.current;
            const track = trackRef.current;
            if (!root || !track) return;

            const rect = root.getBoundingClientRect();
            const vw = window.innerWidth;
            const vh = window.innerHeight;
            const maxScroll = scrollDistanceRef.current;

            // Progress through the pinned runway [0..maxScroll]
            const targetX = clamp(-rect.top, 0, maxScroll);
            const diff = targetX - currentXRef.current;
            if (reducedMotion || Math.abs(diff) < 0.08) {
                currentXRef.current = targetX;
            } else {
                currentXRef.current += diff * SCRUB_EASE;
            }

            const currentX = currentXRef.current;
            track.style.transform = `translate3d(${-currentX}px, 0, 0)`;

            // Full-bleed background crossfade as each project card crosses 55% from left
            const triggerX = vw * 0.55;
            for (let i = 0; i < projects.length; i++) {
                const card = cardRefs.current[i];
                const bg = bgImgRefs.current[i + 1];
                if (!card || !bg) continue;
                const cardViewportLeft = card.offsetLeft - currentX;
                const active = cardViewportLeft <= triggerX;
                const nextOpacity = active ? "1" : "0";
                if (bg.style.opacity !== nextOpacity) {
                    bg.style.opacity = nextOpacity;
                }
            }

            // Vertical parallax on base background (entry) and bg wrapper (exit)
            if (!reducedMotion) {
                const entryProgress = clamp((vh - rect.top) / Math.max(vh, 1), 0, 1);
                const exitProgress = clamp((vh - rect.bottom) / Math.max(vh, 1), 0, 1);
                const baseBg = bgImgRefs.current[0];
                if (baseBg) {
                    baseBg.style.transform = `translate3d(0, ${(entryProgress - 1) * 50}%, 0)`;
                }
                if (bgContainerRef.current) {
                    bgContainerRef.current.style.transform = `translate3d(0, ${exitProgress * 50}%, 0)`;
                }
            } else {
                const baseBg = bgImgRefs.current[0];
                if (baseBg) baseBg.style.transform = "";
                if (bgContainerRef.current) bgContainerRef.current.style.transform = "";
            }

            // Horizontal parallax on the 4 hand-drawn chalk SVGs (`xPercent: -100 -> 0`)
            if (showScribbles) {
                for (let i = 0; i < SCRIBBLE_PATHS.length; i++) {
                    const drawBox = drawRefs.current[i];
                    const svg = drawSvgRefs.current[i];
                    if (!drawBox || !svg) continue;
                    if (reducedMotion) {
                        svg.style.transform = "";
                        continue;
                    }
                    const drawViewportLeft = drawBox.offsetLeft - currentX;
                    const drawW = drawBox.offsetWidth || 1;
                    const progress = clamp((vw - drawViewportLeft) / (vw + drawW), 0, 1);
                    svg.style.transform = `translate3d(${(progress - 1) * 100}%, 0, 0)`;
                }
            }

            // Right-edge orange vertical CTA bar slides in while section is pinned
            if (desktopCtaRef.current) {
                const isPinnedActive = rect.top <= 1 && rect.bottom >= vh - 1;
                desktopCtaRef.current.dataset.visible = isPinnedActive ? "true" : "false";
            }
        };

        frame = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(frame);
    }, [isDesktop, projects.length, reducedMotion, showScribbles]);

    // 4. Looping DrawSVG stroke animation for the 4 chalk scribbles (desktop only)
    React.useEffect(() => {
        if (!isDesktop || !showScribbles) return;

        const cleanups: (() => void)[] = [];

        drawPathRefs.current.forEach((path) => {
            if (!path) return;
            let totalLength = 0;
            try {
                totalLength = path.getTotalLength();
            } catch {
                return;
            }
            if (!totalLength) return;

            if (reducedMotion) {
                path.style.strokeDasharray = "";
                path.style.strokeDashoffset = "";
                return;
            }

            path.style.strokeDasharray = `${totalLength}`;
            path.style.strokeDashoffset = `${totalLength}`;

            let cancelled = false;
            let timer = 0;
            let anim: Animation | null = null;

            const runCycle = () => {
                if (cancelled) return;
                path.style.strokeDashoffset = `${totalLength}`;

                if (typeof path.animate === "function") {
                    anim = path.animate(
                        [
                            { strokeDashoffset: totalLength },
                            { strokeDashoffset: 0 },
                        ],
                        {
                            duration: 1000,
                            easing: "cubic-bezier(0.76, 0, 0.24, 1)",
                            fill: "forwards",
                        },
                    );
                    anim.onfinish = () => {
                        if (cancelled) return;
                        path.style.strokeDashoffset = `${totalLength}`;
                        anim?.cancel();
                        // Random 1s–2s delay matching Iceberg's `1e3 * random(2, 1)`
                        const delayMs = 1000 + Math.random() * 1000;
                        timer = window.setTimeout(runCycle, delayMs);
                    };
                } else {
                    path.style.strokeDashoffset = "0";
                }
            };

            // Slight staggered start so all 4 don't draw in lockstep
            timer = window.setTimeout(runCycle, Math.random() * 800);

            cleanups.push(() => {
                cancelled = true;
                window.clearTimeout(timer);
                anim?.cancel();
                path.style.strokeDasharray = "";
                path.style.strokeDashoffset = "";
            });
        });

        return () => {
            cleanups.forEach((fn) => fn());
        };
    }, [isDesktop, showScribbles, reducedMotion]);

    // 5. Mobile / Tablet (<= 1024px): inertia horizontal drag + floating pill visibility
    React.useEffect(() => {
        if (isDesktop) {
            if (mobileCtaRef.current) {
                mobileCtaRef.current.dataset.visible = "false";
            }
            return;
        }

        const track = trackRef.current;
        if (track) {
            dragXRef.current = 0;
            dragVelocityRef.current = 0;
            track.style.transform = "translate3d(0px, 0, 0)";
        }

        const getMinX = () => {
            const el = trackRef.current;
            if (!el) return 0;
            const padRight = parseFloat(getComputedStyle(el).paddingRight) || 0;
            return Math.min(0, -el.scrollWidth - 0.5 * padRight + window.innerWidth);
        };

        let inertiaFrame = 0;
        const stepInertia = () => {
            const el = trackRef.current;
            if (!el || dragPointerRef.current.active) {
                inertiaFrame = 0;
                return;
            }

            if (Math.abs(dragVelocityRef.current) < 0.25) {
                dragVelocityRef.current = 0;
                inertiaFrame = 0;
                return;
            }

            const minX = getMinX();
            const next = clamp(dragXRef.current + dragVelocityRef.current, minX, 0);
            if (next === minX || next === 0) {
                dragVelocityRef.current = 0;
            } else {
                dragVelocityRef.current *= DRAG_FRICTION;
            }
            dragXRef.current = next;
            el.style.transform = `translate3d(${next}px, 0, 0)`;
            inertiaFrame = requestAnimationFrame(stepInertia);
        };

        const list = listRef.current;
        const onPointerDown = (event: PointerEvent) => {
            if (event.button !== 0 && event.pointerType === "mouse") return;
            cancelAnimationFrame(inertiaFrame);
            inertiaFrame = 0;
            dragVelocityRef.current = 0;
            wasDraggedRef.current = false;
            dragPointerRef.current = {
                active: true,
                pointerId: event.pointerId,
                startX: event.clientX,
                lastX: event.clientX,
                lastTime: performance.now(),
                moved: false,
            };
            list?.setPointerCapture?.(event.pointerId);
            setIsDragging(true);
        };

        const onPointerMove = (event: PointerEvent) => {
            const st = dragPointerRef.current;
            if (!st.active || st.pointerId !== event.pointerId) return;
            const dx = event.clientX - st.lastX;
            const now = performance.now();
            const dt = Math.max(now - st.lastTime, 1);

            if (!st.moved && Math.abs(event.clientX - st.startX) > DRAG_CLICK_THRESHOLD) {
                st.moved = true;
                wasDraggedRef.current = true;
            }

            const minX = getMinX();
            dragXRef.current = clamp(dragXRef.current + dx, minX, 0);
            dragVelocityRef.current = (dx / dt) * 16.67;
            st.lastX = event.clientX;
            st.lastTime = now;

            if (trackRef.current) {
                trackRef.current.style.transform = `translate3d(${dragXRef.current}px, 0, 0)`;
            }
        };

        const endDrag = (event: PointerEvent) => {
            const st = dragPointerRef.current;
            if (!st.active || st.pointerId !== event.pointerId) return;
            st.active = false;
            list?.releasePointerCapture?.(event.pointerId);
            setIsDragging(false);

            if (!reducedMotion && Math.abs(dragVelocityRef.current) >= 0.25) {
                inertiaFrame = requestAnimationFrame(stepInertia);
            }
            // Clear drag-click guard right after the click event phase
            window.setTimeout(() => {
                wasDraggedRef.current = false;
            }, 0);
        };

        const onScroll = () => {
            const root = rootRef.current;
            const pill = mobileCtaRef.current;
            if (!root || !pill) return;
            const rect = root.getBoundingClientRect();
            const vh = window.innerHeight;
            const isTallerThanViewport = rect.height >= vh;
            const visible = isTallerThanViewport
                ? rect.top <= 0 && rect.bottom >= vh * 0.4
                : rect.top < vh * 0.65 && rect.bottom > vh * 0.25;
            pill.dataset.visible = visible ? "true" : "false";
        };

        const onResize = () => {
            const minX = getMinX();
            dragXRef.current = clamp(dragXRef.current, minX, 0);
            if (trackRef.current) {
                trackRef.current.style.transform = `translate3d(${dragXRef.current}px, 0, 0)`;
            }
            onScroll();
        };

        if (list) {
            list.addEventListener("pointerdown", onPointerDown);
            list.addEventListener("pointermove", onPointerMove);
            list.addEventListener("pointerup", endDrag);
            list.addEventListener("pointercancel", endDrag);
        }
        window.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("resize", onResize, { passive: true });
        onScroll();

        return () => {
            cancelAnimationFrame(inertiaFrame);
            if (list) {
                list.removeEventListener("pointerdown", onPointerDown);
                list.removeEventListener("pointermove", onPointerMove);
                list.removeEventListener("pointerup", endDrag);
                list.removeEventListener("pointercancel", endDrag);
            }
            window.removeEventListener("scroll", onScroll);
            window.removeEventListener("resize", onResize);
        };
    }, [isDesktop, reducedMotion, projects.length]);

    const handleCtaClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
        if (onCtaClick) {
            onCtaClick(event);
        } else if (!ctaHref) {
            event.preventDefault();
        }
    };

    const rootStyle: React.CSSProperties = {
        height: isDesktop && runwayScrollPx > 0 ? `calc(100svh + ${runwayScrollPx}px)` : undefined,
        ...(fontFamily ? ({ "--iia-font": fontFamily } as React.CSSProperties) : undefined),
    };

    return (
        <section
            id={id}
            ref={rootRef}
            aria-label="Impact in Action"
            className={className ? `iia-root ${className}` : "iia-root"}
            style={rootStyle}
        >
            <style>{IIA_CSS}</style>

            <div className="iia-stage">
                {/* Layer 0: Full-bleed base + per-project crossfading backgrounds */}
                <div ref={bgContainerRef} className="iia-bg" aria-hidden="true">
                    <img
                        ref={(node) => {
                            bgImgRefs.current[0] = node;
                        }}
                        src={defaultBackground}
                        alt=""
                        data-base="true"
                        className="iia-bg-img"
                        loading="eager"
                        draggable={false}
                    />
                    {projects.map((project, index) => (
                        <img
                            key={project.id}
                            ref={(node) => {
                                bgImgRefs.current[index + 1] = node;
                            }}
                            src={project.backgroundImage}
                            alt=""
                            className="iia-bg-img"
                            loading="lazy"
                            draggable={false}
                        />
                    ))}
                </div>

                {/* Layer 1: Top-left screen-blended texture */}
                {textureImage ? (
                    <img
                        src={textureImage}
                        alt=""
                        aria-hidden="true"
                        className="iia-texture"
                        loading="eager"
                        draggable={false}
                    />
                ) : null}

                {/* Layer 2: Architectural hairline vertical guides */}
                {showVerticalLines ? (
                    <div className="iia-lines" aria-hidden="true">
                        <div className="iia-line-guide" />
                        <div className="iia-line-guide" />
                        <div className="iia-line-guide" />
                    </div>
                ) : null}

                {/* Layer 3: Editorial intro + horizontal cards + hand-drawn scribbles */}
                <div className="iia-content">
                    <div className="iia-text-mobile">{introText}</div>

                    <div
                        ref={listRef}
                        className="iia-list"
                        data-dragging={isDragging ? "true" : undefined}
                    >
                        <div ref={trackRef} className="iia-track">
                            <div className="iia-text">{introText}</div>

                            {projects.map((project, index) => (
                                <ImpactProjectCard
                                    key={project.id}
                                    project={project}
                                    cardRef={(node) => {
                                        cardRefs.current[index] = node;
                                    }}
                                    wasDraggedRef={wasDraggedRef}
                                    onProjectClick={onProjectClick}
                                />
                            ))}

                            {showScribbles
                                ? SCRIBBLE_PATHS.map((scribble, index) => (
                                      <div
                                          key={scribble.id}
                                          ref={(node) => {
                                              drawRefs.current[index] = node;
                                          }}
                                          className={`iia-draw iia-draw--${scribble.id}`}
                                          aria-hidden="true"
                                      >
                                          <svg
                                              ref={(node) => {
                                                  drawSvgRefs.current[index] = node;
                                              }}
                                              xmlns="http://www.w3.org/2000/svg"
                                              fill="none"
                                              viewBox={scribble.viewBox}
                                          >
                                              <path
                                                  ref={(node) => {
                                                      drawPathRefs.current[index] = node;
                                                  }}
                                                  stroke="currentColor"
                                                  strokeLinecap={scribble.linecap}
                                                  strokeWidth="0.2"
                                                  d={scribble.d}
                                              />
                                          </svg>
                                      </div>
                                  ))
                                : null}
                        </div>
                    </div>
                </div>

                {/* Layer 4a: Desktop pinned right-edge vertical orange CTA */}
                {ctaLabel ? (
                    <div
                        ref={desktopCtaRef}
                        className="iia-vbtn-desktop"
                        data-visible="false"
                    >
                        <a
                            ref={desktopCtaLinkRef}
                            href={ctaHref ?? "#"}
                            className="iia-vbtn-link"
                            onClick={handleCtaClick}
                        >
                            <div className="iia-vbtn-inner">
                                <PlusCircleIcon />
                                <span>{ctaLabel}</span>
                            </div>
                        </a>
                    </div>
                ) : null}
            </div>

            {/* Layer 4b: Mobile / Tablet fixed bottom floating orange pill CTA */}
            {ctaLabel ? (
                <div
                    ref={mobileCtaRef}
                    className="iia-vbtn-mobile"
                    data-visible="false"
                >
                    <a
                        href={ctaHref ?? "#"}
                        className="iia-vbtn-link"
                        onClick={handleCtaClick}
                    >
                        <div className="iia-vbtn-inner">
                            <PlusCircleIcon />
                            <span>{ctaLabel}</span>
                        </div>
                    </a>
                </div>
            ) : null}
        </section>
    );
}

export default ImpactInAction;
