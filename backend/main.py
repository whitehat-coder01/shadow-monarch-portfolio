import asyncio
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from .config import get_settings
from .database import SessionLocal, init_db
from .routes import (
    saarthi_assignments,
    saarthi_auth,
    saarthi_badges,
    saarthi_coding,
    saarthi_modules,
    saarthi_ops,
    saarthi_placement,
    saarthi_profile,
    saarthi_scores,
)
from .services.saarthi_sync_service import run_sync

settings = get_settings()


async def _scheduled_sync_loop():
    interval = max(5, settings.sync_interval_minutes) * 60
    while True:
        await asyncio.sleep(interval)
        if not settings.upstream_configured:
            continue
        db = SessionLocal()
        try:
            run_sync(db, settings, trigger_type='scheduled')
        finally:
            db.close()


@asynccontextmanager
async def lifespan(_app: FastAPI):
    init_db()
    task = None
    if settings.sync_interval_minutes > 0 and settings.upstream_configured:
        task = asyncio.create_task(_scheduled_sync_loop())
    try:
        yield
    finally:
        if task:
            task.cancel()


app = FastAPI(
    title='Shadow Monarch — Saarthi 360 Integration API',
    version='1.0.0',
    description='Owner-scoped FastAPI backend serving authorized Saarthi 360 academic records and manual CSV/JSON imports.',
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=False,
    allow_methods=['GET', 'POST', 'OPTIONS'],
    allow_headers=['Content-Type', 'X-Owner-Key'],
)


@app.middleware('http')
async def add_security_headers(request: Request, call_next):
    response = await call_next(request)
    response.headers['X-Content-Type-Options'] = 'nosniff'
    response.headers['X-Frame-Options'] = 'DENY'
    response.headers['Referrer-Policy'] = 'no-referrer'
    if request.url.path.startswith('/api/saarthi/'):
        response.headers['Cache-Control'] = 'no-store'
    return response


@app.get('/api/health')
def health():
    return {'status': 'ok', 'service': 'saarthi-integration-backend'}


app.include_router(saarthi_auth.router)
app.include_router(saarthi_profile.router)
app.include_router(saarthi_scores.router)
app.include_router(saarthi_modules.router)
app.include_router(saarthi_assignments.router)
app.include_router(saarthi_coding.router)
app.include_router(saarthi_badges.router)
app.include_router(saarthi_placement.router)
app.include_router(saarthi_ops.router)
