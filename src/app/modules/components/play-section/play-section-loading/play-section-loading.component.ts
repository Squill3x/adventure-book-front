import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SkeletonModule } from 'primeng/skeleton';
import { PlayOptionListLoadingComponent } from '../../play-option-list/play-option-list-loading/play-option-list-loading.component';

@Component({
  selector: 'advbk-play-section-loading',
  imports: [SkeletonModule, PlayOptionListLoadingComponent],
  templateUrl: './play-section-loading.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlaySectionLoadingComponent {
  // Inputs

  // Actions

  // Sources

  // State

  // Selectors

  // Outputs
}
