import { Component, computed, inject, signal } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';

const EXISTING_USERS = [
  { username: 'majd', email: 'majd@example.com' },
  { username: 'sara', email: 'sara@example.com' },
  { username: 'admin', email: 'admin@example.com' },
];

function uniqueUsername(control: AbstractControl): ValidationErrors | null {
  const username = String(control.value ?? '').trim().toLowerCase();
  return username && EXISTING_USERS.some((user) => user.username === username)
    ? { usernameTaken: true }
    : null;
}

function uniqueEmail(control: AbstractControl): ValidationErrors | null {
  const email = String(control.value ?? '').trim().toLowerCase();
  return email && EXISTING_USERS.some((user) => user.email === email)
    ? { emailTaken: true }
    : null;
}

function passwordsMatch(control: AbstractControl): ValidationErrors | null {
  const password = control.get('password')?.value;
  const confirmPassword = control.get('confirmPassword')?.value;
  return password && confirmPassword && password !== confirmPassword
    ? { passwordMismatch: true }
    : null;
}

@Component({
  selector: 'app-root',
  imports: [ReactiveFormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css',
})

export class App {
  private readonly document = inject(DOCUMENT);
  protected readonly isArabic = signal(true);
  protected readonly submitted = signal(false);
  protected readonly showPassword = signal(false);
  protected readonly showConfirmPassword = signal(false);
  protected readonly currentYear = new Date().getFullYear();

  protected tr(arabic: string, english: string): string {
    return this.isArabic() ? arabic : english;
  }

  protected toggleLanguage(): void {
    const arabic = !this.isArabic();
    this.isArabic.set(arabic);
    this.document.documentElement.lang = arabic ? 'ar' : 'en';
    this.document.documentElement.dir = arabic ? 'rtl' : 'ltr';
  }

  protected readonly form = new FormBuilder().group(
    {
      firstName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(30), Validators.pattern(/^[\p{L}][\p{L}\s'-]*$/u)]],
      lastName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(30), Validators.pattern(/^[\p{L}][\p{L}\s'-]*$/u)]],
      username: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(20), Validators.pattern(/^[a-zA-Z0-9_]+$/), uniqueUsername]],
      email: ['', [Validators.required, Validators.email, Validators.maxLength(254), uniqueEmail]],
      phone: ['', [Validators.required, Validators.pattern(/^\+?[0-9\s()-]{8,20}$/)]],
      birthDate: ['', [Validators.required, Validators.pattern(/^\d{4}-\d{2}-\d{2}$/), this.minimumAge(13)]],
      password: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(64), Validators.pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).+$/)]],
      confirmPassword: ['', Validators.required],
      terms: [false, Validators.requiredTrue],
    },
    { validators: passwordsMatch },
  );

  protected readonly passwordScore = computed(() => {
    const value = String(this.form.controls.password.value ?? '');
    return [value.length >= 8, /[A-Z]/.test(value), /[a-z]/.test(value), /\d/.test(value), /[^A-Za-z0-9]/.test(value)].filter(Boolean).length;
  });

  protected fieldInvalid(name: keyof typeof this.form.controls): boolean {
    const control = this.form.controls[name];
    return control.invalid && (control.touched || this.submitted());
  }

  protected minimumAge(age: number) {
    return (control: AbstractControl): ValidationErrors | null => {
      if (!control.value) return null;
      const date = new Date(`${control.value}T00:00:00`);
      if (Number.isNaN(date.getTime())) return { invalidDate: true };
      const today = new Date();
      const cutoff = new Date(today.getFullYear() - age, today.getMonth(), today.getDate());
      if (date > today) return { futureDate: true };
      return date > cutoff ? { underAge: true } : null;
    };
  }

  protected submit(): void {
    this.submitted.set(true);
    this.form.markAllAsTouched();
    if (this.form.invalid) return;
    // Front-end demo only: a real app would send this data to a backend.
    console.info('Registration preview:', this.form.getRawValue());
    this.form.reset({ terms: false });
    this.submitted.set(false);
    this.successMessage.set(true);
  }

  protected readonly successMessage = signal(false);

  protected error(name: keyof typeof this.form.controls): string {
    const control = this.form.controls[name];
    if (!this.fieldInvalid(name)) return '';
    if (control.hasError('required')) return this.tr('هذا الحقل مطلوب.', 'This field is required.');
    if (control.hasError('minlength')) return this.tr(`يجب إدخال ${control.getError('minlength').requiredLength} أحرف على الأقل.`, `Enter at least ${control.getError('minlength').requiredLength} characters.`);
    if (control.hasError('maxlength')) return this.tr('تجاوزت الحد الأقصى المسموح.', 'You have exceeded the maximum length.');
    if (control.hasError('pattern')) {
      if (name === 'username') return this.tr('استخدم أحرفًا إنجليزية وأرقامًا وشرطة سفلية فقط.', 'Use English letters, numbers, and underscores only.');
      if (name === 'password') return this.tr('أضف حرفًا كبيرًا وصغيرًا ورقمًا ورمزًا خاصًا.', 'Add an uppercase letter, lowercase letter, number, and symbol.');
      if (name === 'phone') return this.tr('أدخل رقم هاتف صحيحًا (8 أرقام على الأقل).', 'Enter a valid phone number (at least 8 digits).');
      return this.tr('يرجى إدخال قيمة صحيحة.', 'Please enter a valid value.');
    }
    if (control.hasError('email')) return this.tr('أدخل بريدًا إلكترونيًا صحيحًا.', 'Enter a valid email address.');
    if (control.hasError('usernameTaken')) return this.tr('اسم المستخدم مستخدم مسبقًا.', 'This username is already taken.');
    if (control.hasError('emailTaken')) return this.tr('هذا البريد مسجل مسبقًا.', 'This email is already registered.');
    if (control.hasError('underAge')) return this.tr('يجب أن يكون عمرك 13 عامًا على الأقل.', 'You must be at least 13 years old.');
    if (control.hasError('futureDate')) return this.tr('تاريخ الميلاد لا يمكن أن يكون في المستقبل.', 'Birth date cannot be in the future.');
    if (control.hasError('invalidDate')) return this.tr('أدخل تاريخًا صحيحًا.', 'Enter a valid date.');
    return this.tr('تحقق من القيمة المدخلة.', 'Please check the value you entered.');
  }
}
