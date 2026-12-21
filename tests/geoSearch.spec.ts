import {test,expect} from '../fixtures/advisorPartnerFixture';
import {sampleHotels,captureHotels,captureHotelsAfterUpdate,countByCountry, countryOf, otherCountries} from "../util/geoSearchApi";

//TC001
test.describe("TC001 - Hotel search by country", { tag: "@TC001" }, () => {
  test('Verify hotel search returns only hotels within the selected country when all three filters are applied', {tag : "@TC001"} , async({partnerPage}) => {
      test.setTimeout(90000);
      const location = process.env.COUNTRY;
      const checkInDate = process.env.CHECKINDATE;
      const checkOutDate = process.env.CHECKOUTDATE;
      const searchResult = process.env.SEARCH_RESULT;

  if (!location || !checkInDate || !checkOutDate || !searchResult) {
      throw new Error('Required inputs are missing');
  }
      await partnerPage.selectLocation(location);
      await expect(partnerPage.datePicker).toBeVisible();
      await partnerPage.selectDate(checkInDate,checkOutDate);

      const { hotels, total, pagesRead, skippedPages } = await captureHotels(partnerPage.page, () => partnerPage.selectTravellerAndSearch());
      await expect(partnerPage.searchResult.first()).toContainText(searchResult);

      const outside = hotels.filter((h) => (h.location ?? "").split(",").pop()?.trim().toLowerCase() !== location.toLowerCase());

      console.log(`Checked ${hotels.length} hotels from ${pagesRead} pages spread across the full list ` + `(API reports ${total}; empty pages skipped: ${skippedPages}). ` + `Hotels outside ${location}: ${outside.length === 0 ? "none" : outside.length}`);

      expect( outside.map((h) => `${h.name} (${h.location})`),`Hotels outside ${location}`,).toEqual([]);
  });
});


//TC002
test.describe("TC002 - Hotel search by location", { tag: "@TC002" }, () => {
  test("Verify hotel search returns only hotels within the selected location when all three filters are applied", {tag : "@TC002"}, async ({partnerPage}) => {
    const location = process.env.LOCATION;
    const checkInDate = process.env.CHECKINDATE;
    const checkOutDate = process.env.CHECKOUTDATE;
    const searchResult = process.env.SEARCH_RESULT_LOC;

    if (!location || !checkInDate || !checkOutDate || !searchResult) {
      throw new Error("Required inputs are missing");
    }

    await partnerPage.selectLocation(location);
    await expect(partnerPage.datePicker).toBeVisible();
    await partnerPage.selectDate(checkInDate, checkOutDate);

    const { hotels, total, pagesRead, skippedPages } = await captureHotels(partnerPage.page,() => partnerPage.selectTravellerAndSearch());
    await expect(partnerPage.searchResult.first()).toContainText(searchResult);

    const outside = hotels.filter((hotel) => !hotel.location.toLowerCase().includes(location.toLowerCase()));
    console.log(`Checked ${hotels.length} hotels from ${pagesRead} pages ` + `(API reports ${total}; empty pages skipped: ${skippedPages}). ` +`Hotels outside ${location}: ${outside.length === 0 ? "none" : outside.length}`);

    expect(outside.map((h) => `${h.name} (${h.location})`),`Hotels outside ${location}`,).toEqual([]);
  });
});


