import os
from functools import lru_cache
from dotenv import load_dotenv

load_dotenv(os.path.join(os.path.dirname(__file__), '.env'))


class Settings:
    """Backend-only configuration. Never exposes secrets to frontend bundles."""

    database_url: str = os.getenv('DATABASE_URL', 'sqlite:///./saarthi_portfolio.db')
    owner_api_key: str = os.getenv('PORTFOLIO_OWNER_API_KEY', '')
    require_auth_for_reads: bool = os.getenv('REQUIRE_AUTH_FOR_READS', 'false').lower() == 'true'

    cors_origins: list[str] = [
        o.strip()
        for o in os.getenv(
            'CORS_ORIGINS',
            'http://localhost:5173,http://127.0.0.1:5173,http://localhost:4173,http://127.0.0.1:4173',
        ).split(',')
        if o.strip()
    ]

    # Authorized upstream settings (empty by default -> manual import fallback)
    saarthi_supabase_url: str = os.getenv('SAARTHI_SUPABASE_URL', '').rstrip('/')
    saarthi_supabase_anon_key: str = os.getenv('SAARTHI_SUPABASE_ANON_KEY', '')
    saarthi_student_id: str = os.getenv('SAARTHI_STUDENT_ID', '')
    saarthi_student_token: str = os.getenv('SAARTHI_STUDENT_TOKEN', '')
    saarthi_apps_script_url: str = os.getenv('SAARTHI_APPS_SCRIPT_URL', '').rstrip('/')

    request_timeout: float = float(os.getenv('SAARTHI_REQUEST_TIMEOUT', '12'))
    sync_interval_minutes: int = int(os.getenv('SAARTHI_SYNC_INTERVAL_MINUTES', '0'))

    # Canonical owner identifier isolating all stored records
    owner_scope_id: str = 'harsh-jadhav'

    @property
    def upstream_supabase_configured(self) -> bool:
        return bool(
            self.saarthi_supabase_url
            and self.saarthi_supabase_anon_key
            and self.saarthi_student_id
        )

    @property
    def upstream_gas_configured(self) -> bool:
        return bool(self.saarthi_apps_script_url and self.saarthi_student_id)

    @property
    def upstream_configured(self) -> bool:
        return self.upstream_supabase_configured or self.upstream_gas_configured


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    return Settings()
