import { Component, ElementRef, OnInit, ViewChild } from "@angular/core";
import type { EventItem } from "@/types";
import { AuthService } from "@/app/services/auth.service";
import { getEvents } from "@/lib/repositories/eventRepository";
import {
  getRegistrations,
  unregister as unregisterEvent,
} from "@/lib/repositories/registrationRepository";
import { EventCardComponent } from "@/app/features/events/event-card.component";
import { CarouselComponent } from "@/app/components/ui/carousel.component";

@Component({
  selector: "app-dashboard-page",
  standalone: true,
  imports: [EventCardComponent, CarouselComponent],
  templateUrl: "./dashboard-page.component.html",
})
export class DashboardPageComponent implements OnInit {
  private readonly events: EventItem[] = getEvents();
  registeredIds: string[] = getRegistrations();
  statusMessage = "";

  @ViewChild("myEventsHeading")
  private myEventsHeading!: ElementRef<HTMLHeadingElement>;

  constructor(public auth: AuthService) {}

  // Stored (not getters) so the carousel gets a stable array and doesn't
  // reset to page 1 on every change detection.
  myEvents: EventItem[] = [];
  upcomingEvents: EventItem[] = [];

  ngOnInit(): void {
    this.splitEvents();
  }

  private splitEvents(): void {
    this.myEvents = this.events.filter((event) =>
      this.registeredIds.includes(event.id),
    );
    this.upcomingEvents = this.events.filter(
      (event) => !this.registeredIds.includes(event.id),
    );
  }

  unregister(eventId: string): void {
    const name = this.events.find((event) => event.id === eventId)?.name;
    this.registeredIds = unregisterEvent(eventId);
    this.splitEvents();
    this.statusMessage = `${name ?? "Event"} removed from your events.`;
    // The pressed button is gone; don't let focus fall back to <body>.
    this.myEventsHeading.nativeElement.focus();
  }
}
