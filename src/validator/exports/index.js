import { ExportPayloadSchema } from "./schema.js";
import InvariantError from "../../exceptions/InvariantError.js";

const ExportsValidator = {
  validateExportPayload: (payload) => {
    const { error } = ExportPayloadSchema.validate(payload);
    if (error) throw new InvariantError(error.message);
  },
};

export default ExportsValidator;
