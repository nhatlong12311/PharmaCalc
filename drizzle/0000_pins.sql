CREATE TABLE pin_preferences (
  account TEXT PRIMARY KEY NOT NULL,
  ids TEXT NOT NULL,
  version INTEGER NOT NULL CHECK (version >= 1)
);
