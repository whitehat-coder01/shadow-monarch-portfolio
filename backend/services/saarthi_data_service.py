import csv
import io
import json
from datetime import datetime, timezone
from typing import Any, Optional
from sqlalchemy.orm import Session
from ..models.saarthi_models import (
    SaarthiAssignment,
    SaarthiBadge,
    SaarthiCodingResult,
    SaarthiModuleProgress,
    SaarthiPlacementData,
    SaarthiStudentProfile,
    SaarthiSyncHistory,
    SaarthiTestScore,
)
from ..schemas.saarthi_schemas import SaarthiJsonImportPayload
from .saarthi_mapper import make_external_key, safe_percentage


def _iso(dt: Optional[datetime]) -> Optional[str]:
    if not dt:
        return None
    if dt.tzinfo is None:
        return dt.replace(tzinfo=timezone.utc).isoformat()
    return dt.isoformat()


def _parse_topics(raw: Optional[str]) -> list[str]:
    if not raw:
        return []
    try:
        v = json.loads(raw)
        return [str(x) for x in v] if isinstance(v, list) else []
    except ValueError:
        return []


def get_last_sync(db: Session, owner_scope: str) -> Optional[SaarthiSyncHistory]:
    return (
        db.query(SaarthiSyncHistory)
        .filter(SaarthiSyncHistory.owner_scope == owner_scope)
        .order_by(SaarthiSyncHistory.id.desc())
        .first()
    )


def get_profile(db: Session, owner_scope: str) -> Optional[dict[str, Any]]:
    row = (
        db.query(SaarthiStudentProfile)
        .filter(SaarthiStudentProfile.owner_scope == owner_scope)
        .first()
    )
    if not row:
        return None
    return {
        'student_ref': row.student_ref,
        'full_name': row.full_name,
        'program': row.program,
        'batch': row.batch,
        'status': row.status,
        'source': row.source,
        'synced_at': _iso(row.synced_at),
    }


def get_scores(db: Session, owner_scope: str) -> list[dict[str, Any]]:
    rows = (
        db.query(SaarthiTestScore)
        .filter(SaarthiTestScore.owner_scope == owner_scope)
        .order_by(SaarthiTestScore.test_date.desc(), SaarthiTestScore.id.desc())
        .all()
    )
    return [
        {
            'id': r.id,
            'test_name': r.test_name,
            'subject': r.subject,
            'module_name': r.module_name,
            'obtained_marks': r.obtained_marks,
            'max_marks': r.max_marks,
            'percentage': r.percentage,
            'test_date': r.test_date,
            'source': r.source,
        }
        for r in rows
    ]


def get_modules(db: Session, owner_scope: str) -> list[dict[str, Any]]:
    rows = (
        db.query(SaarthiModuleProgress)
        .filter(SaarthiModuleProgress.owner_scope == owner_scope)
        .order_by(SaarthiModuleProgress.id.asc())
        .all()
    )
    return [
        {
            'id': r.id,
            'module_name': r.module_name,
            'completion_status': r.completion_status,
            'completion_pct': r.completion_pct,
            'completed_topics': _parse_topics(r.completed_topics),
            'pending_topics': _parse_topics(r.pending_topics),
            'last_updated': r.last_updated,
            'source': r.source,
        }
        for r in rows
    ]


def get_assignments(db: Session, owner_scope: str) -> list[dict[str, Any]]:
    rows = (
        db.query(SaarthiAssignment)
        .filter(SaarthiAssignment.owner_scope == owner_scope)
        .order_by(SaarthiAssignment.due_date.asc(), SaarthiAssignment.id.desc())
        .all()
    )
    return [
        {
            'id': r.id,
            'assignment_name': r.assignment_name,
            'subject': r.subject,
            'submission_status': r.submission_status,
            'due_date': r.due_date,
            'submitted_date': r.submitted_date,
            'evaluation_status': r.evaluation_status,
            'marks': r.marks,
            'max_marks': r.max_marks,
            'source': r.source,
        }
        for r in rows
    ]


def get_coding(db: Session, owner_scope: str) -> list[dict[str, Any]]:
    rows = (
        db.query(SaarthiCodingResult)
        .filter(SaarthiCodingResult.owner_scope == owner_scope)
        .order_by(SaarthiCodingResult.test_date.desc(), SaarthiCodingResult.id.desc())
        .all()
    )
    return [
        {
            'id': r.id,
            'test_name': r.test_name,
            'language': r.language,
            'submission_status': r.submission_status,
            'score': r.score,
            'max_score': r.max_score,
            'total_problems': r.total_problems,
            'solved_problems': r.solved_problems,
            'test_date': r.test_date,
            'source': r.source,
        }
        for r in rows
    ]


