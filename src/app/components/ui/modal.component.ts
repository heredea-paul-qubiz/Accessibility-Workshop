import {
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnChanges,
  OnDestroy,
  Output,
  SimpleChanges,
  ViewChild,
} from "@angular/core";

let nextModalId = 0;

const FOCUSABLE =
  ['a[href]', 'button:not([disabled])', 'input:not([disabled])', 'select:not([disabled])', 'textarea:not([disabled])', '[tabindex]']
    .map((selector) => `${selector}:not([tabindex="-1"])`)
    .join(", ");

@Component({
  selector: "app-modal",
  standalone: true,
  templateUrl: "./modal.component.html",
})
export class ModalComponent implements OnChanges, OnDestroy {
  @Input() open = false;
  @Input() title = "";
  @Input() showClose = true;
  @Output() close = new EventEmitter<void>();

  readonly titleId = `modal-title-${++nextModalId}`;

  private returnFocusTo: HTMLElement | null = null;

  @ViewChild("dialog")
  set dialogRef(ref: ElementRef<HTMLElement> | undefined) {
    if (ref) {
      setTimeout(() => this.focusFirst(ref.nativeElement));
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    const change = changes["open"];
    if (!change) return;
    if (change.currentValue && !change.previousValue) {
      this.returnFocusTo = document.activeElement as HTMLElement | null;
    } else if (!change.currentValue && change.previousValue) {
      this.restoreFocus();
    }
  }

  ngOnDestroy(): void {
    if (this.open) {
      this.restoreFocus();
    }
  }

  onKeydown(event: KeyboardEvent): void {
    if (event.key === "Escape") {
      event.stopPropagation();
      this.close.emit();
      return;
    }
    if (event.key !== "Tab") return;

    const dialog = event.currentTarget as HTMLElement;
    const items = this.focusables(dialog);
    if (items.length === 0) {
      event.preventDefault();
      return;
    }
    const first = items[0];
    const last = items[items.length - 1];
    const active = document.activeElement;

    if (event.shiftKey && (active === first || active === dialog)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  }

  private focusables(root: HTMLElement): HTMLElement[] {
    return Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE));
  }

  private focusFirst(dialog: HTMLElement): void {
    const preferred = dialog.querySelector<HTMLElement>("[data-autofocus]");
    if (preferred) {
      preferred.focus();
      return;
    }
    const items = this.focusables(dialog);
    const inBody = items.find((el) => !el.closest(`[aria-label="Close dialog"]`));
    (inBody ?? items[0] ?? dialog).focus();
  }

  private restoreFocus(): void {
    const target = this.returnFocusTo;
    this.returnFocusTo = null;
    if (target && document.contains(target)) {
      setTimeout(() => target.focus());
    }
  }
}
