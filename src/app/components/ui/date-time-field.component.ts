import { Component, ElementRef, EventEmitter, Input, Output } from "@angular/core";

type SegmentKey = "day" | "month" | "year" | "hour" | "minute";

interface Segment {
  key: SegmentKey;
  label: string;
  min: number;
  max: number;
  digits: 2 | 4;
  placeholder: string;
  /** Visual separator after the segment (hidden from screen readers). */
  after: string;
}

const SEGMENTS: Segment[] = [
  { key: "day", label: "Day", min: 1, max: 31, digits: 2, placeholder: "DD", after: "/" },
  { key: "month", label: "Month", min: 1, max: 12, digits: 2, placeholder: "MM", after: "/" },
  { key: "year", label: "Year", min: 1, max: 9999, digits: 4, placeholder: "YYYY", after: "" },
  { key: "hour", label: "Hours", min: 0, max: 23, digits: 2, placeholder: "HH", after: ":" },
  { key: "minute", label: "Minutes", min: 0, max: 59, digits: 2, placeholder: "MM", after: "" },
];

/**
 * Date + time as segments (DD/MM/YYYY HH:MM), each an ARIA spin button.
 *
 * Why not <input type="datetime-local">: its segments are read with leading
 * zeros ("zero four") and the year fills from the right as 0002, 0020...
 * Here each segment shows the padded value ("04") but exposes the plain
 * number via aria-valuetext ("4"), and the year is typed left to right:
 * ---2 ("2"), --20 ("20"), -202 ("202"), 2027 ("2027").
 *
 * Value in/out is "YYYY-MM-DDTHH:mm" (same as datetime-local); "" until the
 * date and time are complete and valid.
 */
@Component({
  selector: "app-date-time-field",
  standalone: true,
  templateUrl: "./date-time-field.component.html",
})
export class DateTimeFieldComponent {
  @Input() fieldId = "date-time";
  @Input() label = "";
  @Input() required = false;
  @Input() error = "";

  @Input() set value(v: string) {
    if (v === this.lastEmitted) return;
    this.parse(v ?? "");
  }
  @Output() valueChange = new EventEmitter<string>();

  readonly segments = SEGMENTS;

  values: Record<SegmentKey, number | null> = {
    day: null,
    month: null,
    year: null,
    hour: null,
    minute: null,
  };
  /** Digits typed into the focused segment and not yet complete. */
  private pending: Record<SegmentKey, string> = {
    day: "",
    month: "",
    year: "",
    hour: "",
    minute: "",
  };
  private lastEmitted = "";

  constructor(private host: ElementRef<HTMLElement>) {}

  get labelId(): string {
    return `${this.fieldId}-label`;
  }
  get hintId(): string {
    return `${this.fieldId}-hint`;
  }
  get errorId(): string {
    return `${this.fieldId}-error`;
  }

  segmentId(seg: Segment): string {
    // The day segment carries the field id, so "focus first invalid" lands here.
    return seg.key === "day" ? this.fieldId : `${this.fieldId}-${seg.key}`;
  }

  /** What is shown: padded with 0 (or "-" for a year being typed). */
  display(seg: Segment): string {
    const pending = this.pending[seg.key];
    const value = this.values[seg.key];
    if (seg.key === "year") {
      if (pending) return pending.padStart(4, "-");
      return value === null ? "" : String(value).padStart(4, "0");
    }
    if (pending && value === null) return pending;
    return value === null ? "" : String(value).padStart(2, "0");
  }

  /** What is read: the plain number, never leading zeros. */
  valueText(seg: Segment): string {
    const pending = this.pending[seg.key];
    if (seg.key === "year" && pending) return String(Number(pending));
    const value = this.values[seg.key];
    if (value !== null) return String(value);
    if (pending) return String(Number(pending));
    return "Empty";
  }

  valueNow(seg: Segment): number | null {
    const pending = this.pending[seg.key];
    if (seg.key === "year" && pending) return Number(pending);
    return this.values[seg.key];
  }

  segmentClasses(seg: Segment): string {
    const width = seg.digits === 4 ? "w-12" : "w-8";
    return `${width} rounded-sm bg-transparent px-0.5 text-center tabular-nums text-slate-800 caret-transparent placeholder:text-slate-500 selection:bg-transparent focus:bg-brand-600 focus:text-white focus:placeholder:text-white focus:outline-none focus-visible:outline-none`;
  }

  get boxClasses(): string {
    const border = this.error ? "border-red-700" : "border-slate-500";
    return `flex min-h-11 items-center gap-0.5 rounded-md border ${border} bg-white px-2 text-sm focus-within:ring-2 focus-within:ring-brand-600`;
  }

  // ---- Interaction --------------------------------------------------------

  onFocus(seg: Segment, event: FocusEvent): void {
    // Typing into a segment starts it over, like native date inputs.
    this.pending[seg.key] = "";
    (event.target as HTMLInputElement).select();
  }

  onBlur(seg: Segment): void {
    // A 2-digit segment left with one digit keeps it ("1" -> 01).
    if (seg.digits === 2) this.pending[seg.key] = "";
  }

