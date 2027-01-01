import { ChangeDetectionStrategy, Component, computed, input, output, Signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ButtonDirective } from 'primeng/button';
import { MessageModule } from 'primeng/message';
import { TagModule } from 'primeng/tag';
import { BookSection } from '../../../model/book.model';
import type { BookState, ChoiceState, HealthState } from '../../play/play.component';
import { PlaySectionLoadingComponent } from './play-section-loading/play-section-loading.component';
import { PlayOptionListComponent } from '../play-option-list/play-option-list.component';

@Component({
  selector: 'advbk-play-section',
  imports: [
    RouterLink,
    ButtonDirective,
    MessageModule,
    TagModule,
    PlayOptionListComponent,
    PlaySectionLoadingComponent,
  ],
  templateUrl: './play-section.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlaySectionComponent {
  // Inputs
  public readonly book = input.required<BookState>();
  public readonly choice = input.required<ChoiceState>();
  public readonly health = input.required<HealthState>();

  // Actions

  // Sources

  // State

  // Selectors
  protected readonly section: Signal<BookSection | null> = computed(() => {
    const choice = this.choice();
    if ('progress' in choice && choice.progress?.section) {
      return choice.progress.section;
    }
    const book = this.book();
    return book.status === 'success' ? book.book.begin : null;
  });

  protected readonly progress = computed(() => {
    const choice = this.choice();
    return 'progress' in choice ? choice.progress : undefined;
  });

  protected readonly loading: Signal<boolean> = computed(
    () =>
      this.book().status === 'loading' ||
      // this.choice().status === 'loading' ||
      this.health().status === 'loading',
  );

  protected readonly error: Signal<string | null> = computed(() => {
    const book = this.book();
    if (book.status === 'error') {
      return book.error;
    }
    // const choice = this.choice();
    // if (choice.status === 'error') {
    //   return choice.error;
    // }
    const health = this.health();
    return health.status === 'error' ? health.error : null;
  });

  protected readonly gameOver: Signal<boolean> = computed(() => {
    const progress = this.progress();
    if (progress) {
      return progress.health <= 0;
    }
    const health = this.health();
    return health.status === 'success' && health.data.health <= 0;
  });

  // Outputs
  public readonly choiceChange = output<number>();
  public readonly restart = output<void>();
}
