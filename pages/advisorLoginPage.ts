import {Page, Locator, expect} from "@playwright/test"

export class AdvisorLoginPage{
    readonly page : Page;

    private Header = 'Welcome to Fora’s Advisor Portal';
    readonly welcomeHeader : Locator;

    private agreement = 'Terms of Membership & Service';
    readonly termsAndPolicy : Locator;

    private signInLink = 'Sign in here.';
    readonly signIn : Locator;

    private usernamefield = '#username';
    readonly username : Locator;

    private passwordfield = 'password';
    readonly password : Locator;

    private eyeIcon = 'eyeIcon';
    readonly showPassword : Locator;

    private eyeOffIcon = 'eyeOffIcon';
    readonly hidePassword : Locator;

    private submitBtn = 'Sign in';
    readonly submit : Locator;

    private homeBtn = 'Home';
    readonly home : Locator;

    private errorMsg = "//p[text()='Unable to log in with provided credentials.']";
    readonly errorMessage : Locator;

    private signInForaEmailBtn = 'Sign in with your Fora email';
    readonly signInForaEmail : Locator;

    private emailAddress = '#identifierId';
    readonly email : Locator;

    private emailPwd = "//input[@aria-label='Enter your password']";
    readonly emailPassword : Locator;

    private nextBtn = 'Next';
    readonly next : Locator;

    private continueBtn = 'Continue';
    readonly continue : Locator;

    private errorMsgFORAEMAIL = "//span[text()='Couldn’t sign you in']";
    readonly errorMessageFORAEMAIL : Locator;

    constructor(page : Page){
        this.page = page;
        this.welcomeHeader = this.page.getByRole('heading', {name : this.Header});
        this.termsAndPolicy = this.page.getByRole('link', {name : this.agreement});
        this.signIn = this.page.getByRole('link', {name : this.signInLink});
        this.username = this.page.locator(this.usernamefield);
        this.password = this.page.getByTestId(this.passwordfield);
        this.showPassword = this.page.getByTestId(this.eyeIcon);
        this.hidePassword = this.page.getByTestId(this.eyeOffIcon);
        this.submit = this.page.getByRole('button', {name : this.submitBtn});
        this.home = this.page.getByRole('heading', {name : this.homeBtn});
        this.errorMessage = this.page.locator(this.errorMsg);
        this.signInForaEmail = this.page.getByRole('button', {name : this.signInForaEmailBtn});
        this.email = this.page.locator(this.emailAddress);
        this.emailPassword = this.page.locator(this.emailPwd);
        this.next = this.page.getByRole('button', {name : this.nextBtn});
        this.continue = this.page.getByRole('button', {name : this.continueBtn});
        this.errorMessageFORAEMAIL = page.locator(this.errorMsgFORAEMAIL);
    }

    async signInHere(username : string, password : string) : Promise<void>{
        await expect(this.welcomeHeader).toBeVisible();
        await expect(this.termsAndPolicy).toBeVisible();
        await this.signIn.click();
        await this.username.fill(username);
        await this.password.fill(password);
        await this.submit.click();
    }

    async signInFORAEmail(username : string, password : string) : Promise<void>{
        await expect(this.welcomeHeader).toBeVisible();
        await expect(this.termsAndPolicy).toBeVisible();
        await this.signInForaEmail.click();
        await this.email.fill(username);
        await this.next.click();
        await this.emailPassword.fill(password);
        await this.next.click();
        await this.continue.click();
    }

    async signInFORAEmailUsingInvalidCredentials(username : string) : Promise<void>{
        await expect(this.welcomeHeader).toBeVisible();
        await expect(this.termsAndPolicy).toBeVisible();
        await this.signInForaEmail.click();
        await this.email.fill(username);
        await this.next.click();
    }
}