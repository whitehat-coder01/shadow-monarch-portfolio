import io
import os
import tempfile
import pytest
from fastapi.testclient import TestClient

# Configure isolated temp DB + owner key BEFORE importing app
_tmp_db = tempfile.NamedTemporaryFile(suffix='.db', delete=False)
_tmp_db.close()
os.environ['DATABASE_URL'] = f'sqlite:///{_tmp_db.name}'
os.environ['PORTFOLIO_OWNER_API_KEY'] = 'test-owner-secret-key'
os.environ['REQUIRE_AUTH_FOR_READS'] = 'false'

from backend.config import get_settings  # noqa: E402
from backend.database import init_db  # noqa: E402
from backend.main import app  # noqa: E402
from backend.services.saarthi_mapper import safe_percentage  # noqa: E402
from backend.services import saarthi_client  # noqa: E402

get_settings.cache_clear()
init_db()
client = TestClient(app)


def test_health_and_security_headers():
    r = client.get('/api/health')
    assert r.status_code == 200
    assert r.json()['status'] == 'ok'
    assert r.headers['x-content-type-options'] == 'nosniff'
    assert r.headers['x-frame-options'] == 'DENY'


def test_safe_percentage_never_divides_by_zero_or_invents():
    assert safe_percentage(40, 0) is None
    assert safe_percentage(40, None) is None
    assert safe_percentage(None, 50) is None
    assert safe_percentage(42, 50) == 84.0
    assert safe_percentage(None, None, explicit_pct=73.5) == 73.5


def test_empty_state_returns_no_fake_numbers():
    r = client.get('/api/saarthi/overview')
    assert r.status_code == 200
    body = r.json()
    assert body['success'] is True
    assert body['status'] == 'no_data'
    assert body['data']['kpis']['total_tests'] is None
    assert body['data']['kpis']['average_test_pct'] is None
    assert body['data']['kpis']['earned_badges'] is None


def test_mutation_endpoints_require_owner_auth():
    assert client.post('/api/saarthi/sync').status_code == 401
    assert client.post('/api/saarthi/import/json', json={}).status_code == 401
    assert client.post('/api/saarthi/sync', headers={'X-Owner-Key': 'wrong'}).status_code == 401


def test_sync_without_upstream_creds_reports_auth_required():
    r = client.post('/api/saarthi/sync', headers={'X-Owner-Key': 'test-owner-secret-key'})
    assert r.status_code == 200
    body = r.json()
    assert body['success'] is False
    assert body['status'] == 'auth_required'


def test_json_import_deduplication_and_overview_aggregation():
    payload = {
        'profile': {'full_name': 'Test Student', 'program': 'PGCP-DBDA', 'batch': 'Aug 2026', 'status': 'Active'},
        'scores': [
            {'test_name': 'SQL Module Test', 'subject': 'SQL', 'obtained_marks': 40, 'max_marks': 50, 'test_date': '2026-09-10'},
            {'test_name': 'Zero Max Test', 'subject': 'Linux', 'obtained_marks': 10, 'max_marks': 0, 'test_date': '2026-09-11'},
        ],
        'modules': [
            {'module_name': 'Linux & Git', 'completion_status': 'Completed', 'completion_pct': 100.0},
            {'module_name': 'Big Data', 'completion_status': 'In Progress', 'completion_pct': None},
        ],
        'assignments': [
            {'assignment_name': 'SQL Joins Lab', 'subject': 'SQL', 'submission_status': 'Submitted'},
        ],
        'coding': [
            {'test_name': 'Python Basics', 'language': 'Python', 'total_problems': 5, 'solved_problems': 4, 'score': 80, 'max_score': 100},
        ],
        'placement': [
            {'item_type': 'review', 'title': 'Mock Interview #1', 'status': 'Reviewed'},
        ],
    }
    headers = {'X-Owner-Key': 'test-owner-secret-key'}
    r1 = client.post('/api/saarthi/import/json', json=payload, headers=headers)
    assert r1.status_code == 200
    assert r1.json()['data']['records_updated'] == 8

    # Re-importing exact same payload must NOT duplicate rows
    r2 = client.post('/api/saarthi/import/json', json=payload, headers=headers)
    assert r2.status_code == 200

    ov = client.get('/api/saarthi/overview').json()['data']['kpis']
    assert ov['total_tests'] == 2
    assert ov['average_test_pct'] == 80.0  # ignores zero-max row instead of inventing %
    assert ov['completed_modules'] == 1
    assert ov['total_modules'] == 2
    assert ov['assignments_completed'] == 1
    assert ov['coding_problems_solved'] == 4
    assert ov['earned_badges'] is None  # no fake badges

    # Badges route cleanly reports unavailable
    b = client.get('/api/saarthi/badges').json()
    assert b['status'] == 'no_data'
    assert b['data'] == []


