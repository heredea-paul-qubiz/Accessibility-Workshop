import { Component, EventEmitter, Input, Output } from "@angular/core";
import { FormsModule } from "@angular/forms";
import type { EventItem } from "@/types";
import { ModalComponent } from "@/app/components/ui/modal.component";
import { ButtonComponent } from "@/app/components/ui/button.component";
import { TextFieldComponent } from "@/app/components/ui/text-field.component";
import { ExpiryDateFieldComponent } from "@/app/components/ui/expiry-date-field.component";
import { formatCurrency } from "@/lib/format";

export interface PaymentResult {
  type: "success" | "error";
  text: string;
}

@Component({
  selector: "app-buy-ticket-modal",
  standalone: true,
  imports: [
    FormsModule,
    ModalComponent,
    ButtonComponent,
    TextFieldComponent,
    ExpiryDateFieldComponent,
  ],
  templateUrl: "./buy-ticket-modal.component.html",
})
export class BuyTicketModalComponent {
  @Input() open = false;
  @Input({ required: true }) event!: EventItem;
  @Input() result: PaymentResult | null = null;
  @Output() close = new EventEmitter<void>();
  @Output() pay = new EventEmitter<void>();

  card = "";
  name = "";
  expiry = "";
  cvc = "";

  submitted = false;

  readonly formatCurrency = formatCurrency;

  handleSubmit(): void {
    if (!this.isComplete) {
      this.submitted = true;
      setTimeout(() => {
        const first = [
          ["card-number", this.cardError],
          ["card-name", this.nameError],
          ["card-expiry", this.expiryError],
          ["card-cvc", this.cvcError],
        ].find(([, error]) => error)?.[0];
        if (first) {
          document.getElementById(first)?.focus();
        }
      });
      return;
    }
    this.pay.emit();
  }

  private requiredError(value: string, message: string): string {
    return this.submitted && value.trim() === "" ? message : "";
  }

  get cardError(): string {
    const isCardValid = /^\d{16}$/.test(this.card);
    if (this.card === "") {
      return this.requiredError(this.card, "Enter the card number.");
    }
    return isCardValid ? "" : "Card number must be exactly 16 digits.";
  }

  get nameError(): string {
    const isNameValid = /^[A-Za-z\s]+$/.test(this.name.trim());
    if (this.name === "") {
      return this.requiredError(this.name, "Enter the name on the card.");
    }
    return isNameValid ? "" : "Name must only contain letters.";
  }

  private get expiryFormatMatch(): RegExpExecArray | null {
    return /^(\d{2})\/(\d{2})$/.exec(this.expiry);
  }

  private get isExpiryDateValid(): boolean {
    const match = this.expiryFormatMatch;
    if (!match) {
      return false;
    }
    const month = Number(match[1]);
    const year = 2000 + Number(match[2]);
    if (month < 1 || month > 12) {
      return false;
    }
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth() + 1;
    return (
      year > currentYear || (year === currentYear && month >= currentMonth)
    );
  }

  get expiryError(): string {
    if (this.expiry === "") {
      return this.requiredError(this.expiry, "Enter the expiry date.");
    }
    if (this.expiry !== "" && this.expiryFormatMatch === null) {
      return this.submitted ? "Enter the expiry date as MM/YY." : "";
    }
    if (this.expiry !== "" && !this.isExpiryDateValid) {
      return "Enter a valid, non-expired date.";
    }
    return "";
  }

  get cvcError(): string {
    const isCvcValid = /^\d{3}$/.test(this.cvc);
    if (this.cvc === "") {
      return this.requiredError(this.cvc, "Enter the security code.");
    }
    return isCvcValid ? "" : "CVC must be exactly 3 digits.";
  }

  get isComplete(): boolean {
    const isCardValid = /^\d{16}$/.test(this.card);
    const isNameValid = /^[A-Za-z\s]+$/.test(this.name.trim());
    const isExpiryValid =
      this.expiryFormatMatch !== null && this.isExpiryDateValid;
    const isCvcValid = /^\d{3}$/.test(this.cvc);
    return isCardValid && isNameValid && isExpiryValid && isCvcValid;
  }
}
