import {test as tests, expect} from '@playwright/test';
import { AdvisorLoginPage } from '../pages/advisorLoginPage';
import { AdvisorPartnerPage } from '../pages/advisorPartnerPage';

type AdvisorPartnerFixture = { partnerPage : AdvisorPartnerPage };

const test = tests.extend<AdvisorPartnerFixture>({
    partnerPage : [async({page},use) =>{
        const loginPage = new AdvisorLoginPage(page);
        const partnerPage = new AdvisorPartnerPage(page);
        await page.goto('/login');
        await loginPage.signInHere(process.env.EMAIL!, process.env.PASSWORD!);
        await expect(page).toHaveURL(process.env.DASHBOARD_URL!);
        await page.goto(process.env.PARTNER_URL!);
        await expect(page).toHaveURL(process.env.PARTNER_URL!);
        await use(partnerPage);
     },
      { timeout: 90_000 }
    ]
  }
);

export { test , expect };

