from typing import Any
import httpx
from ..config import Settings


class SaarthiAuthRequiredError(Exception):
    """Raised when authorized upstream Saarthi 360 credentials are not configured or rejected."""


class SaarthiUpstreamError(Exception):
    """Raised when upstream Saarthi 360 requests fail or time out."""


class SaarthiClient:
    """
    Read-only, owner-scoped upstream client.
    Only connects when explicit authorized credentials are provided via backend .env.
    Never logs passwords, tokens, or student personal data.
    """

    def __init__(self, settings: Settings):
        self.settings = settings

    def _supabase_headers(self) -> dict[str, str]:
        headers = {
            'apikey': self.settings.saarthi_supabase_anon_key,
            'Accept': 'application/json',
        }
        if self.settings.saarthi_student_token:
            headers['Authorization'] = f'Bearer {self.settings.saarthi_student_token}'
        return headers

    def _get_supabase(self, table: str, params: dict[str, str]) -> list[dict[str, Any]]:
        url = f'{self.settings.saarthi_supabase_url}/rest/v1/{table}'
        try:
            with httpx.Client(timeout=self.settings.request_timeout) as client:
                resp = client.get(url, headers=self._supabase_headers(), params=params)
        except httpx.TimeoutException as exc:
            raise SaarthiUpstreamError(f'Timeout reading {table} from Saarthi 360 upstream.') from exc
        except httpx.HTTPError as exc:
            raise SaarthiUpstreamError(f'Network error reading {table} from Saarthi 360 upstream.') from exc

        if resp.status_code in (401, 403):
            raise SaarthiAuthRequiredError(f'Upstream authorization rejected for {table} (HTTP {resp.status_code}).')
        if resp.status_code >= 400:
            raise SaarthiUpstreamError(f'Upstream returned HTTP {resp.status_code} for {table}.')

        payload = resp.json()
        if not isinstance(payload, list):
            return []
        return payload

    def fetch_all_authorized(self) -> dict[str, Any]:
        if self.settings.upstream_supabase_configured:
            sid = self.settings.saarthi_student_id
            results: dict[str, Any] = {
                'source': 'Saarthi360 (Supabase Authorized)',
                'profile': None,
                'scores': [],
                'modules': [],
                'assignments': [],
                'coding': [],
                'coding_questions': [],
                'badges': [],
                'placement': [],
                'errors': [],
            }
            # Profile scoped strictly to configured student ID
            try:
                rows = self._get_supabase(
                    'students',
                    {'id': f'eq.{sid}', 'select': 'id,name,status,course_id,batch_id', 'limit': '1'},
                )
                results['profile'] = rows[0] if rows else None
            except SaarthiAuthRequiredError:
                raise
            except SaarthiUpstreamError as exc:
                results['errors'].append(str(exc))

            # Scores scoped strictly to configured student ID
            try:
                results['scores'] = self._get_supabase(
                    'scores',
                    {'studentId': f'eq.{sid}', 'select': 'id,moduleId,setId,pct,date', 'order': 'date.desc'},
                )
            except SaarthiUpstreamError as exc:
                results['errors'].append(str(exc))

            # Coding submissions & question metadata scoped strictly to student ID
            try:
                results['coding'] = self._get_supabase(
                    'coding_submissions',
                    {
                        'studentId': f'eq.{sid}',
                        'select': 'id,questionId,score,passed,total,submittedAt',
                        'order': 'submittedAt.desc',
                    },
                )
                results['coding_questions'] = self._get_supabase(
                    'coding_questions',
                    {'select': 'id,moduleId,language,maxScore'},
                )
            except SaarthiUpstreamError as exc:
                results['errors'].append(str(exc))

            # Placement reviews scoped strictly to configured student ID
            try:
                results['placement'] = self._get_supabase(
                    'placement_reviews',
                    {'student_id': f'eq.{sid}', 'select': '*', 'order': 'created_at.desc'},
                )
            except SaarthiUpstreamError as exc:
                results['errors'].append(str(exc))

            # Note: Saarthi 360 has NO dedicated badges table; badges are UI-derived client-side.
            return results

        if self.settings.upstream_gas_configured:
            url = f'{self.settings.saarthi_apps_script_url}?action=getTopicAnalysis&studentId={self.settings.saarthi_student_id}'
            try:
                with httpx.Client(timeout=self.settings.request_timeout) as client:
                    resp = client.get(url)
                if resp.status_code in (401, 403):
                    raise SaarthiAuthRequiredError('Legacy Google Apps Script denied authorization.')
                resp.raise_for_status()
                body = resp.json()
                return {
                    'source': 'Saarthi360 (Apps Script Legacy)',
                    'profile': None,
                    'scores': [],
                    'modules': body.get('analysis', []) if isinstance(body, dict) else [],
                    'assignments': [],
                    'coding': [],
                    'coding_questions': [],
                    'badges': [],
                    'placement': [],
                    'errors': [],
                }
            except SaarthiAuthRequiredError:
                raise
            except (httpx.HTTPError, ValueError) as exc:
                raise SaarthiUpstreamError('Legacy Google Apps Script endpoint unavailable or invalid response.') from exc

        raise SaarthiAuthRequiredError(
            'Saarthi 360 upstream credentials are not configured in backend/.env. Use the secure CSV/JSON import fallback or configure authorized upstream access.'
        )
