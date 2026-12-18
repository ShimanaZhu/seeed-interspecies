// Read-only, authenticated build step. Only explicitly tagged public discussions
// enter the static mirror. GitHub remains the full history and moderation source.
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { FORUM_REPO, normalizeThreads } from '../src/lib/forum.js';

const query = `query Forum($owner:String!, $name:String!) {
  repository(owner:$owner, name:$name) {
    isPrivate hasDiscussionsEnabled
    discussions(first:100, orderBy:{field:UPDATED_AT,direction:DESC}) {
      nodes {
        number title body createdAt updatedAt locked author { login }
        comments(first:10) {
          totalCount nodes {
            isMinimized body createdAt author { login }
            replies(first:5) { nodes { isMinimized body createdAt author { login } } }
          }
        }
      }
    }
  }
}`;

const [owner, name] = FORUM_REPO.split('/');
const response = JSON.parse(execFileSync(process.env.GH_BIN || 'gh', [
  'api', 'graphql', '-f', 'query=' + query, '-f', 'owner=' + owner, '-f', 'name=' + name,
], { encoding:'utf8', maxBuffer:32*1024*1024, timeout:60000 }));
const repo = response.data?.repository;
if (response.errors?.length || repo?.isPrivate !== false || !repo.hasDiscussionsEnabled) {
  throw new Error('Cannot sync public GitHub Discussions.');
}

const source = repo.discussions.nodes;
const matches = new Set(normalizeThreads(source).map(post=>post.number));
const nodes = source.filter(item => matches.has(item?.number));
for (const post of nodes) {
  post.comments.nodes = post.comments.nodes.filter(comment => comment && !comment.isMinimized);
  for (const comment of post.comments.nodes) {
    comment.replies.nodes = comment.replies.nodes.filter(reply=>reply && !reply.isMinimized);
  }
}
const output = process.argv[2] || new URL('../public/community/discussions.json', import.meta.url);
writeFileSync(output, JSON.stringify({ repo:FORUM_REPO, nodes }) + '\n');
console.log(`Synced ${nodes.length} public community posts from ${FORUM_REPO}.`);
