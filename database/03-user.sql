-- Lab Sheet 07, page 8. Replace the placeholder locally before execution.
-- The real generated password is stored ONLY in the untracked .env file.
CREATE USER 'results_app'@'127.0.0.1' IDENTIFIED BY 'REPLACE_LOCALLY_DO_NOT_COMMIT';
GRANT SELECT, INSERT, UPDATE, DELETE ON icst_results.* TO 'results_app'@'127.0.0.1';
