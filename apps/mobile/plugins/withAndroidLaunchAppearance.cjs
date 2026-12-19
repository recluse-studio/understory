const themeVariables = require("../generated-uniwind-default-theme-variables.json");
const {
  AndroidConfig,
  withAndroidColors,
  withAndroidColorsNight,
  withAndroidStyles,
  withMainApplication,
} = require("expo/config-plugins");

// Before Android 12 the system cannot remember an app's explicit night mode.
const restore = `
    if (android.os.Build.VERSION.SDK_INT < android.os.Build.VERSION_CODES.S) {
      val appearance = getSharedPreferences("appearance", MODE_PRIVATE)
      if (appearance.contains("light")) {
        androidx.appcompat.app.AppCompatDelegate.setDefaultNightMode(
          if (appearance.getBoolean("light", false)) androidx.appcompat.app.AppCompatDelegate.MODE_NIGHT_NO
          else androidx.appcompat.app.AppCompatDelegate.MODE_NIGHT_YES
        )
      }
    }`;

const setPrimary = (colors) => (mod) => {
  mod.modResults = AndroidConfig.Colors.assignColorValue(mod.modResults, {
    name: "colorPrimary",
    value: colors["--color-primary"],
  });
  return mod;
};

module.exports = (config) => {
  config = withAndroidColors(config, setPrimary(themeVariables.light));
  config = withAndroidColorsNight(config, setPrimary(themeVariables.dark));
  config = withAndroidStyles(config, (mod) => {
    const parent = AndroidConfig.Styles.getAppThemeGroup();
    for (const [name, value] of [
      ["android:windowBackground", "@color/splashscreen_background"],
      ["android:colorBackground", "@color/splashscreen_background"],
      ["colorAccent", "@color/colorPrimary"],
    ]) {
      mod.modResults = AndroidConfig.Styles.assignStylesValue(mod.modResults, {
        name,
        value,
        parent,
        add: true,
      });
    }
    return mod;
  });
  return withMainApplication(config, (mod) => {
    const app = mod.modResults;
    const anchor = "super.onCreate()";
    if (app.language !== "kt" || !app.contents.includes(anchor)) {
      throw new Error("Could not find MainApplication.onCreate in the Expo template.");
    }
    if (!app.contents.includes(restore)) {
      app.contents = app.contents.replace(anchor, anchor + restore);
    }
    return mod;
  });
};
