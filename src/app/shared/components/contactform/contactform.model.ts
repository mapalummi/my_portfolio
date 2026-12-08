export interface ContactData {
  name: string;
  email: string;
  message: string;
  privacyAccepted: boolean;
  /** Honeypot: stays empty for humans, bots tend to fill it. Checked in sendMail.php. */
  website: string;
}

/** Submission state of the contact form; drives the button label and error message. */
export type SubmitStatus = 'idle' | 'sending' | 'error' | 'rate-limited';
