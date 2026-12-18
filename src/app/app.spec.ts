import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { App } from './app';

describe('App', () => {
  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should render title', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain('Mini CRM');
  });

  it('neprisijungusiam rodo tik prisijungimo formą', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelector('app-prisijungimas')).not.toBeNull();
    expect(compiled.querySelector('app-imoniu-sarasas')).toBeNull();
  });

  it('prisijungusiam rodo duomenis ir atsijungimo mygtuką', async () => {
    localStorage.setItem(
      'mini-crm-vartotojas',
      JSON.stringify({ email: 'a@b.lt', id: 'uid1', token: 't', galiojaIki: Date.now() + 60_000 }),
    );
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelector('app-prisijungimas')).toBeNull();
    expect(compiled.querySelector('app-imoniu-sarasas')).not.toBeNull();
    expect(compiled.textContent).toContain('a@b.lt');
  });
});
