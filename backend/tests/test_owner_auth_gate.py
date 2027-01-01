"""Regression tests for fail-closed academic-data access."""
from fastapi.testclient import TestClient

from backend.config import Settings, get_settings
from backend.main import app

READ_PATHS = [
    'overview', 'profile', 'scores', 'modules', 'assignments',
    'coding', 'badges', 'placement', 'auth/status',
]


def test_private_endpoints_require_key(monkeypatch):
    # Even a legacy false flag must not disable read authentication.
    settings = Settings()
    monkeypatch.setattr(settings, 'owner_api_key', 'test-only-key')
    monkeypatch.setattr(settings, 'require_auth_for_reads', False)
    app.dependency_overrides[get_settings] = lambda: settings
    try:
        # No lifespan: unauthorized requests must never query student records.
        client = TestClient(app)
        for path in READ_PATHS:
            for headers in ({}, {'X-Owner-Key': 'wrong'}):
                response = client.get('/api/saarthi/' + path, headers=headers)
                assert response.status_code == 401, path
                assert response.headers['cache-control'] == 'no-store'
        for path in ('sync', 'import/json'):
            response = client.post('/api/saarthi/' + path, json={})
            assert response.status_code == 401, path
        response = client.get('/api/saarthi/auth/status', headers={'X-Owner-Key': 'test-only-key'})
        assert response.status_code == 200
        assert response.json()['data']['read_auth_required'] is True
        assert client.get('/api/health').status_code == 200
    finally:
        app.dependency_overrides.pop(get_settings, None)


def test_unconfigured_key_is_fail_closed(monkeypatch):
    settings = Settings()
    monkeypatch.setattr(settings, 'owner_api_key', '')
    app.dependency_overrides[get_settings] = lambda: settings
    try:
        client = TestClient(app)
        assert client.get('/api/saarthi/overview').status_code == 401
        assert client.get('/api/saarthi/auth/status').status_code == 401
    finally:
        app.dependency_overrides.pop(get_settings, None)
