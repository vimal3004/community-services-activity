import React, { useEffect, useState } from "react";
import { View, Text, FlatList, StyleSheet, TouchableOpacity } from "react-native";
import { useNavigation } from "@react-navigation/native";

export default function VolunteersScreen() {
  const [volunteers, setVolunteers] = useState([]);
  const [error, setError] = useState("");
  const navigation = useNavigation();

  const loadVolunteers = () => {
    fetch("http://127.0.0.1:8000/volunteers")
      .then((res) => {
        if (!res.ok) throw new Error("Network error");
        return res.json();
      })
      .then((data) => setVolunteers(data))
      .catch((err) => {
        console.log("❌ Fetch Error:", err);
        setError("Failed to fetch volunteers");
      });
  };

  useEffect(() => {
    const unsubscribe = navigation.addListener("focus", () => {
      loadVolunteers(); // auto-refresh when returning from Add screen
    });
    loadVolunteers();
    return unsubscribe;
  }, []);

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={{ color: "red" }}>{error}</Text>
      </View>
    );
  }

  if (volunteers.length === 0) {
    return (
      <View style={styles.center}>
        <Text>No volunteers yet</Text>

        <TouchableOpacity
          style={styles.addButton}
          onPress={() => navigation.navigate("AddVolunteer")}
        >
          <Text style={styles.addButtonText}>+ Add Volunteer</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <>
      {/* Add Volunteer Button */}
      <TouchableOpacity
        style={styles.addFloatingButton}
        onPress={() => navigation.navigate("AddVolunteer")}
      >
        <Text style={styles.addFloatingButtonText}>+</Text>
      </TouchableOpacity>

      {/* List */}
      <FlatList
        data={volunteers}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.name}>{item.name}</Text>
            <Text>{item.email}</Text>
            <Text>Total Hours: {item.total_hours}</Text>
          </View>
        )}
      />
    </>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  card: {
    padding: 15,
    margin: 10,
    backgroundColor: "#eee",
    borderRadius: 8,
  },
  name: {
    fontWeight: "bold",
    fontSize: 16,
    marginBottom: 4,
  },
  addButton: {
    marginTop: 20,
    padding: 12,
    backgroundColor: "#2563EB",
    borderRadius: 6,
  },
  addButtonText: {
    color: "white",
    fontSize: 16,
  },
  addFloatingButton: {
    position: "absolute",
    bottom: 20,
    right: 20,
    backgroundColor: "#2563EB",
    borderRadius: 30,
    width: 60,
    height: 60,
    justifyContent: "center",
    alignItems: "center",
    zIndex: 99,
  },
  addFloatingButtonText: {
    color: "white",
    fontSize: 30,
    fontWeight: "bold",
  },
});
