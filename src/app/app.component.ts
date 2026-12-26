import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { RagApiService, DocumentItem, ChatQueryResponse, SourceChunk } from './services/rag-api.service';
import { HttpClientModule } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Observable, catchError, tap, of } from 'rxjs';
import { finalize } from 'rxjs/operators';
import { ChangeDetectionStrategy } from '@angular/core';
import { ToastService } from './services/toast.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule, HttpClientModule],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css'],
  changeDetection: ChangeDetectionStrategy.Eager // ChangeDetectionStrategy.OnPush
})
export class AppComponent implements OnInit {
  // État de fichier en cours d'upload
  fileToUpload: File | null = null;
  isLoading: boolean = false;
  toast: string | null = null;

  // Documents indexés (Colonne Gauche)
  documents: DocumentItem[] = [];
  documentsLoading = false;
  documentsError: string | null = null;

  // Q&A (Colonne Droite)
  questionInput: string = '';
  chatLoading: boolean = false;
  chatError: string | null = null;
  answer: string = '';
  sources: SourceChunk[] = [];
  isSourcesExpanded: boolean = false;

  private ragApiService: RagApiService;
  private toastService: ToastService;

  constructor(private cdr: ChangeDetectorRef) {
    // Assurez-vous que le service est injecté correctement
    this.ragApiService = new RagApiService();
    this.toastService = new ToastService();
  }

  ngOnInit(): void {
    this.loadDocuments();
  }

  loadDocuments(): void {
    this.documentsLoading = true;
    this.documentsError = null;
    this.ragApiService.listDocuments().pipe(
      catchError(err => {
        this.documentsError = 'Erreur lors du chargement des documents.';
        console.error(err);
        return of([]);
      }),
      finalize(() => {
        this.documentsLoading = false;
        this.cdr.detectChanges();
      })
    ).subscribe(docs => {
      this.documents = docs;
    });
  }

  async askQuestion(): Promise<void> {
    if (!this.questionInput.trim()) return;

    this.chatLoading = true;
    this.chatError = null;
    this.answer = '';
    this.sources = [];
    this.isSourcesExpanded = false;

    this.ragApiService.askQuestion(this.questionInput).pipe(
      catchError(err => {
        this.chatError = 'Erreur lors de la requête Q&A.';
        console.error(err);
        return of({ answer: '', grounded: false, sources: [] } as ChatQueryResponse);
      }),
      finalize(() => {
        this.chatLoading = false;
        this.cdr.detectChanges();
      })
    ).subscribe(response => {
      this.answer = response.answer;
      this.sources = response.sources;
    });
  }

  handleFileUpload(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.fileToUpload = target.files ? target.files[0] : null;

    if (!this.fileToUpload) {
      this.toast = 'Aucun fichier sélectionné.';
      this.cdr.detectChanges();
      return;
    }
    if (this.fileToUpload.size > 10 * 1024 * 1024) {
      this.toast = 'Le fichier est trop volumineux (max 10 Mo.';
      this.cdr.detectChanges();
      return;
    }

    this.documentsLoading = true;
    this.documentsError = null;
    this.cdr.detectChanges();

    this.ragApiService.uploadDocument(this.fileToUpload).pipe(
      catchError(err => {
        if (err.status && err.status >= 400) {
          let message = 'Erreur lors de l\'upload des documents.';
          let detail = '';

          // Attempt to parse the error body to find 'detail'
          if (err.error && typeof err.error === 'object' && 'detail' in err.error) {
            detail = (err.error as { detail: string }).detail;
            message = detail; // Use the specific detail message
          } else {
            message = 'Erreur lors de l\'upload des documents.';
          }

          this.documentsError = message;
          this.toastService.showError(message);
        } else {
          this.documentsError = 'Erreur lors de l\'upload des documents.';
          this.toastService.showError('Erreur inconnue lors de l\'upload.');
        }
        console.error(err);
        this.cdr.detectChanges();
        return of({ document_id: 'N/A', chunks_created: 0 } as { document_id: string; chunks_created: number });
      }),
      finalize(() => {
        this.documentsLoading = false;
        this.fileToUpload = null; // Réinitialiser le champ
        this.cdr.detectChanges();
        // Recharger la liste des documents après un upload réussi
        this.loadDocuments();
      })
    ).subscribe();
  }
}