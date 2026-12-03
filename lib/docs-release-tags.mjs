/** Select published tags in publication order, including prereleases. Without
 * a prior successful poll, start with the most recently published release. */
export function docsReleaseTags(releases, since) {
  const published = releases
    .filter((release) => !release.draft && release.published_at)
    .sort((a, b) => a.published_at.localeCompare(b.published_at));
  return (
    since
      ? published.filter((release) => release.published_at >= since)
      : published.slice(-1)
  ).map((release) => release.tag_name);
}
