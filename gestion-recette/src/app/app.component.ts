import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent implements OnInit {
  title = 'Gestion de Recette';
  backendConnected = false;

  constructor(private http: HttpClient) { }

  ngOnInit(): void {
    this.checkBackendConnection();
    // Check every 10 seconds
    setInterval(() => this.checkBackendConnection(), 10000);
  }

  private checkBackendConnection(): void {
    // Use the correct endpoint
    this.http.get('/api/recettes', { responseType: 'text' }).subscribe(
      () => {
        this.backendConnected = true;
        console.log('✓ Backend connection established');
      },
      (error) => {
        this.backendConnected = false;
        console.warn('✗ Backend connection failed');
      }
    );
  }
}
