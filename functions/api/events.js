import { recordRequest } from "../../tracker/record.js";

// POST /api/events: what js/track.js sends.
export const onRequestPost = ({ request, env }) => recordRequest(request, env.DB, new Date());