def get_badges(db: Session, owner_scope: str) -> list[dict[str, Any]]:
    rows = (
        db.query(SaarthiBadge)
        .filter(SaarthiBadge.owner_scope == owner_scope)
        .order_by(SaarthiBadge.id.desc())
        .all()
    )
    return [
        {
            'id': r.id,
            'badge_name': r.badge_name,
            'description': r.description,
            'earned_date': r.earned_date,
            'category': r.category,
            'source': r.source,
        }
        for r in rows
    ]


def get_placement(db: Session, owner_scope: str) -> list[dict[str, Any]]:
    rows = (
        db.query(SaarthiPlacementData)
        .filter(SaarthiPlacementData.owner_scope == owner_scope)
        .order_by(SaarthiPlacementData.recorded_date.desc(), SaarthiPlacementData.id.desc())
        .all()
    )
    return [
        {
            'id': r.id,
            'item_type': r.item_type,
            'title': r.title,
            'status': r.status,
            'notes': r.notes,
            'recorded_date': r.recorded_date,
            'source': r.source,
        }
        for r in rows
    ]


def get_overview(db: Session, owner_scope: str) -> dict[str, Any]:
    """Compute strictly honest KPI summary cards — null when source data is absent."""
    scores = get_scores(db, owner_scope)
    modules = get_modules(db, owner_scope)
    assignments = get_assignments(db, owner_scope)
    coding = get_coding(db, owner_scope)
    badges = get_badges(db, owner_scope)
    placement = get_placement(db, owner_scope)
    profile = get_profile(db, owner_scope)
    last_sync = get_last_sync(db, owner_scope)

    valid_pcts = [s['percentage'] for s in scores if s['percentage'] is not None]
    avg_pct = round(sum(valid_pcts) / len(valid_pcts), 2) if valid_pcts else None

    completed_modules = (
        sum(
            1
            for m in modules
            if (m['completion_status'] or '').lower() in {'completed', 'complete', 'done'}
        )
        if modules
        else None
    )
    completed_assignments = (
        sum(
            1
            for a in assignments
            if (a['submission_status'] or '').lower() in {'submitted', 'completed', 'evaluated', 'graded'}
        )
        if assignments
        else None
    )

    coding_solved = [c['solved_problems'] for c in coding if c['solved_problems'] is not None]
    coding_total_probs = [c['total_problems'] for c in coding if c['total_problems'] is not None]

    return {
        'profile': profile,
        'kpis': {
            'total_tests': len(scores) if scores else None,
            'average_test_pct': avg_pct,
            'completed_modules': completed_modules,
            'total_modules': len(modules) if modules else None,
            'assignments_completed': completed_assignments,
            'total_assignments': len(assignments) if assignments else None,
            'coding_tests': len(coding) if coding else None,
            'coding_problems_solved': sum(coding_solved) if coding_solved else None,
            'coding_problems_total': sum(coding_total_probs) if coding_total_probs else None,
            'earned_badges': len(badges) if badges else None,
            'placement_items': len(placement) if placement else None,
        },
        'last_sync_record': {
            'status': last_sync.status,
            'source': last_sync.source,
            'trigger_type': last_sync.trigger_type,
            'records_updated': last_sync.records_updated,
            'message': last_sync.message,
            'created_at': _iso(last_sync.created_at),
        }
        if last_sync
        else None,
        'unsupported_upstream_categories': [
            {
                'category': 'badges',
                'reason': 'Saarthi 360 has no dedicated badges table in Supabase; badges are derived client-side inside their UI.',
            },
            {
                'category': 'external_oauth',
                'reason': 'Saarthi 360 does not expose a public third-party OAuth/API flow; use authorized backend env credentials or CSV/JSON import.',
            },
        ],
    }


