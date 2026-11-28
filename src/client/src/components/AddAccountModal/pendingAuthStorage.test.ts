import { pendingAuthStorage } from './pendingAuthStorage';

const pendingAuth = {
  authenticationId: 'e1000000-0000-0000-0000-000000000001',
  authenticationLink: 'https://localhost/link',
};

describe('pendingAuthStorage', () => {
  afterEach(() => {
    localStorage.clear();
  });

  it('reads what was written', () => {
    pendingAuthStorage.write(pendingAuth);

    expect(pendingAuthStorage.read()).toEqual(pendingAuth);
  });

  it('reads nothing once cleared', () => {
    pendingAuthStorage.write(pendingAuth);
    pendingAuthStorage.clear();

    expect(pendingAuthStorage.read()).toBeUndefined();
  });

  it.each([
    ['malformed JSON', '{"authenticationId":'],
    ['another shape', '{"id":"e1000000-0000-0000-0000-000000000001"}'],
    ['a value of another type', '42'],
    ['null', 'null'],
  ])('ignores %s', (_, stored) => {
    localStorage.setItem('pendingGoCardlessAuth', stored);

    expect(pendingAuthStorage.read()).toBeUndefined();
  });

  it('ignores storage the browser blocks', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new DOMException('Blocked', 'SecurityError');
    });

    expect(pendingAuthStorage.read()).toBeUndefined();
    vi.restoreAllMocks();
  });
});
