
CREATE TABLE template_executions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id TEXT NOT NULL,
  project_id INTEGER NOT NULL,
  template_id INTEGER NOT NULL,
  execution_id TEXT NOT NULL UNIQUE,
  input_data TEXT NOT NULL,
  output_data TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  error_message TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
