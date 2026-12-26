// src/app/services/toast.service.ts
import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

export interface ToastMessage {
    type: 'success' | 'error' | 'info';
    message: string;
}

@Injectable({ providedIn: 'root' }) // Important: Singleton
export class ToastService {
    private toastSubject = new Subject<ToastMessage>();

    // Méthodes publiques pour déclencher un toast
    showSuccess(message: string) {
        this.toastSubject.next({ type: 'success', message: message });
    }
    showError(message: string) {
        this.toastSubject.next({ type: 'error', message: message });
    }
    showInfo(message: string) {
        this.toastSubject.next({ type: 'info', message: message });
    }

    // Méthode pour que les composants écoutent
    toast$ = this.toastSubject.asObservable();
}