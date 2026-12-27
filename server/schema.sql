BEGIN IMMEDIATE;

CREATE TABLE users (
  id TEXT PRIMARY KEY,
  github_id TEXT NOT NULL UNIQUE,
  handle TEXT NOT NULL UNIQUE COLLATE NOCASE,
  name TEXT NOT NULL,
  bio TEXT NOT NULL DEFAULT '',
  organization TEXT NOT NULL DEFAULT '',
  website TEXT NOT NULL DEFAULT '',
  github TEXT NOT NULL DEFAULT '',
  avatar_id TEXT REFERENCES images(id),
  role TEXT NOT NULL DEFAULT 'member' CHECK (role IN ('admin','member')),
  disabled INTEGER NOT NULL DEFAULT 0 CHECK (disabled IN (0,1)),
  created_at INTEGER NOT NULL
) STRICT;

CREATE TABLE sessions (
  digest TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at INTEGER NOT NULL
) STRICT;
CREATE INDEX session_expiry ON sessions(expires_at);

CREATE TABLE images (
  id TEXT PRIMARY KEY,
  owner_id TEXT NOT NULL REFERENCES users(id),
  purpose TEXT NOT NULL CHECK (purpose IN ('project','avatar')),
  bytes INTEGER NOT NULL,
  width INTEGER NOT NULL,
  height INTEGER NOT NULL,
  created_at INTEGER NOT NULL
) STRICT;
CREATE INDEX image_owner ON images(owner_id, created_at DESC);

CREATE TABLE projects (
  id TEXT PRIMARY KEY,
  owner_id TEXT NOT NULL REFERENCES users(id),
  content TEXT NOT NULL CHECK (json_valid(content)),
  status TEXT NOT NULL CHECK (status IN ('draft','pending','returned','published')),
  version INTEGER NOT NULL DEFAULT 1,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  published_at INTEGER,
  CHECK ((status = 'published') = (published_at IS NOT NULL))
) STRICT;
CREATE INDEX projects_owner ON projects(owner_id,updated_at DESC);
CREATE INDEX projects_queue ON projects(status,updated_at DESC);

-- Public image access is derived from current references, never a permanent public flag.
CREATE TABLE project_images (
  project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  image_id TEXT NOT NULL REFERENCES images(id),
  PRIMARY KEY (project_id,image_id)
) STRICT;
CREATE INDEX image_uses ON project_images(image_id);

CREATE TABLE reviews (
  id INTEGER PRIMARY KEY,
  project_id TEXT NOT NULL REFERENCES projects(id),
  reviewer_id TEXT NOT NULL REFERENCES users(id),
  action TEXT NOT NULL CHECK (action IN ('approve','return','unpublish')),
  version INTEGER NOT NULL,
  note TEXT NOT NULL,
  created_at INTEGER NOT NULL
) STRICT;
CREATE INDEX review_history ON reviews(project_id,id);

PRAGMA user_version=4;
COMMIT;
