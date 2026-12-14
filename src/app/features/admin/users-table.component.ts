import { Component, EventEmitter, Input, Output } from "@angular/core";
import type { User } from "@/types";
import type { SortState } from "@/lib/sortable-data";
import { formatDate } from "@/lib/format";

export type UserSortKey = "name" | "registeredAt";

@Component({
  selector: "app-users-table",
  standalone: true,
  templateUrl: "./users-table.component.html",
})
export class UsersTableComponent {
  @Input() users: User[] = [];
  @Input() selectedIds: Set<string> = new Set();
  @Input() sort: SortState<UserSortKey> | null = null;
  @Input() caption = "Users";
  @Output() toggleSelect = new EventEmitter<string>();
  @Output() toggleSort = new EventEmitter<UserSortKey>();
  @Output() edit = new EventEmitter<User>();

  readonly formatDate = formatDate;

  /** Every column's data, read with the row's Select and Edit buttons. */
  userSummary(user: User): string {
    return `Name: ${user.name}, Email: ${user.email}, Role: ${user.role}, Registered: ${formatDate(user.registeredAt)}`;
  }

  /** Visual arrow only (aria-hidden); the state is exposed with aria-sort. */
  sortIndicator(key: UserSortKey): string {
    if (this.sort?.key !== key) {
      return "";
    }
    return this.sort.direction === "asc" ? "▲" : "▼";
  }

  ariaSort(key: UserSortKey): "ascending" | "descending" | "none" {
    if (this.sort?.key !== key) {
      return "none";
    }
    return this.sort.direction === "asc" ? "ascending" : "descending";
  }
}
