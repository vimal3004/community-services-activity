import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import ActivitiesScreen from "@/screens/ActivitiesScreen";
import { useScreenOptions } from "@/hooks/useScreenOptions";

export type ActivitiesStackParamList = {
  Activities: undefined;
};

const Stack = createNativeStackNavigator<ActivitiesStackParamList>();

export default function ActivitiesStackNavigator() {
  const screenOptions = useScreenOptions();

  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen
        name="Activities"
        component={ActivitiesScreen}
        options={{
          headerTitle: "Activities",
        }}
      />
    </Stack.Navigator>
  );
}
