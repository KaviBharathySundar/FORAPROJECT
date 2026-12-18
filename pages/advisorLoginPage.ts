import {Page, Locator} from "@playwright/test"

export class AdvisorLoginPage{
    readonly page : Page;

    private header = 'Welcome to Fora’s Advisor Portal';
    readonly welcomeHeader : Locator;

    private agreement = 'Terms of Membership & Service';
    readonly termsAndPolicy : Locator;

    private signInLink = 'Sign in here.';
    readonly signIn : Locator;

    private usernameField = 'Username';
    readonly username : Locator;

    private passwordField = 'password';
    readonly password : Locator;

    private eyeIcon = 'eyeIcon';
    readonly showPassword : Locator;

    private eyeOffIcon = 'eyeOffIcon';
    readonly hidePassword : Locator;

    private submit = 'Sign in';
    readonly submitBtn : Locator;

    private homeHeading = 'Home';
    readonly home : Locator;

    private errorMsg = 'Unable to log in with provided credentials.';
    readonly errorMessage : Locator;

    private signInForaEmailBtn = 'Sign in with your Fora email';
    readonly signInForaMail : Locator;

    private emailAddress = 'Enter your email';
    readonly email : Locator;

    private emailPwd = "Enter your password";
    readonly emailPassword : Locator;

    private next = 'Next';
    readonly nextBtn : Locator;

    private continue = 'Continue';
    readonly continueBtn : Locator;

    private foraEmailErrorMsg  = 'Couldn’t sign you in';
    readonly foraEmailErrorMessage  : Locator;

    private foraPasswordErrorMsg = 'Wrong password. Try again or click "Forgot password?" for more options.'
    readonly foraPasswordErrorMessage : Locator;

    constructor(page : Page){
        this.page = page;
        this.welcomeHeader = this.page.getByRole('heading', {name : this.header});
        this.termsAndPolicy = this.page.getByRole('link', {name : this.agreement});
        this.signIn = this.page.getByRole('link', {name : this.signInLink});
        this.username = this.page.getByLabel(this.usernameField);
        this.password = this.page.getByTestId(this.passwordField);
        this.showPassword = this.page.getByTestId(this.eyeIcon);
        this.hidePassword = this.page.getByTestId(this.eyeOffIcon);
        this.submitBtn = this.page.getByRole('button', {name : this.submit, exact : true});
        this.home = this.page.getByRole('heading', {name : this.homeHeading});
        this.errorMessage = this.page.getByText(this.errorMsg,{exact:true});
        this.signInForaMail = this.page.getByRole('button', {name : this.signInForaEmailBtn, exact : true});
        this.email = this.page.getByLabel(this.emailAddress);
        this.emailPassword = this.page.getByLabel(this.emailPwd);
        this.nextBtn = this.page.getByRole('button', {name : this.next});
        this.continueBtn = this.page.getByRole('button', {name : this.continue});
        this.foraEmailErrorMessage = this.page.getByRole('heading', {name : this.foraEmailErrorMsg, exact : true});
        this.foraPasswordErrorMessage = this.page.getByText(this.foraPasswordErrorMsg, {exact : true})
    }

    async signInHere(username : string, password : string) : Promise<void>{
        await this.signIn.click();
        await this.username.fill(username);
        await this.password.fill(password);
        await this.submitBtn.click();
    }

    async signInForaEmail(username : string, password : string) : Promise<void>{
        await this.signInForaMail.click();
        await this.email.fill(username);
        await this.nextBtn.click();
        await this.emailPassword.fill(password);
        await this.nextBtn.click();
        await this.continueBtn.click();
    }

    async signInForaEmailUsingInvalidCredentials(username : string, password? : string) : Promise<void>{
        await this.signInForaMail.click();
        await this.email.fill(username);
        await this.nextBtn.click();
        if(password !== undefined){
            await this.emailPassword.fill(password);
            await this.nextBtn.click();
        }
    }
}