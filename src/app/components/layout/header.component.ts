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

  readonly adminLinks = [
    { path: "/admin/users", label: "Users" },
    { path: "/admin/events", label: "Events" },
  ];

  @ViewChild("adminMenu") private adminMenuRef?: ElementRef<HTMLElement>;
  @ViewChild("adminTrigger") private adminTriggerRef?: ElementRef<HTMLButtonElement>;

  constructor(
    public auth: AuthService,
    private router: Router,
  ) {}

  toggleAdminMenu(): void {
    this.adminMenuOpen = !this.adminMenuOpen;
  }

  /** Arrow Down/Up on "Admin" opens the menu and moves into it. */
  onTriggerKeydown(event: KeyboardEvent): void {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    event.preventDefault();
    this.adminMenuOpen = true;
    const last = event.key === "ArrowUp";
    setTimeout(() => {
      const links = this.menuLinks();
      links[last ? links.length - 1 : 0]?.focus();
    });
  }

  /**
   * Inside the menu: arrows / Home / End move between links (Tab still works),
   * and Space opens a link like Enter does instead of scrolling the page.
   */
  onMenuKeydown(event: KeyboardEvent): void {
    const links = this.menuLinks();
    const index = links.indexOf(document.activeElement as HTMLAnchorElement);
    if (index === -1) return;
    let next: number | null = null;
    switch (event.key) {
      case "ArrowDown":
        next = (index + 1) % links.length;
        break;
      case "ArrowUp":
        next = (index - 1 + links.length) % links.length;
        break;
      case "Home":
        next = 0;
        break;
      case "End":
        next = links.length - 1;
        break;
      case " ":
        event.preventDefault();
        links[index].click();
        return;
    }
    if (next !== null) {
      event.preventDefault();
      links[next].focus();
    }
  }

  private menuLinks(): HTMLAnchorElement[] {
    return Array.from(
      this.adminMenuRef?.nativeElement.querySelectorAll<HTMLAnchorElement>("#admin-menu a") ?? [],
    );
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
