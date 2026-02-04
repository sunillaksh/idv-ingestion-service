const express = require("express");
const { v4: uuidv4 } = require("uuid");
const { ingestions, externalIndex } = require("./store");
const { runEnrichment } = require("./worker");
const { log } = require("./logger");

const router = express.Router();

router.post("/ingest", (req, res) => {
  const { source, entity, external_id, data } = req.body;

  if (!source || !entity || !external_id || !data) {
    return res.status(400).json({ error: "Invalid payload" });
  }

  if (externalIndex.has(external_id)) {
    const existingId = externalIndex.get(external_id);
    log("info", "Duplicate ingestion prevented", { external_id });
    return res.json({ ingestion_id: existingId, status: "DUPLICATE" });
  }

  const ingestionId = uuidv4();

  const record = {
    ingestionId,
    source,
    entity,
    external_id,
    rawData: data,
    normalizedData: {
      ...data,
      entity,
      source
    },
    status: "PROCESSING",
    createdAt: new Date().toISOString()
  };

  ingestions.set(ingestionId, record);
  externalIndex.set(external_id, ingestionId);

  log("info", "Ingestion accepted", { ingestionId });

  runEnrichment(ingestionId);

  res.status(201).json({ ingestion_id: ingestionId });
});

router.get("/ingest/:id/status", (req, res) => {
  const record = ingestions.get(req.params.id);

  if (!record) {
    return res.status(404).json({ error: "Not found" });
  }

  res.json({
    ingestion_id: record.ingestionId,
    status: record.status
  });
});

module.exports = router;
