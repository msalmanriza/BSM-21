"""Rate limiter in-memory ringan untuk endpoint autentikasi/registrasi.

Cocok untuk deployment single-process (uvicorn). Bila aplikasi diskalakan ke
banyak worker, gunakan penyimpanan bersama seperti Redis di lapisan depan.
"""

import threading
import time
from collections import defaultdict, deque

from fastapi import HTTPException, Request, status


class SlidingWindowRateLimiter:
    def __init__(self, max_attempts: int, window_seconds: int):
        self.max_attempts = max_attempts
        self.window_seconds = window_seconds
        self._events: dict[str, deque[float]] = defaultdict(deque)
        self._lock = threading.Lock()

    def allow(self, key: str) -> tuple[bool, int]:
        now = time.monotonic()
        cutoff = now - self.window_seconds

        with self._lock:
            events = self._events[key]
            while events and events[0] <= cutoff:
                events.popleft()

            if len(events) >= self.max_attempts:
                retry_after = max(1, int(self.window_seconds - (now - events[0])) + 1)
                return False, retry_after

            events.append(now)
            # Bersihkan key lama secara berkala agar memori tidak membengkak.
            if len(self._events) > 10000:
                stale_keys = [
                    item_key
                    for item_key, item_events in self._events.items()
                    if not item_events or item_events[-1] <= cutoff
                ]
                for item_key in stale_keys:
                    self._events.pop(item_key, None)

            return True, 0

    def reset(self) -> None:
        with self._lock:
            self._events.clear()


login_ip_limiter = SlidingWindowRateLimiter(max_attempts=50, window_seconds=300)
login_account_limiter = SlidingWindowRateLimiter(max_attempts=10, window_seconds=300)
register_ip_limiter = SlidingWindowRateLimiter(max_attempts=30, window_seconds=600)


def _client_ip(request: Request) -> str:
    return request.client.host if request.client else "unknown"


def enforce_login_rate_limit(request: Request, email: str) -> None:
    ip = _client_ip(request)
    normalized_email = (email or "").strip().lower()[:254]

    allowed_ip, retry_ip = login_ip_limiter.allow(f"ip:{ip}")
    allowed_account, retry_account = login_account_limiter.allow(
        f"account:{ip}:{normalized_email}"
    )

    if not allowed_ip or not allowed_account:
        retry_after = max(retry_ip, retry_account)
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Terlalu banyak percobaan login. Silakan coba lagi beberapa saat lagi.",
            headers={"Retry-After": str(retry_after)},
        )


def enforce_register_rate_limit(request: Request) -> None:
    ip = _client_ip(request)
    allowed, retry_after = register_ip_limiter.allow(f"register:{ip}")
    if not allowed:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Terlalu banyak permintaan pembuatan akun. Silakan coba lagi nanti.",
            headers={"Retry-After": str(retry_after)},
        )
