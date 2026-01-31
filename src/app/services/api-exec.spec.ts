import { TestBed } from '@angular/core/testing';

import { ApiExec } from './api-exec';

describe('ApiExec', () => {
  let service: ApiExec;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ApiExec);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
