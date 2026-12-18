import { Page, Locator } from '@playwright/test';

export class AdvisorPartnerPage {
    readonly page: Page;

    private where = 'search-where-wrapper';
    readonly whereSearch: Locator;

    private whereSearchInputField = 'search-where';
    readonly whereSearchInput: Locator;

    private selCountry = '.text-base-plus truncate';
    readonly selectCountry: Locator;

    private dtpicker = 'datepicker-popover-panel';
    readonly datePicker: Locator;

    private whenSearch = 'search-when-wrapper';
    readonly whenSearchInput: Locator;

    private whoSearch = 'search-who-wrapper';
    readonly whoSearchInput: Locator;

    private whoValue = 'search-who';
    readonly whoSearchValue: Locator;

    private next = 'Go to the Next Month';
    readonly nextBtn: Locator;

    private decrement = 'decrement-adults';
    readonly decrementBtn: Locator;

    private incAdult = 'increment-adults';
    readonly incrementBtnAdult: Locator;

    private incChild = 'increment-children';
    readonly incrementBtnChild: Locator;

    private decChild = 'decrement-children';
    readonly decrementBtnChild: Locator;

    private childAge = 'select-undefined';
    readonly childAgeDropdowns: Locator;

    private clearIcon = '[data-testid$="-x"]';
    readonly clearBtn: Locator;

    private search = 'travelers-confirm';
    readonly searchBtn: Locator;

    private searchRes = 'supplier-list-results-counter';
    readonly searchResult: Locator;

    private verifyRes = 'supplier-location';
    readonly verifyResult: Locator;

    private resultsContainer = 'div.overflow-auto.scroll-smooth';
    readonly resultsScrollContainer: Locator;

    private supplierCard = 'a[data-testid^="supplier-card-"]';
    readonly supplierCards: Locator;

    readonly updateBtn: Locator;

    private updPopup = 'Update rates';
    readonly updatePopupBtn: Locator;

    readonly locationOptions: Locator;

    readonly portalResultsMessage: Locator;

    constructor(page: Page) {
        this.page = page;
        this.whereSearch = this.page.getByTestId(this.where);
        this.whereSearchInput = this.page.getByTestId(this.whereSearchInputField);
        this.selectCountry = this.page.locator(this.selCountry).filter({ hasText: 'India' });
        this.whenSearchInput = this.page.getByTestId(this.whenSearch);
        this.datePicker = this.page.getByTestId(this.dtpicker);
        this.whoSearchInput = this.page.getByTestId(this.whoSearch);
        this.whoSearchValue = this.page.getByTestId(this.whoValue);
        this.nextBtn = this.page.getByRole('button', { name: this.next, exact: true });
        this.decrementBtn = this.page.getByTestId(this.decrement);
        this.incrementBtnAdult = this.page.getByTestId(this.incAdult);
        this.incrementBtnChild = this.page.getByTestId(this.incChild);
        this.decrementBtnChild = this.page.getByTestId(this.decChild);
        this.childAgeDropdowns = this.page.getByTestId(this.childAge);
        this.clearBtn = this.whereSearch.locator(this.clearIcon).or(this.whereSearch.locator('svg.inputX')).first();
        this.searchBtn = this.page.getByTestId(this.search);
        this.searchResult = this.page.getByTestId(this.searchRes);
        this.verifyResult = this.page.getByTestId(this.verifyRes);
        this.resultsScrollContainer = this.page.locator(this.resultsContainer);
        this.supplierCards = this.page.locator(this.supplierCard);
        this.updateBtn = this.page.getByRole('button', { name: /^update( rates)?$/i });
        this.updatePopupBtn = this.page.getByRole('button', { name: this.updPopup, exact: true });
        this.locationOptions = this.page.getByRole('listbox').getByRole('option');
        this.portalResultsMessage = this.page.locator('div.font-semibold').filter({ hasText: /results in Portal/i }).first();
    }

    async typeLocation(text: string): Promise<void> {
        await this.whereSearch.click();
        await this.whereSearchInput.fill(text);
    }

    async selectLocation(location: string): Promise<void> {
        await this.typeLocation(location);
        await this.page.getByRole('listbox').getByText(location, { exact: true }).first().click();
    }

    async selectDate(checkInDate: string, checkOutDate: string): Promise<void> {
        const checkIn = this.page.getByRole('button', { name: checkInDate, exact: true });
        const checkOut = this.page.getByRole('button', { name: checkOutDate, exact: true });

        await checkIn.click();
        await checkOut.click();
    }

    async selectDateWithNavigation(checkInDate: string, checkOutDate: string): Promise<void> {
    const checkInButton = this.page.getByRole('button', { name: checkInDate, exact: true });
    for (let i = 0; i < 12 && !(await checkInButton.isVisible()); i++) {
        await this.nextBtn.click();
      }
    await this.selectDate(checkInDate, checkOutDate);
    }

    async selectTravellerAndSearch(): Promise<void> {
        if (!(await this.decrementBtn.isVisible())) {
            await this.whoSearchInput.click();
        }
        await this.decrementBtn.click();
        await this.searchBtn.click();
    }

