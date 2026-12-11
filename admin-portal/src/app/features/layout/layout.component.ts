import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ApiService } from '../../core/services/api.service';
import { PermissionService } from '../../core/services/permission.service';
import { NotificationService } from '../../core/services/notification.service';
import { HasPermissionDirective } from '../../core/directives/has-permission.directive';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [CommonModule, RouterModule, HasPermissionDirective],
  template: `
    <div class="layout-wrapper">
      <!-- Tapping outside the open menu closes it on small screens -->
      <div *ngIf="mobileSidebarOpen" class="sidebar-scrim" (click)="mobileSidebarOpen = false"></div>

      <!-- Sidebar -->
      <aside class="sidebar" [class.mobile-open]="mobileSidebarOpen">
        <!-- Sidebar Brand -->
        <div class="sidebar-header">
          <div class="logo-box">
            <img src="/logo.png" alt="Possible Logo" class="brand-logo-img" />
          </div>
          <div class="brand-info">
            <span class="brand-badge">ADMIN PORTAL</span>
          </div>
        </div>

        <!-- Navigation Menu -->
        <nav class="sidebar-nav" (click)="mobileSidebarOpen = false">
          <div class="nav-section-title">MAIN</div>
          <a routerLink="/dashboard" routerLinkActive="active" class="nav-item">
            <svg class="nav-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
            </svg>
            <span>Dashboard</span>
          </a>

          <div class="nav-section-title">CONTENT MANAGEMENT</div>
          <a routerLink="/homepage" routerLinkActive="active" class="nav-item">
            <svg class="nav-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
            </svg>
            <span>Homepage Content</span>
          </a>

          <a routerLink="/collaborators" routerLinkActive="active" class="nav-item">
            <svg class="nav-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" strokeWidth="2" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
            <span>Collaborators</span>
          </a>

          <a routerLink="/work-with-us" routerLinkActive="active" class="nav-item">
            <svg class="nav-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" strokeWidth="2" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
            <span>Work With Us</span>
          </a>

          <a routerLink="/news" routerLinkActive="active" class="nav-item">
            <svg class="nav-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" strokeWidth="2" d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
            </svg>
            <span>News & Articles</span>
          </a>

          <a routerLink="/team" routerLinkActive="active" class="nav-item">
            <svg class="nav-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            <span>Team Members</span>
          </a>

          <a routerLink="/publications" routerLinkActive="active" class="nav-item">
            <svg class="nav-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
            </svg>
            <span>Publications</span>
          </a>

          <a routerLink="/solutions" routerLinkActive="active" class="nav-item">
            <svg class="nav-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" strokeWidth="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
            </svg>
            <span>Solutions & Projects</span>
          </a>

          <!-- ADMINISTRATION (Super Admin & Admin) -->
          <ng-container *ngIf="canManageUsers">
            <div class="nav-section-title">ADMINISTRATION</div>
            <a routerLink="/users" routerLinkActive="active" class="nav-item">
              <svg class="nav-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
              <span>User Management</span>
            </a>
          </ng-container>

          <!-- COMMUNICATION: Queries + Donations are gated by the central permission config (Super Admin only) -->
          <ng-container *ngIf="showCommunicationSection">
            <div class="nav-section-title">COMMUNICATION</div>
            <a *hasPermission="'QUERIES'" routerLink="/contacts" routerLinkActive="active" class="nav-item">
              <svg class="nav-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
              <span>Contact Messages</span>
              <span *ngIf="newMessagesCount > 0" class="nav-badge">{{ newMessagesCount }}</span>
            </a>

            <a *ngIf="isSuperAdmin" routerLink="/subscribers" routerLinkActive="active" class="nav-item">
              <svg class="nav-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
              <span>Newsletter Subscribers</span>
            </a>

            <a *hasPermission="'DONATIONS'" routerLink="/donations" routerLinkActive="active" class="nav-item">
              <svg class="nav-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>Donations</span>
            </a>
          </ng-container>


          <div class="nav-section-title">CONFIGURATION</div>
          <a routerLink="/settings" routerLinkActive="active" class="nav-item">
            <svg class="nav-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path stroke-linecap="round" stroke-linejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <span>Site Settings</span>
          </a>
        </nav>

        <!-- Sidebar Footer / Database Status -->
        <div class="sidebar-footer">
          <div class="db-pill">
            <span class="db-dot"></span>
            <div class="db-text">
              <span class="db-status">PostgreSQL Connected</span>
              <span class="db-name">db.ovurdxjnnyliefzsecem</span>
            </div>
          </div>
        </div>
      </aside>

      <!-- Main Layout -->
      <div class="main-content-wrap">
        <!-- Top Navigation Bar -->
        <header class="topbar">
          <div class="topbar-left">
            <button class="mobile-menu-btn" (click)="toggleMobileSidebar()" aria-label="Open menu">
              <svg class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <div class="breadcrumbs">
              <span class="brand-crumb">Possible Health</span>
              <span class="crumb-separator">/</span>
              <span class="active-crumb">Admin Management Portal</span>
            </div>
          </div>

          <div class="topbar-right">
            <!-- Read Only Notice Pill -->
            <div *ngIf="isReadOnly" class="readonly-pill">
              <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
              <span>Read-Only Mode</span>
            </div>

            <!-- View live site button -->
            <a href="http://localhost:3000" target="_blank" class="live-site-link" title="View Public Website" aria-label="View Public Website">
              <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
              <span>View Public Website</span>
            </a>

            <!-- User Profile & Logout -->
            <div class="user-profile-menu" routerLink="/settings" title="Click to manage account profile & security" style="cursor: pointer;">
              <div class="user-avatar">
                {{ userInitials }}
              </div>
              <div class="user-info">
                <span class="user-name">{{ user?.full_name || 'System Admin' }}</span>
                <span class="user-role">{{ userRoleFormatted }}</span>
              </div>
              <button class="logout-btn" (click)="$event.stopPropagation(); logout()" title="Sign out">
                <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
              </button>
            </div>
          </div>
        </header>

        <!-- Read Only Warning Banner across page if user is read-only -->
        <div *ngIf="isReadOnly" class="readonly-bar">
          <span>You are logged in with <strong>Read-Only</strong> permissions. Data modification and administrative actions are disabled.</span>
        </div>

        <!-- App-wide notification (e.g. 403 Access denied from the HTTP interceptor) -->
        <div *ngIf="notifications.current() as note" class="app-notice" [ngClass]="note.type" role="alert">
          <span>{{ note.message }}</span>
          <button type="button" class="app-notice-close" (click)="notifications.dismiss()" aria-label="Dismiss">&times;</button>
        </div>

        <!-- View Page Outlet -->

        <main class="page-container">
          <router-outlet></router-outlet>
        </main>
      </div>
    </div>
  `,
  styles: [`
    .app-notice { margin: 1rem 2rem 0; padding: 0.75rem 1.25rem; border-radius: var(--radius-md, 8px); display: flex; align-items: center; justify-content: space-between; gap: 1rem; font-size: 0.875rem; font-weight: 500; }
    .app-notice.error { background: #fef2f2; color: #991b1b; border: 1px solid #fecaca; }
    .app-notice.success { background: #ecfdf5; color: #065f46; border: 1px solid #a7f3d0; }
    .app-notice.info { background: #eff6ff; color: #1e40af; border: 1px solid #bfdbfe; }
    .app-notice-close { background: none; border: none; font-size: 1.25rem; cursor: pointer; color: inherit; }

    .layout-wrapper {
      display: flex;
      min-height: 100vh;
      background: var(--bg-main);
    }

    /* Sidebar Styling */
    .sidebar {
      width: 270px;
      background: var(--sidebar-bg);
      border-right: 1px solid var(--sidebar-border);
      display: flex;
      flex-direction: column;
      flex-shrink: 0;
      position: sticky;
      top: 0;
      height: 100vh;
      z-index: 50;
      transition: transform 0.3s ease;
    }

    .sidebar-header {
      padding: 1.5rem 1.25rem;
      display: flex;
      align-items: center;
      gap: 0.875rem;
      border-bottom: 1px solid rgba(255, 255, 255, 0.08);
    }

    .logo-box {
      display: flex;
      align-items: center;
      justify-content: center;
      background: #ffffff;
      padding: 0.375rem 0.625rem;
      border-radius: var(--radius-md);
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
    }

    .brand-logo-img {
      height: 28px;
      width: auto;
      object-fit: contain;
      display: block;
    }

    .brand-badge {
      font-size: 0.65rem;
      color: var(--primary-pink);
      font-weight: 700;
      letter-spacing: 0.06em;
      display: block;
    }

    .sidebar-nav {
      flex: 1;
      padding: 1.25rem 0.875rem;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
    }

    .nav-section-title {
      font-size: 0.6875rem;
      font-weight: 700;
      color: #475569;
      letter-spacing: 0.08em;
      padding: 0.875rem 0.75rem 0.375rem;
    }

    .nav-item {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding: 0.625rem 0.875rem;
      color: var(--sidebar-text);
      text-decoration: none;
      font-size: 0.875rem;
      font-weight: 500;
      border-radius: var(--radius-md);
      transition: all 0.15s ease;
      position: relative;
    }

    .nav-item:hover {
      background: var(--sidebar-hover);
      color: #f1f5f9;
    }

    .nav-item.active {
      background: rgba(237, 46, 132, 0.15);
      color: #ffffff;
      font-weight: 600;
    }

    .nav-item.active::before {
      content: '';
      position: absolute;
      left: 0;
      top: 6px;
      bottom: 6px;
      width: 4px;
      background: var(--primary-pink);
      border-radius: 0 4px 4px 0;
    }

    .nav-icon {
      width: 1.25rem;
      height: 1.25rem;
      flex-shrink: 0;
    }

    .nav-badge {
      margin-left: auto;
      background: var(--primary-pink);
      color: white;
      font-size: 0.6875rem;
      font-weight: 700;
      padding: 0.125rem 0.5rem;
      border-radius: 9999px;
    }

    .sidebar-footer {
      padding: 1rem;
      border-top: 1px solid rgba(255, 255, 255, 0.08);
      background: rgba(0, 0, 0, 0.2);
    }

    .db-pill {
      display: flex;
      align-items: center;
      gap: 0.625rem;
      padding: 0.5rem 0.75rem;
      background: rgba(255, 255, 255, 0.04);
      border: 1px solid rgba(255, 255, 255, 0.06);
      border-radius: var(--radius-md);
    }

    .db-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: #10b981;
      box-shadow: 0 0 8px #10b981;
      flex-shrink: 0;
    }

    .db-text {
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }

    .db-status {
      color: #cbd5e1;
      font-size: 0.6875rem;
      font-weight: 600;
    }

    .db-name {
      color: #64748b;
      font-size: 0.625rem;
      white-space: nowrap;
      text-overflow: ellipsis;
      overflow: hidden;
    }

    /* Main Content Layout */
    .main-content-wrap {
      flex: 1;
      display: flex;
      flex-direction: column;
      min-width: 0;
    }

    .topbar {
      height: 68px;
      background: white;
      border-bottom: 1px solid var(--surface-border);
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 2rem;
      position: sticky;
      top: 0;
      z-index: 40;
    }

    .topbar-left {
      display: flex;
      align-items: center;
      gap: 1rem;
    }

    .mobile-menu-btn {
      display: none;
      background: none;
      border: none;
      color: var(--text-muted);
      cursor: pointer;
      padding: 0.25rem;
    }

    .breadcrumbs {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 0.875rem;
    }

    .brand-crumb {
      color: var(--text-muted);
      font-weight: 500;
    }

    .crumb-separator {
      color: #cbd5e1;
    }

    .active-crumb {
      color: var(--text-main);
      font-weight: 600;
    }

    .topbar-right {
      display: flex;
      align-items: center;
      gap: 1.5rem;
    }

    .live-site-link {
      display: inline-flex;
      align-items: center;
      gap: 0.375rem;
      font-size: 0.8125rem;
      font-weight: 600;
      color: var(--secondary-blue);
      background: var(--secondary-blue-light);
      padding: 0.45rem 0.875rem;
      border-radius: var(--radius-md);
      text-decoration: none;
      transition: background 0.15s;
    }

    .live-site-link:hover {
      background: #b2dfdb;
    }

    .user-profile-menu {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding-left: 1rem;
      border-left: 1px solid var(--surface-border);
    }

    .user-avatar {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      background: linear-gradient(135deg, var(--primary-pink), #ec4899);
      color: white;
      font-weight: 700;
      font-size: 0.875rem;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 2px 6px var(--primary-pink-glow);
    }

    .user-info {
      display: flex;
      flex-direction: column;
    }

    .user-name {
      font-size: 0.875rem;
      font-weight: 600;
      color: var(--text-main);
      line-height: 1.2;
    }

    .user-role {
      font-size: 0.6875rem;
      color: var(--text-muted);
      font-weight: 500;
    }

    .logout-btn {
      background: none;
      border: none;
      color: #94a3b8;
      cursor: pointer;
      padding: 0.375rem;
      border-radius: var(--radius-sm);
      display: flex;
      align-items: center;
      transition: all 0.15s;
      margin-left: 0.25rem;
    }

    .logout-btn:hover {
      background: var(--danger-bg);
      color: var(--danger);
    }

    .readonly-pill {
      display: inline-flex;
      align-items: center;
      gap: 0.375rem;
      padding: 0.25rem 0.625rem;
      background: #fef2f2;
      border: 1px solid #fecaca;
      color: #991b1b;
      border-radius: 9999px;
      font-size: 0.75rem;
      font-weight: 700;
      letter-spacing: 0.03em;
    }

    .readonly-bar {
      background: #fffbeb;
      border-bottom: 1px solid #fef3c7;
      color: #92400e;
      padding: 0.5rem 1.5rem;
      font-size: 0.8125rem;
      text-align: center;
    }

    .page-container {
      flex: 1;
      padding: 2rem;
      max-width: 1440px;
      width: 100%;
      margin: 0 auto;
    }

    .sidebar-scrim {
      display: none;
    }

    /* The top bar's text stays on one line; the breadcrumb and long names give way first */
    .topbar,
    .topbar-left {
      gap: 1rem;
    }

    .topbar-left,
    .breadcrumbs,
    .active-crumb {
      min-width: 0;
    }

    .breadcrumbs,
    .live-site-link,
    .readonly-pill,
    .user-info {
      white-space: nowrap;
    }

    .active-crumb,
    .user-name {
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .brand-crumb,
    .topbar-right {
      flex-shrink: 0;
    }

    .breadcrumbs {
      overflow: hidden;
    }

    .user-name {
      max-width: 12rem;
    }

    @media (max-width: 900px) {
      .sidebar-scrim {
        display: block;
        position: fixed;
        inset: 0;
        background: rgba(15, 23, 42, 0.5);
        z-index: 45;
      }

      .sidebar {
        position: fixed;
        left: 0;
        top: 0;
        bottom: 0;
        transform: translateX(-100%);
      }

      .sidebar.mobile-open {
        transform: translateX(0);
      }

      .mobile-menu-btn {
        display: block;
      }

      .page-container {
        padding: 1.25rem;
      }
    }

    /* Narrow windows: drop the breadcrumb; the read-only pill also needs the link as an icon */
    @media (max-width: 1100px) {
      .breadcrumbs,
      .readonly-pill ~ .live-site-link span {
        display: none;
      }
    }

    /* Phones: keep the top bar to icons and the avatar so it never widens the page */
    @media (max-width: 640px) {
      .topbar {
        padding: 0 1rem;
      }

      /* The read-only banner below the bar already says what the pill says */
      .user-info,
      .readonly-pill,
      .live-site-link span {
        display: none;
      }

      .topbar-right {
        gap: 0.75rem;
      }

      .user-profile-menu {
        padding-left: 0.75rem;
      }
    }
  `]
})
export class LayoutComponent implements OnInit {
  mobileSidebarOpen = false;
  newMessagesCount = 0;

