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
import {
  Pressable,
  ScrollView,
  Text,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type ScrollViewInstance,
} from "react-native";
import { useTranslation } from "react-i18next";
import { DatePickerSliderProps } from "./types";

const DatePickerSlider = ({
  daysAgo = 30,
  onDateChange,
}: DatePickerSliderProps) => {
  const { i18n } = useTranslation();
  const scrollViewRef = useRef<ScrollViewInstance>(null);
  const hasUserInteracted = useRef(false);
  const scrollSettleTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [viewportWidth, setViewportWidth] = useState(0);
  const today = useMemo(() => startOfDay(new Date()), []);
  const [selectedDate, setSelectedDate] = useState<Date>(today);

  const dates = useMemo(
    () =>
      eachDayOfInterval({
        start: subDays(today, daysAgo),
        end: addDays(today, daysAgo),
      }),
    [daysAgo, today],
  );

  const visibleItemCount =
    viewportWidth >= 900
      ? 9
      : viewportWidth >= 600
        ? 7
        : viewportWidth >= 360
          ? 5
          : 5;
  const gap = viewportWidth < 360 ? 4 : viewportWidth < 600 ? 6 : 8;
  const horizontalPadding = viewportWidth < 360 ? 8 : 12;
  const calculatedItemWidth =
    viewportWidth > 0
      ? (viewportWidth - horizontalPadding * 2 - gap * (visibleItemCount - 1)) /
        visibleItemCount
      : 56;
  const itemWidth = Math.max(40, Math.min(76, calculatedItemWidth));
  const itemHeight = viewportWidth < 400 ? 64 : 72;
  const step = itemWidth + gap;
  const contentSidePadding =
    viewportWidth > 0
      ? Math.max(0, (viewportWidth - itemWidth) / 2)
      : horizontalPadding;

  const commitSelection = (date: Date) => {
    if (isSameDay(date, selectedDate)) {
      return;
    }

    setSelectedDate(date);
    onDateChange?.(date);
  };

  const handleSelectDate = (date: Date) => {
    hasUserInteracted.current = true;
    const nextDate =
      isSameDay(date, selectedDate) && !isSameDay(date, today) ? today : date;
    const index = dates.findIndex((entry) => isSameDay(entry, nextDate));

    setSelectedDate(nextDate);
    onDateChange?.(nextDate);

    if (index >= 0) {
      scrollViewRef.current?.scrollTo({
        x: index * step,
        y: 0,
        animated: true,
      });
    }
  };

  const commitCenteredDate = (scrollOffset: number) => {
    if (step <= 0) {
      return;
    }

    const centeredIndex = Math.max(
      0,
      Math.min(dates.length - 1, Math.round(scrollOffset / step)),
    );
    const centeredDate = dates[centeredIndex];

    if (centeredDate) {
      commitSelection(centeredDate);
    }
  };

  const handleScrollEnd = ({
    nativeEvent,
  }: NativeSyntheticEvent<NativeScrollEvent>) => {
    commitCenteredDate(nativeEvent.contentOffset.x);
  };

  const handleScroll = ({
    nativeEvent,
  }: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (scrollSettleTimer.current) {
      clearTimeout(scrollSettleTimer.current);
    }

    const scrollOffset = nativeEvent.contentOffset.x;
    scrollSettleTimer.current = setTimeout(() => {
      commitCenteredDate(scrollOffset);
    }, 120);
  };

  useEffect(() => {
    if (viewportWidth <= 0 || hasUserInteracted.current) {
      return;
    }

    const todayIndex = dates.findIndex((date) => isSameDay(date, today));
    if (todayIndex < 0) {
      return;
    }

    scrollViewRef.current?.scrollTo({
      x: todayIndex * step,
      y: 0,
      animated: false,
    });
  }, [dates, step, today, viewportWidth]);

  useEffect(
    () => () => {
      if (scrollSettleTimer.current) {
        clearTimeout(scrollSettleTimer.current);
      }
    },
    [],
  );

  return (
    <View
      className="w-full"
      style={{
        alignSelf: "stretch",
        maxWidth: "100%",
        minWidth: 0,
        overflow: "hidden",
        width: "100%",
      }}
      onLayout={(event) => {
        const nextWidth = event.nativeEvent.layout.width;
        setViewportWidth((currentWidth) =>
          Math.abs(currentWidth - nextWidth) < 1 ? currentWidth : nextWidth,
        );
      }}
    >
      <ScrollView
        ref={scrollViewRef}
        horizontal
        nestedScrollEnabled
        showsHorizontalScrollIndicator={false}
        bounces={false}
        decelerationRate="fast"
        scrollEventThrottle={16}
        style={{ direction: "ltr", flexGrow: 0, minWidth: 0, width: "100%" }}
        contentContainerStyle={{
          alignItems: "center",
          direction: "ltr",
          gap,
          paddingHorizontal: contentSidePadding,
          paddingVertical: 4,
        }}
        onTouchStart={() => {
          hasUserInteracted.current = true;
        }}
        onScrollBeginDrag={() => {
          hasUserInteracted.current = true;
        }}
        onScroll={handleScroll}
        onScrollEndDrag={handleScrollEnd}
        onMomentumScrollEnd={handleScrollEnd}
      >
        {dates.map((date) => {
          const isSelected = isSameDay(date, selectedDate);
          const isCurrentToday = isSameDay(date, today);

          return (
            <Pressable
              key={date.toISOString()}
              onPress={() => handleSelectDate(date)}
              style={{ height: itemHeight, width: itemWidth }}
              className={`items-center justify-center rounded-2xl border ${
                isSelected
                  ? "border-emerald-600 bg-emerald-600 shadow-sm dark:border-emerald-500 dark:bg-emerald-500"
                  : isCurrentToday
                    ? "border-emerald-500/60 bg-emerald-100 dark:border-emerald-400/60 dark:bg-emerald-900/60"
                    : "border-gray-200 bg-white dark:border-zinc-800 dark:bg-zinc-900"
              }`}
            >
              <Text
                className={`text-[11px] font-semibold ${
                  isSelected
                    ? "text-white"
                    : isCurrentToday
                      ? "text-emerald-700 dark:text-emerald-300"
                      : "text-gray-500 dark:text-gray-400"
                }`}
              >
                {format(date, "EEE", {
                  locale: getDateLocale(i18n.language),
                })}
              </Text>
              <Text
                className={`mt-0.5 text-base font-extrabold ${
                  isSelected
                    ? "text-white"
                    : isCurrentToday
                      ? "text-emerald-800 dark:text-emerald-200"
                      : "text-gray-900 dark:text-white"
                }`}
              >
                {format(date, "dd")}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
};

export default DatePickerSlider;
