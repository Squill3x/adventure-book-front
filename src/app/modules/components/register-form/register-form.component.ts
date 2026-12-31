import {
  ChangeDetectionStrategy,
  Component,
  inject,
  input,
  signal,
  WritableSignal,
} from '@angular/core';
import { outputFromObservable } from '@angular/core/rxjs-interop';
import {
  AbstractControl,
  FormBuilder,
  FormControl,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { filter, map, Observable, Subject, tap } from 'rxjs';

import { ButtonDirective } from 'primeng/button';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { InputPasswordModule } from 'primeng/inputpassword';
import { InputTextModule } from 'primeng/inputtext';
import { MessageModule } from 'primeng/message';

import { ModelFormGroup } from '../../../model/form.model';
import { CreateUser } from '../../../model/user.model';
import { FieldError, RegistrationState } from '../../register/register.component';

type RegistrationForm = CreateUser & { confirmPassword: string };

function passwordsMatch(control: AbstractControl): ValidationErrors | null {
  const password: unknown = control.get('password')?.value;
  const confirmation: unknown = control.get('confirmPassword')?.value;
  return typeof password === 'string' &&
    typeof confirmation === 'string' &&
    password.length > 0 &&
    confirmation.length > 0 &&
    password !== confirmation
    ? { passwordMismatch: true }
    : null;
}

@Component({
  standalone: true,
  selector: 'advbk-register-form',
  imports: [
    ReactiveFormsModule,
    ButtonDirective,
    IconFieldModule,
    InputIconModule,
    InputPasswordModule,
    InputTextModule,
    MessageModule,
  ],
  templateUrl: './register-form.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RegisterFormComponent {
  private readonly _fb: FormBuilder = inject(FormBuilder);

  // Forms
  public readonly form: ModelFormGroup<RegistrationForm> = this._fb.group(
    {
      username: new FormControl<string>('', { nonNullable: true, validators: Validators.required }),
      password: new FormControl<string>('', { nonNullable: true, validators: Validators.required }),
      confirmPassword: new FormControl<string>('', {
        nonNullable: true,
        validators: Validators.required,
      }),
    },
    { validators: passwordsMatch },
  );

  // Inputs
  public readonly register = input.required<RegistrationState>();

  // Actions
  public readonly submit$: Subject<void> = new Subject<void>();
  protected readonly hidePassword: WritableSignal<boolean> = signal<boolean>(true);
  protected readonly hideConfirmation: WritableSignal<boolean> = signal<boolean>(true);

  // Sources
  private readonly _validSubmit$: Observable<CreateUser> = this.submit$.pipe(
    tap((): void => this.form.markAllAsTouched()),
    filter((): boolean => this.form.valid),
    map((): CreateUser => ({
      username: this.form.controls.username.value,
      password: this.form.controls.password.value,
    })),
  );

  // Outputs
  public readonly submitted = outputFromObservable<CreateUser>(this._validSubmit$);

  protected serverErrors(field: 'username' | 'password'): string[] {
    const state = this.register();
    if (state.status !== 'error') {
      return [];
    }
    return state.fieldErrors
      .filter((error: FieldError): boolean => error.field === field)
      .map((error: FieldError): string => error.message);
  }
}
