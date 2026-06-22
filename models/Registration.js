const mongoose = require("mongoose");

const CompetitionEntrySchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    name: { type: String, required: true },
    fee: { type: Number, required: true },
    players: { type: Number, default: 1 },
    squadOption: { type: String, default: null },
  },
  { _id: false }
);

const RegistrationSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true },
    instituteName: { type: String, required: true },
    contact: { type: String, required: true },
    competitions: {
      type: [CompetitionEntrySchema],
      required: true,
      validate: (v) => Array.isArray(v) && v.length > 0,
    },
    totalFee: { type: Number, required: true },
    screenshotPath: { type: String, required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Registration", RegistrationSchema);
