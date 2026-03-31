const { Router } = require("express");
const ctrl = require("./services.controller");
const { authenticate } = require("../../middleware/auth");
const { authorize } = require("../../middleware/authorize");
const { validate } = require("../../middleware/validate");
const {
  createServiceSchema,
  updateServiceSchema,
} = require("./services.validation");

const router = Router();

// GET  /api/services          — public, paginated
router.get("/", ctrl.listServices);

// GET  /api/services/my       — vendor's services
router.get("/my", authenticate, authorize("VENDOR"), ctrl.getMyServices);

// GET  /api/services/:id
router.get("/:id", ctrl.getServiceById);

// POST /api/services          — vendor only
router.post(
  "/",
  authenticate,
  authorize("VENDOR"),
  validate(createServiceSchema),
  ctrl.createService,
);

// PUT  /api/services/:id      — owner vendor
router.put(
  "/:id",
  authenticate,
  authorize("VENDOR"),
  validate(updateServiceSchema),
  ctrl.updateService,
);

// PATCH /api/services/:id/disable
router.patch(
  "/:id/disable",
  authenticate,
  authorize("VENDOR"),
  ctrl.disableService,
);

// PATCH /api/services/:id/enable
router.patch(
  "/:id/enable",
  authenticate,
  authorize("VENDOR"),
  ctrl.enableService,
);

module.exports = router;
