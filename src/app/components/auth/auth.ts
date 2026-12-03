import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../auth.service';

@Component({
  selector: 'app-auth',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './auth.html',
  styleUrl: './auth.css',
})
export class AuthComponent {
  private auth = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  isRegister = this.route.snapshot.data['mode'] === 'register';
  error = signal('');
  name = '';
  email = '';
  password = '';

  submit(): void {
    const message = this.isRegister
      ? this.auth.register(this.name.trim(), this.email.trim(), this.password)
      : (this.auth.login(this.email.trim(), this.password) ? null : 'Email or password is incorrect.');
    if (message) { this.error.set(message); return; }
    const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
    void this.router.navigateByUrl(returnUrl?.startsWith('/') ? returnUrl : '/account');
  }
}
