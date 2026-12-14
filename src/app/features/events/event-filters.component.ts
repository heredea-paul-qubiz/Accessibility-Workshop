import {
  Component,
  ElementRef,
  EventEmitter,
  Input,
  Output,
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
  @Output() onSearchChange = new EventEmitter<string>();
  @Output() onLocationChange = new EventEmitter<string>();

  constructor(private host: ElementRef<HTMLElement>) {}

  clear(): void {
    this.onSearchChange.emit("");
    this.onLocationChange.emit("");
    // The Clear button disappears once filters are empty: keep focus on the form.
    this.host.nativeElement.querySelector<HTMLInputElement>("#event-search")?.focus();
  }
}
