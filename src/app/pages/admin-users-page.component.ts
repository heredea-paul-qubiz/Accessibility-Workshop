import {
  ChangeDetectorRef,
  Component,
  ElementRef,
  OnDestroy,
  OnInit,
  ViewChild,
} from "@angular/core";
import type { User, UserRole } from "@/types";
import {
  deleteUsers as deleteUsersFromStore,
  getUsers,
  updateUser as updateUserInStore,
} from "@/lib/repositories/userRepository";
import { SortableData } from "@/lib/sortable-data";
import { PaginationState } from "@/lib/pagination-state";
import { ButtonComponent } from "@/app/components/ui/button.component";
import { PaginationComponent } from "@/app/components/ui/pagination.component";
import {
  UsersTableComponent,
  type UserSortKey,
} from "@/app/features/admin/users-table.component";
import { EditUserModalComponent } from "@/app/features/admin/edit-user-modal.component";
import { ModalComponent } from "@/app/components/ui/modal.component";

const PAGE_SIZE = 15;

const SORT_ACCESSORS: Record<UserSortKey, (user: User) => string> = {
  name: (user) => user.name.toLowerCase(),
  registeredAt: (user) => user.registeredAt,
};

@Component({
  selector: "app-admin-users-page",
  standalone: true,
  imports: [
    ButtonComponent,
    PaginationComponent,
    UsersTableComponent,
    EditUserModalComponent,
    ModalComponent,
  ],
  templateUrl: "./admin-users-page.component.html",
})
export class AdminUsersPageComponent implements OnInit, OnDestroy {
  readonly sortable = new SortableData<User, UserSortKey>(
    getUsers(),
    SORT_ACCESSORS,
    { key: "name", direction: "asc" },
  );
  readonly paginator = new PaginationState<User>([], PAGE_SIZE);

  selectedIds = new Set<string>();
  editing: User | null = null;
  confirmingDelete = false;
  statusMessage = "";
  private introTimer?: ReturnType<typeof setTimeout>;

  constructor(private cdr: ChangeDetectorRef) {}

  @ViewChild("pageHeading") private pageHeadingRef?: ElementRef<HTMLElement>;

  private static readonly SORT_LABELS: Record<UserSortKey, string> = {
    name: "Name",
    registeredAt: "Registered",
  };

  ngOnInit(): void {
    this.refresh();
    // Wait until the live region is in the page, then describe the table.
    this.introTimer = setTimeout(() => {
      const total = this.sortable.items.length;
      this.statusMessage =
        `Users page. A table of ${total} user records that you can select and edit. ` +
        `Each row has a select checkbox, then Name, Email, Role and Registered columns, then an edit button.`;
      this.cdr.markForCheck();
    }, 600);
  }

  ngOnDestroy(): void {
    clearTimeout(this.introTimer);
  }

  private refresh(): void {
    this.paginator.items = this.sortable.sorted;
  }

  private reloadUsers(): void {
    this.sortable.items = getUsers();
    this.refresh();
  }

  toggleSort(key: UserSortKey): void {
    this.sortable.toggleSort(key);
    this.refresh();
    this.statusMessage = `Sorted by ${this.sortDescription}.`;
  }

  goToPage(page: number): void {
    this.paginator.goToPage(page);
    this.statusMessage = `Page ${this.paginator.page} of ${this.paginator.pageCount}. Showing ${this.rangeLabel} users.`;
  }

  private get sortDescription(): string {
    const sort = this.sortable.sort;
    if (!sort) return "";
    const direction = sort.direction === "asc" ? "ascending" : "descending";
    return `${AdminUsersPageComponent.SORT_LABELS[sort.key]}, ${direction}`;
  }

  /** Table caption: names the table and its current sort for screen readers. */
  get tableCaption(): string {
    return this.sortable.sort ? `Users, sorted by ${this.sortDescription}` : "Users";
  }

  get selectedNames(): string {
    const names = this.sortable.items
      .filter((user) => this.selectedIds.has(user.id))
      .map((user) => user.name);
    return names.length <= 3 ? names.join(", ") : `${names.length} accounts`;
  }

  toggleSelect(id: string): void {
    const next = new Set(this.selectedIds);
    if (next.has(id)) {
      next.delete(id);
    } else {
      next.add(id);
    }
    this.selectedIds = next;
    const count = next.size;
    this.statusMessage =
      count === 0
        ? "No users selected."
        : `${count} user${count > 1 ? "s" : ""} selected. ` +
          `To delete ${count > 1 ? "them" : "it"}, use the Delete account${count > 1 ? "s" : ""} button above the table, at the top right.`;
  }

  get selectionCount(): number {
    return this.selectedIds.size;
  }

  get rangeLabel(): string {
    const start = (this.paginator.page - 1) * PAGE_SIZE + 1;
    const end = Math.min(
      this.paginator.page * PAGE_SIZE,
      this.sortable.sorted.length,
    );
    return `${start}–${end} of ${this.sortable.sorted.length}`;
  }

  handleDelete(): void {
    const count = this.selectedIds.size;
    deleteUsersFromStore([...this.selectedIds]);
    this.selectedIds = new Set();
    this.confirmingDelete = false;
    this.reloadUsers();
    this.statusMessage = `${count} account${count > 1 ? "s" : ""} deleted.`;
    // The Delete button is gone: move focus to the page heading instead.
    setTimeout(() => this.pageHeadingRef?.nativeElement.focus(), 50);
  }

  handleSave(event: {
    id: string;
    changes: { name: string; role: UserRole };
  }): void {
    updateUserInStore(event.id, event.changes);
    this.reloadUsers();
    this.statusMessage = `Changes to ${event.changes.name} saved.`;
  }
}
