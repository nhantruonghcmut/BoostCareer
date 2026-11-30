import { S3Client } from "@aws-sdk/client-s3";
import env from "./env.js";

const { region, endpoint, forcePathStyle, accessKeyId, secretAccessKey } = env.s3;

export default new S3Client({
  region,
  endpoint,
  forcePathStyle,
  credentials: {
    accessKeyId,
    secretAccessKey: endpoint ? secretAccessKey : decodeURIComponent(secretAccessKey),
  },
  ...(endpoint && {
    requestChecksumCalculation: "WHEN_REQUIRED",
    responseChecksumValidation: "WHEN_REQUIRED",
  }),
});
