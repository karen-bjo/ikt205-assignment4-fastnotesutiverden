import {render, fireEvent, waitFor} from '@testing-library/react-native';
import {Alert} from 'react-native';
import NewNoteScreen from '../src/screens/NewNoteScreen';

//supabase mock
jest.mock('../lib/supabase', () => ({
  supabase: {
    auth: {
      getUser: jest.fn().mockResolvedValue({data: {user: {id: 'fake-user'}}}),
    },
    from: jest.fn().mockReturnValue({
      insert: jest.fn().mockResolvedValue({error: null})
    })
  }
}))

//notifications mock
jest.mock('expo-notifications', () => ({
  requestPermissionsAsync: jest.fn().mockResolvedValue({status: 'granted'}),
  scheduleNotificationAsync: jest.fn().mockResolvedValue(null)
}))

//navigation mock
jest.mock('@react-navigation/native', () => ({
  useTheme: jest.fn().mockReturnValue({colors: {text: '#000', border: '#000'}, dark: false}),
  useIsFocused: jest.fn().mockReturnValue(true)
}))

//image upload mock
jest.mock('../lib/uploadImage', () => ({
  uploadImage: jest.fn()
}))

//vector icons mock
jest.mock('@expo/vector-icons', () => ({
  MaterialIcons: 'MaterialIcons',
}))

//test case to verify
describe('Unit Test - Opprettelse & Navigasjon', () => {
  it('creates a note and navigates back', async () => {
    const navigation = {goBack: jest.fn()}
    const alertSpy = jest.spyOn(Alert, 'alert');
    const {getByText, getByPlaceholderText} = render(
      <NewNoteScreen navigation={navigation}/>
    )

    fireEvent.changeText(getByPlaceholderText('Title'), 'Fake note title')
    fireEvent.changeText(getByPlaceholderText('Start writing your note here...'), 'Fake note text')
    fireEvent.press(getByText('Save'))

    await waitFor(() => {
      expect(alertSpy).toHaveBeenCalled();
    })

    const okButton = alertSpy.mock.calls[0][2]![0] as any;
    okButton.onPress();

    expect(navigation.goBack).toHaveBeenCalled();
  })
})
