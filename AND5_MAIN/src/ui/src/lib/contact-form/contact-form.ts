import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';

import { And5Button } from '../button/button';

export type And5ContactFormLabels = {
    name: string;
    email: string;
    message: string;
    send: string;
    sending: string;
    sent: string;
    failed: string;
    nameError: string;
    emailError: string;
    messageError: string;
};

const DEFAULT_LABELS: And5ContactFormLabels = {
    name: 'Name',
    email: 'E-mail',
    message: 'Message',
    send: 'Send message',
    sending: 'Sending…',
    sent: 'Message sent.',
    failed: 'The message was not sent. Check the connection and try again.',
    nameError: 'Enter your name.',
    emailError: 'Enter an e-mail address, for example name@example.com.',
    messageError: 'Enter a message.',
};

type FieldName = 'name' | 'email' | 'message';
type FormStatus = 'edit' | 'sending' | 'sent' | 'failed';

const FIELDS: FieldName[] = ['name', 'email', 'message'];
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SEND_TIMEOUT_MS = 15000;

//--------------------------------------------------------------------
//  And5ContactForm / 2026-12-17 / ANa
//--------------------------------------------------------------------
// Contact form. Sends { name, email, message } as JSON with POST to `endpoint`; any 2xx answer means "sent".
// The address and the texts come from the project. The text of the user stays in the form when sending fails.
@Component({
    selector: 'and5-contact-form',
    imports: [And5Button],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
        @if (status() === 'sent') {
            <p class="message" role="status">{{ texts().sent }}</p>
        } @else {
            <form novalidate (submit)="send($event)">
                @for (field of fields; track field) {
                    <div class="field">
                        <label [attr.for]="'a5-contact-' + field">{{ texts()[field] }}</label>
                        @if (field === 'message') {
                            <textarea
                                rows="6"
                                [id]="'a5-contact-' + field"
                                [value]="values().message"
                                [attr.aria-invalid]="errorOf(field) !== ''"
                                [attr.aria-describedby]="errorOf(field) !== '' ? 'a5-contact-error-' + field : null"
                                (input)="setValue(field, $event)"
                            ></textarea>
                        } @else {
                            <input
                                [id]="'a5-contact-' + field"
                                [type]="field === 'email' ? 'email' : 'text'"
                                [attr.autocomplete]="field"
                                [value]="values()[field]"
                                [attr.aria-invalid]="errorOf(field) !== ''"
                                [attr.aria-describedby]="errorOf(field) !== '' ? 'a5-contact-error-' + field : null"
                                (input)="setValue(field, $event)"
                            />
                        }
                        @if (errorOf(field) !== '') {
                            <p class="error" [id]="'a5-contact-error-' + field">{{ errorOf(field) }}</p>
                        }
                    </div>
                }
                @if (status() === 'failed') {
                    <p class="error" role="alert">{{ texts().failed }}</p>
                }
                <button and5Button type="submit" [disabled]="status() === 'sending'">
                    {{ status() === 'sending' ? texts().sending : texts().send }}
                </button>
            </form>
        }
    `,
    styles: `
        :host {
            display: block;
            max-width: 32rem;
        }
        .field {
            margin-bottom: var(--a5-space-3);
        }
        label {
            display: block;
            margin-bottom: var(--a5-space-1);
            font-weight: 600;
        }
        input,
        textarea {
            box-sizing: border-box;
            width: 100%;
            padding: var(--a5-space-2);
            border: 1px solid var(--a5-text-muted);
            border-radius: var(--a5-radius);
            background: var(--a5-bg);
            color: var(--a5-text);
            font: inherit;
        }
        [aria-invalid='true'] {
            border-color: var(--a5-caution);
        }
        :is(input, textarea):focus-visible {
            outline: 2px solid var(--a5-accent);
            outline-offset: 1px;
        }
        .error {
            margin: var(--a5-space-1) 0 var(--a5-space-2);
            color: var(--a5-caution);
            font-size: var(--a5-size-small);
        }
        .message {
            margin: 0;
            color: var(--a5-tip);
            font-weight: 600;
        }
    `,
})
export class And5ContactForm {
    readonly endpoint = input.required<string>();
    readonly labels = input<Partial<And5ContactFormLabels>>({});

    protected readonly fields = FIELDS;
    protected readonly status = signal<FormStatus>('edit');
    protected readonly values = signal<Record<FieldName, string>>({ name: '', email: '', message: '' });
    protected readonly texts = computed<And5ContactFormLabels>(() => ({ ...DEFAULT_LABELS, ...this.labels() }));

    // Errors are shown after the first try to send, not while the user types the first time.
    private readonly isChecked = signal(false);

    protected setValue(field: FieldName, event: Event): void {
        const target = event.target;

        if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) {
            const text = target.value;
            this.values.update((values) => ({ ...values, [field]: text }));
        }
    }

    protected errorOf(field: FieldName): string {
        return this.isChecked() && !this.isValid(field) ? this.texts()[`${field}Error`] : '';
    }

    protected async send(event: Event): Promise<void> {
        event.preventDefault();
        this.isChecked.set(true);

        if (this.status() === 'sending' || !FIELDS.every((field) => this.isValid(field))) {
            return;
        }

        this.status.set('sending');

        try {
            const response = await fetch(this.endpoint(), {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(this.values()),
                signal: AbortSignal.timeout(SEND_TIMEOUT_MS),
            });

            if (!response.ok) {
                throw new Error('Server answered with status ' + response.status);
            }
            this.status.set('sent');
        } catch (ex: unknown) {
            console.error('Contact form was not sent', ex);
            this.status.set('failed');
        }
    }

    private isValid(field: FieldName): boolean {
        const value = this.values()[field].trim();

        return field === 'email' ? EMAIL_PATTERN.test(value) : value !== '';
    }
}
