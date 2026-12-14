import {
  ChangeDetectorRef,
  Component,
  EventEmitter,
  Input,
  Output,
} from "@angular/core";
import { FormsModule } from "@angular/forms";
import type { NewEventInput } from "@/types";
import { ModalComponent } from "@/app/components/ui/modal.component";
import { ButtonComponent } from "@/app/components/ui/button.component";
import { TextFieldComponent } from "@/app/components/ui/text-field.component";
import { DateTimeFieldComponent } from "@/app/components/ui/date-time-field.component";
import { readFileAsDataUrl } from "@/lib/file";
import { validateNewEvent, type ValidationErrors } from "@/lib/validation";

const EMPTY_FORM: NewEventInput = {
  name: "",
  description: "",
  location: "",
  image: "",
  startDateTime: "",
  endDateTime: "",
  price: 0,
  maxPeople: 1,
};

@Component({
  selector: "app-add-event-modal",
  standalone: true,
  imports: [
    FormsModule,
    ModalComponent,
    ButtonComponent,
    TextFieldComponent,
    DateTimeFieldComponent,
  ],
  templateUrl: "./add-event-modal.component.html",
})
export class AddEventModalComponent {
  @Input() open = false;
  @Output() close = new EventEmitter<void>();
  @Output() create = new EventEmitter<NewEventInput>();

  form: NewEventInput = { ...EMPTY_FORM };
  errors: ValidationErrors<NewEventInput> = {};

  /** What was picked, shown as an icon + name instead of a preview. */
  selectedFile: { name: string; isImage: boolean } | null = null;

  constructor(private cdr: ChangeDetectorRef) {}

  get imageDescribedBy(): string {
    return ["event-image-file", this.errors.image ? "event-image-error" : ""]
      .filter(Boolean)
      .join(" ");
  }

  async handleImage(fileList: FileList | null): Promise<void> {
    const file = fileList?.[0];
    if (!file) {
      return;
    }
    const isImage = file.type.startsWith("image/");
    this.selectedFile = { name: file.name, isImage };
    const { image: _previous, ...otherErrors } = this.errors;
    if (isImage) {
      this.form.image = await readFileAsDataUrl(file);
      this.errors = otherErrors;
    } else {
      // Explain what's wrong instead of silently ignoring the file.
      this.form.image = "";
      this.errors = {
        ...otherErrors,
        image: "This file is not an image. Choose a JPG, PNG, GIF or WebP file.",
      };
    }
    // Zoneless: the file read finishes outside a template event.
    this.cdr.markForCheck();
  }

  handleSubmit(): void {
    const validation = validateNewEvent(this.form);
    this.errors = validation;
    if (Object.keys(validation).length > 0) {
      const order: [keyof NewEventInput, string][] = [
        ["name", "event-name"],
        ["image", "event-image"],
        ["startDateTime", "event-start"],
        ["endDateTime", "event-end"],
        ["price", "event-price"],
        ["maxPeople", "event-capacity"],
      ];
      const first = order.find(([key]) => validation[key])?.[1];
      setTimeout(() => first && document.getElementById(first)?.focus());
      return;
    }
    this.create.emit(this.form);
    this.form = { ...EMPTY_FORM };
    this.selectedFile = null;
    this.close.emit();
  }
}
