import os
import hashlib
from datetime import datetime, timedelta
import httpx
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from database import get_db
from models import YoutubeCache

router = APIRouter()

YOUTUBE_API_KEY = os.getenv("YOUTUBE_API_KEY", "")
CACHE_TTL_DAYS  = 30


def _search_key(q: str, limit: int) -> str:
    return hashlib.sha256(f"{q.lower().strip()}:{limit}".encode()).hexdigest()


@router.get("/search")
async def search_youtube(
    q:     str = Query(..., min_length=1),
    limit: int = Query(2, ge=1, le=5),
    db:    Session = Depends(get_db),
):
    """Return YouTube videos relevant to query. Results are cached 30 days."""
    if not YOUTUBE_API_KEY:
        return []

    key = _search_key(q, limit)

    # Return cached result if fresh
    cached = db.query(YoutubeCache).filter(YoutubeCache.search_key == key).first()
    if cached and cached.cached_at > datetime.utcnow() - timedelta(days=CACHE_TTL_DAYS):
        return cached.videos

    # Fetch from YouTube Data API v3
    try:
        async with httpx.AsyncClient(timeout=10) as client:
            resp = await client.get(
                "https://www.googleapis.com/youtube/v3/search",
                params={
                    "part":       "snippet",
                    "q":          q,
                    "type":       "video",
                    "maxResults": limit,
                    "relevanceLanguage": "en",
                    "key":        YOUTUBE_API_KEY,
                },
            )
            if not resp.is_success:
                return []
            data = resp.json()
    except Exception:
        return []

    videos = [
        {
            "videoId":     item["id"]["videoId"],
            "title":       item["snippet"]["title"],
            "channelName": item["snippet"]["channelTitle"],
            "thumbnail":   item["snippet"]["thumbnails"].get("medium", {}).get("url", ""),
        }
        for item in data.get("items", [])
        if item.get("id", {}).get("videoId")
    ]

    # Upsert cache
    if cached:
        cached.videos    = videos
        cached.cached_at = datetime.utcnow()
    else:
        db.add(YoutubeCache(search_key=key, videos=videos))
    db.commit()

    return videos
