import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface DocumentItem {
  id: string;
  filename: string;
  status: string;
  created_at: string;
  chunk_count: number;
}

export interface SourceChunk {
  document_id: string;
  filename: string;
  chunk_index: number;
  distance: number;
  excerpt: string;
}

export interface ChatQueryResponse {
  answer: string;
  grounded: boolean;
  sources: SourceChunk[];
}

@Injectable({ providedIn: 'root' })
export class RagApiService {
  private http = inject(HttpClient);
  private readonly apiUrl = 'http://localhost:8001';

  listDocuments(): Observable<DocumentItem[]> {
    return this.http.get<DocumentItem[]>(`${this.apiUrl}/documents`);
  }

  uploadDocument(file: File): Observable<{ document_id: string; chunks_created: number }> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<{ document_id: string; chunks_created: number }>(
      `${this.apiUrl}/documents/upload`,
      formData
    );
  }

  askQuestion(question: string, topK = 4, maxDistance = 0.75): Observable<ChatQueryResponse> {
    return this.http.post<ChatQueryResponse>(`${this.apiUrl}/chat/query`, {
      question,
      top_k: topK,
      max_distance: maxDistance,
    });
  }
}