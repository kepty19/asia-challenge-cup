const SHEET_ID = "11XZFgihSfS2jIJ2lAHq2QIbx124e0d82H2QXriQiRUY";
const SHEETS = {
  tournaments: 1037960129,
  teams: 2038999438,
  groups: 725015855,
  matches: 1975142640,
  knockout: 1812437391,
  rankings: 19346084
};

const state = {
  tournamentId: "JP2027",
  category: "U10",
  stage: "teams",
  hubTab: "overview",
  data: null
};

const HUB_TABS = ["overview", "greeting", "partners", "data"];
const CLUB_LOGOS = {
  "ヴィッセル神戸": "assets/logos/clubs/vissel-kobe.png",
  "Elite FC": "assets/logos/clubs/elite-fc.png",
  "Tiida Football School": "assets/logos/clubs/tiida-football-school.jpg",
  "FC玉島": "assets/logos/clubs/fc-tamashima.jpg",
  "One kyushu": "assets/logos/clubs/one-kyushu.png",
  "エスペランサ熊本": "assets/logos/clubs/esperanza-kumamoto.jpg",
  "Cilie Sports Club": "assets/logos/clubs/cilie-sports-club.jpg",
  "NK Academy": "assets/logos/clubs/nk-academy.png",
  "Felizzi Football Academy": "assets/logos/clubs/felizzi-football-academy.jpg",
  "POWERGOAL FG": "assets/logos/clubs/powergoal-fg.jpg",
  "Global Athlete Pathways": "assets/logos/clubs/global-athlete-pathways.jpg",
  "セレッソ大阪": "assets/logos/clubs/cerezo-osaka.gif",
  "Cerezo Bangkok": "assets/logos/clubs/cerezo-osaka.gif",
  "京都サンガ": "assets/logos/clubs/kyoto-sanga.jpeg",
  "CA愛知": "assets/logos/clubs/ca-aichi.jpg",
  "アルティスタ浅間": "assets/logos/clubs/artista-asama.jpeg",
  "泉佐野JFC": "assets/logos/clubs/izumisano-jfc.png",
  "ガイナーレ鳥取": "assets/logos/clubs/gainare-tottori.jpg",
  "JJC": "assets/logos/clubs/jjc.jpg",
  "BVB International Academy": "assets/logos/clubs/bvb.jpg",
  "Port Fc Academy": "assets/logos/clubs/port-fc-academy.jpg",
  "YUKI FOOTBALL ACADEMY BKK": "assets/logos/clubs/yuki-football-academy.png",
  "YUKI FOOTBALL ACADEMY JAPAN": "assets/logos/clubs/yuki-football-academy.png",
  "SINGSIKUL": "assets/logos/clubs/singsikul.jpg",
  "YOICHIRO DREAM PROJECT": "assets/logos/clubs/yoichiro-dream-project.jpg",
  "JAPAN NEXT HEROES": "assets/logos/clubs/japan-next-heroes.jpg"
};
const TOURNEY_LOGOS = {
  JP2027: "assets/logos/clubs/tournament-japan.png",
  TH2027: "assets/logos/clubs/tournament-thailand.jpg"
};
const TOURNEY_FALLBACK = {
  JP2027: {
    kicker: "Japan 2027",
    name: "BAY GULLS ASIA CUP in Japan",
    meta: "2027年1月16日–17日  ·  J-GREEN SAKAI"
  },
  TH2027: {
    kicker: "Thailand 2027",
    name: "AMAZING THAILAND ASIA CHAMPIONSHIP 2027",
    meta: "2027年2月13日–14日  ·  Rugby School Pattaya"
  }
};

function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    if (quoted) {
      if (char === '"') {
        if (text[i + 1] === '"') {
          cell += '"';
          i += 1;
        } else {
          quoted = false;
        }
      } else {
        cell += char;
      }
    } else if (char === '"') {
      quoted = true;
    } else if (char === ",") {
      row.push(cell);
      cell = "";
    } else if (char === "\n") {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else if (char !== "\r") {
      cell += char;
    }
  }
  if (cell || row.length) {
    row.push(cell);
    rows.push(row);
  }
  const headers = (rows.shift() || []).map((header) => header.trim());
  return rows
    .filter((item) => item.some((value) => String(value).trim() !== ""))
    .map((item) => Object.fromEntries(headers.map((header, index) => [header, (item[index] || "").trim()])));
}

