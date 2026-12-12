import { translateText } from "@/src/i18n";
import Button from "@/src/components/Button";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useState } from "react";
import { Image, Pressable, Text, View } from "react-native";
import { useTranslation } from "react-i18next";

export default function CameraWeb() {
  const { t, i18n } = useTranslation();
  const isRTL = i18n.dir() === "rtl";
  const [photo, setPhoto] = useState<string>();

  const choosePhoto = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.capture = "environment";
    input.onchange = () => {
      const file = input.files?.[0];
      if (file) {
        if (photo) {
          URL.revokeObjectURL(photo);
        }
        setPhoto(URL.createObjectURL(file));
      }
    };
    input.click();
  };

  return (
    <View className="flex-1 items-center justify-between gap-5 bg-gray-900 p-6">
      <View
        style={{ direction: isRTL ? "rtl" : "ltr" }}
        className="w-full flex-row items-center justify-start"
      >
        <Pressable
          testID="camera-back-button"
          accessibilityRole="button"
          accessibilityLabel={t("General.BACK")}
          onPress={() => {
            if (typeof router.canGoBack === "function" ? router.canGoBack() : true) {
              router.back();
            } else {
              router.replace("/(auth)/(tabs)/(foods)");
            }
          }}
          className="flex-row items-center gap-1 rounded-xl bg-gray-800/90 px-3 py-2"
        >
          <Ionicons
            name={isRTL ? "arrow-forward" : "arrow-back"}
            size={20}
            color="#ffffff"
          />
          <Text className="text-sm font-semibold text-white">
            {t("General.BACK")}
          </Text>
        </Pressable>
      </View>
      <Text className="text-center text-xl font-bold text-white">
        {translateText("Web photo preview ")}
      </Text>
      <Text className="text-center text-base text-gray-200">
        {translateText(
          "Choose an image to preview the food-analysis flow. The web preview uses a local sample result and does not upload your image. ",
        )}
      </Text>
      {photo ? (
        <Image
          source={{ uri: photo }}
          style={{ resizeMode: "cover" }}
          className="h-64 w-64 rounded-2xl"
        />
      ) : (
        <Pressable
          accessibilityRole="button"
          onPress={choosePhoto}
          className="rounded-xl border border-gray-500 px-5 py-4"
        >
          <Text className="text-white">{translateText("Choose an image")}</Text>
        </Pressable>
      )}
      {photo && (
        <View className="w-full gap-3">
          <Button
            label={translateText("Continue to preview")}
            onPress={() =>
              router.push({
                pathname: "/photoUpload",
                params: { photo },
              })
            }
          />
          <Button
            label={translateText("Choose another image")}
            onPress={choosePhoto}
          />
        </View>
      )}
      <Text className="text-center text-xs text-gray-400">
        {translateText(
          "Temporary web-only substitute. Camera and AI analysis remain available through the native mobile flow. ",
        )}
      </Text>
    </View>
  );
}
