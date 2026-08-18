export const CacheKeys: Record<string, (...args: string[]) => string[]> = {
  // Users
  USERS: () => ['users'],
  USER: (id: string) => ['user', id],
  // Blogposts
  BLOGPOSTS: () => ['blogposts'],
  BLOGPOST: (id: string) => ['blogpost', id],
  // Media
  MEDIA_LIBRARY: () => ['media-library'],
  // Invitations
  INVITATIONS: () => ['invitations'],
};
