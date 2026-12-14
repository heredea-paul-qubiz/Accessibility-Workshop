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

  /** Template context: the item, its index in the full list, and the total. */
  @ContentChild(TemplateRef)
  itemTemplate!: TemplateRef<{ $implicit: T; index: number; total: number }>;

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
      "group flex h-12 w-12 shrink-0 items-center justify-center rounded-full border";
    const state = enabled
      ? "border-slate-500 text-slate-700 hover:border-brand-600 hover:bg-brand-600 hover:text-white"
      : "cursor-not-allowed border-slate-300 text-slate-400";
    return `${base} ${state}`;
  }
}
