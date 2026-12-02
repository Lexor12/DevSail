import { Component, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../../services/auth.service';
 
@Component({
  selector: 'app-login-form',
  imports: [RouterLink],
  templateUrl: './login-form.html',
  styleUrls: ['../auth-form.css', './login-form.css']
})
export class LoginForm {
  error = signal('');
  sending = signal(false);
  showPassword = signal(false);
 
  constructor(private authService: AuthService, private router: Router, private route: ActivatedRoute) {}
  login(event: Event): void {
    event.preventDefault();
    this.error.set('');
 
    // FormData lee los valores del formulario usando el atributo name de cada input
    const data = new FormData(event.target as HTMLFormElement);
    const email = (data.get('email') as string).trim();
    const password = data.get('password') as string;
 
    if (!email || !password) {
      this.error.set('Ingresa tu correo y contraseña.');
      return;
    }
    this.sending.set(true);
    this.authService.login(email, password).subscribe({
      next: (response) => {
        this.authService.user.set(response.user);
         // El administrador va a su panel; los demás regresan a la página que visitaban o al inicio
        const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
        const safeUrl = returnUrl && returnUrl.startsWith('/') && !returnUrl.startsWith('//') ? returnUrl : '/';
        this.router.navigateByUrl(response.user.role === 'admin' ? '/admin' : safeUrl);
      },
      error: (error) => {
        this.sending.set(false);
        // Si la cuenta no está verificada se manda a la pantalla del código
        if (error.status === 403 && error.error?.needsVerification) {
       
          const email = error.error.email;
          const goVerify = () => this.router.navigate(['/auth/verify'], { queryParams: { email } });
          // Se pide un código nuevo; si el anterior tiene menos de 60 segundos, ese sigue sirviendo
          this.authService.resendCode(email).subscribe({ next: goVerify, error: goVerify });
          return;
        }
        this.error.set(error.error?.message || 'No se pudo iniciar sesión.');
      }
    });
  }
}