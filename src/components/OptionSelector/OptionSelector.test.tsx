import React from "react";
import TestRenderer, { act } from "react-test-renderer";
import OptionSelector from "./index";

let mockDir: "ltr" | "rtl" = "ltr";

jest.mock("nativewind", () => ({
  useColorScheme: () => ({ colorScheme: "light" }),
}));

jest.mock("react-i18next", () => ({
  useTranslation: () => ({
    i18n: {
      dir: () => mockDir,
    },
  }),
}));

jest.mock("@expo/vector-icons", () => ({
  Ionicons: (props: Record<string, unknown>) => {
    const ReactActual = jest.requireActual("react");
    const { View } = jest.requireActual("react-native");
    return ReactActual.createElement(View, {
      testID: "option-selector-icon",
      ...props,
    });
  },
}));

describe("OptionSelector", () => {
  beforeEach(() => {
    mockDir = "ltr";
  });

  it("flips chevron-back and chevron-forward icons when switching between LTR and RTL", () => {
    const { View } = jest.requireActual("react-native");
    let renderer!: TestRenderer.ReactTestRenderer;
    act(() => {
      renderer = TestRenderer.create(
        <OptionSelector
          onPressBack={jest.fn()}
          onPressForward={jest.fn()}
          value={{ label: "Week", value: "week" }}
        />,
      );
    });

    const ltrIcons = renderer.root
      .findAllByType(View)
      .filter((node) => node.props.testID === "option-selector-icon");
    expect(ltrIcons.map((node) => node.props.name)).toEqual([
      "chevron-back",
      "chevron-forward",
    ]);

    mockDir = "rtl";
    act(() => {
      renderer.update(
        <OptionSelector
          onPressBack={jest.fn()}
          onPressForward={jest.fn()}
          value={{ label: "الأسبوع", value: "week" }}
        />,
      );
    });

    const rtlIcons = renderer.root
      .findAllByType(View)
      .filter((node) => node.props.testID === "option-selector-icon");
    expect(rtlIcons.map((node) => node.props.name)).toEqual([
      "chevron-forward",
      "chevron-back",
    ]);
  });
});
