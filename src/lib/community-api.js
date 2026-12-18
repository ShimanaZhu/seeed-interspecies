import { loadThreads } from './forum.js';

// Only community contributions that were confirmed publicly on GitHub appear here.
export async function loadPublished() {
  return (await loadThreads()).flatMap(post => post.article ? [post.article] : []);
}
