import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext.jsx';
import LessonPlayer from '../pages/LessonPlayer.jsx';
import * as apiMod from '../lib/api';

vi.mock('../lib/api');

function renderWithProviders(ui, route='/lesson'){
  return render(
    <MemoryRouter initialEntries={[route]}>
      <AuthProvider>{ui}</AuthProvider>
    </MemoryRouter>
  );
}

describe('LessonPlayer', () => {
  it('calls explain and shows result', async () => {
    apiMod.default = {
      get: vi.fn(async () => ({ data: { content: { title: 'Food Sources', text: 'Plants and animals give us food.' }}})),
      post: vi.fn(async (path) => path === '/api/lessons/explain' ? ({ data: { explanation: 'EXPLAINED', visuals: ['https://example.com/i.png'] }}) : ({ data: { url: '/media/fake.mp3' }}))
    };

    renderWithProviders(<LessonPlayer/>);

    fireEvent.click(screen.getByRole('button', { name: /Explain/i }));

    await waitFor(() => {
      expect(screen.getByText(/EXPLAINED/i)).toBeInTheDocument();
    });
  });
});
