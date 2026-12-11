import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { SolutionProject, SolutionSection, SolutionPublication } from '../../core/models';
import { environment } from '../../../environments/environment';

const MAX_IMAGE_BYTES = 1024 * 1024;
const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

/** The website that serves paths such as /baby.jpg; the admin portal has its own origin */
const SITE_ORIGIN = environment.apiUrl.replace(/\/api\/?$/, '');

@Component({
  selector: 'app-solutions-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="solutions-page">
      <!-- Header -->
      <div class="page-header">
        <div>
          <h1 class="page-title">Healthcare Solutions & Innovation</h1>
          <p class="page-subtitle">Manage research programs, municipal pilot models, and innovation pipelines</p>
        </div>
        <div style="display: flex; gap: 0.75rem; align-items: center; flex-wrap: wrap;">
          <button class="btn btn-secondary" (click)="openCategoryModal()">
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" strokeWidth="2" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
            </svg>
            <span>Manage Categories</span>
          </button>
          <button class="btn btn-primary" (click)="openCreateModal()">
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
            </svg>
            <span>New Solution Project</span>
          </button>
        </div>
      </div>

      <!-- Toast Banner -->
      <div *ngIf="toastMessage" class="toast-banner" [ngClass]="toastType">
        <span>{{ toastMessage }}</span>
        <button class="toast-close" (click)="toastMessage = ''">&times;</button>
      </div>

      <!-- Filter Bar -->
      <div class="card filter-bar">
        <div class="stage-pills">
          <button
            *ngFor="let stage of stages"
            type="button"
            class="stage-pill"
            [class.active]="selectedStage === stage.value"
            (click)="setStage(stage.value)"
          >
            {{ stage.label }}
          </button>
        </div>
      </div>

      <!-- Project Cards Grid -->
      <div class="projects-grid">
        <div *ngFor="let p of solutions" class="card project-card">
          <div class="project-header">
            <span class="badge" [ngClass]="getStageBadgeClass(p.stage_id)">
              {{ getStageLabel(p.stage_id) | uppercase }}
            </span>
            <span *ngIf="p.badge" class="sub-badge">{{ p.badge }}</span>

            <div class="card-actions">
              <button class="icon-btn edit" (click)="openEditModal(p)" title="Edit project">
                <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
              </button>
              <button class="icon-btn delete" (click)="confirmDelete(p)" title="Delete project">
                <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </div>
          </div>

          <div class="project-body">
            <h3 class="project-title">{{ p.title }}</h3>
            <p *ngIf="p.subtitle" class="project-subtitle">{{ p.subtitle }}</p>
            <p class="project-desc">{{ p.description || p.sections_json?.[0]?.body }}</p>
          </div>

          <div class="project-footer">
            <span class="pub-count">
              <svg class="w-4 h-4 text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <span>{{ (p.publications_json?.length || 0) }} Publications Attached</span>
            </span>
          </div>
        </div>

        <div *ngIf="!loading && !solutions.length" class="empty-state card">
          <p>No projects found under the selected category</p>
        </div>
      </div>

      <!-- Add / Edit Solution Modal -->
      <div *ngIf="isModalOpen" class="modal-backdrop" (click)="closeModal()">
        <div class="modal-content" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h3>{{ editingId ? 'Edit Solution Project' : 'New Solution Project' }}</h3>
            <button class="close-btn" (click)="closeModal()">&times;</button>
          </div>

          <form (ngSubmit)="saveSolution()">
            <div class="modal-body">
              <div class="form-group">
                <label class="form-label">Project Title *</label>
                <input
                  type="text"
                  class="form-input"
                  name="title"
                  [(ngModel)]="formData.title"
                  required
                  placeholder="e.g. Strengthening community health system through longitudinal care"
                />
              </div>

              <div class="grid-2">
                <div class="form-group">
                  <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.35rem;">
                    <label class="form-label" style="margin: 0;">Stage Category *</label>
                    <button type="button" (click)="toggleInlineCategory()" style="background: none; border: none; color: var(--primary-pink); font-size: 0.75rem; font-weight: 600; cursor: pointer;">
                      {{ showInlineCat ? 'Cancel' : '+ New Category' }}
                    </button>
                  </div>

                  <div *ngIf="showInlineCat" style="display: flex; gap: 0.5rem; margin-bottom: 0.5rem;">
                    <input
                      type="text"
                      class="form-input"
                      style="font-size: 0.8125rem;"
                      [(ngModel)]="inlineCatName"
                      name="inlineCatName"
                      placeholder="Category name (e.g. Scaling Up)..."
                    />
                    <button type="button" class="btn btn-sm btn-primary" (click)="createInlineCategory()" [disabled]="creatingCat">
                      Add
                    </button>
                  </div>

                  <select class="form-select" name="stage_id" [(ngModel)]="formData.stage_id" required>
                    <option *ngFor="let cat of dynamicCategories" [value]="cat.slug">{{ cat.name }}</option>
                  </select>
                </div>

                <div class="form-group">
                  <label class="form-label">Badge Tag</label>
                  <input
                    type="text"
                    class="form-input"
                    name="badge"
                    [(ngModel)]="formData.badge"
                    placeholder="e.g. National Pilot or Clinical Model"
                  />
                </div>
              </div>

              <!-- The public Test page groups projects into two tabs -->
              <div class="form-group" *ngIf="isTestStage(formData.stage_id)">
                <label class="form-label">Test page tab</label>
                <select class="form-select" name="sub_section_id" [(ngModel)]="formData.sub_section_id">
                  <option value="">Not set (shown in the first tab)</option>
                  <option *ngFor="let t of testSubSections" [value]="t.id">{{ t.label }}</option>
                </select>
              </div>

              <div class="form-group">
                <label class="form-label">Subtitle / Focus</label>
                <input
                  type="text"
                  class="form-input"
                  name="subtitle"
                  [(ngModel)]="formData.subtitle"
                  placeholder="Brief headline or thematic summary..."
                />
              </div>

              <p class="form-hint">
                Each section appears on the website under its heading. Leave a section empty to hide it.
                Start a line with "- " for a bullet or "1. " for a numbered list, wrap words in **two asterisks**
                to make them bold, and leave a blank line between paragraphs.
              </p>

              <div class="section-box" *ngFor="let section of sections; let i = index">
                <div class="row">
                  <input
                    type="text"
                    class="form-input heading-input"
                    [name]="'section_heading_' + i"
                    [(ngModel)]="section.heading"
                    placeholder="Section heading"
                  />
                  <button type="button" class="btn btn-sm btn-secondary" (click)="sections.splice(i, 1)">Remove</button>
                </div>
                <textarea
                  class="form-textarea"
                  rows="4"
                  [name]="'section_body_' + i"
                  [(ngModel)]="section.body"
                  [attr.aria-label]="section.heading"
                ></textarea>
              </div>
              <button type="button" class="btn btn-sm btn-secondary add-btn" (click)="sections.push({ heading: '', body: '' })">
                + Add section
              </button>

              <div class="form-group" *ngIf="formData.description">
                <label class="form-label">Short overview (shown only while all sections above are empty)</label>
                <textarea class="form-textarea" rows="4" name="description" [(ngModel)]="formData.description"></textarea>
              </div>

              <!-- Pipeline projects use a fixed donate banner instead of these buttons -->
              <div class="grid-2" *ngIf="formData.stage_id !== 'pipeline'">
                <div class="form-group">
                  <label class="form-label">Button text</label>
                  <input type="text" class="form-input" name="link_text" [(ngModel)]="formData.link_text" placeholder="e.g. Fund this to adapt" />
                </div>
                <div class="form-group">
                  <label class="form-label">Button link</label>
                  <input type="text" class="form-input" name="link_url" [(ngModel)]="formData.link_url" placeholder="/donate" />
                </div>
              </div>

              <div class="form-group">
                <label class="form-label">Learn More links</label>
                <div class="row pub-row" *ngFor="let pub of publications; let i = index">
                  <input type="text" class="form-input" [name]="'pub_title_' + i" [(ngModel)]="pub.title" placeholder="Publication title" />
                  <input type="text" class="form-input" [name]="'pub_link_' + i" [(ngModel)]="pub.link" placeholder="https://..." />
                  <button type="button" class="btn btn-sm btn-secondary" (click)="publications.splice(i, 1)">Remove</button>
                </div>
                <button type="button" class="btn btn-sm btn-secondary add-btn" (click)="publications.push({ title: '', link: '' })">
                  + Add link
                </button>
              </div>

              <div class="form-group">
                <label class="form-label">Display order (lower numbers appear first)</label>
                <input type="number" class="form-input" name="sort_order" [(ngModel)]="formData.sort_order" placeholder="Added last if left empty" />
              </div>

              <div class="form-group">
                <label class="form-label">Cover Image</label>
                <div class="image-row">
                  <div class="image-preview">
                    <img
                      *ngIf="formData.image_url && !previewFailed"
                      [src]="imageSrc(formData.image_url)"
                      alt="Cover image preview"
                      (error)="previewFailed = true"
                    />
                    <span *ngIf="!formData.image_url || previewFailed">No image</span>
                  </div>
                  <div class="image-fields">
                    <input
                      type="text"
                      class="form-input"
                      name="image_url"
                      aria-label="Cover image URL"
                      [(ngModel)]="formData.image_url"
                      (ngModelChange)="onImageChange()"
                      placeholder="/baby.jpg or https://..."
                    />
                    <div class="image-actions">
                      <label class="btn btn-sm btn-secondary">
                        <span *ngIf="!uploadingImage">Upload from device</span>
                        <span *ngIf="uploadingImage">Uploading...</span>
                        <input
                          type="file"
                          class="file-input"
                          [accept]="imageTypes"
                          [disabled]="uploadingImage"
                          (change)="onImageSelected($event)"
                        />
                      </label>
                      <span class="image-hint">JPG, PNG, WEBP or GIF, under 1 MB</span>
                    </div>
                  </div>
                </div>
                <p *ngIf="imageError || previewFailed" class="image-error" role="alert">
                  {{ imageError || 'This link does not load a picture.' }}
                </p>
              </div>
            </div>

            <div class="modal-footer">
              <button type="button" class="btn btn-secondary" (click)="closeModal()">Cancel</button>
              <button type="submit" class="btn btn-primary" [disabled]="saving || uploadingImage">
                <span *ngIf="saving" class="spinner"></span>
                <span *ngIf="!saving">{{ editingId ? 'Save Changes' : 'Create Project' }}</span>
              </button>
            </div>
          </form>
        </div>
      </div>

      <!-- Category Management Modal -->
      <div *ngIf="isCategoryModalOpen" class="modal-backdrop" (click)="closeCategoryModal()">
        <div class="modal-content" (click)="$event.stopPropagation()" style="max-width: 580px;">
          <div class="modal-header">
            <h3>Manage Solution Categories & Stages</h3>
            <button class="close-btn" (click)="closeCategoryModal()">&times;</button>
          </div>

          <div class="modal-body">
            <!-- Add / Edit Category Box -->
            <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 1rem; margin-bottom: 1.25rem;">
              <h4 style="font-size: 0.875rem; font-weight: 700; color: #1e293b; margin-bottom: 0.75rem;">
                {{ editingCatId ? 'Edit Category' : 'Create New Category' }}
              </h4>
              <div style="display: flex; flex-direction: column; gap: 0.75rem;">
                <div>
                  <label class="form-label" style="font-size: 0.75rem;">Category Display Name *</label>
                  <input
                    type="text"
                    class="form-input"
                    [(ngModel)]="categoryInput.name"
                    placeholder="e.g. Scaling Up, Proof of Concept"
                  />
                </div>
                <div>
                  <label class="form-label" style="font-size: 0.75rem;">Description</label>
                  <input
                    type="text"
                    class="form-input"
                    [(ngModel)]="categoryInput.description"
                    placeholder="Brief description of this stage..."
                  />
                </div>
                <div style="display: flex; gap: 0.5rem; justify-content: flex-end; margin-top: 0.25rem;">
                  <button *ngIf="editingCatId" type="button" class="btn btn-sm btn-secondary" (click)="cancelEditCategory()">
                    Cancel
                  </button>
                  <button type="button" class="btn btn-sm btn-primary" (click)="saveCategory()" [disabled]="savingCat">
                    <span *ngIf="savingCat" class="spinner"></span>
                    <span>{{ editingCatId ? 'Save Changes' : 'Create Category' }}</span>
                  </button>
                </div>
              </div>
            </div>

            <!-- Existing Categories List -->
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
              <h4 style="font-size: 0.875rem; font-weight: 700; color: #1e293b; margin: 0;">
                All Categories ({{ dynamicCategories.length }})
              </h4>
              <span class="text-xs text-muted">Active Stages</span>
            </div>

            <div style="display: flex; flex-direction: column; gap: 0.5rem; max-height: 250px; overflow-y: auto;">
              <div
                *ngFor="let cat of dynamicCategories"
                style="display: flex; justify-content: space-between; align-items: center; padding: 0.625rem 0.875rem; background: white; border: 1px solid #e2e8f0; border-radius: 6px;"
              >
                <div>
                  <strong style="font-size: 0.875rem; color: #0f172a;">{{ cat.name }}</strong>
                  <span style="font-size: 0.75rem; color: #94a3b8; margin-left: 0.5rem;">({{ cat.slug }})</span>
                  <p *ngIf="cat.description" style="font-size: 0.75rem; color: #64748b; margin: 0.15rem 0 0 0;">{{ cat.description }}</p>
                </div>
                <div style="display: flex; gap: 0.35rem;">
                  <button class="icon-btn edit" (click)="startEditCategory(cat)" title="Edit Category">
                    <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                  </button>
                  <button class="icon-btn delete" (click)="deleteCategory(cat)" title="Delete Category">
                    <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" (click)="closeCategoryModal()">Done</button>
          </div>
        </div>
      </div>

      <!-- Delete Modal -->
      <div *ngIf="itemToDelete" class="modal-backdrop" (click)="itemToDelete = null">
        <div class="modal-content sm-modal" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h3>Confirm Delete</h3>
            <button class="close-btn" (click)="itemToDelete = null">&times;</button>
          </div>
          <div class="modal-body">
            <p>Are you sure you want to delete <strong>"{{ itemToDelete.title }}"</strong>?</p>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" (click)="itemToDelete = null">Cancel</button>
            <button type="button" class="btn btn-danger" (click)="deleteConfirmed()">Delete</button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .solutions-page { display: flex; flex-direction: column; gap: 1.5rem; }
    .page-header { display: flex; align-items: center; justify-content: space-between; gap: 1rem; flex-wrap: wrap; }
    .page-title { font-size: 1.75rem; font-weight: 700; color: var(--text-main); }
    .page-subtitle { color: var(--text-muted); font-size: 0.875rem; margin-top: 0.25rem; }

    /* Fixed above the modal backdrop, so form errors are visible while a modal is open */
    .toast-banner { position: fixed; top: 1rem; left: 50%; transform: translateX(-50%); z-index: 1100; width: max-content; max-width: calc(100% - 2rem); box-shadow: var(--shadow-lg); gap: 1rem; padding: 0.75rem 1.25rem; border-radius: var(--radius-md); display: flex; align-items: center; justify-content: space-between; font-size: 0.875rem; font-weight: 500; }
    .toast-banner.success { background: #ecfdf5; color: #065f46; border: 1px solid #a7f3d0; }
    .toast-banner.error { background: #fef2f2; color: #991b1b; border: 1px solid #fecaca; }
    .toast-close { background: none; border: none; font-size: 1.25rem; cursor: pointer; color: inherit; }

    .filter-bar { padding: 1rem 1.25rem; }
    .stage-pills { display: flex; gap: 0.5rem; flex-wrap: wrap; }
    .stage-pill { background: #f1f5f9; border: 1px solid #e2e8f0; padding: 0.35rem 0.875rem; border-radius: 9999px; font-size: 0.8125rem; font-weight: 600; color: #475569; cursor: pointer; transition: all 0.15s; }
    .stage-pill:hover { background: #e2e8f0; }
    .stage-pill.active { background: var(--text-main); border-color: var(--text-main); color: white; }

    .projects-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(340px, 100%), 1fr)); gap: 1.25rem; }
    .project-card { padding: 1.5rem; display: flex; flex-direction: column; justify-content: space-between; gap: 1rem; }

    .project-header { display: flex; align-items: center; gap: 0.5rem; }
    .sub-badge { font-size: 0.6875rem; background: #f8fafc; border: 1px solid #e2e8f0; padding: 0.15rem 0.5rem; border-radius: 4px; color: #64748b; }
    .card-actions { margin-left: auto; display: flex; align-items: center; gap: 0.25rem; }

    .project-body { display: flex; flex-direction: column; gap: 0.5rem; flex: 1; }
    .project-title { font-size: 1.0625rem; font-weight: 700; color: var(--text-main); line-height: 1.35; }
    .project-subtitle { font-size: 0.8125rem; color: var(--secondary-blue); font-weight: 600; }
    .project-desc { font-size: 0.8125rem; color: var(--text-muted); line-height: 1.5; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }

    .project-footer { border-top: 1px solid var(--surface-border-subtle); padding-top: 0.75rem; margin-top: auto; }
    .pub-count { display: flex; align-items: center; gap: 0.375rem; font-size: 0.75rem; color: var(--text-muted); }

    .icon-btn { width: 30px; height: 30px; border-radius: var(--radius-sm); border: 1px solid var(--surface-border); background: white; color: var(--text-muted); display: flex; align-items: center; justify-content: center; cursor: pointer; transition: all 0.15s; }
    .icon-btn.edit:hover { background: #eff6ff; color: #2563eb; }
    .icon-btn.delete:hover { background: #fef2f2; color: #dc2626; }

    /* Header and footer stay put; only the body scrolls */
    .modal-content { overflow: hidden; }
    .modal-content form { display: flex; flex-direction: column; min-height: 0; }
    .modal-header { display: flex; align-items: center; justify-content: space-between; gap: 1rem; padding: 1.25rem 1.5rem; border-bottom: 1px solid var(--surface-border); }
    .modal-header h3 { font-size: 1.125rem; font-weight: 700; color: var(--text-main); }
    .close-btn { background: none; border: none; font-size: 1.5rem; line-height: 1; color: var(--text-muted); cursor: pointer; }
    .modal-body { padding: 1.5rem; min-height: 0; overflow-y: auto; }
    .modal-footer { display: flex; justify-content: flex-end; flex-shrink: 0; gap: 0.75rem; padding: 1rem 1.5rem; border-top: 1px solid var(--surface-border); background: #f8fafc; }
    .sm-modal { max-width: 440px; }

    .grid-2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: 1rem; }

    .form-textarea { resize: vertical; }
    .form-hint { font-size: 0.75rem; color: var(--text-muted); line-height: 1.5; margin-bottom: 0.75rem; }
    .section-box { display: flex; flex-direction: column; gap: 0.5rem; margin-bottom: 0.875rem; }
    .row { display: flex; gap: 0.5rem; align-items: center; margin-bottom: 0.25rem; }
    .image-row { display: flex; align-items: flex-start; gap: 1rem; }
    .image-preview { width: 128px; aspect-ratio: 16 / 9; flex-shrink: 0; display: flex; align-items: center; justify-content: center; overflow: hidden; border: 1px solid var(--surface-border); border-radius: var(--radius-sm); background: #f8fafc; font-size: 0.75rem; color: var(--text-subtle); }
    .image-preview img { width: 100%; height: 100%; object-fit: cover; }
    .image-fields { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 0.5rem; }
    .image-actions { display: flex; align-items: center; gap: 0.75rem; flex-wrap: wrap; }
    .image-actions .btn:focus-within { outline: 2px solid var(--secondary-blue); outline-offset: 2px; }
    /* Hidden from view but still reachable by keyboard; the label is the visible button */
    .file-input { position: absolute; width: 1px; height: 1px; opacity: 0; }
    .image-hint { font-size: 0.75rem; color: var(--text-muted); }
    .image-error { font-size: 0.75rem; color: #991b1b; }

    .row .form-input { flex: 1; min-width: 0; }
    .heading-input { font-weight: 700; }
    .add-btn { align-self: flex-start; margin-bottom: 1rem; }

    @media (max-width: 600px) {
      .grid-2 { grid-template-columns: minmax(0, 1fr); }
      .modal-header, .modal-body, .modal-footer { padding-left: 1rem; padding-right: 1rem; }
      .image-row { flex-direction: column; align-items: stretch; }
      .image-preview { width: 100%; }
      /* A link's title and address each get their own line */
      .pub-row { flex-wrap: wrap; margin-bottom: 0.875rem; }
      .pub-row .form-input { flex-basis: 100%; }
      .pub-row .btn { margin-left: auto; }
    }

    .spinner { width: 1rem; height: 1rem; border: 2px solid rgba(255, 255, 255, 0.4); border-top-color: white; border-radius: 50%; animation: spin 0.8s linear infinite; display: inline-block; }
    @keyframes spin { to { transform: rotate(360deg); } }
  `]
})
export class SolutionsListComponent implements OnInit {
  solutions: SolutionProject[] = [];
  dynamicCategories: { id: number; slug: string; name: string; description?: string }[] = [];
  stages = [
    { label: 'All Stages', value: 'all' },
    { label: 'Scale', value: 'scale' },
    { label: 'Test', value: 'test' },
    { label: 'Innovate', value: 'innovate' },
    { label: 'Pipeline', value: 'pipeline' },
  ];
  selectedStage = 'all';
  /** Tab ids on the public /solutions/test page (components/SolutionStageTemplate + app/solutions/test/page.tsx) */
  readonly testSubSections = [
    { id: 'tested-and-ready-for-scale', label: 'Evidence built, ready for adoption' },
    { id: 'designed-to-test', label: 'Designed to test' },
  ];
  loading = false;
  saving = false;

  // Category Manager State
  isCategoryModalOpen = false;
  showInlineCat = false;
  inlineCatName = '';
  creatingCat = false;
  savingCat = false;
  editingCatId: number | null = null;
  categoryInput = { name: '', description: '' };

  toastMessage = '';
  toastType: 'success' | 'error' = 'success';

  isModalOpen = false;
  editingId: number | null = null;
  formData: Partial<SolutionProject> = {
    title: '',
    stage_id: 'scale',
    subtitle: '',
    badge: '',
    description: '',
    image_url: '/baby.jpg'
  };

  itemToDelete: SolutionProject | null = null;

  // Cover image field state
  readonly imageTypes = IMAGE_TYPES.join(',');
  uploadingImage = false;
  imageError = '';
  previewFailed = false;

  /** The four subsections every project starts with */
  private readonly defaultHeadings = ['Problem', 'Our Solution', 'Impact', 'What’s Next'];
  sections: SolutionSection[] = [];
  publications: SolutionPublication[] = [];

  constructor(private apiService: ApiService, private cdr: ChangeDetectorRef) {}

  ngOnInit() {
    this.loadCategories();
    this.loadSolutions();
  }

  loadCategories() {
    this.apiService.getSolutionCategories().subscribe({
      next: (res) => {
        if (res.success && Array.isArray(res.categories)) {
          this.dynamicCategories = res.categories;
          this.stages = [
            { label: 'All Stages', value: 'all' },
            ...res.categories.map(c => ({ label: c.name, value: c.slug }))
          ];
          if (this.dynamicCategories.length > 0 && !this.formData.stage_id) {
            this.formData.stage_id = this.dynamicCategories[0].slug;
          }
          this.cdr.markForCheck();
        }
      },
      error: () => {}
    });
  }

  loadSolutions() {
    this.loading = true;
    this.cdr.markForCheck();
    this.apiService.getSolutions(this.selectedStage).subscribe({
      next: (res) => {
        this.loading = false;
        if (res.success) {
          this.solutions = res.solutions || [];
        }
        this.cdr.markForCheck();
      },
      error: () => {
        this.loading = false;
        this.showToast('Failed to load solutions projects', 'error');
        this.cdr.markForCheck();
      }
    });
  }

  setStage(stage: string) {
    this.selectedStage = stage;
    this.loadSolutions();
  }

  getStageLabel(stageId?: string): string {
    if (!stageId) return 'General';
    const found = this.dynamicCategories.find(c => c.slug.toLowerCase() === stageId.toLowerCase());
    if (found) return found.name;
    return stageId.charAt(0).toUpperCase() + stageId.slice(1);
  }

  getStageBadgeClass(stageId?: string): string {
    if (!stageId) return 'badge-secondary';
    const lower = stageId.toLowerCase();
    if (lower === 'scale') return 'badge-purple';
    if (lower === 'test') return 'badge-blue';
    if (lower === 'innovate') return 'badge-pink';
    if (lower === 'pipeline') return 'badge-warning';

    const classes = ['badge-purple', 'badge-blue', 'badge-pink', 'badge-warning', 'badge-success'];
    let hash = 0;
    for (let i = 0; i < lower.length; i++) hash = lower.charCodeAt(i) + ((hash << 5) - hash);
    return classes[Math.abs(hash) % classes.length];
  }

  openCategoryModal() {
    this.isCategoryModalOpen = true;
    this.cancelEditCategory();
  }

  closeCategoryModal() {
    this.isCategoryModalOpen = false;
    this.cancelEditCategory();
  }

  toggleInlineCategory() {
    this.showInlineCat = !this.showInlineCat;
    this.inlineCatName = '';
  }

  createInlineCategory() {
    const trimmed = this.inlineCatName.trim();
    if (!trimmed) {
      this.showToast('Please enter category name', 'error');
      return;
    }

    this.creatingCat = true;
    this.apiService.createSolutionCategory(trimmed).subscribe({
      next: (res) => {
        this.creatingCat = false;
        if (res.success && res.category) {
          this.showToast(`Category "${trimmed}" added!`, 'success');
          this.formData.stage_id = res.category.slug;
          this.showInlineCat = false;
          this.inlineCatName = '';
          this.loadCategories();
        }
        this.cdr.markForCheck();
      },
      error: (err) => {
        this.creatingCat = false;
        this.showToast(err.error?.error || 'Failed to create category', 'error');
        this.cdr.markForCheck();
      }
    });
  }

  startEditCategory(cat: { id: number; slug: string; name: string; description?: string }) {
    this.editingCatId = cat.id;
    this.categoryInput = {
      name: cat.name,
      description: cat.description || ''
    };
  }

  cancelEditCategory() {
    this.editingCatId = null;
    this.categoryInput = { name: '', description: '' };
  }

  saveCategory() {
    const trimmed = this.categoryInput.name.trim();
    if (!trimmed) {
      this.showToast('Category name is required', 'error');
      return;
    }

    this.savingCat = true;
    if (this.editingCatId) {
      this.apiService.updateSolutionCategory(this.editingCatId, trimmed, undefined, this.categoryInput.description.trim()).subscribe({
        next: (res) => {
          this.savingCat = false;
          if (res.success) {
            this.showToast('Category updated successfully', 'success');
            this.cancelEditCategory();
            this.loadCategories();
            this.loadSolutions();
          }
          this.cdr.markForCheck();
        },
        error: (err) => {
          this.savingCat = false;
          this.showToast(err.error?.error || 'Failed to update category', 'error');
          this.cdr.markForCheck();
        }
      });
    } else {
      this.apiService.createSolutionCategory(trimmed, undefined, this.categoryInput.description.trim()).subscribe({
        next: (res) => {
          this.savingCat = false;
          if (res.success) {
            this.showToast(`Category "${trimmed}" created successfully`, 'success');
            this.cancelEditCategory();
            this.loadCategories();
          }
          this.cdr.markForCheck();
        },
        error: (err) => {
          this.savingCat = false;
          this.showToast(err.error?.error || 'Failed to create category', 'error');
          this.cdr.markForCheck();
        }
      });
    }
  }

  deleteCategory(cat: { id: number; slug: string; name: string }) {
    if (!confirm(`Are you sure you want to delete category "${cat.name}"?`)) return;

    this.apiService.deleteSolutionCategory(cat.id).subscribe({
      next: (res) => {
        if (res.success) {
          this.showToast(res.message, 'success');
          this.loadCategories();
          this.loadSolutions();
        }
        this.cdr.markForCheck();
      },
      error: (err) => {
        this.showToast(err.error?.error || 'Failed to delete category', 'error');
        this.cdr.markForCheck();
      }
    });
  }

  openCreateModal() {
    this.editingId = null;
    this.formData = {
      title: '',
      stage_id: this.dynamicCategories.length > 0 ? this.dynamicCategories[0].slug : 'scale',
      subtitle: '',
      badge: 'National Pilot',
      description: '',
      image_url: '/baby.jpg',
      sub_section_id: '',
      link_text: '',
      link_url: '/donate'
    };
    this.sections = this.defaultHeadings.map(heading => ({ heading, body: '' }));
    this.publications = [];
    this.resetImageState();
    this.isModalOpen = true;
  }

  openEditModal(p: SolutionProject) {
    this.editingId = p.id;
    this.formData = { ...p, sub_section_id: p.sub_section_id || '' };
    // Copies, so that Cancel leaves the loaded project untouched
    this.sections = p.sections_json?.length
      ? p.sections_json.map(section => ({ ...section }))
      : this.defaultHeadings.map(heading => ({ heading, body: '' }));
    this.publications = (p.publications_json || []).map(pub => ({ ...pub }));
    this.resetImageState();
    this.isModalOpen = true;
  }

  imageSrc(image?: string): string {
    const value = image?.trim() ?? '';
    if (!value || /^(https?:|data:|\/\/)/i.test(value)) return value;
    return `${SITE_ORIGIN}/${value.replace(/^\//, '')}`;
  }

  onImageChange() {
    this.previewFailed = false;
    this.imageError = '';
  }

  onImageSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = ''; // so the same file can be picked again
    if (!file) return;

    this.imageError = '';
    if (!IMAGE_TYPES.includes(file.type)) {
      this.imageError = 'Choose a JPG, PNG, WEBP or GIF image.';
      return;
    }
    if (file.size >= MAX_IMAGE_BYTES) {
      const sizeInMb = (file.size / MAX_IMAGE_BYTES).toFixed(2);
      this.imageError = `This image is ${sizeInMb} MB. Choose one under 1 MB.`;
      return;
    }

    // The modal may be closed or reopened for another project before the upload finishes
    const form = this.formData;
    this.uploadingImage = true;
    this.apiService.uploadImage(file).subscribe({
      next: (res) => {
        if (this.formData !== form) return;
        this.uploadingImage = false;
        this.onImageChange();
        form.image_url = res.url;
        this.cdr.markForCheck();
      },
      error: (err) => {
        if (this.formData !== form) return;
        this.uploadingImage = false;
        this.imageError = err.error?.error || 'Image upload failed';
        this.cdr.markForCheck();
      }
    });
  }

  private resetImageState() {
    this.uploadingImage = false;
    this.imageError = '';
    this.previewFailed = false;
  }

  isTestStage(stageId?: string): boolean {
    return (stageId || '').trim().toLowerCase() === 'test';
  }

  closeModal() {
    this.isModalOpen = false;
    this.editingId = null;
  }

  saveSolution() {
    // Pressing Enter submits even while the button is disabled for an upload
    if (this.uploadingImage) return;

    const sections = this.sections.filter(section => section.body.trim());
    if (!this.formData.title || !this.formData.stage_id || (!sections.length && !this.formData.description)) {
      this.showToast('Title, stage, and at least one section are required', 'error');
      return;
    }
    if (this.publications.some(pub => !pub.title.trim() !== !pub.link.trim())) {
      this.showToast('Each Learn More entry needs both a title and a link', 'error');
      return;
    }

    // Sub-sections only apply to the Test page; clear them for other stages ('' clears on update)
    const tab = this.isTestStage(this.formData.stage_id)
      ? this.testSubSections.find(t => t.id === this.formData.sub_section_id)
      : undefined;
    this.formData.sub_section_id = tab?.id ?? '';
    this.formData.sub_section_title = tab?.label ?? '';

    this.saving = true;
    const payload = {
      ...this.formData,
      sections,
      publications: this.publications.filter(pub => pub.title.trim())
    };

    if (this.editingId) {
      this.apiService.updateSolution(this.editingId, payload).subscribe({
        next: (res) => {
          this.saving = false;
          if (res.success) {
            this.showToast('Solution project updated successfully', 'success');
            this.closeModal();
            this.loadSolutions();
          }
          this.cdr.markForCheck();
        },
        error: (err) => {
          this.saving = false;
          this.showToast(err.error?.error || 'Failed to update project', 'error');
          this.cdr.markForCheck();
        }
      });
    } else {
      this.apiService.createSolution(payload).subscribe({
        next: (res) => {
          this.saving = false;
          if (res.success) {
            this.showToast('Solution project created successfully', 'success');
            this.closeModal();
            this.loadSolutions();
          }
          this.cdr.markForCheck();
        },
        error: (err) => {
          this.saving = false;
          this.showToast(err.error?.error || 'Failed to create project', 'error');
          this.cdr.markForCheck();
        }
      });
    }
  }

  confirmDelete(p: SolutionProject) {
    this.itemToDelete = p;
  }

  deleteConfirmed() {
    if (!this.itemToDelete) return;
    this.apiService.deleteSolution(this.itemToDelete.id).subscribe({
      next: (res) => {
        if (res.success) {
          this.itemToDelete = null;
          this.showToast('Project deleted successfully', 'success');
          this.loadSolutions();
        }
      },
      error: () => {
        this.showToast('Failed to delete project', 'error');
      }
    });
  }

  showToast(msg: string, type: 'success' | 'error' = 'success') {
    this.toastMessage = msg;
    this.toastType = type;
    setTimeout(() => {
      this.toastMessage = '';
      this.cdr.markForCheck();
    }, 4000);
  }
}
