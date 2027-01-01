import type {
  SaarthiAssignment, SaarthiBadge, SaarthiCoding, SaarthiModule,
  SaarthiOverviewData, SaarthiPlacement, SaarthiScore,
} from './types';

// Fictional, deterministic sample data for the public portfolio.
// Never populate this file from Saarthi, student reports, or real credentials.
const source = 'synthetic_demo';
export const demoScores: SaarthiScore[] = [78, 86, 94].map((marks, i) => ({
  id: i + 1, test_name: ['Sample Python quiz', 'Sample SQL quiz', 'Sample ML quiz'][i],
  subject: ['Python', 'SQL', 'Machine Learning'][i], module_name: null,
  obtained_marks: marks, max_marks: 100, percentage: marks,
  test_date: null, source,
}));
export const demoModules: SaarthiModule[] = [
  { id: 1, module_name: 'Sample Python', completion_status: 'completed', completion_pct: 100, completed_topics: ['Functions'], pending_topics: [], last_updated: null, source },
  { id: 2, module_name: 'Sample SQL', completion_status: 'completed', completion_pct: 100, completed_topics: ['Joins'], pending_topics: [], last_updated: null, source },
  { id: 3, module_name: 'Sample ML', completion_status: 'in_progress', completion_pct: 50, completed_topics: ['Regression'], pending_topics: ['Classification'], last_updated: null, source },
];
export const demoAssignments: SaarthiAssignment[] = [
  { id: 1, assignment_name: 'Sample ETL exercise', subject: 'Data Engineering', submission_status: 'submitted', due_date: null, submitted_date: null, evaluation_status: 'graded', marks: 85, max_marks: 100, source },
  { id: 2, assignment_name: 'Sample model exercise', subject: 'Machine Learning', submission_status: 'pending', due_date: null, submitted_date: null, evaluation_status: null, marks: null, max_marks: null, source },
];
export const demoCoding: SaarthiCoding[] = [
  { id: 1, test_name: 'Sample coding practice', language: 'Python', submission_status: 'submitted', score: 80, max_score: 100, total_problems: 5, solved_problems: 4, test_date: null, source },
];
export const demoBadges: SaarthiBadge[] = [
  { id: 1, badge_name: 'Sample pipeline badge', description: 'Fictional demonstration badge', earned_date: null, category: 'Engineering', source },
];
export const demoPlacement: SaarthiPlacement[] = [
  { id: 1, item_type: 'practice', title: 'Sample interview checklist', status: 'in_progress', notes: 'Illustrative only; not a placement record.', recorded_date: null, source },
];
export const demoOverview: SaarthiOverviewData = {
  profile: null,
  kpis: {
    total_tests: demoScores.length,
    average_test_pct: demoScores.reduce((sum, item) => sum + (item.percentage ?? 0), 0) / demoScores.length,
    completed_modules: demoModules.filter(m => m.completion_status === 'completed').length,
    total_modules: demoModules.length,
    assignments_completed: demoAssignments.filter(a => a.submission_status === 'submitted').length,
    total_assignments: demoAssignments.length,
    coding_tests: demoCoding.length,
    coding_problems_solved: 4, coding_problems_total: 5,
    earned_badges: demoBadges.length, placement_items: demoPlacement.length,
  },
  last_sync_record: null,
  unsupported_upstream_categories: [],
};
