import { Component } from "@angular/core";
import { Router } from "@angular/router";
import { resetSeedData } from "@/lib/seed";

@Component({
  selector: "app-footer",
  standalone: true,
  templateUrl: "./footer.component.html",
})
export class FooterComponent {
  constructor(private router: Router) {}

  // Hidden facilitator convenience: wipes localStorage and reseeds demo data.
  handleReset(): void {
    // Wipes everything and can't be undone: confirm first (WCAG 3.3.4).
    if (!window.confirm("Reset all demo data? Your changes and registrations will be lost.")) {
      return;
    }
    resetSeedData();
    this.router.navigate(["/login"]);
    window.location.reload();
  }
}
