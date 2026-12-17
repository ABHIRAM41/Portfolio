import { useEffect, useMemo, useRef, useState } from "react";
import { openSourceContributions, personalInfo } from "../../constants/data";
import SectionWrapper from "../ui/SectionWrapper";
import SectionTitle from "../ui/SectionTitle";
import Badge from "../ui/Badge";
import Button from "../ui/Button";
import { useScrollReveal } from "../../hooks/useScrollReveal";
import { SiGithub } from "react-icons/si";
import { HiOutlineExternalLink, HiOutlineRefresh } from "react-icons/hi";
import { BsFire, BsGit } from "react-icons/bs";

const CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutes
const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const DAY_LABELS = ["", "Mon", "", "Wed", "", "Fri", ""];

const LEVEL_COLORS = [
  "rgba(255, 255, 255, 0.05)", // 0 — no contributions
  "#0e4429",                    // 1 — low
  "#006d32",                    // 2 — medium-low
  "#26a641",                    // 3 — medium-high
  "#39d353",                    // 4 — high
];

const LEVEL_BORDERS = [
  "rgba(255, 255, 255, 0.06)",
  "rgba(14, 68, 41, 0.85)",
  "rgba(0, 109, 50, 0.9)",
  "rgba(38, 166, 65, 0.9)",
  "rgba(57, 211, 83, 0.95)",
];

