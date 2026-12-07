-- Planning workspace only. Use an isolated local/test database with CREATE ROLE
-- privileges. All fixture rows and role/grant changes roll back at the end.
BEGIN;
CREATE ROLE kd_review_policy_test NOLOGIN NOBYPASSRLS;
GRANT USAGE ON SCHEMA kd_planning TO kd_review_policy_test;
GRANT SELECT, INSERT ON kd_planning.review_marks TO kd_review_policy_test;
SET LOCAL ROLE kd_review_policy_test;

DO $$
DECLARE
  fixture_a text := md5(gen_random_uuid()::text) || md5(gen_random_uuid()::text);
  fixture_b text := md5(gen_random_uuid()::text) || md5(gen_random_uuid()::text);
BEGIN
  PERFORM set_config('kd.review_key', '', true);
  IF EXISTS (SELECT 1 FROM kd_planning.review_marks) THEN
    RAISE EXCEPTION 'No-key reads must return zero rows';
  END IF;

  PERFORM set_config('kd.review_key', fixture_a, true);
  INSERT INTO kd_planning.review_marks (reviewer_key, document_id) VALUES (fixture_a, 'erd');
  IF (SELECT count(*) FROM kd_planning.review_marks) <> 1 THEN
    RAISE EXCEPTION 'Only this review session should be readable';
  END IF;

  PERFORM set_config('kd.review_key', fixture_b, true);
  IF EXISTS (SELECT 1 FROM kd_planning.review_marks) THEN
    RAISE EXCEPTION 'Other review sessions must not be readable';
  END IF;
  BEGIN
    INSERT INTO kd_planning.review_marks (reviewer_key, document_id) VALUES (fixture_a, 'database');
    RAISE EXCEPTION 'Other review session writes must be denied';
  EXCEPTION WHEN insufficient_privilege THEN
    NULL;
  END;
END $$;
ROLLBACK;
