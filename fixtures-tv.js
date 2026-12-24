// ═══════════════════════════════════════════════════════════════════════════
// FIXTURE TV CHANNELS — Liverpool + France, exact UK channel per game
// Read by index.html (Lineup Builder card): when the next game's UK date and
// team match an entry here, the card shows "📺 <channel>" under the fixture.
// Updated on every /refresh (see REFRESH_INSTRUCTIONS.md, Phase 3 "TV channels").
// date = UK date (YYYY-MM-DD) · ko = UK kick-off · confirmed:false = only the
// broadcaster is known so far (exact channel not yet allocated) → shown as "(TBC)".
// Source: live-footballontv.com (Liverpool) · Prime Video holds UK rights to
// Nations League games not involving the home nations (France).
// Last checked: 24 Dec 2026
// ═══════════════════════════════════════════════════════════════════════════

const FIXTURE_TV = [
  { date: '2026-12-26', team: 'liverpool', ko: '17:30', match: 'Hull City v Liverpool',        channel: 'Sky Sports Main Event', confirmed: true },
  { date: '2026-12-30', team: 'liverpool', ko: '20:15', match: 'Aston Villa v Liverpool',      channel: 'Sky Sports Premier League', confirmed: true },
  { date: '2027-01-05', team: 'liverpool', ko: '20:15', match: 'Sunderland v Liverpool',       channel: 'Sky Sports Premier League', confirmed: true },
  { date: '2027-01-09', team: 'liverpool', ko: '17:15', match: 'Nottingham Forest v Liverpool', channel: 'BBC One',             confirmed: true },
  { date: '2027-01-13', team: 'liverpool', ko: '20:00', match: 'Liverpool v Crystal Palace',   channel: 'Sky Sports Main Event', confirmed: true },
  { date: '2027-01-19', team: 'liverpool', ko: '20:00', match: 'Inter Milan v Liverpool',      channel: 'Prime Video',           confirmed: true },
  { date: '2027-01-24', team: 'liverpool', ko: '16:30', match: 'Manchester United v Liverpool', channel: 'Sky Sports Main Event', confirmed: true },
  { date: '2027-01-27', team: 'liverpool', ko: '20:00', match: 'Liverpool v RC Lens',          channel: 'TNT Sports',            confirmed: false },
  { date: '2027-01-30', team: 'liverpool', ko: '12:30', match: 'Liverpool v Everton',          channel: 'TNT Sports 1',          confirmed: true },
  { date: '2027-02-03', team: 'liverpool', ko: '20:00', match: 'Crystal Palace v Liverpool',   channel: 'ITV1',                  confirmed: true },
  { date: '2027-02-07', team: 'liverpool', ko: '16:30', match: 'Arsenal v Liverpool',          channel: 'Sky Sports Main Event', confirmed: true },
  { date: '2027-02-10', team: 'liverpool', ko: '19:30', match: 'Coventry City v Liverpool',    channel: 'TNT Sports',            confirmed: false },
  { date: '2027-02-21', team: 'liverpool', ko: '14:00', match: 'Liverpool v Hull City',        channel: 'Sky Sports Main Event', confirmed: true },
  { date: '2027-02-27', team: 'liverpool', ko: '17:30', match: 'Tottenham Hotspur v Liverpool', channel: 'Sky Sports Main Event', confirmed: true },
];
