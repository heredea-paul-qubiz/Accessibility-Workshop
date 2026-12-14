import {
  ChangeDetectorRef,
  Component,
  NgZone,
  OnDestroy,
  OnInit,
} from "@angular/core";
import { Router } from "@angular/router";
import { AuthService } from "@/app/services/auth.service";
import { SESSION_TIMEOUT_MS, WARNING_BEFORE_MS } from "@/lib/session-timeout";
import { SessionTimeoutModalComponent } from "./session-timeout-modal.component";

@Component({
  selector: "app-session-timeout-manager",
  standalone: true,
  imports: [SessionTimeoutModalComponent],
  templateUrl: "./session-timeout-manager.component.html",
})
export class SessionTimeoutManagerComponent implements OnInit, OnDestroy {
  showWarning = false;
  secondsLeft = Math.round(WARNING_BEFORE_MS / 1000);

  private logoutTimer: ReturnType<typeof setTimeout> | null = null;
  private warningTimer: ReturnType<typeof setTimeout> | null = null;
  private countdownInterval: ReturnType<typeof setInterval> | null = null;

  /**
   * Activity (mouse, keyboard, touch) restarts the timer — but once the warning
   * is open, only an explicit choice in the dialog closes it.
   */
  private readonly handleActivity = () => {
    if (!this.showWarning) {
      this.startTimers();
    }
  };

  constructor(
    private auth: AuthService,
    private router: Router,
    private zone: NgZone,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.startTimers();
    window.addEventListener("mousemove", this.handleActivity);
    window.addEventListener("mousedown", this.handleActivity);
    window.addEventListener("keydown", this.handleActivity);
    window.addEventListener("touchstart", this.handleActivity);
  }

  ngOnDestroy(): void {
    this.clearAllTimers();
    window.removeEventListener("mousemove", this.handleActivity);
    window.removeEventListener("mousedown", this.handleActivity);
    window.removeEventListener("keydown", this.handleActivity);
    window.removeEventListener("touchstart", this.handleActivity);
  }

  handleExpire(): void {
    this.auth.logout();
    this.router.navigate(["/login"]);
  }

  stayLoggedIn(): void {
    this.startTimers();
    this.cdr.markForCheck();
  }

  private clearAllTimers(): void {
    if (this.logoutTimer) clearTimeout(this.logoutTimer);
    if (this.warningTimer) clearTimeout(this.warningTimer);
    if (this.countdownInterval) clearInterval(this.countdownInterval);
  }

  private startTimers(): void {
    this.clearAllTimers();
    this.showWarning = false;

    this.warningTimer = setTimeout(() => {
      this.zone.run(() => {
        this.showWarning = true;
        this.secondsLeft = Math.round(WARNING_BEFORE_MS / 1000);
        // Zoneless app: render the warning dialog now, not on the next user event.
        this.cdr.markForCheck();

        this.countdownInterval = setInterval(() => {
          this.zone.run(() => {
            this.secondsLeft = Math.max(0, this.secondsLeft - 1);
            this.cdr.markForCheck();
          });
        }, 1000);
      });
    }, SESSION_TIMEOUT_MS - WARNING_BEFORE_MS);

    this.logoutTimer = setTimeout(() => {
      this.zone.run(() => {
        this.clearAllTimers();
        this.showWarning = false;
        this.handleExpire();
      });
    }, SESSION_TIMEOUT_MS);
  }
}
