import hashlib
from typing import Optional


def make_external_key(prefix: str, *parts: Optional[str]) -> str:
    """Deterministic deduplication key so repeated syncs/imports never duplicate rows."""
    joined = '|'.join((p or '').strip().lower() for p in parts)
    digest = hashlib.sha256(f'{prefix}:{joined}'.encode('utf-8')).hexdigest()[:20]
    return f'{prefix}_{digest}'


def safe_percentage(
    obtained: Optional[float],
    maximum: Optional[float],
    explicit_pct: Optional[float] = None,
) -> Optional[float]:
    """Never calculate percentage when maximum marks are missing or zero."""
    if explicit_pct is not None:
        return round(max(0.0, min(100.0, float(explicit_pct))), 2)
    if obtained is None or maximum is None:
        return None
    if maximum <= 0:
        return None
    return round(max(0.0, min(100.0, (float(obtained) / float(maximum)) * 100.0)), 2)


def map_supabase_profile(row: dict) -> dict:
    return {
        'student_ref': str(row.get('id')) if row.get('id') is not None else None,
        'full_name': row.get('name'),
        'program': str(row.get('course_id')) if row.get('course_id') is not None else None,
        'batch': str(row.get('batch_id')) if row.get('batch_id') is not None else None,
        'status': row.get('status'),
    }


def map_supabase_score(row: dict) -> dict:
    obtained = row.get('score')
    maximum = row.get('maxScore') or row.get('max_score')
    pct = safe_percentage(obtained, maximum, row.get('pct'))
    test_name = row.get('setId') or row.get('testName') or f"Test {row.get('id', 'Unknown')}"
    return {
        'external_key': make_external_key('score', str(row.get('id', '')), str(test_name), str(row.get('date', ''))),
        'test_name': str(test_name),
        'subject': row.get('subject') or row.get('moduleId'),
        'module_name': row.get('moduleId'),
        'obtained_marks': float(obtained) if obtained is not None else None,
        'max_marks': float(maximum) if maximum is not None else None,
        'percentage': pct,
        'test_date': str(row.get('date')) if row.get('date') else None,
    }


def map_supabase_coding(row: dict, question_map: dict[str, dict]) -> dict:
    qid = str(row.get('questionId', ''))
    q = question_map.get(qid, {})
    max_score = q.get('maxScore')
    score = row.get('score')
    passed = row.get('passed')
    total = row.get('total')
    return {
        'external_key': make_external_key('coding', str(row.get('id', '')), qid, str(row.get('submittedAt', ''))),
        'test_name': q.get('title') or f'Coding Challenge {qid or row.get("id", "")}',
        'language': q.get('language'),
        'submission_status': 'Submitted' if row.get('submittedAt') else None,
        'score': float(score) if score is not None else None,
        'max_score': float(max_score) if max_score is not None else None,
        'total_problems': int(total) if total is not None else None,
        'solved_problems': int(passed) if passed is not None else None,
        'test_date': str(row.get('submittedAt')) if row.get('submittedAt') else None,
    }


def map_supabase_placement(row: dict) -> dict:
    return {
        'external_key': make_external_key('placement', str(row.get('id', '')), str(row.get('created_at', ''))),
        'item_type': row.get('type') or 'review',
        'title': row.get('title') or 'Placement Review',
        'status': row.get('status') or row.get('readiness_status'),
        'notes': row.get('remarks') or row.get('notes'),
        'recorded_date': str(row.get('created_at')) if row.get('created_at') else None,
    }


STRIPPED_PROCTORING_FIELDS = frozenset({
    'tabSwitches',
    'pasteAttempts',
    'aiFlags',
    'violations',
    'approved',
    'tab_switches',
    'paste_attempts',
    'ai_flags',
})


def is_raw_saarthi_coding_array(raw: object) -> bool:
    """Detect a raw Saarthi 360 coding_submissions JSON export array."""
    if not isinstance(raw, list) or not raw:
        return False
    sample = raw[0]
    if not isinstance(sample, dict):
        return False
    has_qid = 'questionId' in sample or 'question_id' in sample
    has_metrics = any(k in sample for k in ('passed', 'total', 'submittedAt', 'submitted_at'))
    return has_qid and has_metrics


def sanitize_raw_coding_submissions(raw_rows: list[dict]) -> dict:
    """
    Convert raw Saarthi 360 coding_submissions rows into a privacy-safe
    SaarthiJsonImportPayload dict:
      - Explicitly drops proctoring/integrity fields (tabSwitches, pasteAttempts,
        aiFlags, violations, approved).
      - Never fabricates language, max_score, or question titles.
      - Labels questionId honestly as 'Question #<id>'.
      - Maps passed/total test cases into solved_problems/total_problems only
        as integer counts returned by the export.
      - Rejects mixed studentId values to prevent cross-student leakage.
    """
    student_ids: set[str] = set()
    student_name: Optional[str] = None
    coding_items: list[dict] = []

    for row in raw_rows:
        if not isinstance(row, dict):
            continue
        # Drop any sensitive proctoring/integrity fields immediately
        clean = {k: v for k, v in row.items() if k not in STRIPPED_PROCTORING_FIELDS}

        sid = clean.get('studentId') or clean.get('student_id')
        if sid is not None and str(sid).strip():
            student_ids.add(str(sid).strip())
        if not student_name:
            name_val = clean.get('studentName') or clean.get('student_name')
            if isinstance(name_val, str) and name_val.strip():
                student_name = name_val.strip()

        qid = clean.get('questionId') if clean.get('questionId') is not None else clean.get('question_id')
        sub_id = clean.get('id')
        if qid is not None:
            test_name = f'Question #{qid}'
        elif sub_id is not None:
            test_name = f'Submission #{sub_id}'
        else:
            continue

        submitted_at = clean.get('submittedAt') or clean.get('submitted_at')
        passed = clean.get('passed')
        total = clean.get('total')
        score = clean.get('score')

        coding_items.append({
            'test_name': test_name,
            'language': None,
            'submission_status': 'Submitted' if submitted_at else None,
            'score': float(score) if score is not None else None,
            'max_score': None,
            'total_problems': int(total) if total is not None else None,
            'solved_problems': int(passed) if passed is not None else None,
            'test_date': str(submitted_at) if submitted_at else None,
        })

    if len(student_ids) > 1:
        raise ValueError(
            f'Refusing import: file contains multiple studentId values ({sorted(student_ids)}). '
            'Upload only your own authorized records.'
        )
    if not coding_items:
        raise ValueError('No valid coding submission rows found in raw Saarthi JSON array.')

    profile = None
    if student_name or student_ids:
        profile = {
            'full_name': student_name,
            'student_ref': next(iter(student_ids)) if student_ids else None,
            'program': None,
            'batch': None,
            'status': 'Active',
        }

    return {
        'profile': profile,
        'coding': coding_items,
    }

