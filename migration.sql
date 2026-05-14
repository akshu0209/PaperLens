-- PaperLens AI - Database Migration
-- Run this file once to set up the schema

-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Main analyses table
CREATE TABLE IF NOT EXISTS analyses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  status VARCHAR(20) NOT NULL DEFAULT 'pending',
  -- Status values: 'pending' | 'processing' | 'completed' | 'failed'

  input_type VARCHAR(20) NOT NULL,
  -- Input type: 'text' | 'pdf' | 'url'

  paper_title TEXT,
  raw_content TEXT,         -- Stores text content, PDF base64, or URL reference
  result JSONB,             -- Full structured AI analysis output
  error TEXT,               -- Error message if status = 'failed'

  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for common queries
CREATE INDEX IF NOT EXISTS analyses_status_idx ON analyses(status);
CREATE INDEX IF NOT EXISTS analyses_created_at_idx ON analyses(created_at DESC);
CREATE INDEX IF NOT EXISTS analyses_title_idx ON analyses USING gin(to_tsvector('english', COALESCE(paper_title, '')));

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

DROP TRIGGER IF EXISTS update_analyses_updated_at ON analyses;
CREATE TRIGGER update_analyses_updated_at
  BEFORE UPDATE ON analyses
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
