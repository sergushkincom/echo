/** Public origin for the live site. */
export const SITE_URL = "https://echo.sergushkin.dev";

/**
 * A page that sets its own `openGraph` loses the image from `app/opengraph-image.tsx`,
 * because Next replaces the object instead of merging it. Those pages name the image here.
 */
export function shareTags(path: string, title: string) {
  return {
    url: path,
    title,
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "Echo — music similarity, with the evidence. Compare two tracks; a human decides.",
      },
    ],
  };
}
