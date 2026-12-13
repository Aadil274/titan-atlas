from fastapi import APIRouter, status
from fastapi.responses import JSONResponse

from app.ai.llm_client import is_llm_configured
from app.core.config import settings
from app.repositories import node_repository

router = APIRouter(tags=["Health"])


@router.get("/health")
def health_check():
    """Verify API availability, Neo4j connectivity, and LLM integration status."""
    llm_status = {
        "llm_configured": is_llm_configured(),
        "llm_model": settings.gemini_model,
    }
    try:
        if node_repository.ping():
            return {"status": "ok", "database": "connected", **llm_status}
    except Exception as exc:
        return JSONResponse(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            content={
                "status": "degraded",
                "database": "unreachable",
                "detail": str(exc),
                **llm_status,
            },
        )

    return JSONResponse(
        status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
        content={"status": "degraded", "database": "unreachable", **llm_status},
    )
