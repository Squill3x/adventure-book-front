import { ChangeDetectionStrategy, Component, computed, input, Signal } from '@angular/core';
import type { ChoiceState, HealthState } from '../../../play/play.component';
import { PlayHealthLoadingComponent } from './play-health-loading/play-health-loading.component';

interface HealthBar {
  current: number;
  max: number;
  percent: number;
}

@Component({
  selector: 'advbk-play-health',
  imports: [PlayHealthLoadingComponent],
  templateUrl: './play-health.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlayHealthComponent {
  // Inputs
  public readonly health = input.required<HealthState>();
  public readonly choice = input.required<ChoiceState>();

  // Actions

  // Sources

  // State

  // Selectors
  protected readonly healthBar: Signal<HealthBar | null> = computed(() => {
    const health = this.health();
    if (health.status !== 'success') {
      return null;
    }

    const choice = this.choice();
    const progress = 'progress' in choice ? choice.progress : undefined;
    const current = progress?.health ?? health.data.health;
    const max = health.data.maxHealth;
    return {
      current,
      max,
      percent: Math.min(100, Math.max(0, (current / max) * 100)),
    };
  });

  // Outputs
}
