import { Locator, Page } from '@playwright/test';

export class LoginPage {
  readonly emailError: Locator;
  readonly passwordError: Locator;
  readonly loginError: Locator;

  constructor(private readonly page: Page) {
    this.emailError = page.getByTestId('email-error');
    this.passwordError = page.getByTestId('password-error');
    this.loginError = page.getByTestId('login-error');
  }

  async open(): Promise<void> {
    await this.page.goto('/auth/login');
    await this.page.getByTestId('login-submit').waitFor();
  }

  async login(email: string, password: string): Promise<void> {
    await this.page.getByTestId('email').fill(email);
    await this.page.getByTestId('password').fill(password);
    await this.submit();
  }

  async submit(): Promise<void> {
    await this.page.getByTestId('login-submit').click();
  }
}