//TC003
test.describe("TC003 - Hotel search by territory", { tag: "@TC003" }, () => {
  test("Verify hotel search returns only hotels within the selected territory when all three filters are applied", {tag : "@TC003"}, async ({ partnerPage }) => {
    test.setTimeout(90000);
    const territory = process.env.TERRITORY;
    const territoryMatch = process.env.TERRITORY_MATCH;
    const checkInDate = process.env.CHECKINDATE;
    const checkOutDate = process.env.CHECKOUTDATE;
    const searchResult = process.env.SEARCH_RESULT_TERR;

    if (!territory || !territoryMatch || !checkInDate || !checkOutDate || !searchResult) {
      throw new Error("Required inputs are missing");
    }

    await partnerPage.selectLocation(territory);
    await expect(partnerPage.datePicker).toBeVisible();
    await partnerPage.selectDate(checkInDate, checkOutDate);

    const { hotels, total, pagesRead, skippedPages } = await captureHotels(partnerPage.page,() => partnerPage.selectTravellerAndSearch());
    await expect(partnerPage.searchResult.first()).toContainText(searchResult);

    expect(hotels.length, "Hotels returned by API").toBeGreaterThan(0);

    const needle = territoryMatch.toLowerCase();
    const outside = hotels.filter((hotel) => !(hotel.location ?? "").toLowerCase().includes(needle));

    console.log(`Checked ${hotels.length} hotels from ${pagesRead} pages ` +`(API reports ${total}; empty pages skipped: ${skippedPages}). ` +`Hotels outside ${territory}: ${outside.length === 0 ? "none" : outside.length}`);

    expect(outside.map((h) => `${h.name} (${h.location})`),`Hotels outside ${territory}`,).toEqual([]);
  });
});


//TC004
test.describe("TC004 - Country switch resets results", { tag: "@TC004" }, () => {
  test("Verify changing the country from India to United States resets results fully with no India data mixing", { tag: "@TC004" }, async ({ partnerPage }) => {
    test.setTimeout(300_000);

    const { COUNTRY: from, COUNTRY_SWITCH: to, CHECKINDATE: checkIn, CHECKOUTDATE: checkOut, SEARCH_RESULT: expectedResult } = process.env;
    if (!from || !to || !checkIn || !checkOut || !expectedResult) {
      throw new Error("Required inputs are missing");
    }

    await partnerPage.selectLocation(from);
    await expect(partnerPage.datePicker).toBeVisible();
    await partnerPage.selectDate(checkIn, checkOut);

    const india = await captureHotels(partnerPage.page, () => partnerPage.selectTravellerAndSearch());
    await expect(partnerPage.searchResult.first()).toContainText(expectedResult);

    const us = await captureHotels(partnerPage.page, async () => {
      await partnerPage.whereSearch.click();
      await partnerPage.whereSearchInput.fill(to);
      await partnerPage.page.getByRole("listbox").getByText(to, { exact: true }).first().click();
    });

    const usNames = [to.toLowerCase(), "usa", "united states of america"];
    const indiaHotels = us.hotels.filter((h) => countryOf(h).toLowerCase() === from.toLowerCase());
    const otherCountries = [...new Set(us.hotels.map((h) => countryOf(h)).filter((c) => !usNames.includes(c.toLowerCase())))];

    console.log(`Hotels when selecting ${from}: ${india.total}`);
    console.log(`Hotels when selecting ${to}: ${us.total}`);
    console.log(`From other countries: ${otherCountries.join(", ") || "None"}`);
    console.log(`From ${from}: ${indiaHotels.length || "None"}`);

    expect(us.hotels.length, `Hotels returned for ${to}`).toBeGreaterThan(0);
    expect(us.total, "Result count should change after switching country").not.toBe(india.total);
    expect(indiaHotels, `${from} hotels in ${to} results`).toEqual([]);
    await expect(partnerPage.verifyResult.filter({ hasText: new RegExp(`\\b${from}\\b`, "i") })).toHaveCount(0);
  });
});


