import {
  Component,
  ContentChild,
  Input,
  OnChanges,
  TemplateRef,
} from "@angular/core";
import { NgTemplateOutlet } from "@angular/common";
import { CarouselState } from "@/lib/carousel-state";

/**
 * Simple windowed carousel.
 */
@Component({
  selector: "app-carousel",
  standalone: true,
  imports: [NgTemplateOutlet],
  templateUrl: "./carousel.component.html",
})
export class CarouselComponent<T> implements OnChanges {
  @Input() items: T[] = [];
  @Input() perView = 4;
  /** What the items are, used in the arrow labels ("Previous events"). */
  @Input() label = "items";

  @ContentChild(TemplateRef) itemTemplate!: TemplateRef<{ $implicit: T }>;

  state = new CarouselState<T>([], this.perView);

  ngOnChanges(): void {
    this.state = new CarouselState<T>(this.items ?? [], this.perView);
  }

  /** Set after the first page change, so nothing is announced on load. */
  private paged = false;

  prev(): void {
    if (!this.state.canGoPrev) return;
    this.state.prev();
    this.paged = true;
  }

  next(): void {
    if (!this.state.canGoNext) return;
    this.state.next();
    this.paged = true;
  }

  /** e.g. "Showing 5 to 8 of 10 events". */
  get positionText(): string {
    if (!this.paged) {
      return "";
    }
    const total = this.state.items.length;
    const from = total === 0 ? 0 : this.state.startIndex + 1;
    const to = Math.min(this.state.startIndex + this.perView, total);
    return `Showing ${from} to ${to} of ${total} ${this.label}`;
  }

  arrowClasses(enabled: boolean): string {
    const base =
      "flex h-11 w-11 shrink-0 items-center justify-center rounded-full border text-lg";
    const state = enabled
      ? "border-slate-400 text-slate-700 hover:bg-slate-100"
      : "cursor-not-allowed border-slate-200 text-slate-300";
    return `${base} ${state}`;
  }
}
