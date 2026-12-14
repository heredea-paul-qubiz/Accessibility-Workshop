import { ChangeDetectorRef, Component, OnDestroy } from "@angular/core";
import type { EventItem } from "@/types";
import { getEvents } from "@/lib/repositories/eventRepository";
import { getRegistrations } from "@/lib/repositories/registrationRepository";
import { EventCardComponent } from "@/app/features/events/event-card.component";
import { EventFiltersComponent } from "@/app/features/events/event-filters.component";

/** Wait for the user to pause typing before announcing results. */
const ANNOUNCE_DELAY_MS = 400;

@Component({
  selector: "app-events-page",
  standalone: true,
  imports: [EventCardComponent, EventFiltersComponent],
  templateUrl: "./events-page.component.html",
})
export class EventsPageComponent implements OnDestroy {
  private readonly events: EventItem[] = getEvents();
  readonly registeredIds: string[] = getRegistrations();

  search = "";
  location = "";
  announcement = "";
  /** Confirms a cleared filter before the result count. */
  private clearedNote = "";

  private announceTimer?: ReturnType<typeof setTimeout>;

  constructor(private cdr: ChangeDetectorRef) {}

  onSearchChange(value: string): void {
    this.clearedNote = this.search && !value ? "Search cleared." : "";
    this.search = value;
    this.scheduleAnnouncement(ANNOUNCE_DELAY_MS);
  }

  onLocationChange(value: string): void {
    this.clearedNote = this.location && !value ? "Location cleared." : "";
    this.location = value;
    // Same delay: lets the screen reader finish reading the new select value first.
    this.scheduleAnnouncement(ANNOUNCE_DELAY_MS);
  }

  ngOnDestroy(): void {
    clearTimeout(this.announceTimer);
  }

  private scheduleAnnouncement(delay: number): void {
    clearTimeout(this.announceTimer);
    this.announceTimer = setTimeout(() => {
      this.announcement = this.buildAnnouncement();
      // Zoneless: a timer doesn't trigger change detection by itself.
      this.cdr.markForCheck();
    }, delay);
  }

  /**
   * Names the active filters so the text always changes between announcements
   * (identical text in a live region is not re-read).
   */
  private buildAnnouncement(): string {
    const parts = [this.resultsText];
    if (this.search.trim()) {
      parts.push(`for "${this.search.trim()}"`);
    }
    parts.push(this.location ? `in ${this.location}` : "in all locations");
    return [this.clearedNote, parts.join(" ") + "."].filter(Boolean).join(" ");
  }

  readonly locations: string[] = Array.from(
    new Set(this.events.map((event) => event.location)),
  ).sort();

  get filtered(): EventItem[] {
    const term = this.search.trim().toLowerCase();
    return this.events.filter((event) => {
      const matchesTerm =
        term === "" || event.name.toLowerCase().includes(term);
      const matchesLocation =
        this.location === "" || event.location === this.location;
      return matchesTerm && matchesLocation;
    });
  }

  get resultsText(): string {
    const count = this.filtered.length;
    return count === 1 ? "1 event found" : `${count} events found`;
  }
}
