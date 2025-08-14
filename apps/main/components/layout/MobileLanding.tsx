import React from "react";
import {
  View,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  Dimensions,
  TouchableOpacity,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { Ionicons } from "@expo/vector-icons";
import { Video, ResizeMode } from "expo-av";
import Button from "../ui/Button";
import { useTheme, Text } from "../../design-system";

const { width, height } = Dimensions.get("window");

interface MobileLandingProps {
  onEmpezar: () => void;
  onExplorar: () => void;
  videoUri?: string;
}

const DEFAULT_BG_VIDEO =
  "https://videos.pexels.com/video-files/3125907/3125907-uhd_2560_1440_25fps.mp4";

export default function MobileLanding({
  onEmpezar,
  onExplorar,
  videoUri,
}: MobileLandingProps) {
  const theme = useTheme();

  return (
    <SafeAreaView style={styles.container}>
      <Video
        source={{
          uri: videoUri || DEFAULT_BG_VIDEO,
        }}
        style={styles.videoBackground}
        isLooping
        isMuted
        shouldPlay
        resizeMode={ResizeMode.COVER}
        onError={(error) => console.log("Video error:", error)}
      />
      <View style={styles.overlay} />
      <View
        style={styles.scrollContainer}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero Section */}
        <View style={[styles.heroSection]}>
          <View style={styles.heroContent}>
            <Text
              variant="h2"
              color="inverse"
              style={[styles.heroTitle, { marginBottom: theme.spacing[2] }]}
            >
              Bienvenido a Pulse
            </Text>
            <Text
              variant="body-large"
              color="inverse"
              style={[
                styles.heroSubtitle,
                {
                  marginBottom: theme.spacing[5],
                  paddingHorizontal: theme.spacing[4],
                },
              ]}
            >
              Conecta, descubre y explora un mundo de posibilidades
            </Text>

            {/* Main Action Buttons */}
            <View style={[styles.buttonContainer, { gap: theme.spacing[2] }]}>
              <Button
                title="Empezar"
                onPress={onEmpezar}
                variant="primary"
                size="medium"
                // icon={<Ionicons name="arrow-forward" size={20} color="#fff" />}
                style={{ width: "100%" }}
              />
              <Button
                title="Explorar Pulse"
                onPress={onExplorar}
                variant="ghost"
                size="medium"
                // icon={
                //   <Ionicons name="compass-outline" size={20} color="#fff" />
                // }
                style={{ width: "100%" }}
              />
            </View>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
    position: "relative",
  },
  videoBackground: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  overlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0, 0, 0, 0.45)",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: "rgba(0, 0, 0, 0.9)",
  },
  logo: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#fff",
  },
  menuButton: {
    padding: 8,
  },
  scrollContainer: {
    flex: 1,
    zIndex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  heroSection: {
    flex: 1,
    justifyContent: "center",
    paddingBottom: 40,
  },
  heroContent: {
    alignItems: "center",
    flex: 1,
    paddingHorizontal: 20,
    justifyContent: "flex-end",
  },
  buttonContainer: {
    width: "100%",
    paddingHorizontal: 20,
  },
  heroTitle: {
    textAlign: "left",
  },
  heroSubtitle: {
    textAlign: "center",
    opacity: 0.9,
  },
  fullWidthButton: {
    width: "100%",
  },
});
