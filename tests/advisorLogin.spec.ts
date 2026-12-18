import {test, expect} from '../fixtures/advisorLoginFixtures';
test.setTimeout(300_000);
test.beforeEach(async({page, loginPage})=>{
 await page.goto('/login');
 await expect(loginPage.welcomeHeader).toBeVisible();
 await expect(loginPage.termsAndPolicy).toBeVisible();
})

test('Should login successfully using Sign in here option', async({loginPage}) => {
const email = process.env.EMAIL;
const password = process.env.PASSWORD;
if(!email || !password){
    throw new Error('Username or Password is missing');
}
await loginPage.signInHere(email, password);
await expect(loginPage.page).toHaveURL('/');
await expect(loginPage.home).toBeVisible();
})


test('Should not login with invalid credentials using Sign in here option', async({loginPage}) => {
const email = process.env.INVALID_EMAIL;
const password = process.env.INVALID_PASSWORD;
if(!email || !password){
    throw new Error('Username or Password is missing');
}
await loginPage.signInHere(email, password);
await expect(loginPage.errorMessage).toBeVisible();
})

test('Should login successfully using Sign in with Fora', async({loginPage}) => {
const email = process.env.FORA_EMAIL;
const password = process.env.PASSWORD;
if(!email || !password){
    throw new Error('Username or Password is missing');
}
await loginPage.signInForaEmail(email, password);
await expect(loginPage.page).toHaveURL('/');
await expect(loginPage.home).toBeVisible();
})

test('Should not login with invalid email address using Sign in with Fora', async({loginPage}) => {
const email = process.env.INVALID_EMAIL;
if(!email){
    throw new Error('Username is missing');
}
await loginPage.signInForaEmailUsingInvalidCredentials(email);
await expect(loginPage.foraEmailErrorMessage).toBeVisible();
})

test('Should not login with invalid password using Sign in with Fora', async({loginPage}) => {
const email = process.env.FORA_EMAIL;
const password = process.env.INVALID_PASSWORD
if(!email || !password){
    throw new Error('Username or Password is missing');
}
await loginPage.signInForaEmailUsingInvalidCredentials(email, password);
await expect(loginPage.foraPasswordErrorMessage).toBeVisible();
})