  /** Handles typing, pasting and deleting (works with mobile keyboards too). */
  onBeforeInput(seg: Segment, event: InputEvent): void {
    event.preventDefault();
    if (event.inputType.startsWith("delete")) {
      this.deleteDigit(seg);
      return;
    }
    let current: Segment | undefined = seg;
    for (const char of event.data ?? "") {
      if (!current || !/\d/.test(char)) continue;
      // After a segment completes, further pasted digits go to the next one.
      current = this.typeDigit(current, char) ? this.nextSegment(current) : current;
    }
  }

  onKeydown(seg: Segment, event: KeyboardEvent): void {
    const index = this.segments.indexOf(seg);
    switch (event.key) {
      case "ArrowUp":
      case "ArrowDown":
        event.preventDefault();
        this.step(seg, event.key === "ArrowUp" ? 1 : -1);
        break;
      case "ArrowLeft":
        if (index > 0) {
          event.preventDefault();
          this.focusSegment(index - 1);
        }
        break;
      case "ArrowRight":
        if (index < this.segments.length - 1) {
          event.preventDefault();
          this.focusSegment(index + 1);
        }
        break;
    }
  }

  /** Returns true when the segment is complete and focus moved on. */
  private typeDigit(seg: Segment, digit: string): boolean {
    if (seg.key === "year") {
      // Left to right: "2" -> ---2, "20" -> --20, ... "2027" -> 2027.
      const buffer = this.pending.year.length >= 4 ? digit : this.pending.year + digit;
      this.pending.year = buffer;
      this.values.year = buffer.length === 4 && Number(buffer) >= 1 ? Number(buffer) : null;
      this.emit();
      if (buffer.length === 4) return this.advance(seg);
      return false;
    }

    const buffer = this.pending[seg.key] + digit;
    if (buffer.length === 2) {
      const n = Number(buffer);
      if (n >= seg.min && n <= seg.max) {
        this.values[seg.key] = n;
        this.pending[seg.key] = "";
        this.emit();
        return this.advance(seg);
      }
      // Not a valid 2-digit value: start over with this digit.
      this.pending[seg.key] = "";
      return this.typeDigit(seg, digit);
    }

    // First digit.
    const n = Number(buffer);
    this.values[seg.key] = n >= seg.min ? n : null;
    if (n * 10 > seg.max) {
      // No 2-digit value starts with this digit ("4" in a month): done.
      this.pending[seg.key] = "";
      this.emit();
      return this.advance(seg);
    }
    this.pending[seg.key] = buffer;
    this.emit();
    return false;
  }

  private deleteDigit(seg: Segment): void {
    if (seg.key === "year") {
      const current = this.pending.year || (this.values.year !== null ? String(this.values.year) : "");
      this.pending.year = current.slice(0, -1);
      this.values.year = null;
    } else {
      const current = this.pending[seg.key];
      this.pending[seg.key] = current.slice(0, -1);
      this.values[seg.key] = this.pending[seg.key] ? Number(this.pending[seg.key]) || null : null;
    }
    this.emit();
  }

  private step(seg: Segment, delta: number): void {
    this.pending[seg.key] = "";
    const current = this.values[seg.key];
    let next: number;
    if (current === null) {
      next = seg.key === "year" ? new Date().getFullYear() : delta > 0 ? seg.min : seg.max;
    } else if (seg.key === "year") {
      next = Math.min(seg.max, Math.max(seg.min, current + delta));
    } else {
      const range = seg.max - seg.min + 1;
      next = ((current - seg.min + delta + range) % range) + seg.min;
    }
    this.values[seg.key] = next;
    this.emit();
  }

  private nextSegment(seg: Segment): Segment | undefined {
    return this.segments[this.segments.indexOf(seg) + 1];
  }

  /** Moves focus right away, so fast typing lands in the next segment. */
  private advance(seg: Segment): boolean {
    const index = this.segments.indexOf(seg);
    if (index >= this.segments.length - 1) return false;
    this.focusSegment(index + 1);
    return true;
  }

  private focusSegment(index: number): void {
    const id = this.segmentId(this.segments[index]);
    this.host.nativeElement.querySelector<HTMLInputElement>(`#${id}`)?.focus();
  }

  // ---- Value in/out -------------------------------------------------------

  private emit(): void {
    const { day, month, year, hour, minute } = this.values;
    let iso = "";
    if (day !== null && month !== null && year !== null && year >= 1000 && hour !== null && minute !== null) {
      const daysInMonth = new Date(year, month, 0).getDate();
      if (day <= daysInMonth) {
        const p = (n: number) => String(n).padStart(2, "0");
        iso = `${year}-${p(month)}-${p(day)}T${p(hour)}:${p(minute)}`;
      }
    }
    if (iso !== this.lastEmitted) {
      this.lastEmitted = iso;
      this.valueChange.emit(iso);
    }
  }

  private parse(v: string): void {
    const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(v);
    this.values = match
      ? {
          year: Number(match[1]),
          month: Number(match[2]),
          day: Number(match[3]),
          hour: Number(match[4]),
          minute: Number(match[5]),
        }
      : { day: null, month: null, year: null, hour: null, minute: null };
    this.pending = { day: "", month: "", year: "", hour: "", minute: "" };
    this.lastEmitted = match ? v : "";
  }
}
