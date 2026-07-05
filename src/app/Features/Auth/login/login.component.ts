import { Component, AfterViewInit } from '@angular/core';
import { loginrequest } from '../models/login-request';
import { AuthService } from '../Services/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent implements AfterViewInit {
  model: loginrequest;
  errorMessage: string = '';
  googleEnabled = false;

  constructor(
    private authService: AuthService
  ) {
    this.model = {
      email: '',
      password: ''
    };
  }

  ngAfterViewInit(): void {
    this.authService.getGoogleClientId().subscribe({
      next: (config) => {
        this.googleEnabled = true;
        this.initializeGoogleSignIn(config.clientId);
      },
      error: () => {
        this.googleEnabled = false;
      }
    });
  }

  onFormSubmit(): void {
    this.errorMessage = '';
    this.authService.login(this.model).subscribe({
      next: (response) => {
        this.authService.handleAuthResponse(response);
      },
      error: (err) => {
        this.errorMessage = this.extractErrorMessage(err);
      }
    });
  }

  private initializeGoogleSignIn(clientId: string): void {
    const renderButton = () => {
      const buttonContainer = document.getElementById('google-btn');
      if (!buttonContainer || !window.google) {
        return;
      }

      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: (response) => this.onGoogleCredential(response.credential)
      });
      window.google.accounts.id.renderButton(buttonContainer, {
        theme: 'outline',
        size: 'large',
        width: buttonContainer.offsetWidth || 320
      });
    };

    if (window.google) {
      renderButton();
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = () => renderButton();
    document.head.appendChild(script);
  }

  private onGoogleCredential(credential: string): void {
    this.errorMessage = '';
    this.authService.googleLogin(credential).subscribe({
      next: (response) => {
        this.authService.handleAuthResponse(response);
      },
      error: (err) => {
        this.errorMessage = this.extractErrorMessage(err);
      }
    });
  }

  private extractErrorMessage(err: any): string {
    if (err.error?.errors) {
      const messages: string[] = [];
      for (const key in err.error.errors) {
        messages.push(...err.error.errors[key]);
      }
      return messages.join(' ');
    }

    return 'Something went wrong. Please try again.';
  }
}
