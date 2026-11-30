CREATE TABLE IF NOT EXISTS ai_feature_cache (
  jobseeker_id INT UNSIGNED NOT NULL,
  job_id BIGINT UNSIGNED NOT NULL,
  last_update_profile DATETIME(3) NOT NULL,
  score DECIMAL(8,6) NULL,
  scorematching TINYINT UNSIGNED NULL,
  strengths JSON NULL,
  weaknesses JSON NULL,
  suggestions JSON NULL,
  PRIMARY KEY (jobseeker_id, job_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
