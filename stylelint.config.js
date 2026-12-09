export default {
  extends: ["stylelint-config-standard"],
  ignoreFiles: ["dist/**"],
  rules: {
    // Rules are grouped by role (base, modifier, state), not by selector specificity.
    "no-descending-specificity": null,
  },
};
