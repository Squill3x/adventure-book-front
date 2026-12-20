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
import { InputText } from 'primeng/inputtext';
import { Message } from 'primeng/message';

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
    InputText,
    Message,
  ],
  templateUrl: './login-form.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginFormComponent {
  private readonly _fb: FormBuilder = inject(FormBuilder);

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

  // State (owned by the page, read directly by the template)
  public readonly state: InputSignal<FeatureState> = input.required<FeatureState>();

  // Actions
  protected readonly submit$: Subject<void> = new Subject<void>();
  public readonly hidePassword: WritableSignal<boolean> = signal<boolean>(true);

  // Sources: submit action -> touch -> only valid values continue
  private readonly _validSubmit$: Observable<TokenRequest> = this.submit$.pipe(
    tap((): void => this.form.markAllAsTouched()),
    filter((): boolean => this.form.valid),
    map((): TokenRequest => this.form.getRawValue()),
  );

  // Outputs
  public readonly submitted = outputFromObservable<TokenRequest>(this._validSubmit$, {
    alias: 'onSubmit',
  });
}
