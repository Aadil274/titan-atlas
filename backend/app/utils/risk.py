from app.core.constants import (
    LOW,
    MEDIUM,
    HIGH,
    CRITICAL,
    LOW_RISK_THRESHOLD,
    MEDIUM_RISK_THRESHOLD,
    HIGH_RISK_THRESHOLD,
)


def get_risk_level(score: int) -> str:

    if score >= HIGH_RISK_THRESHOLD:
        return CRITICAL

    if score >= MEDIUM_RISK_THRESHOLD:
        return HIGH

    if score >= LOW_RISK_THRESHOLD:
        return MEDIUM

    return LOW