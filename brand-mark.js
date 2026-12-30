// Splits a logo's `?raw` source into the parts a page needs to inline it, so every header
// and footer gets its size and shape from the file instead of a hand-copied number.
export const brandMark = (file, source) => {
  const viewBox = /viewBox="([^"]+)"/.exec(source)?.[1];
  const styleEnd = source.indexOf("</style>");
  const svgEnd = source.lastIndexOf("</svg>");
  const box = viewBox?.trim().split(/\s+/) ?? [];

  // A build-time throw rather than a silent fallback: a logo that stops matching this shape
  // must stop the build, not render a mark with no geometry.
  if (!viewBox || box.length !== 4 || styleEnd < 0 || svgEnd < 0) {
    throw new Error(`${file} is not the expected single-<style> brand SVG`);
  }

  return {
    viewBox,
    width: box[2],
    height: box[3],
    body: source.slice(styleEnd + "</style>".length, svgEnd),
  };
};
