import {
  ChangeDetectionStrategy,
  Component,
  inject,
  input,
  InputSignal,
  signal,
  WritableSignal,
} from '@angular/core';
import { FormBuilder, FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { outputFromObservable } from '@angular/core/rxjs-interop';
import { filter, map, Observable, Subject, tap } from 'rxjs';

import { ButtonDirective } from 'primeng/button';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { InputPasswordModule } from 'primeng/inputpassword';
import { InputTextModule } from 'primeng/inputtext';
import { MessageModule } from 'primeng/message';

import { TokenRequest, LoginFormGroup } from '../../../model/auth.model';
import { FeatureState } from '../../../model/state.model';
import { ModelFormGroup } from '../../../model/form.model';

@Component({
  selector: 'advbk-login-form',
  imports: [
    ReactiveFormsModule,
    ButtonDirective,
    IconFieldModule,
    InputIconModule,
    InputPasswordModule,
    InputTextModule,
    MessageModule,
  ],
  templateUrl: './login-form.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginFormComponent {
  private readonly _fb: FormBuilder = inject(FormBuilder);

  // Forms
  public readonly form: ModelFormGroup<LoginFormGroup> = this._fb.group({
    username: new FormControl<string>('', {
      nonNullable: true,
      validators: Validators.required,
    }),
    password: new FormControl<string>('', {
      nonNullable: true,
      validators: Validators.required,
    }),
  });

  // Actions
  protected readonly submit$: Subject<void> = new Subject<void>();
  public readonly hidePassword: WritableSignal<boolean> = signal<boolean>(true);

  // Sources
  private readonly _validSubmit$: Observable<TokenRequest> = this.submit$.pipe(
    tap((): void => this.form.markAllAsTouched()),
    filter((): boolean => this.form.valid),
    map((): TokenRequest => this.form.getRawValue()),
  );

  // Selectors

  // State
  public readonly state: InputSignal<FeatureState> = input.required<FeatureState>();

  // Outputs
  public readonly submitted = outputFromObservable<TokenRequest>(this._validSubmit$, {
    alias: 'onSubmit',
  });
}
