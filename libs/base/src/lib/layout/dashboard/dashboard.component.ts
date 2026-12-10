import {
  Component,
  Input,
  Output,
  EventEmitter,
  inject,
  ChangeDetectionStrategy,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterOutlet, NavigationEnd } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { filter, map } from 'rxjs/operators';
import {
  DashboardLayoutComponent,
  NavItem,
  UserProfileMenuComponent,
  UserProfileData,
  UserProfileNameFormat,
  DropdownItem,
} from '@lumen/ui';
import { AuthService } from '@lumen/auth';
import { ThemeService } from '@lumen/core';
import { LumenReauthModalComponent } from '../../features/reauth-modal';

@Component({
  selector: 'lumen-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet,
    DashboardLayoutComponent,
    UserProfileMenuComponent,
    LumenReauthModalComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css'],
})
export class LumenDashboardComponent {
  protected router = inject(Router);
  protected authService = inject(AuthService);
  private themeService = inject(ThemeService, { optional: true });

  @Input() logoSrc?: string;
  @Input() logoCompactSrc?: string;

  get displayLogoSrc(): string {
    return this.logoSrc || this.themeService?.assets().logoInverseSrc || 'assets/lumen/img/logo-white.png';
  }

  get displayLogoCompactSrc(): string {
    return (
      this.logoCompactSrc ||
      this.themeService?.assets().logoCompactSrc ||
      'assets/lumen/img/logo-compact-white.png'
    );
  }

  get displayReauthLogoSrc(): string | undefined {
    return this.reauthLogoSrc || this.themeService?.assets().logoSrc;
  }
  @Input() appTitle = '';
  @Input() showTitle = false;
  @Input() nameFormat: UserProfileNameFormat = 'first-last';
  @Input() enableReauthModal = true;
  @Input() systemTitle?: string;
  @Input() systemDescription?: string;
  @Input() reauthLogoSrc?: string;

  @Input() navItems: NavItem[] = [
    { label: 'Inicio', icon: '@tui.house', route: '/home' },
  ];

  @Input() userMenuItems: DropdownItem[] = [
    {
      id: 'profile',
      label: 'Mi Perfil',
      icon: '@tui.user',
      onClick: () => this.onProfileClick(),
    },
    {
      divider: true,
    },
    {
      id: 'logout',
      label: 'Cerrar sesión',
      icon: '@tui.log-out',
      variant: 'danger',
      onClick: () => this.logout(),
    },
  ];

  @Output() navClick = new EventEmitter<NavItem>();
  @Output() profileClick = new EventEmitter<void>();
  @Output() logoutClick = new EventEmitter<void>();

  readonly currentUrl = toSignal(
    this.router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd),
      map(e => e.urlAfterRedirects)
    ),
    { initialValue: this.router.url }
  );

  readonly userProfile = toSignal(
    this.authService.user$.pipe(
      map((u): UserProfileData => {
        if (!u) {
          return {
            name: 'DEFAULT_NAME',
            username: 'DEFAULT_USERNAME',
            email: 'DEFAULT_EMAIL',
            role: 'DEFAULT_ROLE',
          };
        }
        const name = (u['name'] as string) || u.username || 'DEFAULT_NAME';
        const username = u.username || 'DEFAULT_USERNAME';
        const email = (u['email'] as string) || `${username}@coopsanjose.fin.ec`;
        const roles = u.roles ?? [];
        return {
          id: u.id,
          name,
          username,
          email,
          role: roles.length > 0 ? roles[0] : 'DEFAULT_ROLE',
          roles,
          avatarUrl: (u['avatarUrl'] as string) || (u['avatar'] as string) || undefined,
        };
      })
    ),

    {
      initialValue: {
        name: 'DEFAULT_NAME',
        username: 'DEFAULT_USERNAME',
        email: 'DEFAULT_EMAIL',
        role: 'DEFAULT_ROLE',
      },
    }
  );

  onNavClick(item: NavItem): void {
    this.navClick.emit(item);
    if (item.route) {
      this.router.navigate([item.route]);
    }
  }

  onProfileClick(): void {
    this.profileClick.emit();
    this.router.navigate(['/home']);
  }

  logout(): void {
    this.logoutClick.emit();
    this.authService.logout().subscribe(() => {
      this.router.navigate(['/login']);
    });
  }
}
