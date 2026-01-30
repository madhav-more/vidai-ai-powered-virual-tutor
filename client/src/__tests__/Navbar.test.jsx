import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext.jsx';
import Navbar from '../components/Navbar.jsx';

function renderWithProviders(ui){
  return render(<MemoryRouter><AuthProvider>{ui}</AuthProvider></MemoryRouter>);
}

describe('Navbar', () => {
  it('renders brand and auth links', () => {
    renderWithProviders(<Navbar/>);
    expect(screen.getByText(/Krish/i)).toBeInTheDocument();
    expect(screen.getByText(/Login/i)).toBeInTheDocument();
    expect(screen.getByText(/Sign Up/i)).toBeInTheDocument();
  });
});
