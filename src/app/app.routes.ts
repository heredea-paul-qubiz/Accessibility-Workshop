import { Routes } from "@angular/router";
import { LayoutComponent } from "./components/layout/layout.component";
import { authGuard, adminGuard } from "./guards/auth.guard";

export const routes: Routes = [
  {
    path: "login",
    title: "Log in · Eventer",
    loadComponent: () =>
      import("./pages/login-page.component").then((m) => m.LoginPageComponent),
  },
  {
    path: "register",
    title: "Sign up · Eventer",
    loadComponent: () =>
      import("./pages/register-page.component").then(
        (m) => m.RegisterPageComponent,
      ),
  },
  {
    path: "",
    component: LayoutComponent,
    children: [
      { path: "", pathMatch: "full", redirectTo: "dashboard" },
      {
        path: "dashboard",
        title: "Dashboard · Eventer",
        canActivate: [authGuard],
        loadComponent: () =>
          import("./pages/dashboard-page.component").then(
            (m) => m.DashboardPageComponent,
          ),
      },
      {
        path: "events",
        title: "Events · Eventer",
        canActivate: [authGuard],
        loadComponent: () =>
          import("./pages/events-page.component").then(
            (m) => m.EventsPageComponent,
          ),
      },
      {
        path: "events/:eventId",
        title: "Event details · Eventer",
        canActivate: [authGuard],
        loadComponent: () =>
          import("./pages/event-detail-page.component").then(
            (m) => m.EventDetailPageComponent,
          ),
      },
      {
        path: "admin/users",
        title: "Manage users · Eventer",
        canActivate: [authGuard, adminGuard],
        loadComponent: () =>
          import("./pages/admin-users-page.component").then(
            (m) => m.AdminUsersPageComponent,
          ),
      },
      {
        path: "admin/events",
        title: "Manage events · Eventer",
        canActivate: [authGuard, adminGuard],
        loadComponent: () =>
          import("./pages/admin-events-page.component").then(
            (m) => m.AdminEventsPageComponent,
          ),
      },
      {
        path: "**",
        title: "Page not found · Eventer",
        loadComponent: () =>
          import("./pages/not-found-page.component").then(
            (m) => m.NotFoundPageComponent,
          ),
      },
    ],
  },
];
