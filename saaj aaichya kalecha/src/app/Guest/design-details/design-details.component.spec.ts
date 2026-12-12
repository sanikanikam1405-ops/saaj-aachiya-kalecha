import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DesignDetailsComponent } from './design-details.component';

describe('DesignDetailsComponent', () => {
  let component: DesignDetailsComponent;
  let fixture: ComponentFixture<DesignDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DesignDetailsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DesignDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
