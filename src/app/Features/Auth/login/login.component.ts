import { Component, AfterViewInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { loginrequest } from '../models/login-request';
import { AuthService } from '../Services/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent implements AfterViewInit {
  model: loginrequest = {
    email: '',
    password: ''
  };
  errorMessage: string = '';
  googleEnabled = false;
  isSubmitting = false;
  returnUrl: string = '/';

  constructor(
    private authService: AuthService,
    private route: ActivatedRoute
  ) {
    this.returnUrl = this.route.snapshot.queryParamMap.get('returnUrl') || '/';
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
    if (!this.model.email.trim() || !this.model.password) {
      this.errorMessage = 'Please enter your email and password.';
      return;
    }

    this.isSubmitting = true;
    this.authService.login(this.model).subscribe({
      next: (response) => {
        this.isSubmitting = false;
        this.authService.handleAuthResponse(response, this.returnUrl);
      },
      error: (err) => {
        this.isSubmitting = false;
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
        this.authService.handleAuthResponse(response, this.returnUrl);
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
