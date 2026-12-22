BEGIN;

-- Clear old project keys first so the unique index cannot collide with a
-- different task's previous sequential key during the migration.
UPDATE tasks
SET key = NULL
WHERE project IN ('ПМ', 'SB', 'TT');

-- The suffix is now the immutable internal task ID. Project values stay unchanged.
UPDATE tasks
SET key = (CASE project WHEN 'ПМ' THEN 'PM' ELSE project END) || '-' || id::TEXT
WHERE project IN ('ПМ', 'SB', 'TT');

COMMIT;