/** Returns today's YYYY-MM-DD in the visitor's local timezone. */
function getLocalTodayIso(now = new Date()) {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** Shifts a YYYY-MM-DD string by `deltaDays` in UTC calendar math. */
function shiftIsoDate(isoDate, deltaDays) {
  const dt = parseUtcDate(isoDate);
  dt.setUTCDate(dt.getUTCDate() + deltaDays);
  return dt.toISOString().slice(0, 10);
}

/** Parses YYYY-MM-DD in UTC to avoid local timezone off-by-one shifts. */
function parseUtcDate(dateStr) {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

function formatReadableDate(dateStr) {
  const date = parseUtcDate(dateStr);
  return date.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

function extractRepoSlug(repositoryUrl = "") {
  const parts = repositoryUrl.split("/repos/");
  return parts[1] || "open-source";
}

function highlightOpenSourceText(text) {
  return text.replace(
    /\b(merged pull requests|TypeScript|A2A task streaming\/outcome preservation|Kanban|AWS S3|S3Storage)\b/gi,
    '<strong style="color: var(--text-primary); font-weight: 600;">$1</strong>'
  );
}

/** Filters contribution days up to the current local date for rolling 365 days or a calendar year. */
function filterByTimeframe(contributions, timeframe, todayIso = getLocalTodayIso()) {
  if (!contributions.length) return [];
  const sorted = [...contributions]
    .filter((d) => d.date <= todayIso)
    .sort((a, b) => a.date.localeCompare(b.date));

  if (timeframe === "lastYear") {
    const cutoffIso = shiftIsoDate(todayIso, -364);
    return sorted.filter((d) => d.date >= cutoffIso && d.date <= todayIso);
  }
  return sorted.filter((d) => d.date.startsWith(`${timeframe}-`));
}

/** Computes current active streak anchored strictly to today / yesterday in local time. */
function computeCurrentStreak(allContributions, todayIso = getLocalTodayIso()) {
  if (!allContributions.length) return 0;
  const countByDate = new Map();
  for (const entry of allContributions) {
    if (entry.date <= todayIso) {
      countByDate.set(entry.date, entry.count || 0);
    }
  }

  let cursor = todayIso;
  // If today has 0 commits so far, preserve an active streak from yesterday
  if ((countByDate.get(cursor) || 0) === 0) {
    cursor = shiftIsoDate(todayIso, -1);
  }

  let streak = 0;
  while ((countByDate.get(cursor) || 0) > 0) {
    streak += 1;
    cursor = shiftIsoDate(cursor, -1);
  }
  return streak;
}

/** Computes timeframe stats: total contributions, longest consecutive-day streak, active days, best day. */
function computeTimeframeStats(days) {
  let total = 0;
  let activeDays = 0;
  let longestStreak = 0;
  let running = 0;
  let prevDate = null;
  let bestDay = null;

  for (const day of days) {
    total += day.count;
    if (!bestDay || day.count > bestDay.count) {
      bestDay = day;
    }
    if (day.count > 0) {
      activeDays += 1;
      const isConsecutive = prevDate !== null && shiftIsoDate(prevDate, 1) === day.date;
      running = isConsecutive ? running + 1 : 1;
      if (running > longestStreak) longestStreak = running;
    } else {
      running = 0;
    }
    prevDate = day.date;
  }

  return { total, activeDays, totalDays: days.length, longestStreak, bestDay };
}

/** Groups flat days into Sun–Sat week columns and derives month header positions. */
function buildCalendarGrid(days) {
  if (!days.length) return { weeks: [], monthLabels: [] };

  const weeks = [];
  const firstDayOfWeek = parseUtcDate(days[0].date).getUTCDay();
  let currentWeek = Array(firstDayOfWeek).fill(null);

  for (const day of days) {
    currentWeek.push(day);
    if (currentWeek.length === 7) {
      weeks.push(currentWeek);
      currentWeek = [];
    }
  }
  if (currentWeek.length > 0) {
    while (currentWeek.length < 7) currentWeek.push(null);
    weeks.push(currentWeek);
  }

  const monthLabels = [];
  let lastLabeledMonth = -1;
  let lastLabelWeek = -4;

  weeks.forEach((week, weekIdx) => {
    const firstValid = week.find(Boolean);
    if (!firstValid) return;
    const month = parseUtcDate(firstValid.date).getUTCMonth();
    if (month !== lastLabeledMonth && weekIdx - lastLabelWeek >= 3) {
      monthLabels.push({ weekIdx, label: MONTH_NAMES[month] });
      lastLabeledMonth = month;
      lastLabelWeek = weekIdx;
    }
  });

  return { weeks, monthLabels };
}

const OpenSourceCard = ({ item }) => (
  <div className="glass-card" style={{ padding: "1.5rem 1.75rem", marginBottom: "1.5rem" }}>
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "flex-start",
        flexWrap: "wrap",
        gap: "0.75rem",
        marginBottom: "1rem",
      }}
    >
      <div>
        <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap", marginBottom: "0.35rem" }}>
          <h3
            className="font-heading"
            style={{ fontSize: "1.15rem", fontWeight: 700, color: "var(--text-primary)" }}
          >
            {item.title}
          </h3>
          {item.isCurrent && (
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "5px",
                background: "rgba(57, 211, 83, 0.1)",
                border: "1px solid rgba(57, 211, 83, 0.3)",
                borderRadius: "var(--radius-full)",
                padding: "2px 10px",
                fontSize: "0.7rem",
                color: "#39d353",
                fontWeight: 600,
                textTransform: "uppercase",
                letterSpacing: "0.08em",
              }}
            >
              <span
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: "50%",
                  background: "#39d353",
                  animation: "pulse 2s infinite",
                }}
              />
              Active
            </span>
          )}
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "5px",
              background: "rgba(99, 102, 241, 0.12)",
              border: "1px solid rgba(99, 102, 241, 0.3)",
              borderRadius: "var(--radius-full)",
              padding: "2px 10px",
              fontSize: "0.72rem",
              color: "#a5b4fc",
              fontWeight: 600,
            }}
          >
            <BsGit size={11} aria-hidden="true" />
            {item.prCount}
          </span>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            flexWrap: "wrap",
            fontSize: "0.92rem",
            color: "var(--text-secondary)",
          }}
        >
          <a
            href={item.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: "var(--accent-secondary)", fontWeight: 600 }}
          >
            {item.handle}
          </a>
          <span style={{ color: "var(--text-muted)" }}>·</span>
          <span>{item.projectCategory}</span>
        </div>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", flexWrap: "wrap" }}>
        <span style={{ color: "var(--text-muted)", fontSize: "0.82rem", fontWeight: 500, marginRight: "0.15rem" }}>
          {item.period}
        </span>
        {item.mergedPrsUrl && (
          <Button
            variant="secondary"
            size="sm"
            href={item.mergedPrsUrl}
            target="_blank"
            rel="noopener noreferrer"
            icon={<BsGit size={13} aria-hidden="true" />}
            iconRight={<HiOutlineExternalLink size={13} aria-hidden="true" />}
          >
            View Merged PRs
          </Button>
        )}
        <Button
          variant="ghost"
          size="sm"
          href={item.githubUrl}
          target="_blank"
          rel="noopener noreferrer"
          icon={<SiGithub size={14} aria-hidden="true" />}
          iconRight={<HiOutlineExternalLink size={13} aria-hidden="true" />}
        >
          GitHub Profile
        </Button>
      </div>
    </div>

    <ul style={{ display: "flex", flexDirection: "column", gap: "0.65rem", marginBottom: "1.15rem" }}>
      {item.bullets.map((bullet, idx) => (
        <li
          key={idx}
          style={{
            display: "flex",
            alignItems: "flex-start",
            gap: "10px",
            color: "var(--text-secondary)",
            fontSize: "0.91rem",
            lineHeight: 1.7,
          }}
        >
          <span
            style={{
              display: "inline-block",
              width: "5px",
              height: "5px",
              borderRadius: "50%",
              background: "#39d353",
              flexShrink: 0,
              marginTop: "0.55em",
            }}
          />
          <span dangerouslySetInnerHTML={{ __html: highlightOpenSourceText(bullet) }} />
        </li>
      ))}
    </ul>

    <div style={{ display: "flex", flexWrap: "wrap", gap: "0.45rem" }}>
      {item.tags.map((tag) => (
        <Badge key={tag} label={tag} variant="outline" size="sm" />
      ))}
    </div>
  </div>
);

