-- Create chat history table for memory persistence
CREATE TABLE IF NOT EXISTS chat_history (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id TEXT NOT NULL,
  role TEXT NOT NULL CHECK(role IN ('user', 'assistant')),
  message TEXT NOT NULL,
  timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Create index for efficient querying by user_id
CREATE INDEX IF NOT EXISTS idx_user_id ON chat_history(user_id);

-- Create index for efficient timestamp queries
CREATE INDEX IF NOT EXISTS idx_timestamp ON chat_history(timestamp);
