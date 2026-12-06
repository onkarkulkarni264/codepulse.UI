import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '../Services/auth.service';
import { RegisterRequest } from '../models/register-request.model';

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css']
})
export class RegisterComponent {
  model: RegisterRequest = {
    name: '',
    email: '',
    password: '',
    phoneNumber: ''
  };
  confirmPassword: string = '';
  errorMessage: string = '';
  isSubmitting: boolean = false;
  returnUrl: string = '/';

  constructor(
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute,
    private toastr: ToastrService
  ) {
    this.returnUrl = this.route.snapshot.queryParamMap.get('returnUrl') || '/';
  }

  onFormSubmit(): void {
    this.errorMessage = '';

    if (!this.model.name.trim() || !this.model.email.trim() || !this.model.password) {
      this.errorMessage = 'Please fill in all required fields.';
      return;
    }

    if (this.model.password.length < 6) {
      this.errorMessage = 'Password must be at least 6 characters long.';
      return;
    }

    if (this.model.password !== this.confirmPassword) {
      this.errorMessage = 'Passwords do not match.';
      return;
    }

    this.isSubmitting = true;
    this.authService.register(this.model).subscribe({
      next: () => {
        this.isSubmitting = false;
        this.toastr.success('Account created successfully. Please sign in.');
        this.router.navigate(['/login'], {
          queryParams: this.returnUrl !== '/' ? { returnUrl: this.returnUrl } : {}
        });
      },
      error: (err) => {
        this.isSubmitting = false;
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
    if (typeof err.error?.message === 'string') {
      return err.error.message;
    }
    return 'Unable to create account. Please verify your details and try again.';
  }
}
