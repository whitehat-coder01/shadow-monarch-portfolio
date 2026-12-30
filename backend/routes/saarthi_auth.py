import hmac
from fastapi import APIRouter, Depends, Header, HTTPException, status
from ..config import Settings, get_settings

router = APIRouter(prefix='/api/saarthi', tags=['saarthi-auth'])


def require_owner_mutation_auth(
    x_owner_key: str | None = Header(default=None, alias='X-Owner-Key'),
    settings: Settings = Depends(get_settings),
) -> None:
    """
    Protects write/sync/import endpoints.
    If PORTFOLIO_OWNER_API_KEY is configured, requires constant-time header match.
    If empty (unconfigured local dev), rejects remote calls unless explicitly left open.
    """
    if not settings.owner_api_key:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail='PORTFOLIO_OWNER_API_KEY is not configured in backend/.env. Set it to authorize sync/import operations.',
        )
    if not x_owner_key or not hmac.compare_digest(x_owner_key, settings.owner_api_key):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail='Invalid or missing X-Owner-Key header.',
        )


def optional_read_auth(
    x_owner_key: str | None = Header(default=None, alias='X-Owner-Key'),
    settings: Settings = Depends(get_settings),
) -> None:
    if not settings.require_auth_for_reads:
        return
    require_owner_mutation_auth(x_owner_key=x_owner_key, settings=settings)


@router.get('/auth/status')
def auth_status(settings: Settings = Depends(get_settings)):
    return {
        'success': True,
        'source': 'Saarthi360',
        'data': {
            'owner_key_configured': bool(settings.owner_api_key),
            'read_auth_required': settings.require_auth_for_reads,
            'upstream_configured': settings.upstream_configured,
            'upstream_mode': (
                'supabase'
                if settings.upstream_supabase_configured
                else 'apps_script_legacy'
                if settings.upstream_gas_configured
                else 'manual_import_only'
            ),
            'sync_interval_minutes': settings.sync_interval_minutes,
        },
        'message': (
            'Authorized upstream configured.'
            if settings.upstream_configured
            else 'Upstream credentials not configured; use CSV/JSON manual import fallback.'
        ),
    }
