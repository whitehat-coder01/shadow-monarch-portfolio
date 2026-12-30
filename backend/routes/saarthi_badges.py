from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from ..config import Settings, get_settings
from ..database import get_db
from ..schemas.saarthi_schemas import ApiEnvelope
from ..services import saarthi_data_service as svc
from .saarthi_auth import optional_read_auth

router = APIRouter(prefix='/api/saarthi', tags=['saarthi-badges'])


@router.get('/badges', response_model=ApiEnvelope, dependencies=[Depends(optional_read_auth)])
def read_badges(db: Session = Depends(get_db), settings: Settings = Depends(get_settings)):
    items = svc.get_badges(db, settings.owner_scope_id)
    last = svc.get_last_sync(db, settings.owner_scope_id)
    last_iso = last.created_at.isoformat() if last and last.created_at else None
    return ApiEnvelope(
        success=True,
        source=items[0]['source'] if items else 'Saarthi360',
        last_synced=last_iso,
        status='completed' if items else 'no_data',
        stale=False,
        data=items,
        message=(
            f'Retrieved {len(items)} badge record(s).'
            if items
            else 'Badges are unavailable from Saarthi 360 upstream (no dedicated badges table). Import manually if desired.'
        ),
    )
