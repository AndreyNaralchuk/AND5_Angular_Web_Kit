import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export type And5ButtonKind = 'primary' | 'secondary';

// <button and5Button kind="primary">. It stays a real <button>: keyboard, form and "disabled" work without code.
@Component({
    selector: 'button[and5Button]',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: { '[attr.data-kind]': 'kind()' },
    template: '<ng-content />',
    styles: `
        :host {
            padding: var(--a5-space-2) var(--a5-space-3);
            border: 1px solid var(--a5-accent);
            border-radius: var(--a5-radius);
            background: var(--a5-accent);
            color: var(--a5-on-accent);
            font: 600 1rem / 1.4 var(--a5-font-text);
            cursor: pointer;
        }
        :host([data-kind='secondary']) {
            background: transparent;
            color: var(--a5-accent);
        }
        :host(:hover:not(:disabled)) {
            border-color: var(--a5-accent-strong);
            text-decoration: underline;
        }
        :host(:focus-visible) {
            outline: 2px solid var(--a5-accent);
            outline-offset: 2px;
        }
        :host(:disabled) {
            opacity: 0.6;
            cursor: default;
        }
    `,
})
export class And5Button {
    readonly kind = input<And5ButtonKind>('primary');
}
