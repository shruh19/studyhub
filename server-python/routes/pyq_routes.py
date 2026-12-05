from fastapi import APIRouter, HTTPException, Query
from fastapi.responses import Response
import httpx
from urllib.parse import urlparse, unquote

router = APIRouter()

ALLOWED_DOMAINS = {
    'www.pyqsathi.com',
    'pyqsathi.com',
    'kpsc.kar.nic.in',
    'www.kpsc.kar.nic.in',
    'kpsc.karnataka.gov.in',
    'demo.karnataka.gov.in',
    'web.archive.org',
}

HEADERS = {
    'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36',
    'Accept': 'application/pdf,application/octet-stream,*/*',
}


@router.get("/proxy")
async def proxy_pdf(url: str = Query(..., description="Encoded URL of the PDF to proxy")):
    parsed = urlparse(url)
    if parsed.netloc not in ALLOWED_DOMAINS:
        raise HTTPException(status_code=400, detail="URL domain not allowed")

    try:
        async with httpx.AsyncClient(follow_redirects=True, timeout=30) as client:
            resp = await client.get(url, headers=HEADERS)
            resp.raise_for_status()
    except httpx.HTTPStatusError as e:
        sc = e.response.status_code
        if sc == 429:
            raise HTTPException(status_code=503, detail="Download source is busy — please try again in a few seconds.")
        raise HTTPException(status_code=502, detail=f"Source returned HTTP {sc}")
    except httpx.RequestError:
        raise HTTPException(status_code=502, detail="Could not connect to source")

    content_type = resp.headers.get('content-type', '').lower()
    final_url = str(resp.url)

    # Derive a filename from the original URL (handles archive.org wrapping)
    # For archive.org URLs like /web/TIMESTAMP/https://orig.domain/file.pdf, use the original filename
    orig_path = urlparse(url).path
    path_parts = orig_path.rstrip('/').split('/')
    raw_name = next((p for p in reversed(path_parts) if p), 'paper')
    raw_name = unquote(raw_name)   # decode %20 etc.
    filename = raw_name if '.' in raw_name else raw_name + '.pdf'
    # Sanitize for Content-Disposition (remove quotes and backslashes)
    filename = filename.replace('"', '').replace('\\', '')

    if 'html' in content_type:
        raise HTTPException(
            status_code=422,
            detail="Source returned an HTML page instead of a PDF. The direct download link may have changed."
        )

    return Response(
        content=resp.content,
        media_type='application/pdf',
        headers={
            'Content-Disposition': f'attachment; filename="{filename}"',
            'Cache-Control': 'public, max-age=86400',
        },
    )
