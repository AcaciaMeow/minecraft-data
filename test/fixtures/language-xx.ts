// Fixture language for the lazy-loading tests; the shape is checked where it is loaded.
export default {
  locale: "xx",
  name: "Test Language",
  messages: { "app.brand": "Test Data" },
  fieldGroups: {},
  fields: {
    blocks: {
      destroyTime: {
        label: "Tempo di distruzione",
        description: "Durezza in secondi; -1 significa indistruttibile.",
      },
    },
  },
};
