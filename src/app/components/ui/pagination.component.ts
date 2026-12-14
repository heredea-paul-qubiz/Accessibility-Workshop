import { Component, EventEmitter, Input, Output } from "@angular/core";

@Component({
  selector: "app-pagination",
  standalone: true,
  templateUrl: "./pagination.component.html",
})
export class PaginationComponent {
  @Input() page = 1;
  @Input() pageCount = 1;
  @Output() onPageChange = new EventEmitter<number>();

  go(target: number): void {
    if (target < 1 || target > this.pageCount || target === this.page) return;
    this.onPageChange.emit(target);
  }

  arrowClasses(enabled: boolean): string {
    const base = "flex h-11 w-11 items-center justify-center rounded-md border";
    return enabled
      ? `${base} border-slate-500 hover:bg-slate-100`
      : `${base} cursor-not-allowed border-slate-200 opacity-40`;
  }

  get pages(): number[] {
    return Array.from({ length: this.pageCount }, (_, index) => index + 1);
  }
}
