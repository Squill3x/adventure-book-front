import { ChangeDetectionStrategy, Component, computed, input, output, Signal } from '@angular/core';
import { TagModule } from 'primeng/tag';
import { BookOption } from '../../../model/book.model';
import type { BookState, ChoiceState, HealthState } from '../../play/play.component';
import { PlayOptionListLoadingComponent } from './play-option-list-loading/play-option-list-loading.component';

@Component({
  selector: 'advbk-play-option-list',
  imports: [TagModule, PlayOptionListLoadingComponent],
  templateUrl: './play-option-list.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlayOptionListComponent {
  // Inputs
  public readonly options = input.required<readonly BookOption[]>();
  public readonly book = input.required<BookState>();
  public readonly choice = input.required<ChoiceState>();
  public readonly health = input.required<HealthState>();

  // Actions

  // Sources

  // State

  // Selectors
  protected readonly loading: Signal<boolean> = computed(
    () =>
      this.book().status === 'loading' ||
      this.choice().status === 'loading' ||
      this.health().status === 'loading',
  );

  // Outputs
  public readonly choiceChange = output<number>();
}
