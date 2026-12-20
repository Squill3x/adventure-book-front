import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  standalone: true,
  imports: [RouterOutlet],
  selector: 'advbk-root',
  template: `<main>
    <router-outlet />
  </main>`,
  styles: [],
  providers: [],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {}
