
CREATE TABLE video_generations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id TEXT NOT NULL,
  project_id INTEGER NOT NULL,
  input_content TEXT NOT NULL,
  generated_script TEXT,
  timeline_data TEXT,
  status TEXT NOT NULL,
  current_step TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
