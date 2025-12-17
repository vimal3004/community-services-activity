import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import LogHoursScreen from "@/screens/LogHoursScreen";
import { useScreenOptions } from "@/hooks/useScreenOptions";

export type LogHoursStackParamList = {
  LogHours: undefined;
};

const Stack = createNativeStackNavigator<LogHoursStackParamList>();

export default function LogHoursStackNavigator() {
  const screenOptions = useScreenOptions();

  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen
        name="LogHours"
        component={LogHoursScreen}
        options={{
          headerTitle: "Log Hours",
        }}
      />
    </Stack.Navigator>
  );
}
