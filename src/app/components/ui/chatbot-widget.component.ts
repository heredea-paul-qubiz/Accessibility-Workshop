import {
  AfterViewChecked,
  ChangeDetectorRef,
  Component,
  ElementRef,
  ViewChild,
} from "@angular/core";
import { FormsModule } from "@angular/forms";

interface ChatMessage {
  from: "bot" | "user";
  text: string;
}

/**
 * NOTE (workshop): this "Eva" support chatbot has intentionally planted chatbot
 * accessibility issues, based on
 * https://www.makethingsaccessible.com/guides/chatbots-and-web-accessibility-addressing-usability-issues-and-embracing-inclusive-design/
 */

const CANNED_REPLIES: { match: RegExp; reply: string }[] = [
  {
    match: /ticket|buy|book|payment|pay/i,
    reply:
      "You can buy tickets from any event's detail page using the Buy Ticket button. Need anything else?",
  },
  {
    match: /refund|cancel/i,
    reply:
      "Refunds are handled by the event organiser. Try contacting them from the event page.",
  },
  {
    match: /login|password|account|sign/i,
    reply:
      "You can sign in from the Login page. Use the demo accounts shown there if you're just exploring.",
  },
  {
    match: /event|when|where|date/i,
    reply:
      "Browse everything on the Events page — you can filter by category and date there.",
  },
];

function getReply(text: string): string {
  const found = CANNED_REPLIES.find((r) => r.match.test(text));
  return (
    found?.reply ??
    "Thanks for your message! One of our virtual assistants will get back to you shortly."
  );
}

@Component({
  selector: "app-chatbot-widget",
  standalone: true,
  imports: [FormsModule],
  templateUrl: "./chatbot-widget.component.html",
})
export class ChatbotWidgetComponent implements AfterViewChecked {
  open = false;
  draft = "";
  messages: ChatMessage[] = [
    {
      from: "bot",
      text: "Hi there! 👋 I'm Eva, your event assistant. How can I help?",
    },
  ];

  announcedIndex: number | null = null;
  private announceTimer?: ReturnType<typeof setTimeout>;

  @ViewChild("list") private listRef?: ElementRef<HTMLDivElement>;
  @ViewChild("toggle") private toggleRef?: ElementRef<HTMLButtonElement>;

  /** Focus the message field whenever the panel opens. */
  @ViewChild("input")
  set inputRef(ref: ElementRef<HTMLInputElement> | undefined) {
    if (ref) {
      setTimeout(() => ref.nativeElement.focus());
    }
  }

  constructor(private cdr: ChangeDetectorRef) {}


  ngAfterViewChecked(): void {
    const focusedMessage = this.listRef?.nativeElement.contains(document.activeElement) &&
      document.activeElement !== this.listRef?.nativeElement;
    if (this.listRef && !focusedMessage) {
      this.listRef.nativeElement.scrollTop =
        this.listRef.nativeElement.scrollHeight;
    }
  }

  toggleChat(): void {
    this.open = !this.open;
  }

  closeChat(): void {
    if (!this.open) return;
    this.open = false;
    this.toggleRef?.nativeElement.focus();
  }

  send(): void {
    const text = this.draft.trim();
    if (!text) {
      return;
    }
    this.messages = [...this.messages, { from: "user", text }];
    this.draft = "";
    setTimeout(() => {
      this.messages = [...this.messages, { from: "bot", text: getReply(text) }];
      this.highlightAnnounced(this.messages.length - 1);
      this.cdr.markForCheck();
    }, 700);
  }

  messageClasses(m: ChatMessage, index: number): string {
    const base =
      "max-w-[80%] rounded-lg px-3 py-2 text-sm outline-offset-2 focus:outline focus:outline-2 focus:outline-slate-900";
    const look =
      m.from === "bot"
        ? "bg-slate-100 text-slate-800"
        : "ml-auto bg-brand-600 text-white";
    const announced =
      index === this.announcedIndex ? "outline outline-2 outline-slate-900" : "";
    return `${base} ${look} ${announced}`;
  }

  onLogKeydown(event: KeyboardEvent): void {
    const items = Array.from(
      this.listRef?.nativeElement.querySelectorAll<HTMLElement>("[data-msg]") ?? [],
    );
    if (items.length === 0) return;
    const current = items.indexOf(document.activeElement as HTMLElement);
    let next: number | null = null;
    switch (event.key) {
      case "ArrowDown":
        next = current === -1 ? items.length - 1 : Math.min(current + 1, items.length - 1);
        break;
      case "ArrowUp":
        next = current === -1 ? items.length - 1 : Math.max(current - 1, 0);
        break;
      case "Home":
        next = 0;
        break;
      case "End":
        next = items.length - 1;
        break;
    }
    if (next !== null) {
      event.preventDefault();
      items[next].focus();
      items[next].scrollIntoView({ block: "nearest" });
    }
  }

  private highlightAnnounced(index: number): void {
    clearTimeout(this.announceTimer);
    this.announcedIndex = index;
    this.announceTimer = setTimeout(() => {
      this.announcedIndex = null;
      this.cdr.markForCheck();
    }, 4000);
  }
}
