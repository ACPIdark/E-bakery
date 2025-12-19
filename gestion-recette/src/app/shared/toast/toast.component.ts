import { Component, OnInit } from '@angular/core';
import { ToastService, Toast } from 'src/app/services/toast.service';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-toast',
  templateUrl: './toast.component.html',
  styleUrls: ['./toast.component.css']
})
export class ToastComponent implements OnInit {
  toasts$!: Observable<Toast[]>;

  constructor(private toastService: ToastService) { }

  ngOnInit(): void {
    this.toasts$ = this.toastService.getToasts();
  }

  removeToast(id: string): void {
    this.toastService.removeToast(id);
  }
}