def apply_json_import(
    db: Session,
    owner_scope: str,
    payload: SaarthiJsonImportPayload,
    source_label: str = 'manual_import_json',
) -> int:
    """Upsert validated student records transactionally without creating duplicates."""
    now = datetime.now(timezone.utc)
    updated = 0

    try:
        if payload.profile:
            row = (
                db.query(SaarthiStudentProfile)
                .filter(SaarthiStudentProfile.owner_scope == owner_scope)
                .first()
            )
            if not row:
                row = SaarthiStudentProfile(owner_scope=owner_scope)
                db.add(row)
            if payload.profile.student_ref is not None:
                row.student_ref = payload.profile.student_ref
            if payload.profile.full_name is not None:
                row.full_name = payload.profile.full_name
            if payload.profile.program is not None:
                row.program = payload.profile.program
            if payload.profile.batch is not None:
                row.batch = payload.profile.batch
            if payload.profile.status is not None:
                row.status = payload.profile.status
            row.source = source_label
            row.synced_at = now
            updated += 1

        for s in payload.scores:
            key = make_external_key('score', s.test_name, s.subject, s.test_date)
            row = (
                db.query(SaarthiTestScore)
                .filter_by(owner_scope=owner_scope, external_key=key)
                .first()
            )
            if not row:
                row = SaarthiTestScore(owner_scope=owner_scope, external_key=key, test_name=s.test_name)
                db.add(row)
            row.subject = s.subject
            row.module_name = s.module_name
            row.obtained_marks = s.obtained_marks
            row.max_marks = s.max_marks
            row.percentage = safe_percentage(s.obtained_marks, s.max_marks, s.percentage)
            row.test_date = s.test_date
            row.source = source_label
            row.synced_at = now
            updated += 1

        for m in payload.modules:
            key = make_external_key('module', m.module_name)
            row = (
                db.query(SaarthiModuleProgress)
                .filter_by(owner_scope=owner_scope, external_key=key)
                .first()
            )
            if not row:
                row = SaarthiModuleProgress(owner_scope=owner_scope, external_key=key, module_name=m.module_name)
                db.add(row)
            row.completion_status = m.completion_status
            row.completion_pct = m.completion_pct
            row.completed_topics = json.dumps(m.completed_topics)
            row.pending_topics = json.dumps(m.pending_topics)
            row.last_updated = m.last_updated
            row.source = source_label
            row.synced_at = now
            updated += 1

        for a in payload.assignments:
            key = make_external_key('assignment', a.assignment_name, a.subject, a.due_date)
            row = (
                db.query(SaarthiAssignment)
                .filter_by(owner_scope=owner_scope, external_key=key)
                .first()
            )
            if not row:
                row = SaarthiAssignment(
                    owner_scope=owner_scope, external_key=key, assignment_name=a.assignment_name
                )
                db.add(row)
            row.subject = a.subject
            row.submission_status = a.submission_status
            row.due_date = a.due_date
            row.submitted_date = a.submitted_date
            row.evaluation_status = a.evaluation_status
            row.marks = a.marks
            row.max_marks = a.max_marks
            row.source = source_label
            row.synced_at = now
            updated += 1

        for c in payload.coding:
            key = make_external_key('coding', c.test_name, c.language, c.test_date)
            row = (
                db.query(SaarthiCodingResult)
                .filter_by(owner_scope=owner_scope, external_key=key)
                .first()
            )
            if not row:
                row = SaarthiCodingResult(owner_scope=owner_scope, external_key=key, test_name=c.test_name)
                db.add(row)
            row.language = c.language
            row.submission_status = c.submission_status
            row.score = c.score
            row.max_score = c.max_score
            row.total_problems = c.total_problems
            row.solved_problems = c.solved_problems
            row.test_date = c.test_date
            row.source = source_label
            row.synced_at = now
            updated += 1

        for b in payload.badges:
            key = make_external_key('badge', b.badge_name, b.earned_date)
            row = (
                db.query(SaarthiBadge)
                .filter_by(owner_scope=owner_scope, external_key=key)
                .first()
            )
            if not row:
                row = SaarthiBadge(owner_scope=owner_scope, external_key=key, badge_name=b.badge_name)
                db.add(row)
            row.description = b.description
            row.earned_date = b.earned_date
            row.category = b.category
            row.source = source_label
            row.synced_at = now
            updated += 1

        for p in payload.placement:
            key = make_external_key('placement', p.item_type, p.title, p.recorded_date)
            row = (
                db.query(SaarthiPlacementData)
                .filter_by(owner_scope=owner_scope, external_key=key)
                .first()
            )
            if not row:
                row = SaarthiPlacementData(
                    owner_scope=owner_scope, external_key=key, item_type=p.item_type, title=p.title
                )
                db.add(row)
            row.status = p.status
            row.notes = p.notes
            row.recorded_date = p.recorded_date
            row.source = source_label
            row.synced_at = now
            updated += 1

        db.add(
            SaarthiSyncHistory(
                owner_scope=owner_scope,
                trigger_type='manual_import',
                status='success',
                source=source_label,
                records_updated=updated,
                message=f'Imported {updated} verified record(s) from {source_label}.',
                created_at=now,
            )
        )
        db.commit()
        return updated
    except Exception:
        db.rollback()
        raise