  get user() {
    return this.authService.currentUser();
  }

  get isSuperAdmin(): boolean {
    return this.user?.role === 'SUPER_ADMIN';
  }

  get isAdmin(): boolean {
    return this.user?.role === 'ADMIN';
  }

  get canManageUsers(): boolean {
    return this.isSuperAdmin || this.isAdmin;
  }

  get isReadOnly(): boolean {
    return this.user?.role === 'READ_ONLY';
  }

  /** Section title shows when at least one item under it is visible. */
  get showCommunicationSection(): boolean {
    return this.isSuperAdmin || this.permissions.canAny(['QUERIES', 'DONATIONS']);
  }

  get userRoleFormatted(): string {
    const role = this.user?.role;
    if (!role) return 'Admin';
    switch (role) {
      case 'SUPER_ADMIN': return 'Super Admin';
      case 'ADMIN': return 'Admin';
      case 'CONTENT_MANAGER': return 'Content Manager';
      case 'READ_ONLY': return 'Read Only';
      default: return role;
    }
  }


  get userInitials() {
    if (!this.user?.full_name) return 'AD';
    const parts = this.user.full_name.split(' ');
    return parts.length > 1
      ? (parts[0][0] + parts[1][0]).toUpperCase()
      : this.user.full_name.substring(0, 2).toUpperCase();
  }

  constructor(
    private authService: AuthService,
    private apiService: ApiService,
    private router: Router,
    private cdr: ChangeDetectorRef,
    private permissions: PermissionService,
    public notifications: NotificationService
  ) { }

  ngOnInit() {
    this.apiService.getStats().subscribe({
      next: (res) => {
        if (res.success && res.stats) {
          this.newMessagesCount = res.stats.contacts?.newCount || 0;
          this.cdr.markForCheck();
        }
      },
      error: () => { }
    });
  }

  toggleMobileSidebar() {
    this.mobileSidebarOpen = !this.mobileSidebarOpen;
  }

  logout() {
    this.authService.logout();
  }
}
