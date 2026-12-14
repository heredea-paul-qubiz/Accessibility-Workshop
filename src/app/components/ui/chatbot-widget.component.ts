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

  // The chat no longer pops open by itself: it only opens when the user asks.

  ngAfterViewChecked(): void {
    // Keep the transcript scrolled to the newest message.
    if (this.listRef) {
      this.listRef.nativeElement.scrollTop =
        this.listRef.nativeElement.scrollHeight;
    }
  }

  toggleChat(): void {
    this.open = !this.open;
  }

  /** Esc or the close button: close and put focus back on the toggle. */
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
    // The reply lands in the role="log" region, so screen readers announce it.
    setTimeout(() => {
      this.messages = [...this.messages, { from: "bot", text: getReply(text) }];
      // Zoneless app: timers don't trigger rendering on their own.
      this.cdr.markForCheck();
    }, 700);
  }
}
