import { useState, useEffect } from "react";
export type TrafficReport = {
  visitors: number;
  views: number;
  daily: { day: string; views: number; visitors: number }[];
  pages: { page: string; views: number; visitors: number }[];
};
export function Traffic({
  fetchStats,
}: {
  fetchStats: (days: string) => Promise<TrafficReport>;
}) {
  const [days, range] = useState("30"),
    [stats, set] = useState<TrafficReport>(),
    [error, fail] = useState(false),
    [attempt, again] = useState(0);
  useEffect(() => {
    let active = true;
    set(undefined);
    fail(false);
    fetchStats(days)
      .then((x) => {
        if (active) set(x);
      })
      .catch(() => {
        if (active) fail(true);
      });
    return () => {
      active = false;
    };
  }, [days, attempt]);
  const views = Number(stats?.views) || 0,
    visitors = Number(stats?.visitors) || 0,
    daily = stats?.daily || [],
    max = Math.max(...daily.map((d) => d.views), 1);
  return (
    <>
      <div className="deskTitle">
        <h1>Site traffic</h1>
        <select
          aria-label="Traffic period"
          value={days}
          onChange={(e) => range(e.target.value)}
        >
          {[7, 30, 90].map((n) => (
            <option key={n} value={n}>
              Last {n} days
            </option>
          ))}
        </select>
      </div>
      {!stats ? (
        <p role="status">
          {error ? "Traffic unavailable." : "Loading traffic…"}
        </p>
      ) : (
        <>
          <div className="metrics">
            {[
              ["Estimated visitors", visitors],
              ["Page views", views],
              [
                "Views per visitor",
                visitors ? (views / visitors).toFixed(1) : "—",
              ],
              ["Active days", daily.length],
            ].map(([k, v]) => (
              <div key={k}>
                <small>{k}</small>
                <strong>{v}</strong>
              </div>
            ))}
          </div>
          <section className="surface">
            <h2>Daily visits</h2>
            <p>India time · {days} days · Green bars show page views.</p>
            <div className="spark">
              {Array.from({ length: +days }, (_, i) => {
                const day = new Date(
                    Date.now() + 19800000 - (+days - 1 - i) * 864e5,
                  )
                    .toISOString()
                    .slice(0, 10),
                  d = daily.find((r) => r.day === day);
                return (
                  <span
                    key={day}
                    title={day + " · " + (d?.views || 0) + " views"}
                    style={{
                      height: Math.max(1, (100 * (d?.views || 0)) / max) + "%",
                    }}
                  />
                );
              })}
            </div>
            <details>
              <summary>View daily counts</summary>
              {daily.map((d) => (
                <p key={d.day}>
                  {d.day} · {d.visitors} visitors · {d.views} views
                </p>
              ))}
            </details>
          </section>
          <section className="surface">
            <h2>Popular pages</h2>
            {stats.pages.map((p) => (
              <div className="meter" key={p.page}>
                <strong>{p.page}</strong>
                <progress
                  value={p.views}
                  max={views || 1}
                  aria-label={p.page}
                />
                <span>{p.views} views</span>
              </div>
            ))}
            {!views && <p>No consenting visits yet.</p>}
            <p>
              Only browsers that opt in are counted. One person may use several
              devices. Clearing storage or renewing an identifier can increase
              this estimate. Staff activity and private form fields are
              excluded.
            </p>
          </section>
        </>
      )}
      <button onClick={() => again(attempt + 1)}>Refresh traffic</button>
    </>
  );
}
