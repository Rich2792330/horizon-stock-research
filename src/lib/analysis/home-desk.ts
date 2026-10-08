import { createServerFn } from "@tanstack/react-start";
import type { RiserScanReport } from "./scan";
import type { AnalysisReport, TickerAnalysis } from "./types";

async function readJson(name: string): Promise<unknown> {
  try {
    const { readFileSync } = await import("node:fs");
    const { join } = await import("node:path");
    return JSON.parse(readFileSync(join(process.cwd(), "data", name), "utf8"));
  } catch {
    return null;
  }
}

function slimListed(report: AnalysisReport): AnalysisReport {
  return {
    asOf: report.asOf,
    tickers: report.tickers,
    tape: report.tape,
    overallMethodology: "",
    disclaimer: "",
    keyRisks: [],
    abstainNotes: [],
    results: (report.results ?? []).map((r) => {
      const snap = r.snapshot;
      const row: TickerAnalysis = {
        ticker: r.ticker,
        error: r.error,
        keyDrivers: (r.keyDrivers ?? "").slice(0, 160),
        methodologyNote: "",
        modules: [],
        horizons: (r.horizons ?? []).map((h) => ({
          ...h,
          drivers: (h.drivers ?? []).slice(0, 1),
          weights: {},
        })),
        risk: {
          realizedVol21d: null,
          realizedVol63d: null,
          betaSpy: null,
          maxDrawdown6m: null,
          avgDollarVolume: null,
          liquidityFlag: r.risk?.liquidityFlag ?? "unknown",
          estimatedRoundTripBps: r.risk?.estimatedRoundTripBps ?? null,
          stressScenarios: [],
          riskNotes: [],
        },
        snapshot: snap
          ? {
              ...snap,
              social: null,
              competitorNotes: [],
              calendarNotes: [],
              sentiment: null,
            }
          : null,
      };
      return row;
    }),
  };
}

function slimScan(report: RiserScanReport): RiserScanReport {
  return {
    ...report,
    hits: (report.hits ?? []).slice(0, 12),
    pool: (report.pool ?? []).slice(0, 20),
    nearMisses: [],
    disclaimer: "",
  };
}

/** Saved results only. Does not start a scan or a live quote pull. */
export const loadHomeDesk = createServerFn({ method: "POST" })
  .validator(() => ({}))
  .handler(async () => {
    const listedRaw = (await readJson("listed-live-cache.json")) as {
      report?: AnalysisReport;
    } | null;
    const scanRaw = (await readJson("riser-scan-cache.json")) as {
      report?: RiserScanReport;
    } | null;
    return {
      listed: listedRaw?.report?.results?.length ? slimListed(listedRaw.report) : null,
      scan: scanRaw?.report ? slimScan(scanRaw.report) : null,
    };
  });
