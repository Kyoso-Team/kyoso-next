import { defineTournamentHandler } from "~~/server/utils/handlers/public/tournament.handler";

export default defineTournamentHandler(async (event, { tournament }) => {
  event.res.headers.set("Content-Security-Policy", "default-src 'self'; script-src 'none';");
  return tournament.rules;
});
