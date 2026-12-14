import {
  AfterViewInit,
  Component,
  ElementRef,
  OnInit,
  ViewChild,
} from "@angular/core";
import { Location } from "@angular/common";
import { ActivatedRoute, Router } from "@angular/router";
import { Title } from "@angular/platform-browser";
import type { EventItem } from "@/types";
import { findEventById } from "@/lib/repositories/eventRepository";
import {
  isRegistered as isRegisteredInStore,
  register as registerEvent,
} from "@/lib/repositories/registrationRepository";
import { ButtonComponent } from "@/app/components/ui/button.component";
import {
  BuyTicketModalComponent,
  type PaymentResult,
} from "@/app/features/events/buy-ticket-modal.component";
import { NotFoundPageComponent } from "@/app/pages/not-found-page.component";
import { formatCurrency, formatDateTime } from "@/lib/format";

@Component({
  selector: "app-event-detail-page",
  standalone: true,
  imports: [ButtonComponent, BuyTicketModalComponent, NotFoundPageComponent],
  templateUrl: "./event-detail-page.component.html",
})
export class EventDetailPageComponent implements OnInit, AfterViewInit {
  event: EventItem | undefined;
  registered = false;
  modalOpen = false;
  result: PaymentResult | null = null;
  statusMessage = "";

  /** Shown after a successful payment, replacing the "Buy ticket" button. */
  @ViewChild("eventArticle") private eventArticleRef?: ElementRef<HTMLElement>;

  @ViewChild("goingStatus") private goingStatusRef?: ElementRef<HTMLElement>;

  readonly formatCurrency = formatCurrency;
  readonly formatDateTime = formatDateTime;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private location: Location,
    private titleService: Title,
  ) {}

  ngOnInit(): void {
    const eventId = this.route.snapshot.paramMap.get("eventId") ?? undefined;
    this.event = findEventById(eventId);
    // Unique title per event (WCAG 2.4.2), e.g. "React Summit 2026 · Eventer".
    this.titleService.setTitle(
      this.event ? `${this.event.name} · Eventer` : "Event not found · Eventer",
    );
    if (this.event) {
      this.registered = isRegisteredInStore(this.event.id);
    }
  }

  ngAfterViewInit(): void {
    setTimeout(() => this.eventArticleRef?.nativeElement.focus());
  }

  goBack(): void {
    this.location.back();
  }

  openModal(): void {
    this.result = null;
    this.modalOpen = true;
  }

  handlePay(): void {
    if (!this.event) {
      return;
    }
    switch (this.event.paymentOutcome) {
      case "success":
        registerEvent(this.event.id);
        this.registered = true;
        this.result = {
          type: "success",
          text: "Payment successful. See you there!",
        };
        this.modalOpen = false;
        this.statusMessage = "Payment successful. You are going to this event.";
        // The "Buy ticket" button the dialog would return focus to is gone:
        // move focus to the "You are going" confirmation instead.
        setTimeout(() => this.goingStatusRef?.nativeElement.focus(), 50);
        break;
      case "error":
        this.result = {
          type: "error",
          text: "Your payment could not be processed. Please try again.",
        };
        break;
      case "notfound":
        // Broken checkout link — routes to a page that does not exist (404).
        this.router.navigate(["/checkout", this.event.id, "confirm"]);
        break;
    }
  }
}
