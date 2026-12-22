BEGIN;

-- The suffix of every project task key is now the immutable internal task ID.
-- The project name stored in the project column remains unchanged.
UPDATE tasks
SET key = (CASE project WHEN 'ПМ' THEN 'PM' ELSE project END) || '-' || id::TEXT
WHERE project IN ('ПМ', 'SB', 'TT');

COMMIT;
