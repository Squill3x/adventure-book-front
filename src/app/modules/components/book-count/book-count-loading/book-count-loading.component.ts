import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SkeletonModule } from 'primeng/skeleton';

@Component({
  selector: 'advbk-book-count-loading',
  imports: [SkeletonModule],
  templateUrl: './book-count-loading.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BookCountLoadingComponent {
  // Inputs

  // Actions

  // Sources

  // State

  // Selectors

  // Outputs
}
