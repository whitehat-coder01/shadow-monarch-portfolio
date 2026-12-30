from datetime import datetime, timezone
from sqlalchemy.orm import Session
from ..config import Settings
from ..models.saarthi_models import (
    SaarthiCodingResult,
    SaarthiPlacementData,
    SaarthiStudentProfile,
    SaarthiSyncHistory,
    SaarthiTestScore,
)
from .saarthi_client import SaarthiAuthRequiredError, SaarthiClient, SaarthiUpstreamError
from .saarthi_mapper import (
    map_supabase_coding,
    map_supabase_placement,
    map_supabase_profile,
    map_supabase_score,
)


def run_sync(db: Session, settings: Settings, trigger_type: str = 'manual_sync') -> dict:
    """
    Synchronizes authorized upstream Saarthi 360 data into local DB.
    Preserves previously verified rows when upstream fails or returns partial data.
    """
    owner = settings.owner_scope_id
    now = datetime.now(timezone.utc)
    client = SaarthiClient(settings)

    try:
        upstream = client.fetch_all_authorized()
    except SaarthiAuthRequiredError as exc:
        db.add(
            SaarthiSyncHistory(
                owner_scope=owner,
                trigger_type=trigger_type,
                status='auth_required',
                source='Saarthi360',
                records_updated=0,
                message=str(exc),
                created_at=now,
            )
        )
        db.commit()
        return {
            'status': 'auth_required',
            'source': 'Saarthi360',
            'records_updated': 0,
            'last_synced': None,
            'message': str(exc),
            'errors': [str(exc)],
        }
    except SaarthiUpstreamError as exc:
        db.add(
            SaarthiSyncHistory(
                owner_scope=owner,
                trigger_type=trigger_type,
                status='failed',
                source='Saarthi360',
                records_updated=0,
                message=str(exc),
                created_at=now,
            )
        )
        db.commit()
        return {
            'status': 'failed',
            'source': 'Saarthi360',
            'records_updated': 0,
            'last_synced': None,
            'message': str(exc),
            'errors': [str(exc)],
        }

    updated = 0
    source_label = upstream.get('source', 'Saarthi360')
    errors: list[str] = list(upstream.get('errors') or [])

    try:
        if upstream.get('profile'):
            mapped = map_supabase_profile(upstream['profile'])
            row = (
                db.query(SaarthiStudentProfile)
                .filter(SaarthiStudentProfile.owner_scope == owner)
                .first()
            )
            if not row:
                row = SaarthiStudentProfile(owner_scope=owner)
                db.add(row)
            row.student_ref = mapped['student_ref']
            row.full_name = mapped['full_name']
            row.program = mapped['program']
            row.batch = mapped['batch']
            row.status = mapped['status']
            row.source = source_label
            row.synced_at = now
            updated += 1

        for raw in upstream.get('scores') or []:
            mapped = map_supabase_score(raw)
            row = (
                db.query(SaarthiTestScore)
                .filter_by(owner_scope=owner, external_key=mapped['external_key'])
                .first()
            )
            if not row:
                row = SaarthiTestScore(
                    owner_scope=owner,
                    external_key=mapped['external_key'],
                    test_name=mapped['test_name'],
                )
                db.add(row)
            row.subject = mapped['subject']
            row.module_name = mapped['module_name']
            row.obtained_marks = mapped['obtained_marks']
            row.max_marks = mapped['max_marks']
            row.percentage = mapped['percentage']
            row.test_date = mapped['test_date']
            row.source = source_label
            row.synced_at = now
            updated += 1

        q_map = {str(q.get('id')): q for q in (upstream.get('coding_questions') or [])}
        for raw in upstream.get('coding') or []:
            mapped = map_supabase_coding(raw, q_map)
            row = (
                db.query(SaarthiCodingResult)
                .filter_by(owner_scope=owner, external_key=mapped['external_key'])
                .first()
            )
            if not row:
                row = SaarthiCodingResult(
                    owner_scope=owner,
                    external_key=mapped['external_key'],
                    test_name=mapped['test_name'],
                )
                db.add(row)
            row.language = mapped['language']
            row.submission_status = mapped['submission_status']
            row.score = mapped['score']
            row.max_score = mapped['max_score']
            row.total_problems = mapped['total_problems']
            row.solved_problems = mapped['solved_problems']
            row.test_date = mapped['test_date']
            row.source = source_label
            row.synced_at = now
            updated += 1

        for raw in upstream.get('placement') or []:
            mapped = map_supabase_placement(raw)
            row = (
                db.query(SaarthiPlacementData)
                .filter_by(owner_scope=owner, external_key=mapped['external_key'])
                .first()
            )
            if not row:
                row = SaarthiPlacementData(
                    owner_scope=owner,
                    external_key=mapped['external_key'],
                    item_type=mapped['item_type'],
                    title=mapped['title'],
                )
                db.add(row)
            row.status = mapped['status']
            row.notes = mapped['notes']
            row.recorded_date = mapped['recorded_date']
            row.source = source_label
            row.synced_at = now
            updated += 1

        status = 'partial' if errors else 'completed'
        msg = (
            f'Synchronized {updated} record(s) with {len(errors)} partial category warning(s).'
            if errors
            else f'Synchronized {updated} record(s) from {source_label}.'
        )
        db.add(
            SaarthiSyncHistory(
                owner_scope=owner,
                trigger_type=trigger_type,
                status=status,
                source=source_label,
                records_updated=updated,
                message=msg,
                created_at=now,
            )
        )
        db.commit()
        return {
            'status': status,
            'source': source_label,
            'records_updated': updated,
            'last_synced': now.isoformat(),
            'message': msg,
            'errors': errors,
        }
    except Exception:
        db.rollback()
        raise
