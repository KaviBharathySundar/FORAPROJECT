import {test as tests, expect} from '@playwright/test';
import { AdvisorLoginPage } from '../pages/advisorLoginPage';

type AdvisorLoginFixtures = {loginPage : AdvisorLoginPage};
const test = tests.extend<AdvisorLoginFixtures>({
loginPage : async({page}, use) => {
const loginPage = new AdvisorLoginPage(page);
await use(loginPage);
},
});

export{test, expect};



