// src/app/components/toast-container/toast-container.component.ts
import { Component } from '@angular/core';
import { ToastService, ToastMessage } from './services/toast.service';
import { Observable } from 'rxjs';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-toast-container',
  template: `
    <div *ngFor="let toast of toastMessages" 
         [ngClass]="'toast-' + toast.type"
         class="toast-notification">
      {{ toast.message }}
    </div>
  `,
  imports: [CommonModule],
})
export class ToastContainerComponent {
    toastMessages: ToastMessage[] = [];
    
    constructor(private toastService: ToastService) {
        // Écoute les événements du service
        this.toastService.toast$.subscribe(toast => {
            this.toastMessages.push(toast);
            setTimeout(() => {
                this.removeToast(toast);
            }, 3000);
        });
    }

    removeToast(toast: ToastMessage) {
        const index = this.toastMessages.findIndex(t => t === toast);
        if (index !== -1) {
            this.toastMessages.splice(index, 1);
        }
    }
}