import { Component, OnInit } from '@angular/core';
import { AuthService } from 'src/app/services/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-navbar',
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.css']
})
export class NavbarComponent implements OnInit {
  isAuthenticated = false;

  constructor(
    private authService: AuthService,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.authService.isAuthenticated().subscribe(auth => {
      this.isAuthenticated = auth;
    });
  }

  logout(): void {
    this.authService.logout().subscribe(() => {
      this.authService.setAuthenticated(false);
      this.router.navigate(['/recipes']);
    });
  }
}
