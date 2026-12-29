import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SkeletonModule } from 'primeng/skeleton';
import { PlayHealthLoadingComponent } from '../play-health/play-health-loading/play-health-loading.component';

@Component({
  selector: 'advbk-play-header-loading',
  imports: [SkeletonModule, PlayHealthLoadingComponent],
  templateUrl: './play-header-loading.component.html',
  host: { class: 'contents' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlayHeaderLoadingComponent {
  // Inputs

  // Actions

  // Sources

  // State

  // Selectors

  // Outputs
}
