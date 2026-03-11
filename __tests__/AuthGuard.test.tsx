import {render, waitFor} from '@testing-library/react-native';
import App from '../App';

//supabase mock
jest.mock('../lib/supabase', () => ({
  supabase: {
    auth: {
      getSession: jest.fn().mockResolvedValue({data: {session: null}}),
      onAuthStateChange: jest.fn().mockReturnValue({
        data: {subscription: {unsubscribe: jest.fn()}}
      }),
    },
  },
}))

//notifications mock
jest.mock('expo-notifications', () => ({
  setNotificationHandler: jest.fn(),
}))

//status bar mock
jest.mock('expo-status-bar', () => ({
  StatusBar: 'StatusBar',
}))

//vector icons mock
jest.mock('@expo/vector-icons', () => ({
  MaterialIcons: 'MaterialIcons',
}))

//test case to verify
describe('Auth Guard - Tilgangskontroll', () => {
  it('shows login screen when user is not logged in', async () => {
    const {getByText, queryByText} = render(<App />);

    await waitFor(() => {
      expect(getByText('CloudNotes')).toBeTruthy();
    })

    expect(queryByText('Jobb Notater')).toBeNull();
  })
})