def _to_float(val: Any) -> Optional[float]:
    if val is None or str(val).strip() == '':
        return None
    try:
        return float(str(val).strip())
    except ValueError:
        return None


def _to_int(val: Any) -> Optional[int]:
    f = _to_float(val)
    return int(f) if f is not None else None


def parse_csv_import(content: bytes, category: str) -> SaarthiJsonImportPayload:
    text = content.decode('utf-8-sig', errors='strict')
    reader = csv.DictReader(io.StringIO(text))
    rows = [{(k or '').strip().lower(): (v or '').strip() for k, v in r.items()} for r in reader]
    if not rows:
        raise ValueError('CSV file contains no data rows.')

    cat = category.strip().lower()
    if cat == 'scores':
        scores = []
        for r in rows:
            name = r.get('test_name') or r.get('test') or r.get('name')
            if not name:
                continue
            scores.append({
                'test_name': name,
                'subject': r.get('subject') or None,
                'module_name': r.get('module_name') or r.get('module') or None,
                'obtained_marks': _to_float(r.get('obtained_marks') or r.get('marks')),
                'max_marks': _to_float(r.get('max_marks')),
                'percentage': _to_float(r.get('percentage') or r.get('pct')),
                'test_date': r.get('test_date') or r.get('date') or None,
            })
        if not scores:
            raise ValueError('No valid score rows found. Include column "test_name".')
        return SaarthiJsonImportPayload(scores=scores)

    if cat == 'modules':
        modules = []
        for r in rows:
            name = r.get('module_name') or r.get('module') or r.get('name')
            if not name:
                continue
            modules.append({
                'module_name': name,
                'completion_status': r.get('completion_status') or r.get('status') or None,
                'completion_pct': _to_float(r.get('completion_pct') or r.get('percentage')),
                'completed_topics': [t.strip() for t in (r.get('completed_topics') or '').split(';') if t.strip()],
                'pending_topics': [t.strip() for t in (r.get('pending_topics') or '').split(';') if t.strip()],
                'last_updated': r.get('last_updated') or None,
            })
        if not modules:
            raise ValueError('No valid module rows found. Include column "module_name".')
        return SaarthiJsonImportPayload(modules=modules)

    if cat == 'assignments':
        assignments = []
        for r in rows:
            name = r.get('assignment_name') or r.get('assignment') or r.get('name')
            if not name:
                continue
            assignments.append({
                'assignment_name': name,
                'subject': r.get('subject') or None,
                'submission_status': r.get('submission_status') or r.get('status') or None,
                'due_date': r.get('due_date') or None,
                'submitted_date': r.get('submitted_date') or None,
                'evaluation_status': r.get('evaluation_status') or None,
                'marks': _to_float(r.get('marks')),
                'max_marks': _to_float(r.get('max_marks')),
            })
        if not assignments:
            raise ValueError('No valid assignment rows found. Include column "assignment_name".')
        return SaarthiJsonImportPayload(assignments=assignments)

    if cat == 'coding':
        coding = []
        for r in rows:
            name = r.get('test_name') or r.get('title') or r.get('name')
            if not name:
                continue
            coding.append({
                'test_name': name,
                'language': r.get('language') or None,
                'submission_status': r.get('submission_status') or r.get('status') or None,
                'score': _to_float(r.get('score')),
                'max_score': _to_float(r.get('max_score')),
                'total_problems': _to_int(r.get('total_problems')),
                'solved_problems': _to_int(r.get('solved_problems')),
                'test_date': r.get('test_date') or r.get('date') or None,
            })
        if not coding:
            raise ValueError('No valid coding rows found. Include column "test_name".')
        return SaarthiJsonImportPayload(coding=coding)

    raise ValueError(f'Unsupported CSV category "{category}". Use scores, modules, assignments, or coding.')


def extract_pdf_preview(content: bytes) -> dict[str, Any]:
    """Safely inspect text content from a user-uploaded PDF report without fabricating fields."""
    from pypdf import PdfReader

    reader = PdfReader(io.BytesIO(content))
    pages = len(reader.pages)
    extracted = '\n'.join((p.extract_text() or '') for p in reader.pages[:5]).strip()
    return {
        'pages': pages,
        'text_length': len(extracted),
        'preview': extracted[:600],
        'note': (
            'PDF text extracted for inspection. Because Saarthi 360 PDF layouts vary, '
            'automatic numeric import is intentionally disabled — export CSV or JSON to populate structured charts.'
        ),
    }
