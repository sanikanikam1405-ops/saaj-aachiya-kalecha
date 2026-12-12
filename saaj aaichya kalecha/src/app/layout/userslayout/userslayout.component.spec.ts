import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UserslayoutComponent } from './userslayout.component';

describe('UserslayoutComponent', () => {
  let component: UserslayoutComponent;
  let fixture: ComponentFixture<UserslayoutComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UserslayoutComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(UserslayoutComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
