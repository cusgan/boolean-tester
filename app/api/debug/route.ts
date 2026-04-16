export async function GET() {
  return Response.json({
    NEXT_PUBLIC_SITE_MODE: process.env.NEXT_PUBLIC_SITE_MODE,
    NODE_ENV: process.env.NODE_ENV,
  })
}