//TC005
test.describe("TC005 - Date range change keeps filter", { tag: "@TC005" }, () => {
  test("Verify changing only the date range keeps the India filter and refreshes results", { tag: "@TC005" }, async ({ partnerPage }) => {
    test.setTimeout(300_000);

    const { COUNTRY: country, CHECKINDATE: checkIn, CHECKOUTDATE: checkOut, NEW_CHECKINDATE: newCheckIn, NEW_CHECKOUTDATE: newCheckOut, SEARCH_RESULT: expectedResult } = process.env;
    if (!country || !checkIn || !checkOut || !newCheckIn || !newCheckOut || !expectedResult) {
      throw new Error("Required inputs are missing");
    }
    await partnerPage.selectLocation(country);
    await expect(partnerPage.datePicker).toBeVisible();
    await partnerPage.selectDate(checkIn, checkOut);

    const before = await captureHotels(partnerPage.page, () => partnerPage.selectTravellerAndSearch());
    await expect(partnerPage.searchResult.first()).toContainText(expectedResult);

    await partnerPage.whenSearchInput.click();
    await expect(partnerPage.datePicker).toBeVisible();
    await partnerPage.selectDateWithNavigation(newCheckIn, newCheckOut);

    const after = await captureHotelsAfterUpdate(partnerPage.page, () => partnerPage.updateBtn.click(), before);

    const otherBefore = otherCountries(before.hotels, country);
    const otherAfter = otherCountries(after.hotels, country);

    console.log(`Hotels before changing date: ${before.total}`);
    console.log(`From other countries: ${otherBefore.join(", ") || "None"}`);
    console.log(`Hotels after changing date: ${after.total}`);
    console.log(`From other countries: ${otherAfter.join(", ") || "None"}`);

    await expect(partnerPage.whereSearchInput).toHaveValue(new RegExp(country, "i"));
    expect(after.hotels.length, "Hotels returned after changing date").toBeGreaterThan(0);
    expect(otherAfter, `Countries other than ${country} after changing date`).toEqual([]);
  });
});


//TC006
const readTravellerInputs = () => {
  const adults = Number(process.env.NEW_ADULTS);
  const children = Number(process.env.NEW_CHILDREN);
  const childAges = (process.env.CHILD_AGES ?? "").split(",").map((s) => s.trim()).filter(Boolean).map(Number);

  if (!Number.isInteger(adults) || adults < 1) throw new Error("ADULTS must be a positive integer");
  if (!Number.isInteger(children) || children < 0) throw new Error("CHILDREN must be 0 or more");
  if (childAges.length !== children || childAges.some(Number.isNaN)) {
    throw new Error(`CHILD AGES must list exactly CHILDREN (${children}) numeric ages`);
  }
  return { adults, children, childAges };
};


test.describe("TC006 - Traveller count change keeps filter", { tag: "@TC006" }, () => {
  test("Verify changing only the traveler count keeps the India filter and refreshes results", { tag: "@TC006" }, async ({ partnerPage }) => {
    test.setTimeout(300_000);

    const { COUNTRY: country, CHECKINDATE: checkIn, CHECKOUTDATE: checkOut, SEARCH_RESULT: expectedResult } = process.env;
    if (!country || !checkIn || !checkOut || !expectedResult) {
      throw new Error("Required inputs are missing");
    }
    const { adults, children, childAges } = readTravellerInputs();

    await partnerPage.selectLocation(country);
    await expect(partnerPage.datePicker).toBeVisible();
    await partnerPage.selectDate(checkIn, checkOut);

    const before = await captureHotels(partnerPage.page, () => partnerPage.selectTravellerAndSearch());
    await expect(partnerPage.searchResult.first()).toContainText(expectedResult);
    const whoBefore = await partnerPage.whoSummary();

    const after = await captureHotelsAfterUpdate(partnerPage.page,() => partnerPage.setTravellers(adults, children, childAges),before);
    const countryOf = (location?: string) => (location ?? "").split(",").pop()?.trim() ?? "";
    const otherCountries = (hotels: { location?: string }[]) => [
      ...new Set(hotels.map((h) => countryOf(h.location)).filter((c) => c.toLowerCase() !== country.toLowerCase())),
    ];

    const otherBefore = otherCountries(before.hotels);
    const otherAfter = otherCountries(after.hotels);

    console.log(`Hotels before changing traveller count: ${before.total}`);
    console.log(`From other countries: ${otherBefore.join(", ") || "None"}`);
    console.log(`Hotels after changing traveller count: ${after.total}`);
    console.log(`From other countries: ${otherAfter.join(", ") || "None"}`);

    await expect.poll(() => partnerPage.whoSummary(), "Who field should show the new travellers").not.toBe(whoBefore);
    await expect(partnerPage.whereSearchInput).toHaveValue(new RegExp(country, "i"));
    expect(after.hotels.length, "Hotels returned after changing travellers").toBeGreaterThan(0);
    expect(otherAfter, `Countries other than ${country} after changing travellers`).toEqual([]);
  });
});


