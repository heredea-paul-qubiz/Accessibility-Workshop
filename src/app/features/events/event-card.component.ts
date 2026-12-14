import { Component, EventEmitter, Input, Output } from "@angular/core";
import { RouterLink } from "@angular/router";
import type { EventItem } from "@/types";
import { formatCurrency, formatDate } from "@/lib/format";

@Component({
  selector: "app-event-card",
  standalone: true,
  imports: [RouterLink],
  templateUrl: "./event-card.component.html",
})
export class EventCardComponent {
  @Input({ required: true }) event!: EventItem;
  @Input() badge?: string;
  @Input() clickable = false;
  @Input() dismissable = false;
  @Output() open = new EventEmitter<string>();
  @Output() dismiss = new EventEmitter<string>();

  get titleId(): string {
    return `event-title-${this.event.id}`;
  }

  readonly formatCurrency = formatCurrency;
  readonly formatDate = formatDate;

  get cardClasses(): string {
    const base =
      "relative flex h-full flex-col overflow-hidden rounded-lg border border-slate-200 bg-white";
    const clickableClasses = this.clickable
      ? "hover:border-brand-300 hover:shadow-md focus-within:border-brand-600"
      : "";
    return `${base} ${clickableClasses}`;
  }
}
