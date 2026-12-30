from datetime import datetime, timezone
from sqlalchemy import Column, DateTime, Float, Integer, String, Text, UniqueConstraint
from ..database import Base


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


class SaarthiStudentProfile(Base):
    __tablename__ = 'saarthi_student_profile'

    id = Column(Integer, primary_key=True, index=True)
    owner_scope = Column(String(64), nullable=False, unique=True, index=True)
    student_ref = Column(String(128), nullable=True)  # minimal non-sensitive reference
    full_name = Column(String(160), nullable=True)
    program = Column(String(120), nullable=True)
    batch = Column(String(120), nullable=True)
    status = Column(String(80), nullable=True)
    source = Column(String(64), nullable=False, default='unavailable')
    synced_at = Column(DateTime(timezone=True), nullable=True)
    updated_at = Column(DateTime(timezone=True), default=utcnow, onupdate=utcnow)


class SaarthiTestScore(Base):
    __tablename__ = 'saarthi_test_scores'
    __table_args__ = (
        UniqueConstraint('owner_scope', 'external_key', name='uq_score_owner_key'),
    )

    id = Column(Integer, primary_key=True, index=True)
    owner_scope = Column(String(64), nullable=False, index=True)
    external_key = Column(String(200), nullable=False)
    test_name = Column(String(200), nullable=False)
    subject = Column(String(120), nullable=True)
    module_name = Column(String(120), nullable=True)
    obtained_marks = Column(Float, nullable=True)
    max_marks = Column(Float, nullable=True)
    percentage = Column(Float, nullable=True)
    test_date = Column(String(40), nullable=True)
    source = Column(String(64), nullable=False, default='manual_import')
    synced_at = Column(DateTime(timezone=True), default=utcnow)


class SaarthiModuleProgress(Base):
    __tablename__ = 'saarthi_module_progress'
    __table_args__ = (
        UniqueConstraint('owner_scope', 'external_key', name='uq_module_owner_key'),
    )

    id = Column(Integer, primary_key=True, index=True)
    owner_scope = Column(String(64), nullable=False, index=True)
    external_key = Column(String(200), nullable=False)
    module_name = Column(String(200), nullable=False)
    completion_status = Column(String(64), nullable=True)
    completion_pct = Column(Float, nullable=True)
    completed_topics = Column(Text, nullable=True)  # JSON array string
    pending_topics = Column(Text, nullable=True)    # JSON array string
    last_updated = Column(String(40), nullable=True)
    source = Column(String(64), nullable=False, default='manual_import')
    synced_at = Column(DateTime(timezone=True), default=utcnow)


class SaarthiAssignment(Base):
    __tablename__ = 'saarthi_assignments'
    __table_args__ = (
        UniqueConstraint('owner_scope', 'external_key', name='uq_assignment_owner_key'),
    )

    id = Column(Integer, primary_key=True, index=True)
    owner_scope = Column(String(64), nullable=False, index=True)
    external_key = Column(String(200), nullable=False)
    assignment_name = Column(String(220), nullable=False)
    subject = Column(String(120), nullable=True)
    submission_status = Column(String(64), nullable=True)
    due_date = Column(String(40), nullable=True)
    submitted_date = Column(String(40), nullable=True)
    evaluation_status = Column(String(64), nullable=True)
    marks = Column(Float, nullable=True)
    max_marks = Column(Float, nullable=True)
    source = Column(String(64), nullable=False, default='manual_import')
    synced_at = Column(DateTime(timezone=True), default=utcnow)


class SaarthiCodingResult(Base):
    __tablename__ = 'saarthi_coding_results'
    __table_args__ = (
        UniqueConstraint('owner_scope', 'external_key', name='uq_coding_owner_key'),
    )

    id = Column(Integer, primary_key=True, index=True)
    owner_scope = Column(String(64), nullable=False, index=True)
    external_key = Column(String(200), nullable=False)
    test_name = Column(String(220), nullable=False)
    language = Column(String(64), nullable=True)
    submission_status = Column(String(64), nullable=True)
    score = Column(Float, nullable=True)
    max_score = Column(Float, nullable=True)
    total_problems = Column(Integer, nullable=True)
    solved_problems = Column(Integer, nullable=True)
    test_date = Column(String(40), nullable=True)
    source = Column(String(64), nullable=False, default='manual_import')
    synced_at = Column(DateTime(timezone=True), default=utcnow)


class SaarthiBadge(Base):
    __tablename__ = 'saarthi_badges'
    __table_args__ = (
        UniqueConstraint('owner_scope', 'external_key', name='uq_badge_owner_key'),
    )

    id = Column(Integer, primary_key=True, index=True)
    owner_scope = Column(String(64), nullable=False, index=True)
    external_key = Column(String(200), nullable=False)
    badge_name = Column(String(200), nullable=False)
    description = Column(Text, nullable=True)
    earned_date = Column(String(40), nullable=True)
    category = Column(String(80), nullable=True)
    source = Column(String(64), nullable=False, default='manual_import')
    synced_at = Column(DateTime(timezone=True), default=utcnow)


class SaarthiPlacementData(Base):
    __tablename__ = 'saarthi_placement_data'
    __table_args__ = (
        UniqueConstraint('owner_scope', 'external_key', name='uq_placement_owner_key'),
    )

    id = Column(Integer, primary_key=True, index=True)
    owner_scope = Column(String(64), nullable=False, index=True)
    external_key = Column(String(200), nullable=False)
    item_type = Column(String(80), nullable=False)  # readiness / assessment / interview / review
    title = Column(String(220), nullable=False)
    status = Column(String(80), nullable=True)
    notes = Column(Text, nullable=True)
    recorded_date = Column(String(40), nullable=True)
    source = Column(String(64), nullable=False, default='manual_import')
    synced_at = Column(DateTime(timezone=True), default=utcnow)


class SaarthiSyncHistory(Base):
    __tablename__ = 'saarthi_sync_history'

    id = Column(Integer, primary_key=True, index=True)
    owner_scope = Column(String(64), nullable=False, index=True)
    trigger_type = Column(String(32), nullable=False)  # manual_sync / manual_import / scheduled
    status = Column(String(40), nullable=False)        # success / partial / failed / auth_required
    source = Column(String(64), nullable=False)
    records_updated = Column(Integer, default=0)
    message = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), default=utcnow)
