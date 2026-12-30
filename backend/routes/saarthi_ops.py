import json
from typing import Optional
from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile, status
from pydantic import ValidationError
from sqlalchemy.orm import Session
from ..config import Settings, get_settings
from ..database import get_db
from ..schemas.saarthi_schemas import ApiEnvelope, SaarthiJsonImportPayload
from ..services import saarthi_data_service as svc
from ..services.saarthi_mapper import (
    is_raw_saarthi_coding_array,
    sanitize_raw_coding_submissions,
)
from ..services.saarthi_sync_service import run_sync
from .saarthi_auth import optional_read_auth, require_owner_mutation_auth

router = APIRouter(prefix='/api/saarthi', tags=['saarthi-ops'])


@router.get('/overview', response_model=ApiEnvelope, dependencies=[Depends(optional_read_auth)])
def read_overview(db: Session = Depends(get_db), settings: Settings = Depends(get_settings)):
    overview = svc.get_overview(db, settings.owner_scope_id)
    last = overview.get('last_sync_record')
    kpis = overview.get('kpis', {})
    has_any = any(
        kpis.get(k) is not None
        for k in ('total_tests', 'total_modules', 'total_assignments', 'coding_tests', 'earned_badges', 'placement_items')
    )
    stale = bool(last and last.get('status') in ('failed', 'partial'))
    envelope_status = (
        'auth_required'
        if not has_any and last and last.get('status') == 'auth_required'
        else 'no_data'
        if not has_any
        else 'partial'
        if stale
        else 'completed'
    )
    return ApiEnvelope(
        success=True,
        source=last['source'] if last else 'Saarthi360',
        last_synced=last['created_at'] if last else None,
        status=envelope_status,
        stale=stale,
        data=overview,
        message=(
            'Overview aggregated from stored student records.'
            if has_any
            else 'No Saarthi 360 student records stored yet. Configure authorized credentials or import CSV/JSON.'
        ),
    )


@router.post('/sync', response_model=ApiEnvelope, dependencies=[Depends(require_owner_mutation_auth)])
def trigger_sync(db: Session = Depends(get_db), settings: Settings = Depends(get_settings)):
    result = run_sync(db, settings, trigger_type='manual_sync')
    ok = result['status'] in ('completed', 'partial')
    return ApiEnvelope(
        success=ok,
        source=result['source'],
        last_synced=result['last_synced'],
        status=result['status'],
        stale=result['status'] in ('failed', 'partial', 'auth_required'),
        data={'records_updated': result['records_updated'], 'errors': result['errors']},
        message=result['message'],
    )


@router.post(
    '/import/json',
    response_model=ApiEnvelope,
    dependencies=[Depends(require_owner_mutation_auth)],
)
def import_json_body(
    payload: SaarthiJsonImportPayload,
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_settings),
):
    updated = svc.apply_json_import(db, settings.owner_scope_id, payload, source_label='manual_import_json')
    last = svc.get_last_sync(db, settings.owner_scope_id)
    return ApiEnvelope(
        success=True,
        source='manual_import_json',
        last_synced=last.created_at.isoformat() if last and last.created_at else None,
        status='completed',
        stale=False,
        data={'records_updated': updated},
        message=f'Validated and imported {updated} record(s) from JSON payload.',
    )


@router.post(
    '/import',
    response_model=ApiEnvelope,
    dependencies=[Depends(require_owner_mutation_auth)],
)
async def import_file_upload(
    file: UploadFile = File(...),
    category: Optional[str] = Form(default=None),
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_settings),
):
    """
    Manual import fallback for user-downloaded CSV, JSON, or PDF reports.
    Limits upload size to 5 MB and validates schema before persisting.
    """
    content = await file.read()
    if len(content) == 0:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail='Uploaded file is empty.')
    if len(content) > 5 * 1024 * 1024:
        raise HTTPException(status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE, detail='File exceeds 5 MB limit.')

    filename = (file.filename or '').lower()
    if filename.endswith('.json'):
        source_label = 'manual_import_json'
        try:
            raw = json.loads(content.decode('utf-8-sig'))
            if is_raw_saarthi_coding_array(raw):
                raw = sanitize_raw_coding_submissions(raw)
                source_label = 'manual_import_saarthi_coding_json'
            payload = SaarthiJsonImportPayload.model_validate(raw)
        except (ValueError, UnicodeDecodeError, ValidationError) as exc:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=f'Invalid JSON report: {exc}')
        updated = svc.apply_json_import(db, settings.owner_scope_id, payload, source_label=source_label)
        last = svc.get_last_sync(db, settings.owner_scope_id)
        return ApiEnvelope(
            success=True,
            source=source_label,
            last_synced=last.created_at.isoformat() if last and last.created_at else None,
            status='completed',
            stale=False,
            data={'records_updated': updated},
            message=(
                f'Sanitized (proctoring fields stripped) and imported {updated} record(s) from {file.filename}.'
                if source_label == 'manual_import_saarthi_coding_json'
                else f'Validated and imported {updated} record(s) from {file.filename}.'
            ),
        )

    if filename.endswith('.csv'):
        if not category:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail='CSV import requires form field "category" (scores, modules, assignments, or coding).',
            )
        try:
            payload = svc.parse_csv_import(content, category)
        except (ValueError, UnicodeDecodeError, ValidationError) as exc:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=f'Invalid CSV report: {exc}')
        updated = svc.apply_json_import(
            db, settings.owner_scope_id, payload, source_label=f'manual_import_csv:{category}'
        )
        last = svc.get_last_sync(db, settings.owner_scope_id)
        return ApiEnvelope(
            success=True,
            source=f'manual_import_csv:{category}',
            last_synced=last.created_at.isoformat() if last and last.created_at else None,
            status='completed',
            stale=False,
            data={'records_updated': updated},
            message=f'Validated and imported {updated} {category} record(s) from {file.filename}.',
        )

    if filename.endswith('.pdf'):
        try:
            preview = svc.extract_pdf_preview(content)
        except Exception as exc:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=f'Could not read PDF: {exc}')
        return ApiEnvelope(
            success=True,
            source='manual_import_pdf_preview',
            last_synced=None,
            status='partial',
            stale=False,
            data=preview,
            message=preview['note'],
        )

    raise HTTPException(
        status_code=status.HTTP_400_BAD_REQUEST,
        detail='Unsupported file type. Upload .json, .csv, or .pdf.',
    )
