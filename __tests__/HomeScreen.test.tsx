import {render, fireEvent, waitFor} from '@testing-library/react-native';
import HomeScreen from '../src/screens/HomeScreen';

//supabase mock
jest.mock('../lib/supabase', () => ({
  supabase: {
    from: jest.fn().mockReturnValue({
      select: jest.fn().mockReturnValue({
        order: jest.fn().mockReturnValue({
          range: jest.fn().mockResolvedValue({
            data: [{id: 1, title: 'Fake note title', text: 'Fake note text', created_by: 'fake user', updated_at: '2026-03-12T00:00:00Z', image_url: null}],
            error: null
          })
        })
      })
    }),
    auth: {
      signOut: jest.fn().mockResolvedValue({error: null}),
    }
  }
}))

//navigation mock
jest.mock('@react-navigation/native', () => {
  const React = require('react');
  return {
    useTheme: () => ({colors: {text: '#000', border: '#000'}, dark: false}),
    useFocusEffect: (cb: any) => { React.useEffect(() => { cb(); }, []); },
  };
})

//vector icons mock
jest.mock('@expo/vector-icons', () => ({
  MaterialIcons: 'MaterialIcons',
}))

//test case to verify
describe('Integration Test - Mocking & Loader', () => {
  it('retrieves note and shows loading indicator then shows notes', async () => {
    const navigation = {navigate: jest.fn()}
    const {getByTestId, queryByTestId, getByText} = render(
      <HomeScreen navigation={navigation}/>
    )

    expect(getByTestId('loading-indicator')).toBeTruthy()

    await waitFor(() => {
      expect(queryByTestId('loading-indicator')).toBeNull()
      expect(getByText('Fake note title')).toBeTruthy()
    })
  })
})