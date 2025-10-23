// Minimal SSR test route stub to avoid build-time imports
// In production, and by default, this endpoint returns a simple JSON response.
// This prevents attempting to import source TSX routes during production builds.

export async function GET(request) {
  return Response.json({
    ok: true,
    message: 'SSR test endpoint disabled; no SSR imports performed.',
  });
}
