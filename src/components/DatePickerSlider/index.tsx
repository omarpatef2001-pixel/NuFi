import { getDateLocale } from "@/src/i18n/dateLocale";
import {
  addDays,
  eachDayOfInterval,
  format,
  isSameDay,
  startOfDay,
  subDays,
} from "date-fns";
import { useEffect, useMemo, useRef, useState } from "react";
import { FlatList, Pressable, Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import { DatePickerSliderProps } from "./types";

const DatePickerSlider = ({
  daysAgo = 14,
  onDateChange,
}: DatePickerSliderProps) => {
  const { i18n } = useTranslation();
  const flatListRef = useRef<FlatList<Date>>(null);
  const hasInitiallyCentered = useRef(false);
  const [viewportWidth, setViewportWidth] = useState(0);
  const today = useMemo(() => startOfDay(new Date()), []);

  const [selectedDate, setSelectedDate] = useState<Date>(today);

  const dates = useMemo(
    () =>
      eachDayOfInterval({
        start: subDays(today, daysAgo),
        end: addDays(today, 3),
      }),
    [daysAgo, today],
  );

  const visibleItemCount =
    viewportWidth >= 900 ? 9 : viewportWidth >= 600 ? 7 : 5;
  const gap = viewportWidth < 400 ? 6 : 8;
  const horizontalPadding = viewportWidth < 400 ? 8 : 12;
  const calculatedItemWidth =
    viewportWidth > 0
      ? (viewportWidth -
          horizontalPadding * 2 -
          gap * (visibleItemCount - 1)) /
        visibleItemCount
      : 64;
  const itemWidth = Math.max(52, Math.min(84, calculatedItemWidth));
  const itemHeight = viewportWidth < 400 ? 64 : 72;
  const step = itemWidth + gap;
  const contentSidePadding =
    viewportWidth > 0
      ? Math.max(horizontalPadding, (viewportWidth - itemWidth) / 2)
      : horizontalPadding;

  const handleSelectDate = (date: Date) => {
    const isAlreadySelected = isSameDay(date, selectedDate);
    const nextDate =
      isAlreadySelected && !isSameDay(date, today) ? today : date;

    setSelectedDate(nextDate);
    onDateChange?.(nextDate);
  };

  useEffect(() => {
    if (viewportWidth <= 0) {
      return;
    }

    const selectedIndex = dates.findIndex((date) =>
      isSameDay(date, selectedDate),
    );
    if (selectedIndex < 0) {
      return;
    }

    const animated = hasInitiallyCentered.current;
    hasInitiallyCentered.current = true;
    flatListRef.current?.scrollToIndex({
      index: selectedIndex,
      animated,
      viewPosition: 0.5,
    });
  }, [dates, selectedDate, viewportWidth, itemWidth]);

  return (
    <View
      className="w-full"
      onLayout={(event) => setViewportWidth(event.nativeEvent.layout.width)}
    >
      <FlatList<Date>
        ref={flatListRef}
        data={dates}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{
          gap,
          paddingHorizontal: contentSidePadding,
          paddingVertical: 4,
        }}
        keyExtractor={(item) => item.toISOString()}
        initialScrollIndex={Math.max(0, daysAgo)}
        initialNumToRender={dates.length}
        getItemLayout={(_, index) => ({
          length: step,
          offset: contentSidePadding + step * index,
          index,
        })}
        onScrollToIndexFailed={({ index }) => {
          flatListRef.current?.scrollToOffset({
            offset:
              contentSidePadding +
              step * index -
              (viewportWidth - itemWidth) / 2,
            animated: true,
          });
        }}
        renderItem={({ item }) => {
          const isSelected = isSameDay(item, selectedDate);
          const isCurrentToday = isSameDay(item, today);

          return (
            <Pressable
              onPress={() => handleSelectDate(item)}
              style={{ width: itemWidth, height: itemHeight }}
              className={`items-center justify-center rounded-2xl border transition-all ${
                isSelected
                  ? "border-emerald-600 bg-emerald-600 shadow-sm dark:border-emerald-500 dark:bg-emerald-500"
                  : isCurrentToday
                    ? "border-emerald-500/50 bg-emerald-50 dark:border-emerald-500/40 dark:bg-emerald-950/40"
                    : "border-gray-200 bg-white dark:border-zinc-800 dark:bg-zinc-900"
              }`}
            >
              <Text
                className={`text-[11px] font-semibold ${
                  isSelected
                    ? "text-white"
                    : isCurrentToday
                      ? "text-emerald-700 dark:text-emerald-400"
                      : "text-gray-500 dark:text-gray-400"
                }`}
              >
                {format(item, "EEE", {
                  locale: getDateLocale(i18n.language),
                })}
              </Text>
              <Text
                className={`mt-0.5 text-base font-extrabold ${
                  isSelected
                    ? "text-white"
                    : isCurrentToday
                      ? "text-emerald-800 dark:text-emerald-300"
                      : "text-gray-900 dark:text-white"
                }`}
              >
                {format(item, "dd")}
              </Text>
            </Pressable>
          );
        }}
      />
    </View>
  );
};

export default DatePickerSlider;