    async selectChildAges(ages: number[]): Promise<void> {
        if ((await this.childAgeDropdowns.count()) !== ages.length) {
            throw new Error(`Expected one age dropdown per child (${ages.length})`);
        }

        for (const [index, age] of ages.entries()) {
            const dropdown = this.childAgeDropdowns.nth(index);
            const isNativeSelect = (await dropdown.evaluate((el) => el.tagName)) === 'SELECT';

            if (isNativeSelect) {
                await dropdown.selectOption(String(age));
            } else {
                await dropdown.click();
                const optionName = age === 0 ? /^(0|under\s*1|<\s*1)/i : new RegExp(`^${age}\\b`);
                await this.page.getByRole('option', { name: optionName }).first().click();
            }
        }
    }

    private async resetToMin(decrementBtn: Locator): Promise<void> {
        for (let i = 0; i < 15; i++) {
            if (!(await decrementBtn.isVisible()) || !(await decrementBtn.isEnabled())) break;
            await decrementBtn.click();
        }
    }

    async setTravellers(adults: number, children: number, childAges: number[] = []): Promise<void> {
        if (childAges.length !== children) {
            throw new Error(`Got ${children} children but ${childAges.length} ages`);
        }

        if (!(await this.searchBtn.isVisible())) {
            await this.whoSearchInput.click();
        }

        await this.resetToMin(this.decrementBtn);
        for (let i = 1; i < adults; i++) {
            await this.incrementBtnAdult.click();
        }

        await this.resetToMin(this.decrementBtnChild);
        for (let i = 0; i < children; i++) {
            await this.incrementBtnChild.click();
        }

        if (children > 0) {
            await this.selectChildAges(childAges);
        }

        await this.searchBtn.click();
    }

    async clearWhere(): Promise<void> {
        await this.whereSearchInput.click();
        await this.page.keyboard.press('Control+A');
        await this.page.keyboard.press('Backspace');
    }

    async clickOutsideDropdown(): Promise<void> {
        const point = await this.page.evaluate(() => {
            const unsafe =
                'a,button,input,select,textarea,label,summary,svg,img,[role="button"],[role="option"],' +
                '[role="dialog"],[role="listbox"],[role="menu"],[tabindex],[data-radix-popper-content-wrapper],' +
                '[data-testid^="recent-search"],[data-testid^="supplier-card"]';
            for (let y = window.innerHeight - 15; y > 10; y -= 25) {
                for (let x = window.innerWidth - 25; x > 10; x -= 25) {
                    const el = document.elementFromPoint(x, y);
                    if (el && !el.closest(unsafe)) return { x, y };
                }
            }
            return null;
        });

        if (!point) throw new Error('Could not find a blank, non-interactive spot on the page to click');
        await this.page.mouse.click(point.x, point.y);
    }

    private async findUpdateElement(): Promise<boolean> {
        return this.page.evaluate(() => {
            document.querySelectorAll('[data-pw-update]').forEach((e) => e.removeAttribute('data-pw-update'));
            const isUpdate = (s: string | null) => !!s && /^\s*update\b/i.test(s);
            for (const el of Array.from(document.querySelectorAll('body *'))) {
                if (el.getClientRects().length === 0) continue;
                if (['INPUT', 'TEXTAREA', 'SCRIPT', 'STYLE'].includes(el.tagName)) continue;
                const ownText = Array.from(el.childNodes).filter((n) => n.nodeType === Node.TEXT_NODE).map((n) => n.textContent ?? '').join('');
                if (isUpdate(ownText) || isUpdate(el.getAttribute('aria-label')) || isUpdate(el.getAttribute('title'))) {
                    const target = el.closest('button,[role="button"],a') ?? el;
                    target.setAttribute('data-pw-update', '1');
                    return true;
                }
            }
            return false;
        });
    }

    async waitForUpdateBtn(): Promise<Locator> {
        const waitForUpdate = async (timeout: number): Promise<Locator | null> => {
            const deadline = Date.now() + timeout;
            while (Date.now() < deadline) {
                if (await this.updatePopupBtn.isVisible())
                    return this.updatePopupBtn;
                if (await this.findUpdateElement())
                    return this.page.locator('[data-pw-update="1"]').first();
                await this.page.waitForTimeout(250);
            }
            return null;
        };

        const clickAway = [
            () => this.clickOutsideDropdown(),
            () => this.whereSearchInput.evaluate((el) => (el as HTMLElement).blur()),
        ];

        for (const click of clickAway) {
            if ((await this.whereSearchInput.inputValue()) !== '') {
                await this.clearWhere();
            }

            await click();
            await this.page.waitForTimeout(800);

            const update = await waitForUpdate(8_000);
            if (update) return update;
        }

        throw new Error('Update button did not appear after clearing Where and clicking away');
    }

    async whoSummary(): Promise<string> {
        const field = this.whoSearchValue;
        const isInput = (await field.evaluate((el) => el.tagName)) === 'INPUT';
        const text = isInput ? await field.inputValue() : ((await field.textContent()) ?? '');
        return text.replace(/\s+/g, ' ').trim();
    }

    async confirmSearch(): Promise<void> {
        if (!(await this.searchBtn.isVisible())) {
            await this.whoSearchInput.click();
        }

        await this.searchBtn.click();
    }
}