//TC007
test.describe("TC007 - Clearing Where lifts geo filter", { tag: "@TC007" }, () => {
  test("Verify clearing the Where field after a geo-filtered search lifts the geo filter and returns global results",{ tag: "@TC007" },async ({ partnerPage }) => {
    test.setTimeout(180_000);
    const country = process.env.COUNTRY;
    const checkInDate = process.env.CHECKINDATE;
    const checkOutDate = process.env.CHECKOUTDATE;
    const searchResult = process.env.SEARCH_RESULT;

    if (!country || !checkInDate || !checkOutDate || !searchResult) {
      throw new Error("Required inputs are missing");
    }

    const countCountries  =(hotels: Parameters<typeof countByCountry>[0]) => Object.keys(countByCountry(hotels)).filter((c) => c !== "(empty)");

    await partnerPage.selectLocation(country);
    await expect(partnerPage.datePicker).toBeVisible();
    await partnerPage.selectDate(checkInDate, checkOutDate);

    const first = await captureHotels(partnerPage.page, () => partnerPage.selectTravellerAndSearch());
    await expect(partnerPage.searchResult.first()).toContainText(searchResult);

    const countriesBefore = countCountries(first.hotels);
    await partnerPage.clearWhere();
    await expect(partnerPage.whereSearchInput).toHaveValue("");
    const updateButton = await partnerPage.waitForUpdateBtn();

    const second = await captureHotelsAfterUpdate(partnerPage.page, () => updateButton.click(), first, 30_000);
    expect(second.refetched, "Hotel list should be requested again after clicking Update").toBe(true);
    const countriesAfter = countCountries(second.hotels);

    console.log(`Countries displayed - before clearing ${country}: ${countriesBefore.length}, ` + `after clearing ${country}: ${countriesAfter.length}`);

    await expect(partnerPage.whereSearchInput).toHaveValue("");
    const geoParams = [...new URL(second.listUrl).searchParams.keys()].filter((k) =>/location|country|geo|region|destination/i.test(k));
    expect(geoParams, "Location filters in the hotel list request after clearing Where").toEqual([]);
    expect(second.hotels.length, "Hotels returned by API after clearing Where").toBeGreaterThan(0);
    expect(countriesAfter.length, "Distinct countries in API results after clearing Where").toBeGreaterThan(1);
    expect(countriesAfter.filter((c) => c.toLowerCase() !== country.toLowerCase()).length,`Countries other than ${country} in API results`).toBeGreaterThan(0);
    expect(second.total, "Global result count should exceed the India result count").toBeGreaterThan(first.total);});
});


//TC008
test.describe("TC008 - Invalid location handling", { tag: "@TC008" }, () => {
  test("Verify an invalid location returns no suggestions and does not run a geo-filtered search", { tag: "@TC008" }, async ({ partnerPage }) => {
    test.setTimeout(90_000);

    const invalidLocation = process.env.INVALID_LOCATION;
    if (!invalidLocation) {
      throw new Error("Required inputs are missing");
    }

    await partnerPage.typeLocation(invalidLocation);
    await expect(partnerPage.whereSearchInput).toHaveValue(invalidLocation);
    await expect(partnerPage.locationOptions).toHaveCount(0);

    await partnerPage.confirmSearch();

    await expect(partnerPage.portalResultsMessage).toContainText("0 results", { timeout: 15_000 });
    console.log((await partnerPage.portalResultsMessage.innerText()).replace(/\s+/g, " ").trim());
  });
});