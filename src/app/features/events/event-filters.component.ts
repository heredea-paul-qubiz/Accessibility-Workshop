import {
  Component,
  ElementRef,
  EventEmitter,
  Input,
  Output,
  ViewChild,
} from "@angular/core";

@Component({
  selector: "app-event-filters",
  standalone: true,
  templateUrl: "./event-filters.component.html",
})
export class EventFiltersComponent {
  @Input() search = "";
  @Input() location = "";
  @Input() locations: string[] = [];
  /** Result announcement, read by screen readers after each filter change. */
  @Input() announcement = "";
  @Output() onSearchChange = new EventEmitter<string>();
  @Output() onLocationChange = new EventEmitter<string>();

  @ViewChild("searchInput") private searchInput?: ElementRef<HTMLInputElement>;
  @ViewChild("locationSelect")
  private locationSelect?: ElementRef<HTMLSelectElement>;

  clearSearch(): void {
    this.onSearchChange.emit("");
    this.searchInput?.nativeElement.focus();
  }

  clearLocation(): void {
    this.onLocationChange.emit("");
    this.locationSelect?.nativeElement.focus();
  }
}
