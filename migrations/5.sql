
CREATE TABLE studio_jobs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id TEXT NOT NULL,
  project_id INTEGER,
  job_id TEXT NOT NULL UNIQUE,
  n8n_execution_id TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  current_step TEXT,
  input_data TEXT NOT NULL,
  generated_script TEXT,
  modified_script TEXT,
  assets_data TEXT,
  timeline_data TEXT,
  output_url TEXT,
  error_message TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE n8n_webhooks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  webhook_url TEXT NOT NULL,
  webhook_method TEXT DEFAULT 'POST',
  is_active BOOLEAN DEFAULT 1,
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
