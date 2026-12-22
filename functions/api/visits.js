import { recordRequest } from "../../tracker/record.js";

// POST /api/visits: what js/visits.js sends.
export const onRequestPost = ({ request, env }) => recordRequest(request, env.DB, new Date());
