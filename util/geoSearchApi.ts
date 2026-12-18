import { Page, expect } from "@playwright/test";

export type Hotel = { id: string; name: string; location: string };

type HotelPage = { count: number; next: string | null; results: Hotel[] };

export type HotelSample = { hotels: Hotel[]; total: number; pagesRead: number; skippedPages: number };

export type HotelSearchResult = HotelSample & { listUrl: string; headers: Record<string, string> };

const requireEnv = (name: string): string => {
  const value = process.env[name];
  if (!value) throw new Error(`Env var ${name} is missing`);
  return value;
};

const requireNumber = (name: string): number => {
  const value = Number(requireEnv(name));
  if (!Number.isInteger(value) || value <= 0) {
    throw new Error(`Env var ${name} must be a positive integer`);
  }
  return value;
};

export const countryOf = (hotel: Hotel): string => (hotel.location ?? "").split(",").pop()?.trim() || "(empty)";

export const countByCountry = (hotels: Hotel[]): Record<string, number> => {
  const counts: Record<string, number> = {};
  for (const h of hotels) {
    const c = countryOf(h);
    counts[c] = (counts[c] ?? 0) + 1;
  }
  return counts;
};

export const otherCountries = (hotels: Hotel[], country: string): string[] => [
  ...new Set(hotels.map(countryOf).filter((c) => c.toLowerCase() !== country.toLowerCase())),
];

export async function sampleHotels(page: Page, listUrl: string, headers: Record<string, string>): Promise<HotelSample> {
  const pageLimit = requireNumber("PAGE_LIMIT");
  const samplePages = requireNumber("SAMPLE_PAGES");

  const getPage = async (offset: number): Promise<HotelPage> => {
    const url = new URL(listUrl);
    url.searchParams.set("limit", String(pageLimit));
    url.searchParams.set("offset", String(offset));
    const res = await page.request.get(url.toString(), { headers });
    expect(res.ok(), `API returned ${res.status()} for ${url}`).toBe(true);
    return (await res.json()) as HotelPage;
  };

  const first = await getPage(0);
  const total = first.count;
  const totalPages = Math.ceil(total / pageLimit);
  const pagesRead = Math.min(samplePages, totalPages);

  const offsets = Array.from({ length: pagesRead },(_, i) =>
      (pagesRead === 1 ? 0 : Math.round((i * (totalPages - 1)) / (pagesRead - 1))) * pageLimit,
  );

  const hotels: Hotel[] = [...first.results];
  let skippedPages = 0;
  for (const offset of offsets.filter((o) => o !== 0)) {
    const body = await getPage(offset);
    if (body.results.length === 0) skippedPages++;
    hotels.push(...body.results);
  }

  return { hotels, total, pagesRead, skippedPages };
}

export async function captureHotels(page: Page, action: () => Promise<unknown>): Promise<HotelSearchResult> {
  const hotelListApiPath = new RegExp(requireEnv("HOTEL_LIST_API_PATH"));
  const [firstResponse] = await Promise.all([
    page.waitForResponse((res) => res.request().method() === "GET" && hotelListApiPath.test(new URL(res.url()).pathname),{ timeout: 30_000 })
    ,action(),
  ]);

  const headers = { ...firstResponse.request().headers() };
  ["host", "content-length", "connection"].forEach((h) => delete headers[h]);

  const listUrl = firstResponse.url();
  return { ...(await sampleHotels(page, listUrl, headers)), listUrl, headers };
}

export async function captureHotelsAfterUpdate(
  page: Page,
  action: () => Promise<unknown>,
  previous: HotelSearchResult,
  waitMs = 15_000,
): Promise<HotelSearchResult & { refetched: boolean }> {
  const hotelListApiPath = new RegExp(requireEnv("HOTEL_LIST_API_PATH"));
  const listResponse = page.waitForResponse((res) => res.request().method() === "GET" && hotelListApiPath.test(new URL(res.url()).pathname),{ timeout: waitMs })
  .catch(() => null);
  await action();
  const response = await listResponse;
  let listUrl = previous.listUrl;
  let headers = previous.headers;
  if (response) {
    listUrl = response.url();
    headers = { ...response.request().headers() };
    ["host", "content-length", "connection"].forEach((h) => delete headers[h]);
  }

  return { ...(await sampleHotels(page, listUrl, headers)), listUrl, headers, refetched: response !== null };
}