from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from ..config import Settings, get_settings
from ..database import get_db
from ..schemas.saarthi_schemas import ApiEnvelope
from ..services import saarthi_data_service as svc
from .saarthi_auth import optional_read_auth

router = APIRouter(prefix='/api/saarthi', tags=['saarthi-profile'])


@router.get('/profile', response_model=ApiEnvelope, dependencies=[Depends(optional_read_auth)])
def read_profile(db: Session = Depends(get_db), settings: Settings = Depends(get_settings)):
    profile = svc.get_profile(db, settings.owner_scope_id)
    last = svc.get_last_sync(db, settings.owner_scope_id)
    last_iso = last.created_at.isoformat() if last and last.created_at else None
    stale = bool(last and last.status in ('failed', 'partial'))
    if not profile:
        return ApiEnvelope(
            success=True,
            source='Saarthi360',
            last_synced=last_iso,
            status='no_data',
            stale=stale,
            data=None,
            message='No authorized student profile record available yet.',
        )
    return ApiEnvelope(
        success=True,
        source=profile['source'],
        last_synced=profile['synced_at'] or last_iso,
        status='partial' if stale else 'completed',
        stale=stale,
        data=profile,
        message='Student profile retrieved successfully.',
    )
