import { Component, ElementRef, EventEmitter, Input, Output } from "@angular/core";

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

/** Picker height plus its margin, in px. */
const PICKER_HEIGHT = 330;

@Component({
  selector: "app-expiry-date-field",
  standalone: true,
  templateUrl: "./expiry-date-field.component.html",
})
export class ExpiryDateFieldComponent {
  @Input() fieldId = "expiry";
  @Input() label = "Expiry date";
  @Input() required = false;
  @Input() error = "";

  @Input() set value(v: string) {
    this.text = v ?? "";
  }
  @Output() valueChange = new EventEmitter<string>();

  text = "";

  pickerOpen = false;
  /** Open above the field when there isn't room below (e.g. low in a dialog). */
  openUp = false;
  pickerYear = 0;
  activeMonth = 1;

  readonly months = Array.from({ length: 12 }, (_, i) => i + 1);
  readonly monthNames = MONTH_NAMES;
  readonly monthShort = MONTH_NAMES.map((name) => name.slice(0, 3));
  private readonly today = new Date();
  readonly minYear = this.today.getFullYear();
  readonly maxYear = this.minYear + 15;

  constructor(private host: ElementRef<HTMLElement>) {}

  get hintId(): string {
    return `${this.fieldId}-hint`;
  }
  get errorId(): string {
    return `${this.fieldId}-error`;
  }
  get pickerId(): string {
    return `${this.fieldId}-picker`;
  }
  get describedBy(): string {
    return [this.hintId, this.error ? this.errorId : ""].filter(Boolean).join(" ");
  }

  get inputClasses(): string {
    const border = this.error ? "border-red-700" : "border-slate-500";
    return `min-h-11 w-full rounded-md border ${border} bg-white py-2 pl-3 pr-12 text-sm tracking-wider text-slate-800 placeholder:text-slate-500`;
  }

  get triggerLabel(): string {
    const selected = this.selectedMonthYear;
    return selected
      ? `Choose expiry date, selected ${this.monthNames[selected.month - 1]} ${selected.year}`
      : "Choose expiry date";
  }

  private get selectedMonthYear(): { month: number; year: number } | null {
    const match = /^(\d{2})\/(\d{2})$/.exec(this.text);
    const month = Number(match?.[1]);
    if (!match || month < 1 || month > 12) {
      return null;
    }
    return { month, year: 2000 + Number(match[2]) };
  }

  onInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const deleting = (event as InputEvent).inputType?.startsWith("delete");
    let digits = input.value.replace(/\D/g, "").slice(0, 4);
    // A month can't start with 2-9: "4" means "04".
    if (digits.length >= 1 && Number(digits[0]) > 1) {
      digits = `0${digits}`.slice(0, 4);
    }
    let formatted = digits;
    if (digits.length > 2 || (digits.length === 2 && !deleting)) {
      formatted = `${digits.slice(0, 2)}/${digits.slice(2)}`;
    }
    input.value = formatted;
    input.setSelectionRange(formatted.length, formatted.length);
    this.text = formatted;
    this.valueChange.emit(formatted);
  }

  togglePicker(): void {
    if (this.pickerOpen) {
      this.closePicker(true);
    } else {
      this.openPicker();
    }
  }

  private openPicker(): void {
    const selected = this.selectedMonthYear;
    const inRange = selected && selected.year >= this.minYear && selected.year <= this.maxYear;
    this.pickerYear = inRange ? selected.year : this.minYear;
    this.activeMonth =
      inRange && !this.isDisabled(selected.month) ? selected.month : this.firstEnabledMonth();
    const rect = this.host.nativeElement.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom;
    const spaceAbove = rect.top;
    this.openUp = spaceBelow < PICKER_HEIGHT && spaceAbove > spaceBelow;
    this.pickerOpen = true;
    this.focusActiveMonth();
  }

  closePicker(returnFocus: boolean): void {
    this.pickerOpen = false;
    if (returnFocus) {
      setTimeout(() =>
        this.host.nativeElement.querySelector<HTMLButtonElement>(`#${this.pickerId}-trigger`)?.focus(),
      );
    }
  }

  isDisabled(month: number, year = this.pickerYear): boolean {
    return year === this.minYear && month < this.today.getMonth() + 1;
  }

  isSelected(month: number): boolean {
    const selected = this.selectedMonthYear;
    return !!selected && selected.month === month && selected.year === this.pickerYear;
  }

  monthClasses(month: number): string {
    const base = "h-11 rounded-md text-sm";
    if (this.isSelected(month)) {
      return `${base} bg-brand-600 font-semibold text-white hover:bg-brand-700`;
    }
    if (this.isDisabled(month)) {
      return `${base} cursor-not-allowed text-slate-400 line-through`;
    }
    return `${base} text-slate-800 hover:bg-slate-100`;
  }

  select(month: number): void {
    if (this.isDisabled(month)) return;
    this.text = `${String(month).padStart(2, "0")}/${String(this.pickerYear).slice(-2)}`;
    this.valueChange.emit(this.text);
    this.closePicker(true);
  }

  changeYear(delta: number, refocusGrid = false): void {
    const next = this.pickerYear + delta;
    if (next < this.minYear || next > this.maxYear) return;
    this.pickerYear = next;
    if (this.isDisabled(this.activeMonth)) {
      this.activeMonth = this.firstEnabledMonth();
    }
    if (refocusGrid) {
      this.focusActiveMonth();
    }
  }

  onGridKeydown(event: KeyboardEvent): void {
    const moves: Record<string, number> = {
      ArrowLeft: -1,
      ArrowRight: 1,
      ArrowUp: -3,
      ArrowDown: 3,
    };
    let target: number | null = null;
    if (event.key in moves) {
      target = this.activeMonth + moves[event.key];
    } else if (event.key === "Home") {
      target = this.firstEnabledMonth();
    } else if (event.key === "End") {
      target = 12;
    } else if (event.key === "PageUp" || event.key === "PageDown") {
      event.preventDefault();
      this.changeYear(event.key === "PageUp" ? -1 : 1, true);
      return;
    }
    if (target === null) return;
    event.preventDefault();
    if (target >= 1 && target <= 12 && !this.isDisabled(target)) {
      this.activeMonth = target;
      this.focusActiveMonth();
    }
  }

  onPickerKeydown(event: KeyboardEvent): void {
    if (event.key === "Escape") {
      event.stopPropagation();
      event.preventDefault();
      this.closePicker(true);
    }
  }

  onFocusOut(event: FocusEvent): void {
    const next = event.relatedTarget as Node | null;
    if (this.pickerOpen && !this.host.nativeElement.contains(next)) {
      this.closePicker(false);
    }
  }

  private firstEnabledMonth(): number {
    return this.months.find((m) => !this.isDisabled(m)) ?? 1;
  }

  private focusActiveMonth(): void {
    setTimeout(() =>
      this.host.nativeElement
        .querySelector<HTMLButtonElement>(`[data-month="${this.activeMonth}"]`)
        ?.focus(),
    );
  }
}