async function fetchSheet(gid) {
  const url = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:csv&gid=${gid}`;
  const response = await fetch(url, { cache: "no-store" });
  if (!response.ok) throw new Error(`sheet ${gid}`);
  return parseCsv(await response.text());
}

function scoreOf(value) {
  if (value === "" || value == null) return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

function teamMap(teams) {
  return new Map(teams.map((team) => [team.team_id, team]));
}

function initials(name) {
  const clean = String(name || "").replace(/\s+/g, "");
  return clean.slice(0, 2) || "—";
}

function logoSrc(team) {
  if (team?.logo_url) return team.logo_url;
  return CLUB_LOGOS[team?.name] || "";
}

function logoMarkup(team) {
  const name = localizeTeamField(team, "name");
  const src = logoSrc(team);
  if (src) {
    return `<img src="${escapeHtml(src)}" alt="${escapeHtml(name)}">`;
  }
  return `<span>${escapeHtml(initials(name))}</span>`;
}

const FLAG_BY_CODE = { JP: "jp", TH: "th", AU: "au", ID: "id" };
const FLAG_BY_COUNTRY = {
  日本: "jp",
  タイ: "th",
  オーストラリア: "au",
  インドネシア: "id"
};

function flagMarkup(team) {
  const code = String(team?.country_code || "").trim().toUpperCase();
  const slug = FLAG_BY_CODE[code] || FLAG_BY_COUNTRY[String(team?.country || "").trim()] || "";
  if (!slug) return "";
  return `<img class="team-flag" src="assets/flags/${slug}.svg" alt="${escapeHtml(localizeCountry(team.country))}">`;
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function emptyStat() {
  return { played: 0, won: 0, drawn: 0, lost: 0, gf: 0, ga: 0, gd: 0, pts: 0, hasScore: false };
}

function applyResult(stat, scored, conceded) {
  stat.played += 1;
  stat.gf += scored;
  stat.ga += conceded;
  stat.gd = stat.gf - stat.ga;
  stat.hasScore = true;
  if (scored > conceded) {
    stat.won += 1;
    stat.pts += 3;
  } else if (scored === conceded) {
    stat.drawn += 1;
    stat.pts += 1;
  } else {
    stat.lost += 1;
  }
}

function blockComplete(matches) {
  return matches.length > 0 && matches.every((match) => scoreOf(match.home_score) != null && scoreOf(match.away_score) != null);
}

function rankRows(rows) {
  return [...rows].sort((a, b) => b.pts - a.pts || b.gd - a.gd || b.gf - a.gf || a.slot - b.slot);
}

function buildModel(raw) {
  const teams = teamMap(raw.teams);
  const tournaments = raw.tournaments;
  return { ...raw, teams, tournaments };
}

function isPendingTeam(team) {
  const name = String(team?.name || "").trim();
  return !name || name === "出場チーム未定";
}

function categoryTeams(model, tournamentId, category) {
  return model.dataTeams
    .filter((team) => team.tournament_id === tournamentId && team.category === category && !isPendingTeam(team))
    .sort((a, b) => a.block.localeCompare(b.block) || Number(a.slot) - Number(b.slot));
}

function categoryGroups(model, tournamentId, category) {
  const groups = model.groups.filter((row) => row.tournament_id === tournamentId && row.category === category);
  const blocks = [...new Set(groups.map((row) => row.block))];
  return blocks.map((block) => ({
    block,
    slots: groups
      .filter((row) => row.block === block)
      .sort((a, b) => Number(a.slot) - Number(b.slot))
      .map((row) => ({ ...row, team: model.teams.get(row.team_id) }))
  }));
}

function categoryMatches(model, tournamentId, category) {
  return model.matches.filter((row) => row.tournament_id === tournamentId && row.category === category);
}

function standingsFor(model, tournamentId, category) {
  const groups = categoryGroups(model, tournamentId, category);
  const matches = categoryMatches(model, tournamentId, category);
  return groups.map((group) => {
    const blockMatches = matches.filter((match) => match.block === group.block);
    const complete = blockComplete(blockMatches);
    const rows = group.slots.map((slot) => {
      const stat = emptyStat();
      blockMatches.forEach((match) => {
        const home = scoreOf(match.home_score);
        const away = scoreOf(match.away_score);
        if (home == null || away == null) return;
        if (match.home_team_id === slot.team_id) applyResult(stat, home, away);
        if (match.away_team_id === slot.team_id) applyResult(stat, away, home);
      });
      return { ...slot, ...stat, rank: "" };
    });
    if (complete) {
      rankRows(rows).forEach((row, index) => {
        row.rank = index + 1;
      });
    }
    return { block: group.block, complete, rows, matches: blockMatches };
  });
}

function standingLookup(standings) {
  const map = new Map();
  standings.forEach((group) => {
    group.rows.forEach((row) => {
      if (row.rank) map.set(`${row.team?.category || ""} ${group.block} ${row.rank}位`, row);
    });
  });
  return map;
}

function resolveLabel(label, model, standings, knockoutResults) {
  const text = String(label || "").trim();
  const rankMatch = text.match(/^(U\d+)\s+([A-D])\s+(\d)位$/);
  if (rankMatch) {
    const group = standings.find((item) => item.block === rankMatch[2]);
    const row = group?.rows.find((item) => String(item.rank) === rankMatch[3]);
    return {
      source: text,
      team: row?.team || null
    };
  }
  const found = knockoutResults.get(text);
  if (found) return found;
  return { source: text, team: null };
}

function sideFor(match, which, model, standings, resolved) {
  const teamId = which === "home" ? match.home_team_id : match.away_team_id;
  const source = which === "home" ? match.home_source : match.away_source;
  if (teamId && model.teams.get(teamId)) return { source, team: model.teams.get(teamId) };
  return resolveLabel(source, model, standings, resolved);
}

function rememberResult(match, resolved) {
  if (!match.winner) return;
  if (match.winner_label) resolved.set(match.winner_label, match.winner);
  if (match.round.includes("準々決")) {
    resolved.set(`準々決勝${match.slotIndex}勝者`, match.winner);
    resolved.set(`${match.bracket} 準々決勝${match.slotIndex}勝者`, match.winner);
  }
  if (match.round.includes("準決") && !match.round.includes("準々")) {
    resolved.set(`${match.bracket} 準決勝${match.slotIndex}勝者`, match.winner);
    resolved.set(`${match.bracket} 準決勝${match.slotIndex}敗者`, match.loser);
    resolved.set(`準決勝${match.slotIndex}勝者`, match.winner);
    resolved.set(`準決勝${match.slotIndex}敗者`, match.loser);
  }
  if (match.round.includes("決勝") && !match.round.includes("準")) {
    resolved.set(`${match.bracket} 優勝`, match.winner);
    resolved.set(`${match.bracket} 準優勝`, match.loser);
  }
  if (match.round.includes("3位")) {
    resolved.set(`${match.bracket} 3位`, match.winner);
    resolved.set(`${match.bracket} 4位`, match.loser);
  }
}

function knockoutResults(model, tournamentId, category, standings) {
  const sourceMatches = model.knockout.filter((row) => row.tournament_id === tournamentId && row.category === category);
  const resolved = new Map();
  const counters = new Map();
  let view = sourceMatches.map((match) => {
    const key = `${match.bracket}|${match.round}`;
    const slotIndex = (counters.get(key) || 0) + 1;
    counters.set(key, slotIndex);
    const home = sideFor(match, "home", model, standings, resolved);
    const away = sideFor(match, "away", model, standings, resolved);
    const homeScore = scoreOf(match.home_score);
    const awayScore = scoreOf(match.away_score);
    let winner = null;
    let loser = null;
    if (homeScore != null && awayScore != null && homeScore !== awayScore) {
      winner = homeScore > awayScore ? home : away;
      loser = homeScore > awayScore ? away : home;
    }
    const item = { ...match, slotIndex, home, away, homeScore, awayScore, winner, loser };
    rememberResult(item, resolved);
    return item;
  });

  view = view.map((match) => {
    const home = sideFor(match, "home", model, standings, resolved);
    const away = sideFor(match, "away", model, standings, resolved);
    let winner = null;
    let loser = null;
    if (match.homeScore != null && match.awayScore != null && match.homeScore !== match.awayScore) {
      winner = match.homeScore > match.awayScore ? home : away;
      loser = match.homeScore > match.awayScore ? away : home;
    }
    const item = { ...match, home, away, winner, loser };
    rememberResult(item, resolved);
    return item;
  });

  const leagues = [...new Set(view.filter((match) => match.bracket.includes("リーグ")).map((match) => match.bracket))];
  leagues.forEach((bracket) => {
    const leagueMatches = view.filter((match) => match.bracket === bracket);
    if (!blockComplete(leagueMatches)) return;
    const table = new Map();
    leagueMatches.forEach((match) => {
      [match.home, match.away].forEach((side) => {
        const key = side.team?.team_id || side.source;
        if (!table.has(key)) table.set(key, { side, ...emptyStat() });
      });
      applyResult(table.get(match.home.team?.team_id || match.home.source), match.homeScore, match.awayScore);
      applyResult(table.get(match.away.team?.team_id || match.away.source), match.awayScore, match.homeScore);
    });
    const ranked = [...table.values()].sort((a, b) => b.pts - a.pts || b.gd - a.gd || b.gf - a.gf);
    if (ranked[0]) resolved.set(`${bracket} 1位`, ranked[0].side);
  });

  return { matches: view, resolved };
}

function tx(key, fallback) {
  return window.CILIE_I18N?.t(key, fallback) || fallback;
}

function blockLabel(block) {
  const lang = window.CILIE_I18N?.getLang() || "ja";
  if (lang === "en") return `Block ${block}`;
  if (lang === "th") return `กลุ่ม ${block}`;
  return `${block}ブロック`;
}

function localizeSheetText(text) {
  const value = String(text || "");
  const lang = window.CILIE_I18N?.getLang() || "ja";
  if (lang === "ja") return value;
  const map = {
    出場: { en: "Entry", th: "เข้าร่วม" },
    出場チーム未定: { en: "Team TBA", th: "ยังไม่กำหนดทีม" },
    "ブロック抽選後に更新します。": { en: "Updated after the block draw.", th: "อัปเดตหลังจับสลากกลุ่ม" }
  };
  if (map[value]?.[lang]) return map[value][lang];
  const teams = window.CILIE_TEAM_I18N || {};
  for (const entry of Object.values(teams)) {
    if (entry.en?.name && (value === entry.en.name || value === entry.th?.name)) return entry[lang]?.name || value;
    if (entry.en?.message === value || entry.th?.message === value) return entry[lang]?.message || value;
  }
  for (const entry of Object.values(teams)) {
    if (entry.jaName === value) return entry[lang]?.name || value;
    if (entry.jaMessage === value) return entry[lang]?.message || value;
  }
  return value;
}

function localizeTeamField(team, field) {
  const lang = window.CILIE_I18N?.getLang() || "ja";
  const raw = team?.[field] || "";
  if (lang === "ja") return raw;
  const packed = window.CILIE_TEAM_I18N?.[team?.team_id];
  if (packed?.[lang]?.[field]) return packed[lang][field];
  return localizeSheetText(raw);
}

function localizeCountry(country) {
  const value = String(country || "").trim();
  if (!value) return tx("data.countryTbd", "国未定");
  const lang = window.CILIE_I18N?.getLang() || "ja";
  if (lang === "ja") return value;
  const map = {
    日本: { en: "Japan", th: "ญี่ปุ่น" },
    タイ: { en: "Thailand", th: "ไทย" },
    オーストラリア: { en: "Australia", th: "ออสเตรเลีย" },
    インドネシア: { en: "Indonesia", th: "อินโดนีเซีย" }
  };
  return map[value]?.[lang] || value;
}

function localizeLabel(text) {
  const lang = window.CILIE_I18N?.getLang() || "ja";
  const value = String(text || "");
  if (lang === "ja") return value;
  const ordinal = (n) => ({ 1: "1st", 2: "2nd", 3: "3rd", 4: "4th", 5: "5th", 6: "6th" }[n] || `${n}th`);
  if (lang === "en") {
    return value
      .replaceAll("中位優勝", "Middle tournament champion")
      .replaceAll("下位優勝", "Lower tournament champion")
      .replaceAll("3位リーグ1位", "3rd-place league winner")
      .replaceAll("4位リーグ1位", "4th-place league winner")
      .replaceAll("決勝トーナメント", "Championship ")
      .replaceAll("中位トーナメント", "Middle tournament ")
      .replaceAll("下位トーナメント", "Lower tournament ")
      .replaceAll("3位リーグ", "3rd-place league ")
      .replaceAll("4位リーグ", "4th-place league ")
      .replaceAll("準々決勝", "Quarter-final ")
      .replaceAll("準決勝", "Semi-final ")
      .replaceAll("準優勝", "runner-up")
      .replaceAll("優勝", "champion")
      .replaceAll("決勝", "Final")
      .replaceAll("リーグ", " league ")
      .replaceAll("勝者", "winner")
      .replaceAll("敗者", "loser")
      .replaceAll("決定", " playoff")
      .replace(/(\d)位/g, (_, n) => ordinal(n))
      .replace(/(\d)(winner|loser)/g, "$1 $2")
      .replace(/\s+/g, " ")
      .trim();
  }
  return value
    .replaceAll("中位優勝", "แชมป์รอบกลาง")
    .replaceAll("下位優勝", "แชมป์รอบล่าง")
    .replaceAll("3位リーグ1位", "อันดับ 1 ลีกอันดับ 3")
    .replaceAll("4位リーグ1位", "อันดับ 1 ลีกอันดับ 4")
    .replaceAll("決勝トーナメント", "รอบชิงชนะเลิศ ")
    .replaceAll("中位トーナメント", "รอบกลาง ")
    .replaceAll("下位トーナメント", "รอบล่าง ")
    .replaceAll("3位リーグ", "ลีกอันดับ 3 ")
    .replaceAll("4位リーグ", "ลีกอันดับ 4 ")
    .replaceAll("準々決勝", "รอบก่อนรองชนะเลิศ ")
    .replaceAll("準決勝", "รอบรองชนะเลิศ ")
    .replaceAll("準優勝", "รองแชมป์")
    .replaceAll("優勝", "แชมป์")
    .replaceAll("決勝", "ชิงชนะเลิศ")
    .replaceAll("リーグ", "ลีก")
    .replaceAll("勝者", "ผู้ชนะ")
    .replaceAll("敗者", "ผู้แพ้")
    .replaceAll("決定", " ชิงอันดับ")
    .replace(/(\d)位/g, "อันดับ $1")
    .replace(/(\d)(ผู้ชนะ|ผู้แพ้)/g, "$1 $2")
    .replace(/\s+/g, " ")
    .trim();
}

function displaySide(side) {
  if (side.team) {
    return `<span class="side-team">${logoMarkup(side.team)}<b>${escapeHtml(localizeTeamField(side.team, "name"))}</b></span><small>${escapeHtml(localizeLabel(side.source))}</small>`;
  }
  return `<span class="side-source">${escapeHtml(localizeLabel(side.source) || tx("data.tbd", "未定"))}</span>`;
}

function scoreText(value) {
  return value == null ? "" : String(value);
}

function statText(row, key) {
  return row.hasScore ? String(row[key]) : "";
}

function renderTeams(model) {
  const teams = categoryTeams(model, state.tournamentId, state.category);
  if (!teams.length) return `<p class="muted">${tx("data.teamsEmpty", "参加チームは準備中です。")}</p>`;
  return `<div class="team-grid">${teams.map((team) => `
    <article class="team-card">
      <header>
        <div class="team-logo">${logoMarkup(team)}</div>
        <h3>${escapeHtml(localizeTeamField(team, "name"))}</h3>
        ${flagMarkup(team)}
      </header>
      <p>${escapeHtml(localizeTeamField(team, "message") || tx("data.messageTbd", "メッセージは準備中です。"))}</p>
    </article>
  `).join("")}</div>`;
}

function renderGroups(model) {
  const standings = standingsFor(model, state.tournamentId, state.category);
  return standings.map((group) => `
    <article class="block-card">
      <header>
        <p class="kicker">${escapeHtml(state.category)}</p>
        <h3>${escapeHtml(blockLabel(group.block))}</h3>
      </header>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>${tx("data.rank", "順位")}</th><th>${tx("data.club", "クラブ")}</th><th>${tx("data.p", "試")}</th><th>${tx("data.w", "勝")}</th><th>${tx("data.d", "分")}</th><th>${tx("data.l", "負")}</th><th>${tx("data.gf", "得")}</th><th>${tx("data.ga", "失")}</th><th>${tx("data.gd", "差")}</th><th>${tx("data.pts", "勝点")}</th>
            </tr>
          </thead>
          <tbody>
            ${group.rows.map((row) => `
              <tr>
                <td>${row.rank || ""}</td>
                <td class="club-cell"><span class="mini-logo">${logoMarkup(row.team)}</span><span class="club-name">${escapeHtml(localizeTeamField(row.team, "name") || tx("data.tbd", "未定"))}</span></td>
                <td class="stat" data-label="${tx("data.p", "試")}">${statText(row, "played")}</td>
                <td class="stat" data-label="${tx("data.w", "勝")}">${statText(row, "won")}</td>
                <td class="stat" data-label="${tx("data.d", "分")}">${statText(row, "drawn")}</td>
                <td class="stat" data-label="${tx("data.l", "負")}">${statText(row, "lost")}</td>
                <td class="stat" data-label="${tx("data.gf", "得")}">${statText(row, "gf")}</td>
                <td class="stat" data-label="${tx("data.ga", "失")}">${statText(row, "ga")}</td>
                <td class="stat" data-label="${tx("data.gd", "差")}">${statText(row, "gd")}</td>
                <td class="stat" data-label="${tx("data.pts", "勝点")}">${statText(row, "pts")}</td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
      <div class="fixture-list">
        ${group.matches.map((match) => {
          const home = model.teams.get(match.home_team_id);
          const away = model.teams.get(match.away_team_id);
          const hs = scoreOf(match.home_score);
          const as = scoreOf(match.away_score);
          return `<div class="fixture">
            <span>${escapeHtml(localizeTeamField(home, "name") || match.home_team_id)}</span>
            <b>${hs == null && as == null ? "—" : `${scoreText(hs)} - ${scoreText(as)}`}</b>
            <span>${escapeHtml(localizeTeamField(away, "name") || match.away_team_id)}</span>
          </div>`;
        }).join("")}
      </div>
    </article>
  `).join("");
}

function renderKnockout(model) {
  const standings = standingsFor(model, state.tournamentId, state.category);
  const { matches } = knockoutResults(model, state.tournamentId, state.category, standings);
  const brackets = [...new Set(matches.map((match) => match.bracket))];
  return brackets.map((bracket) => `
    <section class="bracket-block">
      <h3>${escapeHtml(localizeLabel(bracket))}</h3>
      <div class="bracket-grid">
        ${matches.filter((match) => match.bracket === bracket).map((match) => `
          <article class="bracket-match">
            <p class="kicker">${escapeHtml(localizeLabel(match.round))}</p>
            <div class="bracket-side">${displaySide(match.home)}<b>${scoreText(match.homeScore)}</b></div>
            <div class="bracket-side">${displaySide(match.away)}<b>${scoreText(match.awayScore)}</b></div>
          </article>
        `).join("")}
      </div>
    </section>
  `).join("");
}

function renderResults(model) {
  const standings = standingsFor(model, state.tournamentId, state.category);
  const knockout = knockoutResults(model, state.tournamentId, state.category, standings);
  const rankingRows = model.rankings.filter((row) => row.tournament_id === state.tournamentId && row.category === state.category);
  const pointsReady = standings.some((group) => group.rows.some((row) => row.hasScore));
  return `
    <section class="result-panel">
      <h3>${tx("data.finalRank", "最終順位")}</h3>
      <ol class="rank-list">
        ${rankingRows.map((row) => {
          const resolved = knockout.resolved.get(row.source);
          const team = row.team_id ? model.teams.get(row.team_id) : resolved?.team;
          return `<li>
            <b>${escapeHtml(row.rank)}</b>
            ${team ? `<span class="mini-logo">${logoMarkup(team)}</span>` : ""}
            <div>
              <strong>${escapeHtml(localizeLabel(row.label))}</strong>
              <span>${escapeHtml(localizeTeamField(team, "name") || localizeLabel(row.source))}</span>
            </div>
          </li>`;
        }).join("")}
      </ol>
    </section>
    <section class="result-panel">
      <h3>${tx("data.groupPts", "予選勝ち点")}</h3>
      ${standings.map((group) => `
        <div class="points-block">
          <h4>${escapeHtml(blockLabel(group.block))}</h4>
          <div class="table-wrap">
            <table>
              <thead><tr><th>${tx("data.rank", "順位")}</th><th>${tx("data.club", "クラブ")}</th><th>${tx("data.pts", "勝点")}</th><th>${tx("data.gd", "得失")}</th></tr></thead>
              <tbody>
                ${(group.complete ? rankRows(group.rows) : group.rows).map((row) => `
                  <tr>
                    <td>${row.rank || ""}</td>
                    <td class="club-cell"><span class="mini-logo">${logoMarkup(row.team)}</span><span class="club-name">${escapeHtml(localizeTeamField(row.team, "name") || tx("data.tbd", "未定"))}</span></td>
                    <td class="stat" data-label="${tx("data.pts", "勝点")}">${statText(row, "pts")}</td>
                    <td class="stat" data-label="${tx("data.gd", "得失")}">${statText(row, "gd")}</td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
        </div>
      `).join("")}
      ${pointsReady ? "" : `<p class="muted">${tx("data.pointsWait", "予選のスコアが入ると、勝ち点と順位をここに集計します。")}</p>`}
    </section>
  `;
}

function currentTournament(model) {
  return model?.tournaments.find((item) => item.tournament_id === state.tournamentId) || model?.tournaments[0];
}

function readHubState() {
  const params = new URLSearchParams(location.search);
  const tour = params.get("tour");
  const tab = params.get("tab");
  if (tour === "JP2027" || tour === "TH2027") state.tournamentId = tour;
  if (HUB_TABS.includes(tab)) state.hubTab = tab;
}

function syncHubUrl() {
  if (!document.querySelector("[data-hub-tabs]")) return;
  const url = new URL(location.href);
  url.searchParams.set("tour", state.tournamentId);
  url.searchParams.set("tab", state.hubTab);
  history.replaceState({}, "", url);
}

function renderHub(model) {
  const fallback = TOURNEY_FALLBACK[state.tournamentId] || TOURNEY_FALLBACK.JP2027;
  const tournament = currentTournament(model);
  const nameNode = document.querySelector("[data-tourney-name]");
  const metaNode = document.querySelector("[data-tourney-meta]");
  const kickerNode = document.querySelector("[data-tourney-kicker]");
  const logoNode = document.querySelector("[data-tourney-logo]");
  if (nameNode) nameNode.textContent = tournament?.name_ja || fallback.name;
  if (logoNode) {
    logoNode.src = TOURNEY_LOGOS[state.tournamentId] || TOURNEY_LOGOS.JP2027;
    logoNode.alt = tournament?.name_ja || fallback.name;
  }
  if (metaNode) {
    const lang = window.CILIE_I18N?.getLang() || "ja";
    metaNode.textContent = lang === "ja"
      ? (tournament ? `${tournament.dates}  ·  ${tournament.venue}` : fallback.meta)
      : tx(state.tournamentId === "TH2027" ? "cup.meta.th" : "cup.meta.jp", fallback.meta);
  }
  if (kickerNode) {
    kickerNode.textContent = tx(
      state.tournamentId === "TH2027" ? "cup.kicker.th" : "cup.kicker.jp",
      fallback.kicker
    );
  }

  document.title = `${tournament?.name_ja || fallback.name} | Asia Championship 2027`;
  document.querySelectorAll("[data-hub-tab]").forEach((button) => {
    button.classList.toggle("is-on", button.dataset.hubTab === state.hubTab);
  });
  document.querySelectorAll("[data-hub-panel]").forEach((panel) => {
    panel.hidden = panel.dataset.hubPanel !== state.hubTab;
  });
  document.querySelectorAll("[data-tour-panel]").forEach((panel) => {
    panel.hidden = panel.dataset.tourPanel !== state.tournamentId;
  });
  document.querySelectorAll("[data-nav] a").forEach((link) => {
    const href = link.getAttribute("href") || "";
    if (href.includes("tour=JP2027") || href.includes("tour=TH2027")) {
      link.classList.toggle("is-active", href.includes(`tour=${state.tournamentId}`));
    }
  });
  syncHubUrl();
}

function renderCup(model) {
  renderHub(model);
  const tournament = currentTournament(model);
  const categories = String(tournament?.categories || "").split(",").map((item) => item.trim()).filter(Boolean);
  if (!categories.includes(state.category)) state.category = categories[0] || "U10";

  const categoryBar = document.querySelector("[data-categories]");
  if (categoryBar) {
    categoryBar.innerHTML = categories.map((category) => `
      <button type="button" class="${category === state.category ? "is-on" : ""}" data-category="${category}">${category}</button>
    `).join("");
  }
  document.querySelectorAll("[data-stage]").forEach((button) => {
    button.classList.toggle("is-on", button.dataset.stage === state.stage);
  });

  const mount = document.querySelector("[data-cup-view]");
  if (!mount || !model) return;
  if (state.stage === "teams") mount.innerHTML = renderTeams(model);
  if (state.stage === "groups") mount.innerHTML = `<div class="block-grid">${renderGroups(model)}</div>`;
  if (state.stage === "knockout") mount.innerHTML = renderKnockout(model);
  if (state.stage === "results") mount.innerHTML = `<div class="result-grid">${renderResults(model)}</div>`;
}

function scrollHubToTop() {
  if (!window.matchMedia("(max-width: 980px)").matches) return;
  const root = document.documentElement;
  const previous = root.style.scrollBehavior;
  const jump = () => {
    root.style.scrollBehavior = "auto";
    window.scrollTo(0, 0);
    root.scrollTop = 0;
    document.body.scrollTop = 0;
  };
  jump();
  requestAnimationFrame(() => {
    jump();
    root.style.scrollBehavior = previous;
  });
}

function bindHub(getModel) {
  document.querySelector("[data-hub-tabs]")?.addEventListener("click", (event) => {
    const button = event.target.closest("[data-hub-tab]");
    if (!button) return;
    state.hubTab = button.dataset.hubTab;
    const model = getModel();
    if (model) renderCup(model);
    else renderHub();
    scrollHubToTop();
  });
}

function bindCupPage(model) {
  document.querySelector("[data-categories]")?.addEventListener("click", (event) => {
    const button = event.target.closest("[data-category]");
    if (!button) return;
    state.category = button.dataset.category;
    renderCup(model);
  });
  document.querySelector("[data-stages]")?.addEventListener("click", (event) => {
    const button = event.target.closest("[data-stage]");
    if (!button) return;
    state.stage = button.dataset.stage;
    renderCup(model);
  });
}

async function loadCup() {
  const mount = document.querySelector("[data-cup-view]");
  if (!mount) return;
  mount.innerHTML = `<p class="muted">${tx("data.loading", "大会データを読み込んでいます。")}</p>`;
  try {
    const [tournaments, teams, groups, matches, knockout, rankings] = await Promise.all([
      fetchSheet(SHEETS.tournaments),
      fetchSheet(SHEETS.teams),
      fetchSheet(SHEETS.groups),
      fetchSheet(SHEETS.matches),
      fetchSheet(SHEETS.knockout),
      fetchSheet(SHEETS.rankings)
    ]);
    const model = {
      tournaments,
      dataTeams: teams,
      teams: teamMap(teams),
      groups,
      matches,
      knockout,
      rankings
    };
    state.data = model;
    bindCupPage(model);
    renderCup(model);
  } catch (error) {
    mount.innerHTML = `<p class="muted">${tx("data.error", "大会データを読み込めませんでした。時間をおいて再度お試しください。")}</p>`;
  }
}

async function loadHomeTournaments() {
  const mount = document.querySelector("[data-home-tournaments]");
  if (!mount) return;
  try {
    const tournaments = await fetchSheet(SHEETS.tournaments);
    mount.innerHTML = tournaments.map((item) => `
      <a class="event-card" href="cup.html?tour=${encodeURIComponent(item.tournament_id)}">
        <div class="event-logo"><img src="${escapeHtml(TOURNEY_LOGOS[item.tournament_id] || TOURNEY_LOGOS.JP2027)}" alt="${escapeHtml(item.name_ja)}"></div>
        <small>${escapeHtml(tx(item.tournament_id === "TH2027" ? "home.th.meta" : "home.jp.meta", `${item.tournament_id === "TH2027" ? "Thailand" : "Japan"} · ${item.dates}`))}</small>
        <h3>${escapeHtml(item.name_ja)}</h3>
        <p>${escapeHtml(tx(item.tournament_id === "TH2027" ? "home.th.detail" : "home.jp.detail", `${item.venue} · ${item.team_count}チーム · ${item.categories}`))}</p>
        <span>${tx("home.cta", "大会ページへ")}</span>
      </a>
    `).join("");
  } catch (error) {
    mount.innerHTML = `<p class="muted">${tx("home.loadError", "大会情報を読み込めませんでした。")}</p>`;
  }
}

readHubState();
if (document.querySelector("[data-hub-tabs]")) {
  bindHub(() => state.data);
  renderHub();
}
loadCup();
loadHomeTournaments();
window.addEventListener("cilie:lang", () => {
  if (state.data) renderCup(state.data);
  else if (document.querySelector("[data-hub-tabs]")) renderHub();
  if (document.querySelector("[data-home-tournaments]")) loadHomeTournaments();
  window.CILIE_I18N?.applyI18n();
});
