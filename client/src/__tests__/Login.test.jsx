import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext.jsx';
import Login from '../pages/Login.jsx';
import * as apiMod from '../lib/api';

vi.mock('../lib/api');

function renderWithProviders(ui, route='/login'){
  return render(
    <MemoryRouter initialEntries={[route]}>
      <AuthProvider>{ui}</AuthProvider>
    </MemoryRouter>
  );
}

describe('Login', () => {
  it('logs in and stores token', async () => {
    apiMod.default = { post: vi.fn(async () => ({ data: { token: 'tkn', user: { id: '1', name: 'U', role: 'student' }}})) };
    renderWithProviders(<Login/>);

    fireEvent.change(screen.getByPlaceholderText(/Email/i), { target: { value: 'a@b.com' }});
    fireEvent.change(screen.getByPlaceholderText(/Password/i), { target: { value: 'secret' }});
    fireEvent.click(screen.getByRole('button', { name: /login/i }));

    await waitFor(() => {
      expect(localStorage.getItem('kg_token')).toBe('tkn');
    });
  });
});
