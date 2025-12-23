import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import MainTabNavigator from "@/navigation/MainTabNavigator";
import { useScreenOptions } from "@/hooks/useScreenOptions";

import VolunteersScreen from "@/screens/VolunteersScreen";
import AddVolunteerScreen from "@/screens/AddVolunteerScreen";

export type RootStackParamList = {
  Main: undefined;
  Volunteers: undefined;
  AddVolunteer: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootStackNavigator() {
  const screenOptions = useScreenOptions();

  return (
    <Stack.Navigator screenOptions={screenOptions}>
      {/* Main Dashboard + Tabs */}
      <Stack.Screen
        name="Main"
        component={MainTabNavigator}
        options={{ headerShown: false }}
      />

      {/* Volunteers List */}
      <Stack.Screen
        name="Volunteers"
        component={VolunteersScreen}
        options={{ title: "Volunteers" }}
      />

      {/* Add Volunteers */}
      <Stack.Screen
        name="AddVolunteer"
        component={AddVolunteerScreen}
        options={{ title: "Add Volunteer" }}
      />
    </Stack.Navigator>
  );
}
