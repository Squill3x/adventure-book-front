import { ChangeDetectionStrategy, Component, effect, input } from '@angular/core';
import { outputFromObservable } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { InputTextModule } from 'primeng/inputtext';
import { debounceTime, distinctUntilChanged, filter } from 'rxjs';

const SEARCH_DEBOUNCE_MS = 300;

@Component({
  selector: 'advbk-book-search',
  imports: [ReactiveFormsModule, IconFieldModule, InputIconModule, InputTextModule],
  templateUrl: './book-search.component.html',
  host: { class: 'block w-full max-w-md' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BookSearchComponent {
  // Forms
  protected readonly control = new FormControl('', { nonNullable: true });

  // Inputs
  public readonly query = input('');

  // Actions
  // Sources
  // State
  // Selectors

  // Outputs
  public readonly queryChange = outputFromObservable(
    this.control.valueChanges.pipe(
      debounceTime(SEARCH_DEBOUNCE_MS),
      distinctUntilChanged(),
      // drop a pending value if the parent has reset the input meanwhile
      filter((value) => value === this.control.value),
    ),
  );

  constructor() {
    effect(() => this.control.setValue(this.query(), { emitEvent: false }));
  }
}
