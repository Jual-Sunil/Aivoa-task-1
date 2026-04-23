from fastapi import APIRouter
from app.api.v1 import hcp, interactions, materials, agent, auth

api_router = APIRouter(prefix="/api/v1")
api_router.include_router(auth.router)
api_router.include_router(hcp.router)
api_router.include_router(interactions.router)
api_router.include_router(materials.router)
api_router.include_router(agent.router)