import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import './global.css';
import Nav from 'components/layout/Nav';
const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      {/* <Stack.Navigator
        screenOptions={{
          headerShown: false,
        }}
      >
        <Stack.Screen name="Game1" component={Game1} />
        <Stack.Screen 
          name="GameDetail" 
          component={({ route, navigation }: any) => (
            <GameDetail 
              navigation={navigation} 
              title={route.params?.title}
            />
          )} 
        />
      </Stack.Navigator> */}
      <Nav />
      <StatusBar style="auto" />
    </NavigationContainer>
  );
}
