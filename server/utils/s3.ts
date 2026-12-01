import { S3Client } from "@aws-sdk/client-s3";
import { useRuntimeConfig } from "nitro/runtime-config";

const runtimeConfig = useRuntimeConfig();

export const s3Client = new S3Client({
  region: runtimeConfig.s3.region,
  credentials: {
    accessKeyId: runtimeConfig.s3.accessKey,
    secretAccessKey: runtimeConfig.s3.secretKey,
  },
  endpoint: runtimeConfig.s3.endpointUrl,
  forcePathStyle: true,
});

export const getAssetUrl = (key: string) => {
  return `${runtimeConfig.s3.assetUrl}/${key}`;
};
