import {
  CUSTOMIZATION_SCREENS,
  canonicalizeBuiltinWidgetId,
  createDefaultLayout,
  getBuiltInWidgets,
  normalizeCustomizationScreen,
} from "./builtInRegistry";
import { getCustomizationScreenRoute } from "./screenRoutes";
import { GRID_RESOLUTIONS } from "@/src/utils/layoutGrid";

jest.mock("@/src/utils/addonManager", () => ({
  getInstalledStandaloneWidgets: jest.fn().mockResolvedValue({}),
}));

describe("built-in widget registry", () => {
  it("uses the canonical achievements screen and migrates legacy screen ids", () => {
    expect(CUSTOMIZATION_SCREENS.map(({ id }) => id)).toContain("achievements");
    expect(normalizeCustomizationScreen("achivements")).toBe("achievements");
    expect(normalizeCustomizationScreen("nutrition")).toBe("foods");
  });

  it("maps every customizable screen to its live route", () => {
    for (const screen of CUSTOMIZATION_SCREENS) {
      expect(getCustomizationScreenRoute(screen.id)).toBeTruthy();
    }
    expect(getCustomizationScreenRoute("unregistered")).toBeUndefined();
  });

  it("includes audited secondary-screen descriptors in the existing registry", () => {
    const secondaryIds = [
      "navigation.meal_history",
      "addons_store.shortcut",
      "hydration.add_water",
      "health.measurement",
      "food.detail",
      "achievement.detail",
      "transformation.method",
      "onboarding.slides",
      "auth.login",
      "auth.register",
    ];
    const widgets = getBuiltInWidgets();

    expect(widgets.map((widget) => widget.id)).toEqual(
      expect.arrayContaining(secondaryIds),
    );
    expect(canonicalizeBuiltinWidgetId("navigation.addon_store")).toBe(
      "addons_store.shortcut",
    );
  });

  it("includes the Home top shortcut buttons as customizable compact items at top edges", () => {
    const homeWidgets = getBuiltInWidgets("home");
    const mealHistory = homeWidgets.find(
      (widget) => widget.id === "navigation.meal_history",
    );
    const addonStore = homeWidgets.find(
      (widget) => widget.id === "addons_store.shortcut",
    );
    expect(mealHistory).toMatchObject({
      screenId: "home",
      defaultSize: "compact",
      locked: false,
      integration: { component: "home.mealHistory" },
    });
    expect(addonStore).toMatchObject({
      screenId: "home",
      defaultSize: "compact",
      locked: false,
      integration: { component: "home.addonStore" },
    });

    const layout = createDefaultLayout("home", GRID_RESOLUTIONS.standard);
    const mealItem = layout.find(
      (item) => item.widgetId === "navigation.meal_history",
    );
    const addonItem = layout.find(
      (item) => item.widgetId === "addons_store.shortcut",
    );
    const dailyTargets = layout.find(
      (item) => item.widgetId === "daily_targets.summary",
    );
    expect(mealItem).toMatchObject({ row: 0, col: 0, colSpan: 2, rowSpan: 2 });
    expect(addonItem).toMatchObject({
      row: 0,
      col: GRID_RESOLUTIONS.standard.columns - 2,
      colSpan: 2,
      rowSpan: 2,
    });
    expect(dailyTargets?.row).toBe(2);
  });

  it("configures the Home voice microphone button as a customizable inline circular item", () => {
    const homeWidgets = getBuiltInWidgets("home");
    const voiceMic = homeWidgets.find(
      (widget) => widget.id === "voice_input.floating_mic",
    );
    expect(voiceMic).toMatchObject({
      screenId: "home",
      defaultSize: "compact",
      locked: false,
      integration: { component: "home.voiceInput", presentation: "inline" },
      sizing: { minHeight: 65 },
    });

    const layout = createDefaultLayout("home", GRID_RESOLUTIONS.standard);
    const micItem = layout.find(
      (item) => item.widgetId === "voice_input.floating_mic",
    );
    expect(micItem).toMatchObject({
      col: GRID_RESOLUTIONS.standard.columns - 4,
      colSpan: 4,
      rowSpan: 3,
      visible: true,
      locked: false,
    });
  });

  it("provides complete descriptors with prefix.suffix ids and real integrations", () => {
    const widgets = getBuiltInWidgets();
    const ids = new Set<string>();

    expect(widgets.length).toBeGreaterThan(0);
    for (const widget of widgets) {
      expect(widget.id).toMatch(/^[a-z0-9_]+\.[a-z0-9_]+$/);
      expect(ids.has(widget.id)).toBe(false);
      ids.add(widget.id);
      expect(widget.capabilityPrefix).toBe(widget.id);
      expect(widget.deliveryTarget).toBe("standalone_widget");
      expect(widget.renderKind).toBeTruthy();
      expect(widget.sizing.supportedSizes).toEqual(widget.supportedSizes);
      expect(widget.supportedSizes).toContain(widget.defaultSize);
      expect(widget.integration?.component).toBeTruthy();
      expect(widget.targetScreens).toEqual(
        expect.arrayContaining([expect.any(String)]),
      );
      expect(Array.isArray(widget.capabilities)).toBe(true);
      expect(Array.isArray(widget.dataSources)).toBe(true);
    }

    expect(widgets.filter((widget) => widget.locked).map((widget) => widget.id))
      .toEqual(expect.arrayContaining([
        "settings.customization",
        "settings.language",
        "settings.logout",
      ]));
  });
});
