import { Component } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { Router, RouterLink } from "@angular/router";
import { AuthService } from "@/app/services/auth.service";
import { ButtonComponent } from "@/app/components/ui/button.component";
import { TextFieldComponent } from "@/app/components/ui/text-field.component";
import { DEMO_CREDENTIALS } from "@/data/seedUsers";

@Component({
  selector: "app-login-page",
  standalone: true,
  imports: [FormsModule, RouterLink, ButtonComponent, TextFieldComponent],
  templateUrl: "./login-page.component.html",
})
export class LoginPageComponent {
  email = "";
  password = "";
  error = "";
  submitted = false;

  readonly demo = DEMO_CREDENTIALS;

  constructor(
    private auth: AuthService,
    private router: Router,
  ) {}

  get emailError(): string {
    if (!this.submitted) return "";
    if (!this.email.trim()) return "Enter your email.";
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.email.trim())
      ? ""
      : "Enter an email like name@example.com.";
  }

  get passwordError(): string {
    return this.submitted && !this.password ? "Enter your password." : "";
  }

  handleSubmit(): void {
    this.submitted = true;
    this.error = "";
    // Focus the first invalid field; its error is read with it.
    const firstInvalid = this.emailError
      ? "login-email"
      : this.passwordError
        ? "login-password"
        : null;
    if (firstInvalid) {
      setTimeout(() => document.getElementById(firstInvalid)?.focus());
      return;
    }
    const result = this.auth.login({
      email: this.email,
      password: this.password,
    });
    if (result.ok) {
      this.router.navigate(["/dashboard"]);
    } else {
      this.error = result.error ?? "Unable to log in.";
      // Back to the email field to try again; the alert above is read out.
      setTimeout(() => document.getElementById("login-email")?.focus());
    }
  }
}
