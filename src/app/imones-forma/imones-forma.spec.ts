import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ImonesForma } from './imones-forma';

describe('ImonesForma', () => {
  let component: ImonesForma;
  let fixture: ComponentFixture<ImonesForma>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ImonesForma],
    }).compileComponents();

    fixture = TestBed.createComponent(ImonesForma);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
