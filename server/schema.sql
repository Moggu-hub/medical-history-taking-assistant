-- SPDX-License-Identifier: Apache-2.0
-- Copyright 2026 Pittayut Jansutjawan (Moggu-hub) - Licensed under Apache License 2.0 (see LICENSE)
-- ============================================================================
-- Ratchaburi ER Assistant — Dual-Engine SQL Schema (PostgreSQL & SQLite)
-- Supports Phase 1 (VPS / Docker) & Phase 2 (Hospital On-Premise Handover)
-- ============================================================================

CREATE TABLE IF NOT EXISTS er_encounters (
  id TEXT PRIMARY KEY,
  queue_number TEXT NOT NULL DEFAULT '',
  hn TEXT NOT NULL DEFAULT '',
  patient_name TEXT NOT NULL DEFAULT '',
  chief_complaint TEXT NOT NULL,
  chief_complaint_title TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'waiting',
  red_flags_count INTEGER NOT NULL DEFAULT 0,
  intake_json TEXT NOT NULL,
  locked_by TEXT DEFAULT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  completed_at TEXT DEFAULT NULL,
  archived_at TEXT DEFAULT NULL
);

CREATE INDEX IF NOT EXISTS idx_er_encounters_status_completed
  ON er_encounters (status, archived_at, completed_at);

CREATE INDEX IF NOT EXISTS idx_er_encounters_cc
  ON er_encounters (chief_complaint);

CREATE INDEX IF NOT EXISTS idx_er_encounters_archived_updated
  ON er_encounters (archived_at, updated_at DESC);

CREATE TABLE IF NOT EXISTS user_feedbacks (
  id TEXT PRIMARY KEY,
  created_at TEXT NOT NULL,
  app_version TEXT NOT NULL,
  cc_id TEXT NOT NULL DEFAULT 'system_general',
  cc_title TEXT NOT NULL DEFAULT 'ภาพรวมระบบ / ทั่วไป',
  source_role TEXT NOT NULL DEFAULT 'doctor',
  source_screen TEXT NOT NULL DEFAULT 'doctor_report',
  category TEXT NOT NULL DEFAULT 'suggestion',
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'new',
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_user_feedbacks_cc_status
  ON user_feedbacks (cc_id, status, created_at);

CREATE TABLE IF NOT EXISTS app_settings (
  key TEXT PRIMARY KEY,
  value_json TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS system_logs (
  id TEXT PRIMARY KEY,
  created_at TEXT NOT NULL,
  local_date TEXT NOT NULL,
  shift_code TEXT NOT NULL,
  app_version TEXT NOT NULL DEFAULT 'v3.00',
  role TEXT NOT NULL DEFAULT 'system',
  session_id TEXT NOT NULL DEFAULT '',
  encounter_ref TEXT DEFAULT NULL,
  event_type TEXT NOT NULL,
  cc_id TEXT NOT NULL DEFAULT 'system_general',
  cc_title TEXT NOT NULL DEFAULT '',
  esi_level INTEGER DEFAULT NULL,
  red_flags_count INTEGER NOT NULL DEFAULT 0,
  red_flag_keys_json TEXT NOT NULL DEFAULT '[]',
  duration_sec INTEGER DEFAULT NULL,
  latency_ms INTEGER DEFAULT NULL,
  ai_model TEXT DEFAULT NULL,
  ai_attempt_count INTEGER DEFAULT NULL,
  status TEXT NOT NULL DEFAULT 'ok',
  error_code TEXT DEFAULT NULL,
  device_type TEXT NOT NULL DEFAULT 'unknown',
  entry_source TEXT NOT NULL DEFAULT 'direct',
  meta_json TEXT NOT NULL DEFAULT '{}'
);

CREATE INDEX IF NOT EXISTS idx_system_logs_date_event
  ON system_logs (local_date, event_type);

CREATE INDEX IF NOT EXISTS idx_system_logs_cc_event
  ON system_logs (cc_id, event_type);

CREATE INDEX IF NOT EXISTS idx_system_logs_shift_date
  ON system_logs (shift_code, local_date);

CREATE INDEX IF NOT EXISTS idx_system_logs_role_created
  ON system_logs (role, created_at);

CREATE INDEX IF NOT EXISTS idx_system_logs_created
  ON system_logs (created_at DESC);
