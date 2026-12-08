import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { RouterModule } from '@angular/router';
import { FormsModule, NgForm } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { MatDialog } from '@angular/material/dialog';
import { ContactSuccessDialogComponent } from '../../../contact-success-dialog/contact-success-dialog.component';
import { ContactData, SubmitStatus } from './contactform.model';

// Relative path: same origin on marcopalummieri.de and www., so no CORS preflight needed
const SEND_MAIL_ENDPOINT = '/sendMail.php';
const HTTP_TOO_MANY_REQUESTS = 429;

@Component({
  selector: 'app-contactform',
  standalone: true,
  imports: [RouterModule, FormsModule, TranslatePipe],
  templateUrl: './contactform.component.html',
  styleUrl: './contactform.component.scss',
})
export class ContactformComponent {
  private readonly http = inject(HttpClient);
  private readonly dialog = inject(MatDialog);

  contactData: ContactData = {
    name: '',
    email: '',
    message: '',
    privacyAccepted: false,
    website: '',
  };

  readonly status = signal<SubmitStatus>('idle');

  onSubmit(ngForm: NgForm): void {
    if (!ngForm.form.valid || this.status() === 'sending') return;

    this.status.set('sending');
    this.http.post(SEND_MAIL_ENDPOINT, this.contactData).subscribe({
      next: () => {
        this.status.set('idle');
        ngForm.resetForm();
        this.openSuccessDialog();
      },
      error: (error: HttpErrorResponse) => {
        this.status.set(
          error.status === HTTP_TOO_MANY_REQUESTS ? 'rate-limited' : 'error',
        );
      },
    });
  }

  private openSuccessDialog(): void {
    this.dialog.open(ContactSuccessDialogComponent, {
      width: '350px',
      panelClass: 'custom-dialog-container',
    });
  }
}
