/* Tournament bracket generator.

   Input: a flat list of registered team names. Output: group stage
   (groups of 4) + a knockout tree that converges on a Final, with
   round names that adapt to the field size. Knockout slots use group
   placeholders (A1, B2, …) until results exist — exactly like a
   printed World-Cup-style bracket. Deterministic, so the same field
   always produces the same draw. */

const GROUP_LETTERS = 'ABCDEFGHIJKLMNOP'.split('');

function chunk(arr, size) {
  const out = [];
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  return out;
}

function roundName(teamsInRound) {
  switch (teamsInRound) {
    case 2: return 'Final';
    case 4: return 'Semi-finals';
    case 8: return 'Quarter-finals';
    case 16: return 'Round of 16';
    case 32: return 'Round of 32';
    default: return `Round of ${teamsInRound}`;
  }
}

export function buildBracket(rawTeams) {
  const teams = [...new Set((rawTeams || []).map((t) => String(t).trim()).filter(Boolean))];

  // Need at least 2 teams to draw anything.
  if (teams.length < 2) {
    return { ready: false, teamCount: teams.length, groups: [], rounds: [] };
  }

  // ---- Group stage: groups of 4 (pad short groups with TBD) ----
  let groupCount = Math.max(2, Math.ceil(teams.length / 4));
  // Even number of groups so winners/runners pair cleanly.
  if (groupCount % 2 === 1 && teams.length > 4) groupCount += 1;

  const groups = Array.from({ length: groupCount }, (_, i) => ({
    name: GROUP_LETTERS[i],
    teams: [],
  }));
  teams.forEach((t, i) => groups[i % groupCount].teams.push(t));
  groups.forEach((g) => {
    while (g.teams.length < 4) g.teams.push('TBD');
  });

  // ---- Knockout seeding: standard cross pattern (1A v 2B, 1B v 2A …) ----
  const seeds = [];
  for (let i = 0; i < groupCount; i += 2) {
    const g1 = groups[i].name;
    const g2 = groups[(i + 1) % groupCount].name;
    seeds.push({ home: `${g1}1`, away: `${g2}2` });
    seeds.push({ home: `${g2}1`, away: `${g1}2` });
  }

  // Pad the first knockout round up to a power of two.
  let size = 1;
  while (size < seeds.length) size *= 2;
  while (seeds.length < size) seeds.push({ home: 'TBD', away: 'TBD' });

  // ---- Build successive rounds up to the Final ----
  const rounds = [];
  let matches = seeds;
  let teamsInRound = matches.length * 2;
  rounds.push({ name: roundName(teamsInRound), matches });

  while (matches.length > 1) {
    const next = [];
    for (let i = 0; i < matches.length; i += 2) {
      next.push({
        home: `W${rounds.length}.${i + 1}`,
        away: `W${rounds.length}.${i + 2}`,
        placeholder: true,
      });
    }
    teamsInRound = next.length * 2;
    rounds.push({ name: roundName(teamsInRound), matches: next });
    matches = next;
  }

  return { ready: true, teamCount: teams.length, groups, rounds };
}

/* Resolve the team field for an event:
   real registered team names when present, otherwise the team names
   already referenced in the event's fixtures, otherwise a demo field
   so the bracket always renders. */
export function resolveTeams({ registrationTeams, event }) {
  const reg = (registrationTeams || []).filter(Boolean);
  if (reg.length >= 2) return reg;

  const fromFixtures = [
    ...new Set(
      (event?.fixtures || [])
        .flatMap((f) => [f.teamA, f.teamB])
        .filter((t) => t && t !== 'TBD')
    ),
  ];
  if (fromFixtures.length >= 2) return fromFixtures;

  return [
    'Panjim Phoenix', 'Vasco Vipers', 'Margao Mavericks', 'Mapusa United',
    'Calangute FC', 'Ponda Pumas', 'Mandovi Strikers', 'Anjuna Athletic',
    'Verna Vanguards', 'Bicholim Bears', 'Curchorem City', 'Sanguem Spartans',
    'Quepem Queens', 'Sankhali Sharks', 'Bardez Blasters', 'Tiswadi Titans',
  ];
}

/* ---- Proper fixture schedule -------------------------------------
   Round-robin group fixtures (circle method) + knockout rounds, with
   real kickoff times across two pitches. Same field → same schedule. */

function fmtTime(startMin, addMin) {
  let t = startMin + addMin;
  let h = Math.floor(t / 60);
  const m = t % 60;
  const ampm = h >= 12 ? 'PM' : 'AM';
  h = h % 12 || 12;
  return `${h}:${String(m).padStart(2, '0')} ${ampm}`;
}

function roundRobin(teamList) {
  const arr = [...teamList];
  if (arr.length % 2) arr.push('BYE');
  const n = arr.length;
  const rounds = [];
  for (let r = 0; r < n - 1; r++) {
    const pairs = [];
    for (let i = 0; i < n / 2; i++) {
      const a = arr[i];
      const b = arr[n - 1 - i];
      if (a !== 'BYE' && b !== 'BYE') pairs.push([a, b]);
    }
    rounds.push(pairs);
    arr.splice(1, 0, arr.pop()); // rotate, keep first fixed
  }
  return rounds;
}

export function buildSchedule(rawTeams, opts = {}) {
  const base = buildBracket(rawTeams);
  if (!base.ready) return { ready: false, teamCount: base.teamCount };

  const { groups, rounds } = base;
  const startMin = opts.startMin ?? 10 * 60; // 10:00 AM
  const slot = opts.slotMins ?? 30;
  const pitches = opts.pitches ?? ['Pitch A', 'Pitch B'];

  // Per-group round-robin, then interleave by matchday so it reads
  // like a real tournament running order.
  const perGroup = groups.map((g) => roundRobin(g.teams));
  const maxRounds = Math.max(...perGroup.map((r) => r.length));

  const groupStage = [];
  let slotIndex = 0;
  for (let r = 0; r < maxRounds; r++) {
    const matches = [];
    groups.forEach((g, gi) => {
      const pr = perGroup[gi][r];
      if (!pr) return;
      pr.forEach(([home, away]) => {
        matches.push({
          group: g.name,
          home,
          away,
          pitch: pitches[slotIndex % pitches.length],
          time: fmtTime(startMin, Math.floor(slotIndex / pitches.length) * slot),
        });
        slotIndex += 1;
      });
    });
    if (matches.length) groupStage.push({ matchday: r + 1, matches });
  }

  // Knockout: reuse the bracket rounds but give them readable slot
  // labels + times that follow the group stage.
  let koStart = Math.ceil(slotIndex / pitches.length) * slot + slot;
  const knockout = rounds.map((rd, ri) => {
    const matches = rd.matches.map((m, mi) => {
      let home = m.home;
      let away = m.away;
      if (ri === 0) {
        const label = (s) =>
          s === 'TBD'
            ? 'TBD'
            : `Group ${s[0]} ${s.slice(1) === '1' ? 'winner' : 'runner-up'}`;
        home = label(m.home);
        away = label(m.away);
      } else {
        home = `${rounds[ri - 1].name} winner ${mi * 2 + 1}`;
        away = `${rounds[ri - 1].name} winner ${mi * 2 + 2}`;
      }
      const entry = {
        home,
        away,
        pitch: pitches[mi % pitches.length],
        time: fmtTime(startMin, koStart + Math.floor(mi / pitches.length) * slot),
      };
      return entry;
    });
    koStart += Math.ceil(rd.matches.length / pitches.length) * slot + slot;
    return { name: rd.name, matches };
  });

  return { ready: true, teamCount: base.teamCount, groups, groupStage, knockout };
}
