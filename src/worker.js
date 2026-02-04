const { ingestions } = require("./store");
const { log } = require("./logger");

function runEnrichment(ingestionId) {
  setTimeout(() => {
    const record = ingestions.get(ingestionId);
    if (!record) return;

    try {
      record.normalizedData.enriched_at = new Date().toISOString();
      record.status = "COMPLETED";

      log("info", "Enrichment completed", { ingestionId });
    } catch (err) {
      record.status = "FAILED";
      record.error = err.message;

      log("error", "Enrichment failed", { ingestionId, error: err.message });
    }
  }, 1000);
}

module.exports = { runEnrichment };
