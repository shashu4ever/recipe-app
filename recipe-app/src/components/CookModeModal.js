import React, { useEffect, useState } from "react";
import { Modal, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Speech from "expo-speech";
import { useKeepAwake } from "expo-keep-awake";

function ActiveCookView({ steps, title, theme, onClose }) {
  useKeepAwake();
  const [index, setIndex] = useState(0);
  const [speaking, setSpeaking] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(null);
  const [timerRunning, setTimerRunning] = useState(false);

  const currentStep = steps[index] || "";
  const timeMatch = currentStep.match(/(\d+)\s*(?:minutes?|mins?)/i);
  const detectedMinutes = timeMatch ? parseInt(timeMatch[1], 10) : null;

  useEffect(() => {
    Speech.stop();
    setSpeaking(false);
    setTimerRunning(false);
    setSecondsLeft(detectedMinutes ? detectedMinutes * 60 : null);
  }, [index, detectedMinutes]);

  useEffect(() => {
    if (!timerRunning || secondsLeft === null || secondsLeft <= 0) return;
    const id = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(id);
  }, [timerRunning, secondsLeft]);

  const toggleSpeak = () => {
    if (speaking) {
      Speech.stop();
      setSpeaking(false);
    } else {
      setSpeaking(true);
      Speech.speak(currentStep, {
        onDone: () => setSpeaking(false),
        onStopped: () => setSpeaking(false),
      });
    }
  };

  const formatTime = (sec) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.bg }]}>
      <View style={styles.topBar}>
        <Text style={[styles.stepCount, { color: theme.accent }]}>
          Step {index + 1} of {steps.length}
        </Text>
        <TouchableOpacity
          onPress={() => {
            Speech.stop();
            onClose();
          }}
        >
          <Ionicons name="close-circle" size={30} color={theme.text} />
        </TouchableOpacity>
      </View>

      <Text style={[styles.recipeTitle, { color: theme.subtext }]} numberOfLines={1}>
        {title}
      </Text>

      <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
        <Text style={[styles.stepText, { color: theme.text }]}>{currentStep}</Text>

        {secondsLeft !== null && (
          <View style={[styles.timerBox, { backgroundColor: theme.pillBg }]}>
            <Ionicons name="timer-outline" size={22} color={theme.accent} />
            <Text style={[styles.timerText, { color: theme.text }]}>
              {formatTime(secondsLeft)}
            </Text>
            <TouchableOpacity
              style={[styles.timerBtn, { backgroundColor: theme.accent }]}
              onPress={() => setTimerRunning((r) => !r)}
            >
              <Text style={styles.timerBtnText}>
                {timerRunning ? "Pause" : "Start Timer"}
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      <TouchableOpacity
        style={[styles.speakBtn, { backgroundColor: theme.pillBg }]}
        onPress={toggleSpeak}
      >
        <Ionicons
          name={speaking ? "volume-mute" : "volume-high"}
          size={20}
          color={theme.accent}
        />
        <Text style={[styles.speakText, { color: theme.text }]}>
          {speaking ? "Stop Reading" : "Read Step Aloud"}
        </Text>
      </TouchableOpacity>

      <View style={styles.navRow}>
        <TouchableOpacity
          style={[styles.navBtn, { backgroundColor: theme.card, opacity: index === 0 ? 0.4 : 1 }]}
          disabled={index === 0}
          onPress={() => setIndex((i) => i - 1)}
        >
          <Text style={[styles.navText, { color: theme.text }]}>Previous</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.navBtn, { backgroundColor: theme.accent }]}
          onPress={() => {
            if (index < steps.length - 1) setIndex((i) => i + 1);
            else {
              Speech.stop();
              onClose();
            }
          }}
        >
          <Text style={[styles.navText, { color: "#FFF" }]}>
            {index === steps.length - 1 ? "Finish Cooking" : "Next Step"}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

export default function CookModeModal({ visible, steps, title, theme, onClose }) {
  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      {visible && (
        <ActiveCookView steps={steps} title={title} theme={theme} onClose={onClose} />
      )}
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, justifyContent: "space-between" },
  topBar: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  stepCount: { fontSize: 16, fontWeight: "800" },
  recipeTitle: { fontSize: 13, marginTop: 4 },
  card: {
    flex: 1,
    marginVertical: 20,
    padding: 22,
    borderRadius: 18,
    borderWidth: 1,
    justifyContent: "center",
  },
  stepText: { fontSize: 21, lineHeight: 32, fontWeight: "600" },
  timerBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 24,
    padding: 12,
    borderRadius: 12,
  },
  timerText: { fontSize: 20, fontWeight: "800", flex: 1 },
  timerBtn: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10 },
  timerBtnText: { color: "#FFF", fontWeight: "700", fontSize: 13 },
  speakBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    padding: 14,
    borderRadius: 14,
    marginBottom: 12,
  },
  speakText: { fontSize: 15, fontWeight: "700" },
  navRow: { flexDirection: "row", gap: 12 },
  navBtn: { flex: 1, padding: 16, borderRadius: 14, alignItems: "center" },
  navText: { fontSize: 16, fontWeight: "800" },
});