const GitHubActivity = () => {
  const username = personalInfo.githubUsername || "jabhiramreddy-code";
  const todayIso = getLocalTodayIso();
  const { ref } = useScrollReveal({ threshold: 0.08 });
  const heatmapScrollRef = useRef(null);

  const [contributionsData, setContributionsData] = useState(null);
  const [profile, setProfile] = useState(null);
  const [mergedPrs, setMergedPrs] = useState([]);
  const [selectedTimeframe, setSelectedTimeframe] = useState("lastYear");
  const [hoveredDay, setHoveredDay] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [retryToken, setRetryToken] = useState(0);

  useEffect(() => {
    let cancelled = false;
    const cacheKey = `gh_activity_${username}_v3`;

    const load = async () => {
      setLoading(true);
      setError(false);

      // Use short-lived session cache unless user manually clicked retry
      if (retryToken === 0) {
        try {
          const cachedRaw = sessionStorage.getItem(cacheKey);
          if (cachedRaw) {
            const cached = JSON.parse(cachedRaw);
            if (
              Date.now() - cached.ts < CACHE_TTL_MS &&
              cached.todayIso === todayIso &&
              cached.contributionsData
            ) {
              if (!cancelled) {
                setContributionsData(cached.contributionsData);
                setProfile(cached.profile || null);
                setMergedPrs(cached.mergedPrs || []);
                setLoading(false);
              }
              return;
            }
          }
        } catch {
          // Ignore storage errors (e.g. private browsing restrictions)
        }
      }

      const prQuery = encodeURIComponent(`is:pr is:merged author:${username}`);
      const [contribRes, profileRes, prsRes] = await Promise.allSettled([
        fetch(`https://github-contributions-api.jogruber.de/v4/${username}`),
        fetch(`https://api.github.com/users/${username}`),
        fetch(`https://api.github.com/search/issues?q=${prQuery}&sort=updated&order=desc&per_page=3`),
      ]);

      if (cancelled) return;

      let parsedContrib = null;
      if (contribRes.status === "fulfilled" && contribRes.value.ok) {
        parsedContrib = await contribRes.value.json();
      }

      let parsedProfile = null;
      if (profileRes.status === "fulfilled" && profileRes.value.ok) {
        parsedProfile = await profileRes.value.json();
      }

      let parsedPrs = [];
      if (prsRes.status === "fulfilled" && prsRes.value.ok) {
        const rawPrs = await prsRes.value.json();
        if (Array.isArray(rawPrs?.items)) {
          parsedPrs = rawPrs.items.slice(0, 3);
        }
      }

      if (!parsedContrib || !Array.isArray(parsedContrib.contributions)) {
        setError(true);
        setProfile(parsedProfile);
        setMergedPrs(parsedPrs);
        setLoading(false);
        return;
      }

      setContributionsData(parsedContrib);
      setProfile(parsedProfile);
      setMergedPrs(parsedPrs);
      setLoading(false);

      try {
        sessionStorage.setItem(
          cacheKey,
          JSON.stringify({
            ts: Date.now(),
            todayIso,
            contributionsData: parsedContrib,
            profile: parsedProfile,
            mergedPrs: parsedPrs,
          })
        );
      } catch {
        // Ignore quota errors
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [username, todayIso, retryToken]);

  const availableYears = useMemo(() => {
    if (!contributionsData?.total) return [];
    const currentYear = todayIso.slice(0, 4);
    return Object.keys(contributionsData.total)
      .filter(
        (k) =>
          /^\d{4}$/.test(k) &&
          Number(k) <= Number(currentYear) &&
          (contributionsData.total[k] > 0 || k === currentYear)
      )
      .sort((a, b) => Number(b) - Number(a))
      .slice(0, 4);
  }, [contributionsData, todayIso]);

  const timeframeDays = useMemo(() => {
    if (!contributionsData?.contributions) return [];
    return filterByTimeframe(contributionsData.contributions, selectedTimeframe, todayIso);
  }, [contributionsData, selectedTimeframe, todayIso]);

  const currentStreak = useMemo(() => {
    if (!contributionsData?.contributions) return 0;
    return computeCurrentStreak(contributionsData.contributions, todayIso);
  }, [contributionsData, todayIso]);

  const stats = useMemo(() => computeTimeframeStats(timeframeDays), [timeframeDays]);
  const { weeks, monthLabels } = useMemo(() => buildCalendarGrid(timeframeDays), [timeframeDays]);

  // Keep the most recent weeks visible on narrow viewports
  useEffect(() => {
    const el = heatmapScrollRef.current;
    if (el && weeks.length > 0) {
      el.scrollLeft = el.scrollWidth;
    }
  }, [weeks.length, selectedTimeframe]);

  const consistencyPct = stats.totalDays ? Math.round((stats.activeDays / stats.totalDays) * 100) : 0;

  const consistencyCards = [
    {
      label: selectedTimeframe === "lastYear" ? "Contributions (Last Year)" : `Contributions (${selectedTimeframe})`,
      value: stats.total.toLocaleString(),
      accent: "#39d353",
    },
    {
      label: "Current Streak",
      value: `${currentStreak} ${currentStreak === 1 ? "day" : "days"}`,
      accent: "var(--accent-secondary)",
      hasFire: currentStreak > 0,
    },
    {
      label: "Longest Streak",
      value: `${stats.longestStreak} ${stats.longestStreak === 1 ? "day" : "days"}`,
      accent: "#a5b4fc",
    },
    {
      label: `Active Days (${consistencyPct}%)`,
      value: stats.totalDays ? `${stats.activeDays} / ${stats.totalDays}` : "0",
      accent: "#34d399",
    },
  ];

  return (
    <SectionWrapper id="github" alternate>
      <SectionTitle
        title="GitHub & Open Source"
        accentWord="Open Source"
        subtitle="Daily coding consistency, live GitHub contribution heatmap, and open-source pull requests."
      />

      <div ref={ref} className="reveal">
        {/* Open Source Contributions from resume */}
        {openSourceContributions.map((item) => (
          <OpenSourceCard key={item.id} item={item} />
        ))}

        {/* Live GitHub Contribution Graph ("Daily Green Grid") */}
        <div className="glass-card" style={{ padding: "1.5rem 1.75rem" }}>
          {/* Header row */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "1rem",
              marginBottom: "1.25rem",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
              <div
                style={{
                  width: "36px",
                  height: "36px",
                  borderRadius: "var(--radius-sm)",
                  background: "rgba(57, 211, 83, 0.12)",
                  border: "1px solid rgba(57, 211, 83, 0.25)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                <SiGithub size={18} color="#39d353" aria-hidden="true" />
              </div>
              <div>
                <h3
                  className="font-heading"
                  style={{ fontSize: "1.05rem", fontWeight: 700, color: "var(--text-primary)" }}
                >
                  Daily Contribution Consistency
                </h3>
                <div style={{ fontSize: "0.78rem", color: "var(--text-muted)", display: "flex", alignItems: "center", gap: "6px", flexWrap: "wrap" }}>
                  <span>Live GitHub activity for</span>
                  <a
                    href={`https://github.com/${username}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ color: "#39d353", fontWeight: 500 }}
                  >
                    @{username}
                  </a>
                  {profile && (
                    <>
                      <span>·</span>
                      <span>{profile.public_repos} public repos</span>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Timeframe switcher */}
            {!loading && !error && (
              <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }} role="group" aria-label="Contribution year filter">
                <button
                  type="button"
                  onClick={() => setSelectedTimeframe("lastYear")}
                  aria-pressed={selectedTimeframe === "lastYear"}
                  style={{
                    padding: "5px 12px",
                    borderRadius: "var(--radius-full)",
                    fontSize: "0.76rem",
                    fontWeight: 500,
                    border: "1px solid",
                    transition: "all var(--transition-fast)",
                    ...(selectedTimeframe === "lastYear"
                      ? {
                          background: "rgba(57, 211, 83, 0.16)",
                          borderColor: "rgba(57, 211, 83, 0.45)",
                          color: "#39d353",
                        }
                      : {
                          background: "transparent",
                          borderColor: "var(--border-card)",
                          color: "var(--text-muted)",
                        }),
                  }}
                >
                  Last Year
                </button>
                {availableYears.map((yr) => (
                  <button
                    key={yr}
                    type="button"
                    onClick={() => setSelectedTimeframe(yr)}
                    aria-pressed={selectedTimeframe === yr}
                    style={{
                      padding: "5px 12px",
                      borderRadius: "var(--radius-full)",
                      fontSize: "0.76rem",
                      fontWeight: 500,
                      border: "1px solid",
                      transition: "all var(--transition-fast)",
                      ...(selectedTimeframe === yr
                        ? {
                            background: "rgba(57, 211, 83, 0.16)",
                            borderColor: "rgba(57, 211, 83, 0.45)",
                            color: "#39d353",
                          }
                        : {
                            background: "transparent",
                            borderColor: "var(--border-card)",
                            color: "var(--text-muted)",
                          }),
                    }}
                  >
                    {yr}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Consistency Metrics */}
          {!loading && !error && (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
                gap: "0.75rem",
                marginBottom: "1.35rem",
              }}
            >
              {consistencyCards.map((card) => (
                <div
                  key={card.label}
                  style={{
                    background: "rgba(255, 255, 255, 0.025)",
                    border: "1px solid var(--border-card)",
                    borderRadius: "var(--radius-sm)",
                    padding: "0.75rem 1rem",
                  }}
                >
                  <div
                    className="font-heading"
                    style={{
                      fontSize: "1.25rem",
                      fontWeight: 800,
                      color: card.accent,
                      display: "flex",
                      alignItems: "center",
                      gap: "6px",
                    }}
                  >
                    {card.hasFire && <BsFire size={15} color="#fb923c" aria-hidden="true" />}
                    {card.value}
                  </div>
                  <div style={{ fontSize: "0.74rem", color: "var(--text-muted)", marginTop: "2px" }}>
                    {card.label}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Loading Skeleton */}
          {loading && (
            <div
              style={{
                padding: "2.25rem 1rem",
                textAlign: "center",
                color: "var(--text-muted)",
                fontSize: "0.86rem",
                border: "1px dashed var(--border-card)",
                borderRadius: "var(--radius-sm)",
              }}
            >
              Loading live GitHub contribution graph...
            </div>
          )}

          {/* Error Fallback: SVG chart fallback + Retry */}
          {!loading && error && (
            <div
              style={{
                border: "1px solid var(--border-card)",
                borderRadius: "var(--radius-sm)",
                padding: "1.25rem",
                background: "rgba(255, 255, 255, 0.02)",
              }}
            >
              <div style={{ overflowX: "auto", marginBottom: "1rem" }}>
                <img
                  src={`https://ghchart.rshah.org/39d353/${username}`}
                  alt={`GitHub contribution chart for ${username}`}
                  style={{ minWidth: "680px", width: "100%", height: "auto" }}
                  loading="lazy"
                />
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.75rem" }}>
                <span style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>
                  Live interactive stats temporarily unavailable. Showing chart snapshot.
                </span>
                <div style={{ display: "flex", gap: "0.5rem" }}>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setRetryToken((t) => t + 1)}
                    icon={<HiOutlineRefresh size={14} aria-hidden="true" />}
                  >
                    Retry
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    href={`https://github.com/${username}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    iconRight={<HiOutlineExternalLink size={13} aria-hidden="true" />}
                  >
                    View on GitHub
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* Interactive Contribution Heatmap */}
          {!loading && !error && weeks.length > 0 && (
            <>
              <div
                ref={heatmapScrollRef}
                style={{
                  overflowX: "auto",
                  paddingBottom: "0.5rem",
                }}
              >
                <div style={{ width: "100%", minWidth: "700px" }}>
                  {/* Month labels row */}
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: `30px repeat(${weeks.length}, minmax(10px, 1fr))`,
                      gap: "3px",
                      marginBottom: "6px",
                      fontSize: "0.68rem",
                      color: "var(--text-muted)",
                    }}
                  >
                    <span />
                    {weeks.map((_, weekIdx) => {
                      const labelObj = monthLabels.find((m) => m.weekIdx === weekIdx);
                      return (
                        <span key={weekIdx} style={{ whiteSpace: "nowrap" }}>
                          {labelObj ? labelObj.label : ""}
                        </span>
                      );
                    })}
                  </div>

                  {/* Heatmap grid: weekday labels + proportional week columns */}
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: `30px repeat(${weeks.length}, minmax(10px, 1fr))`,
                      gap: "3px",
                      alignItems: "stretch",
                    }}
                  >
                    {/* Weekday labels */}
                    <div
                      style={{
                        display: "grid",
                        gridTemplateRows: "repeat(7, 1fr)",
                        gap: "3px",
                        fontSize: "0.65rem",
                        color: "var(--text-muted)",
                        alignItems: "center",
                      }}
                    >
                      {DAY_LABELS.map((label, idx) => (
                        <span key={idx}>{label}</span>
                      ))}
                    </div>

                    {/* Week columns */}
                    {weeks.map((week, weekIdx) => (
                      <div
                        key={weekIdx}
                        style={{
                          display: "grid",
                          gridTemplateRows: "repeat(7, 1fr)",
                          gap: "3px",
                        }}
                      >
                        {week.map((day, dayIdx) => {
                          if (!day) {
                            return <span key={dayIdx} style={{ width: "100%", aspectRatio: "1 / 1" }} />;
                          }
                          const level = Math.min(Math.max(day.level ?? 0, 0), 4);
                          const isHovered = hoveredDay?.date === day.date;
                          const isToday = day.date === todayIso;
                          const label = `${isToday ? "Today — " : ""}${day.count} ${day.count === 1 ? "contribution" : "contributions"} on ${formatReadableDate(day.date)}`;

                          return (
                            <button
                              key={day.date}
                              type="button"
                              aria-label={label}
                              title={label}
                              onMouseEnter={() => setHoveredDay(day)}
                              onMouseLeave={() => setHoveredDay(null)}
                              onFocus={() => setHoveredDay(day)}
                              onBlur={() => setHoveredDay(null)}
                              style={{
                                width: "100%",
                                aspectRatio: "1 / 1",
                                borderRadius: "3px",
                                backgroundColor: LEVEL_COLORS[level],
                                border: `1px solid ${
                                  isHovered
                                    ? "#ffffff"
                                    : isToday
                                    ? "var(--accent-secondary)"
                                    : LEVEL_BORDERS[level]
                                }`,
                                boxShadow:
                                  isToday
                                    ? "0 0 8px rgba(56, 189, 248, 0.55)"
                                    : level === 4
                                    ? "0 0 6px rgba(57, 211, 83, 0.35)"
                                    : "none",
                                transform: isHovered ? "scale(1.18)" : "scale(1)",
                                transition: "transform 0.1s ease, border-color 0.1s ease",
                                padding: 0,
                              }}
                            />
                          );
                        })}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Footer: live hover readout + legend */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: "0.75rem",
                  marginTop: "0.9rem",
                  paddingTop: "0.85rem",
                  borderTop: "1px solid var(--border-card)",
                  fontSize: "0.76rem",
                  color: "var(--text-muted)",
                }}
              >
                <div style={{ minHeight: "1.2em" }}>
                  {hoveredDay ? (
                    <span>
                      <strong style={{ color: "#39d353", fontWeight: 600 }}>
                        {hoveredDay.count} {hoveredDay.count === 1 ? "contribution" : "contributions"}
                      </strong>{" "}
                      on {formatReadableDate(hoveredDay.date)}
                      {hoveredDay.date === todayIso ? " (Today)" : ""}
                    </span>
                  ) : stats.bestDay && stats.bestDay.count > 0 ? (
                    <span>
                      Peak day:{" "}
                      <strong style={{ color: "var(--text-primary)", fontWeight: 600 }}>
                        {stats.bestDay.count} contributions
                      </strong>{" "}
                      on {formatReadableDate(stats.bestDay.date)} · Hover any square for details
                    </span>
                  ) : (
                    <span>Hover or focus any square to inspect daily contributions</span>
                  )}
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: "5px" }}>
                  <span>Less</span>
                  {LEVEL_COLORS.map((color, lvl) => (
                    <span
                      key={lvl}
                      style={{
                        width: "11px",
                        height: "11px",
                        borderRadius: "2px",
                        backgroundColor: color,
                        border: `1px solid ${LEVEL_BORDERS[lvl]}`,
                        display: "inline-block",
                      }}
                    />
                  ))}
                  <span>More</span>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Recent Merged Pull Requests (shown when available from GitHub Search API) */}
        {mergedPrs.length > 0 && (
          <div style={{ marginTop: "1.5rem" }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "0.9rem",
                flexWrap: "wrap",
                gap: "0.5rem",
              }}
            >
              <h3
                className="font-heading"
                style={{ fontSize: "0.95rem", fontWeight: 700, color: "var(--text-primary)" }}
              >
                Recent Merged Pull Requests
              </h3>
              <a
                href={`https://github.com/search?q=is%3Apr+is%3Amerged+author%3A${username}&type=pullrequests`}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  fontSize: "0.8rem",
                  color: "#39d353",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "4px",
                }}
              >
                View all merged PRs <HiOutlineExternalLink size={13} aria-hidden="true" />
              </a>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
                gap: "1rem",
              }}
            >
              {mergedPrs.map((pr) => {
                const repoSlug = extractRepoSlug(pr.repository_url);
                const mergedDate = (pr.pull_request?.merged_at || pr.closed_at || pr.updated_at || "").slice(0, 10);

                return (
                  <a
                    key={pr.id}
                    href={pr.html_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="glass-card"
                    style={{
                      padding: "1.05rem 1.25rem",
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "space-between",
                      gap: "0.65rem",
                      textDecoration: "none",
                    }}
                  >
                    <div>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: "0.5rem",
                          marginBottom: "0.45rem",
                        }}
                      >
                        <span
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "5px",
                            fontSize: "0.72rem",
                            fontWeight: 600,
                            color: "#a855f7",
                            background: "rgba(168, 85, 247, 0.12)",
                            border: "1px solid rgba(168, 85, 247, 0.3)",
                            borderRadius: "var(--radius-full)",
                            padding: "2px 8px",
                          }}
                        >
                          <BsGit size={10} aria-hidden="true" />
                          Merged #{pr.number}
                        </span>
                        <HiOutlineExternalLink size={14} color="var(--text-muted)" aria-hidden="true" />
                      </div>

                      <div
                        className="font-heading"
                        style={{
                          fontSize: "0.9rem",
                          fontWeight: 700,
                          color: "var(--text-primary)",
                          lineHeight: 1.4,
                          marginBottom: "0.35rem",
                        }}
                      >
                        {pr.title}
                      </div>
                    </div>

                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: "0.5rem",
                        fontSize: "0.74rem",
                        color: "var(--text-muted)",
                      }}
                    >
                      <span style={{ color: "var(--accent-secondary)", fontWeight: 500 }}>{repoSlug}</span>
                      {mergedDate && <span>{formatReadableDate(mergedDate)}</span>}
                    </div>
                  </a>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </SectionWrapper>
  );
};

export default GitHubActivity;
