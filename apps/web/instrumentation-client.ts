if (process.env.NODE_ENV === "development") {
  // The optional panel installs its clock before the playground starts.
  try {
    require("@aiforui/lapse/panel").mountLapse({ position: "bottom-left" });
  } catch (error) {
    console.warn("Lapse inspector unavailable", error);
  }
}
