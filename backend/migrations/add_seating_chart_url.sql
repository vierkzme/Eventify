-- Add seating_chart_url column to events table
ALTER TABLE events 
ADD COLUMN seating_chart_url TEXT NULL 
COMMENT 'URL for venue seating chart or layout diagram';

-- Update existing events to have NULL seating_chart_url (already default)
-- This migration is safe to run multiple times
