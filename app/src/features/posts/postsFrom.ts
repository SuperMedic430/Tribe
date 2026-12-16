/** Les publications à partir de celle demandée. Si elle n'est plus là, on montre tout. */
export function postsFrom<T extends { id: string }>(posts: T[], startAtId: string | undefined): T[] {
  if (!startAtId) return posts;
  const index = posts.findIndex((post) => post.id === startAtId);
  return index > 0 ? posts.slice(index) : posts;
}
