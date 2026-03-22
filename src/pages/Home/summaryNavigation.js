export const SUMMARY_ITEMS = [
  { id: "immersion", label: "L'immersion", to: "/immersion" },
  { id: "planches", label: "Planches", to: "/planches" },
  { id: "miroir", label: "Le miroir", to: "/miroir" },
  { id: "decodage", label: "Le décodage", to: "/decodage" },
  { id: "heritage", label: "L'héritage", to: "/heritage" },
];

const SUMMARY_PATHS = SUMMARY_ITEMS.map((item) => item.to);

export function getNextSummaryPath(pathname) {
  const cleanPath = pathname.endsWith("/") && pathname !== "/"
    ? pathname.slice(0, -1)
    : pathname;

  const index = SUMMARY_PATHS.indexOf(cleanPath);
  if (index === -1 || index === SUMMARY_PATHS.length - 1) {
    return null;
  }

  return SUMMARY_PATHS[index + 1];
}

export function getPreviousSummaryPath(pathname) {
  const cleanPath = pathname.endsWith("/") && pathname !== "/"
    ? pathname.slice(0, -1)
    : pathname;

  const index = SUMMARY_PATHS.indexOf(cleanPath);
  if (index <= 0) {
    return null;
  }

  return SUMMARY_PATHS[index - 1];
}
