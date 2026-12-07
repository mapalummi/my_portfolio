import { HttpClient } from '@angular/common/http';
import { Component, inject } from '@angular/core';
import { RouterModule } from '@angular/router';
import { FormsModule, NgForm } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { MatDialog } from '@angular/material/dialog';
import { ContactSuccessDialogComponent } from '../../../contact-success-dialog/contact-success-dialog.component';

/**
 * ContactformComponent provides a contact form for users to send messages.
 * Handles form submission, validation, and displays a success dialog upon completion.
 */
@Component({
  selector: 'app-contactform',
  standalone: true,
  imports: [RouterModule, FormsModule, TranslatePipe],
  templateUrl: './contactform.component.html',
  styleUrl: './contactform.component.scss',
})
export class ContactformComponent {
  /**
   * Creates an instance of ContactformComponent.
   * @param dialog Service for opening dialogs.
   */
  constructor(private dialog: MatDialog) {}

  /** Injected HttpClient for making HTTP requests. */
  http = inject(HttpClient);

  /** Stores the contact form data. */
  contactData = {
    name: '',
    email: '',
    message: '',
    privacyAccepted: false,
    /** Honeypot: stays empty for humans, bots tend to fill it. Checked in sendMail.php. */
    website: '',
  };

  /** If true, disables live mail sending and only shows the success dialog. */
  mailTest = false; // Set to false for live mode!

  /** Configuration for the HTTP POST request to send the contact form data. */
  post = {
    endPoint: 'https://marcopalummieri.de/sendMail.php',
    body: (payload: any) => JSON.stringify(payload),
    options: {
      headers: {
        'Content-Type': 'text/plain',
        responseType: 'text',
      },
    },
  };

  /**
   * Handles the form submission event.
   * Sends the contact data via HTTP POST if not in test mode, otherwise only shows the success dialog.
   * @param ngForm The NgForm instance representing the contact form.
   */
  onSubmit(ngForm: NgForm) {
    if (ngForm.submitted && ngForm.form.valid && !this.mailTest) {
      this.http
        .post(this.post.endPoint, this.post.body(this.contactData))
        .subscribe({
          next: (response) => {
            ngForm.resetForm();
            this.dialog.open(ContactSuccessDialogComponent, {
              width: '350px',
              panelClass: 'custom-dialog-container',
            });
          },
          error: (error) => {
            console.error(error);
          },
          complete: () => console.info('send post complete'),
        });
    } else if (ngForm.submitted && ngForm.form.valid && this.mailTest) {
      ngForm.resetForm();
      this.dialog.open(ContactSuccessDialogComponent, {
        width: '350px',
        panelClass: 'custom-dialog-container',
      });
    }
  }
}
