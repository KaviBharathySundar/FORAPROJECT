import {test, expect} from '@playwright/test';
import { AdvisorLoginPage } from '../pages/advisorLoginPage';

test('Should login successfully using Sign in here option', async({page}) => {
const loginPage = new AdvisorLoginPage(page);

const email = process.env.EMAIL;
const password = process.env.PASSWORD;

if(!email || !password){
    throw new Error('Username or Password is missing');
}
await page.goto('/login');
await loginPage.signInHere(email, password);
await expect(loginPage.home).toBeVisible();
})


test('Should not login with invalid credentials using Sign in here option', async({page}) => {
const loginPage = new AdvisorLoginPage(page);

const email = process.env.INVALID_EMAIL;
const password = process.env.INVALID_PASSWORD;

if(!email || !password){
    throw new Error('Username or Password is missing');
}
await page.goto('/login');
await loginPage.signInHere(email, password);
await expect(loginPage.errorMessage).toBeVisible();
})

test('Should login successfully using Sign in with Fora', async({page}) => {
const loginPage = new AdvisorLoginPage(page);

const email = process.env.FORA_EMAIL;
const password = process.env.PASSWORD;

if(!email || !password){
    throw new Error('Username or Password is missing');
}
await page.goto('/login');
await loginPage.signInFORAEmail(email, password);
})

test('Should not login with invalid credentials using Sign in with Fora', async({page}) => {
const loginPage = new AdvisorLoginPage(page);

const email = process.env.INVALID_EMAIL;

if(!email){
    throw new Error('Username is missing');
}
await page.goto('/login');
await loginPage.signInFORAEmailUsingInvalidCredentials(email);
await expect(loginPage.errorMessageFORAEMAIL).toBeVisible();
})