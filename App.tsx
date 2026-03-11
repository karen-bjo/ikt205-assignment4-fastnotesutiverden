import {useState, useEffect} from 'react';
import {NavigationContainer, DefaultTheme, DarkTheme} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {TouchableOpacity, Text} from 'react-native';
import {supabase} from './lib/supabase';
import {Session} from '@supabase/supabase-js';
import LoginScreen from './src/screens/LoginScreen';
import HomeScreen from './src/screens/HomeScreen';
import NewNoteScreen from './src/screens/NewNoteScreen';
import DetailScreen from './src/screens/DetailScreen';
import {StatusBar} from 'expo-status-bar';
import * as Notifications from 'expo-notifications';

const Stack = createNativeStackNavigator();

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: false,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

function App() {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [session, setSession] = useState<Session | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({data: {session}}) => {
      setSession(session);
    });

    supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });
  }, []);

  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
  };

  return (
    <NavigationContainer theme={isDarkMode ? DarkTheme : DefaultTheme}>
      <Stack.Navigator
        screenOptions={{
          headerStyle: { 
            backgroundColor: isDarkMode ? '#ff7300' : '#008080' 
          },
          headerTintColor: '#fff',
        }}
      >
        {session ? (
          <>
            <Stack.Screen
              name="Home"
              component={HomeScreen}
              options={{
                title: 'Jobb Notater',
                headerRight: () => (
                  <TouchableOpacity
                    onPress={toggleTheme}
                    style={{
                      borderWidth: 1,
                      borderColor: '#fff',
                      paddingHorizontal: 12,
                      paddingVertical: 6,
                      borderRadius: 16,
                    }}
                  >
                    <Text style={{color: '#fff'}}>
                      {isDarkMode ? 'Light' : 'Dark'}
                    </Text>
                  </TouchableOpacity>
                ),
              }}
            />
            <Stack.Screen name="NewNote" component={NewNoteScreen} options={{title: 'New Note'}} />
            <Stack.Screen name="Detail" component={DetailScreen} options={{title: 'Note Details'}} />
          </>
        ) : (
          <Stack.Screen
            name="Login"
            component={LoginScreen}
            options={{headerShown: false}}
          />
        )}
      </Stack.Navigator>
      <StatusBar style='light'/>
    </NavigationContainer>
  );
}
export default App;