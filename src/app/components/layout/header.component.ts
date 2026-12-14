import {
  Component,
  ElementRef,
  HostListener,
  ViewChild,
} from "@angular/core";
import { Router, RouterLink, RouterLinkActive } from "@angular/router";
import { AuthService } from "@/app/services/auth.service";

@Component({
  selector: "app-header",
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  templateUrl: "./header.component.html",
})
export class HeaderComponent {
  adminMenuOpen = false;

  @ViewChild("adminMenu") private adminMenuRef?: ElementRef<HTMLElement>;
  @ViewChild("adminTrigger") private adminTriggerRef?: ElementRef<HTMLButtonElement>;

  constructor(
    public auth: AuthService,
    private router: Router,
  ) {}

  toggleAdminMenu(): void {
    this.adminMenuOpen = !this.adminMenuOpen;
  }

  /** Close the disclosure when focus leaves it (Tab past the last link). */
  onAdminFocusOut(event: FocusEvent): void {
    const next = event.relatedTarget as Node | null;
    if (next && !this.adminMenuRef?.nativeElement.contains(next)) {
      this.adminMenuOpen = false;
    }
  }

  /** Esc closes the menu and returns focus to its trigger. */
  @HostListener("document:keydown.escape")
  onEscape(): void {
    if (this.adminMenuOpen) {
      this.adminMenuOpen = false;
      this.adminTriggerRef?.nativeElement.focus();
    }
  }

  /** Click outside closes the menu. */
  @HostListener("document:click", ["$event"])
  onDocumentClick(event: MouseEvent): void {
    if (
      this.adminMenuOpen &&
      !this.adminMenuRef?.nativeElement.contains(event.target as Node)
    ) {
      this.adminMenuOpen = false;
    }
  }

  handleLogout(): void {
    this.auth.logout();
    this.router.navigate(["/login"]);
  }
}
