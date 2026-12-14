import { Component, EventEmitter, Input, Output } from "@angular/core";
import { FormsModule } from "@angular/forms";

let nextFieldId = 0;

@Component({
  selector: "app-text-field",
  standalone: true,
  imports: [FormsModule],
  templateUrl: "./text-field.component.html",
})
export class TextFieldComponent {
  @Input() label = "";
  @Input() error = "";
  @Input() hint = "";
  @Input() className = "";
  @Input() type = "text";
  @Input() placeholder = "";
  @Input() min: number | null = null;
  @Input() maxlength: number | null = null;
  @Input() readOnly = false;
  @Input() disabled = false;
  @Input() required = false;
  @Input() autocomplete = "";
  @Input() inputmode = "";
  @Input() fieldId = "";
  @Input() value: string | number = "";
  @Output() valueChange = new EventEmitter<any>();

  private readonly autoId = `field-${++nextFieldId}`;

  get inputId(): string {
    return this.fieldId || this.autoId;
  }

  get hintId(): string {
    return `${this.inputId}-hint`;
  }

  get errorId(): string {
    return `${this.inputId}-error`;
  }

  get describedBy(): string | null {
    const ids = [this.hint ? this.hintId : "", this.error ? this.errorId : ""];
    return ids.filter(Boolean).join(" ") || null;
  }

  get inputClasses(): string {
    const border = this.error ? "border-red-700" : "border-slate-500";
    return `rounded-md border ${border} bg-white px-3 py-2 text-sm text-slate-800 placeholder:text-slate-500 disabled:bg-slate-100 disabled:text-slate-600 ${this.className}`;
  }
}
