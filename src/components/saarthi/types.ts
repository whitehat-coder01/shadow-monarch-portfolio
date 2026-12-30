export type SyncStatus =
  | 'ready'
  | 'syncing'
  | 'completed'
  | 'failed'
  | 'auth_required'
  | 'partial'
  | 'no_data';

export interface ApiEnvelope<T> {
  success: boolean;
  source: string;
  last_synced: string | null;
  status: SyncStatus;
  stale: boolean;
  data: T;
  message: string;
}

export interface SaarthiProfile {
  student_ref: string | null;
  full_name: string | null;
  program: string | null;
  batch: string | null;
  status: string | null;
  source: string;
  synced_at: string | null;
}

export interface SaarthiScore {
  id: number;
  test_name: string;
  subject: string | null;
  module_name: string | null;
  obtained_marks: number | null;
  max_marks: number | null;
  percentage: number | null;
  test_date: string | null;
  source: string;
}

export interface SaarthiModule {
  id: number;
  module_name: string;
  completion_status: string | null;
  completion_pct: number | null;
  completed_topics: string[];
  pending_topics: string[];
  last_updated: string | null;
  source: string;
}

export interface SaarthiAssignment {
  id: number;
  assignment_name: string;
  subject: string | null;
  submission_status: string | null;
  due_date: string | null;
  submitted_date: string | null;
  evaluation_status: string | null;
  marks: number | null;
  max_marks: number | null;
  source: string;
}

export interface SaarthiCoding {
  id: number;
  test_name: string;
  language: string | null;
  submission_status: string | null;
  score: number | null;
  max_score: number | null;
  total_problems: number | null;
  solved_problems: number | null;
  test_date: string | null;
  source: string;
}

export interface SaarthiBadge {
  id: number;
  badge_name: string;
  description: string | null;
  earned_date: string | null;
  category: string | null;
  source: string;
}

export interface SaarthiPlacement {
  id: number;
  item_type: string;
  title: string;
  status: string | null;
  notes: string | null;
  recorded_date: string | null;
  source: string;
}

export interface SaarthiOverviewData {
  profile: SaarthiProfile | null;
  kpis: {
    total_tests: number | null;
    average_test_pct: number | null;
    completed_modules: number | null;
    total_modules: number | null;
    assignments_completed: number | null;
    total_assignments: number | null;
    coding_tests: number | null;
    coding_problems_solved: number | null;
    coding_problems_total: number | null;
    earned_badges: number | null;
    placement_items: number | null;
  };
  last_sync_record: {
    status: string;
    source: string;
    trigger_type: string;
    records_updated: number;
    message: string | null;
    created_at: string | null;
  } | null;
  unsupported_upstream_categories: Array<{ category: string; reason: string }>;
}
