const { withMod } = require("expo/config-plugins");

// Expo creates the Light/Dark color asset but leaves a logo-free storyboard on systemBackground.
module.exports = (config) =>
  withMod(config, {
    platform: "ios",
    mod: "splashScreenStoryboard",
    action(mod) {
      const document = mod.modResults.document;
      const view = document.scenes[0].scene[0].objects[0].viewController[0].view[0];
      view.color = [{ $: { key: "backgroundColor", name: "SplashScreenBackground" } }];
      if (!view.subviews?.[0]?.imageView?.length) {
        delete view.constraints;
        delete document.resources[0].image;
      }
      return mod;
    },
  });
