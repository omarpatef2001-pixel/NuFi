import React from "react";
import { ScrollView, Text, View } from "react-native";
import TestRenderer, { act } from "react-test-renderer";
import { addDays, startOfDay, subDays } from "date-fns";
import DatePickerSlider from "./index";

jest.mock("react-i18next", () => ({
  useTranslation: () => ({
    i18n: { language: "en" },
  }),
}));

const getDates = (daysAgo: number) => {
  const today = startOfDay(new Date());
  return {
    today,
    dates: Array.from({ length: daysAgo * 2 + 1 }, (_, index) =>
      addDays(subDays(today, daysAgo), index),
    ),
  };
};

describe("DatePickerSlider", () => {
  it("fits its viewport and updates the selection when horizontal scrolling ends", () => {
    const onDateChange = jest.fn();
    let renderer!: TestRenderer.ReactTestRenderer;

    act(() => {
      renderer = TestRenderer.create(
        <DatePickerSlider daysAgo={14} onDateChange={onDateChange} />,
      );
    });

    const container = renderer.root
      .findAllByType(View)
      .find((view) => typeof view.props.onLayout === "function");
    const scrollView = renderer.root.findByType(ScrollView);

    expect(container?.props.style).toEqual(
      expect.objectContaining({
        alignSelf: "stretch",
        maxWidth: "100%",
        minWidth: 0,
        overflow: "hidden",
        width: "100%",
      }),
    );
    expect(scrollView.props.style).toEqual(
      expect.objectContaining({ minWidth: 0, width: "100%" }),
    );
    expect(scrollView.props.snapToInterval).toBeUndefined();

    act(() => {
      container?.props.onLayout({ nativeEvent: { layout: { width: 340 } } });
    });

    const dateButtons = () =>
      renderer.root.findAll((node) => typeof node.props.onPress === "function");
    const itemWidth = dateButtons()[0].props.style.width;
    const gap = scrollView.props.contentContainerStyle.gap;
    const selectedIndex = 6;

    act(() => {
      scrollView.props.onScrollEndDrag({
        nativeEvent: {
          contentOffset: { x: selectedIndex * (itemWidth + gap), y: 0 },
        },
      });
    });

    const { dates } = getDates(14);
    expect(onDateChange).toHaveBeenLastCalledWith(dates[selectedIndex]);
  });

  it("updates the selected date after scroll events settle", () => {
    jest.useFakeTimers();
    const onDateChange = jest.fn();
    let renderer!: TestRenderer.ReactTestRenderer;

    try {
      act(() => {
        renderer = TestRenderer.create(
          <DatePickerSlider daysAgo={14} onDateChange={onDateChange} />,
        );
      });

      const scrollView = renderer.root.findByType(ScrollView);
      const dateButtons = renderer.root.findAll(
        (node) => typeof node.props.onPress === "function",
      );
      const itemWidth = dateButtons[0].props.style.width;
      const gap = scrollView.props.contentContainerStyle.gap;
      const selectedIndex = 5;

      act(() => {
        scrollView.props.onScroll({
          nativeEvent: {
            contentOffset: { x: selectedIndex * (itemWidth + gap), y: 0 },
          },
        });
        jest.advanceTimersByTime(120);
      });

      expect(onDateChange).toHaveBeenLastCalledWith(
        getDates(14).dates[selectedIndex],
      );
    } finally {
      jest.useRealTimers();
    }
  });

  it("returns to today when the currently selected past date is pressed again", () => {
    const onDateChange = jest.fn();
    const daysAgo = 14;
    let renderer!: TestRenderer.ReactTestRenderer;

    act(() => {
      renderer = TestRenderer.create(
        <DatePickerSlider daysAgo={daysAgo} onDateChange={onDateChange} />,
      );
    });

    const pastDateIndex = 9;
    const dateButtons = () =>
      renderer.root.findAll((node) => typeof node.props.onPress === "function");
    const pastDateButton = dateButtons()[pastDateIndex];
    const pastDate = getDates(daysAgo).dates[pastDateIndex];

    act(() => {
      pastDateButton.props.onPress();
    });
    expect(onDateChange).toHaveBeenLastCalledWith(pastDate);

    act(() => {
      dateButtons()[pastDateIndex].props.onPress();
    });
    expect(onDateChange).toHaveBeenLastCalledWith(getDates(daysAgo).today);

    const selectedButton = renderer.root
      .findAll((node) => typeof node.props.onPress === "function")
      .find((button) => button.props.className.includes("bg-emerald-600"));
    expect(selectedButton?.findAllByType(Text).at(-1)?.props.children).toBe(
      getDates(daysAgo).today.getDate().toString().padStart(2, "0"),
    );
  });
});
