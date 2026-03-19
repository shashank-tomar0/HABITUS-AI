import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from backend.config import settings
from backend.routes.rooms import router as rooms_router
from backend.routes.sessions import router as sessions_router
from backend.routes.products import router as products_router
from backend.routes.purchases import router as purchases_router
from backend.routes.analytics import router as analytics_router

app = FastAPI(
    title=settings.PROJECT_NAME,
    openapi_url=f"{settings.API_V1_STR}/openapi.json"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register all routes matching the frontend lib/api.ts schema
app.include_router(rooms_router, prefix=f"{settings.API_V1_STR}/rooms", tags=["rooms"])
app.include_router(sessions_router, prefix=f"{settings.API_V1_STR}/sessions", tags=["sessions"])
app.include_router(products_router, prefix=f"{settings.API_V1_STR}/products", tags=["products"])
app.include_router(purchases_router, prefix=f"{settings.API_V1_STR}/purchases", tags=["purchases"])
app.include_router(analytics_router, prefix=f"{settings.API_V1_STR}/retailer", tags=["analytics"])

@app.get("/")
async def root():
    return {"message": "Habitus AI Backend", "status": "online", "agents": ["vision", "style", "layout", "commerce"]}

@app.get("/health")
async def health():
    return {
        "status": "healthy",
        "groq": bool(settings.GROQ_API_KEY),
        "replicate": bool(settings.REPLICATE_API_TOKEN),
    }

if __name__ == "__main__":
    uvicorn.run("backend.main:app", host="0.0.0.0", port=8000, reload=True)