def test_csv_import_validation():
    headers = {'X-Owner-Key': 'test-owner-secret-key'}
    csv_bytes = b'test_name,subject,obtained_marks,max_marks,test_date\nSpark Quiz,PySpark,18,20,2026-10-01\n'
    r = client.post(
        '/api/saarthi/import',
        data={'category': 'scores'},
        files={'file': ('scores.csv', io.BytesIO(csv_bytes), 'text/csv')},
        headers=headers,
    )
    assert r.status_code == 200
    assert r.json()['data']['records_updated'] == 1

    # Invalid extension rejected
    bad = client.post(
        '/api/saarthi/import',
        files={'file': ('bad.exe', io.BytesIO(b'x'), 'application/octet-stream')},
        headers=headers,
    )
    assert bad.status_code == 400


def test_upstream_failure_preserves_previously_verified_data(monkeypatch):
    def fake_fetch(_self):
        raise saarthi_client.SaarthiUpstreamError('Upstream timeout simulated')

    monkeypatch.setattr(saarthi_client.SaarthiClient, 'fetch_all_authorized', fake_fetch)
    headers = {'X-Owner-Key': 'test-owner-secret-key'}
    r = client.post('/api/saarthi/sync', headers=headers)
    assert r.status_code == 200
    assert r.json()['success'] is False
    assert r.json()['status'] == 'failed'

    # Previously imported scores must STILL exist and be flagged stale!
    scores_resp = client.get('/api/saarthi/scores').json()
    assert scores_resp['stale'] is True
    assert len(scores_resp['data']) == 3


def test_raw_saarthi_coding_json_import_strips_proctoring_fields():
    import json

    headers = {'X-Owner-Key': 'test-owner-secret-key'}
    raw_rows = [
        {
            'id': 9001,
            'questionId': 97,
            'studentId': '260840325016',
            'studentName': 'Test Learner',
            'passed': 3,
            'total': 3,
            'score': 5,
            'submittedAt': '2026-09-06T06:47:13.214+00:00',
            'tabSwitches': 4,
            'pasteAttempts': 2,
            'aiFlags': 1,
            'violations': '[{"kind":"tab-switch"}]',
            'approved': False,
        },
        {
            'id': 9002,
            'questionId': 97,
            'studentId': '260840325016',
            'studentName': 'Test Learner',
            'passed': 2,
            'total': 3,
            'score': 3,
            'submittedAt': '2026-09-06T07:10:00.000+00:00',
            'tabSwitches': 0,
            'pasteAttempts': 0,
            'aiFlags': 0,
            'violations': '[]',
            'approved': False,
        },
    ]
    r1 = client.post(
        '/api/saarthi/import',
        files={'file': ('saarthi-coding.json', io.BytesIO(json.dumps(raw_rows).encode('utf-8')), 'application/json')},
        headers=headers,
    )
    assert r1.status_code == 200
    body1 = r1.json()
    assert body1['source'] == 'manual_import_saarthi_coding_json'
    assert body1['data']['records_updated'] == 3  # 1 profile + 2 distinct submission timestamps

    # Re-importing exact same raw file must NOT duplicate rows
    r2 = client.post(
        '/api/saarthi/import',
        files={'file': ('saarthi-coding.json', io.BytesIO(json.dumps(raw_rows).encode('utf-8')), 'application/json')},
        headers=headers,
    )
    assert r2.status_code == 200

    coding_resp = client.get('/api/saarthi/coding').json()
    raw_text = json.dumps(coding_resp)
    for forbidden in ('tabSwitches', 'pasteAttempts', 'aiFlags', 'violations', 'approved', 'tab-switch'):
        assert forbidden not in raw_text
    imported = [c for c in coding_resp['data'] if c['test_name'] == 'Question #97']
    assert len(imported) == 2
    assert all(c['language'] is None and c['max_score'] is None for c in imported)

    # Mixed studentId values must be rejected
    mixed_rows = [
        raw_rows[0],
        {**raw_rows[1], 'studentId': '999999999999'},
    ]
    r_bad = client.post(
        '/api/saarthi/import',
        files={'file': ('mixed.json', io.BytesIO(json.dumps(mixed_rows).encode('utf-8')), 'application/json')},
        headers=headers,
    )
    assert r_bad.status_code == 400
    assert 'multiple studentId' in r_bad.json()['detail']

