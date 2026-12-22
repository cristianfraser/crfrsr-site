import { ownerCookie } from "../../tracker/record.js";

// GET /api/owner: marks this browser as the site owner's, so the report counts its visits apart.
// Open to anyone: it only hides one's own visits.
export const onRequestGet = ({ request }) =>
  new Response(null, {
    status: 302,
    headers: { Location: "/", "Set-Cookie": ownerCookie(new URL(request.url)), "Cache-Control": "no-store" },
  });
