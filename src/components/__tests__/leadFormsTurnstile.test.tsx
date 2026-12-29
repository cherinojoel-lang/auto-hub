import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { submitLead } from '@/lib/lead-client';
import ContactSection from '../ContactSection';
import ContactPage from '../pages/ContactPage';
import FinancingPage from '../pages/FinancingPage';
import TradeInPage from '../pages/TradeInPage';

vi.mock('@/lib/lead-client', () => ({ submitLead: vi.fn() }));
vi.mock('@/components/TurnstileWidget', () => ({
  default: ({ onToken }: { onToken: (token: string) => void }) => (
    <button type="button" onClick={() => onToken('test-token')}>Spam-Schutz</button>
  ),
}));

// The API rejects every lead without a token, so each form has to send one.
describe.each([
  ['ContactSection', ContactSection],
  ['ContactPage', ContactPage],
  ['FinancingPage', FinancingPage],
  ['TradeInPage', TradeInPage],
])('%s', (_name, Form) => {
  beforeEach(() => vi.mocked(submitLead).mockReset());

  it('sends the Turnstile token and drops it after a failed attempt', async () => {
    vi.mocked(submitLead).mockResolvedValue({ success: false, error: 'Fehler beim Senden' });
    render(<MemoryRouter><Form /></MemoryRouter>);

    fireEvent.change(screen.getByLabelText(/^Name \*/), { target: { value: 'Max Mustermann' } });
    fireEvent.change(screen.getByLabelText(/^E-Mail/), { target: { value: 'max@example.com' } });
    fireEvent.click(screen.getByRole('button', { name: 'Spam-Schutz' }));
    const form = screen.getByLabelText(/^Name \*/).closest('form')!;

    fireEvent.submit(form);
    await screen.findByText('Fehler beim Senden');
    expect(submitLead).toHaveBeenLastCalledWith(expect.objectContaining({ turnstile_token: 'test-token' }));

    fireEvent.submit(form);
    await waitFor(() => expect(submitLead).toHaveBeenCalledTimes(2));
    expect(submitLead).toHaveBeenLastCalledWith(expect.objectContaining({ turnstile_token: undefined }));
  });
});
