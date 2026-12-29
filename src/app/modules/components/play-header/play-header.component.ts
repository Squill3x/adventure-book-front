import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import type { BookState, ChoiceState, HealthState } from '../../play/play.component';
import { PlayHealthComponent } from './play-health/play-health.component';
import { PlayHeaderLoadingComponent } from './play-header-loading/play-header-loading.component';

@Component({
  selector: 'advbk-play-header',
  imports: [RouterLink, PlayHealthComponent, PlayHeaderLoadingComponent],
  templateUrl: './play-header.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlayHeaderComponent {
  // Inputs
  public readonly book = input.required<BookState>();
  public readonly health = input.required<HealthState>();
  public readonly choice = input.required<ChoiceState>();

  // Actions

  // Sources

  // State

  // Selectors

  // Outputs
}
