import {
  CompleteMultipartUploadCommandOutput,
  DeleteObjectCommand,
  DeleteObjectCommandOutput,
  DeleteObjectsCommand,
  DeleteObjectsCommandOutput,
  GetObjectCommand,
  GetObjectCommandOutput,
  ListObjectsV2Command,
  ListObjectsV2CommandOutput,
  ObjectCannedACL,
  PutObjectAclCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import {
  APPLICATION_NAME,
  AWS_S3_ACCESS_KEY_ID,
  AWS_S3_EXPIRES_IN,
  AWS_S3_SECRET_KEY,
  BUKET,
  REGION,
} from "../../config.js";
import { randomUUID } from "node:crypto";
import { BadRequestException } from "../exceptions/domain.exception.js";
import { StorageApproacheEnum } from "../enum/multer.enum.js";
import { Upload, Progress } from "@aws-sdk/lib-storage";
import { createReadStream } from "node:fs";

import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
export class CloudServices {
  private readonly client: S3Client;
  constructor() {
    this.client = new S3Client({
      region: REGION,
      credentials: {
        accessKeyId: AWS_S3_ACCESS_KEY_ID,
        secretAccessKey: AWS_S3_SECRET_KEY,
      },
    });
  }

  private generateKey({
    path,
    file,
  }: {
    path: string;
    file: Express.Multer.File;
  }) {
    return `${APPLICATION_NAME}/${path}/${randomUUID()}_${file.originalname}`;
  }

  async createPresignedUploadAssetLink({
    ContentType,
    Bucket = BUKET,
    path = "public",
    OriginalFileName,
    expiresIn = AWS_S3_EXPIRES_IN,
  }: {
    ContentType: string;
    OriginalFileName: string;
    Bucket?: string;
    path?: string;
    expiresIn?: number;
  }): Promise<{ url: string; Key: string }> {
    const commend = new PutObjectCommand({
      Bucket,
      Key: this.generateKey({
        path,
        file: { originalname: OriginalFileName } as Express.Multer.File,
      }),
      ContentType,
    });

    if (!commend.input.Key) {
      throw new BadRequestException("Fail To Upload This Assest");
    }

    const url = await getSignedUrl(this.client, commend, {
      expiresIn: expiresIn,
    });

    return { url, Key: commend.input.Key };
  }
  async createPresignedFetchAssetLink({
    Bucket = BUKET,
    Key,
    download = 'false',
    expiresIn = AWS_S3_EXPIRES_IN,
    fileName,
  }: {
    Bucket?: string;
    Key: string;
    download?: 'true' | 'false';
    expiresIn?: number;
    fileName?: string | undefined;
  }): Promise<string> {
    const commend = new GetObjectCommand({
      Bucket,
      Key,
      ResponseContentDisposition: download === 'true' ? `attachment; filename=${fileName || Key.split('/').pop()}` : undefined,
    });

   

    return await getSignedUrl(this.client, commend, {
      expiresIn: expiresIn,
    });

  
  }

  async uploadAsset({
    file,
    ACL = ObjectCannedACL.private,
    Bucket = BUKET,
    path = "public",
  }: {
    file: Express.Multer.File;
    ACL?: ObjectCannedACL;
    Bucket?: string;
    path: string;
  }): Promise<string> {
    const commend = new PutObjectCommand({
      Bucket,
      Key: this.generateKey({ path, file }),
      ACL,
      Body: file.buffer,
      ContentType: file.mimetype,
    });

    if (!commend.input.Key) {
      throw new BadRequestException("Fail To Upload This Assest");
    }
    await this.client.send(commend);
    return commend.input.Key;
  }

  async uploadLargeAsset({
    // storageApproach = StorageApproacheEnum.DISK,
    Bucket = BUKET,
    ACL = ObjectCannedACL.private,
    path = "public",
    file,
    ContentType,
    partSize = 5,
  }: {
    //storageApproach?: StorageApproacheEnum,
    Bucket?: string;
    ACL?: ObjectCannedACL;
    path?: string;
    file: Express.Multer.File;
    ContentType?: string | undefined;
    partSize?: number | undefined;
  }): Promise<CompleteMultipartUploadCommandOutput> {
    const uploadFile = new Upload({
      client: this.client,
      params: {
        Bucket,
        ACL,
        Key: this.generateKey({ path, file }),
        //Body: storageApproach === StorageApproacheEnum.MEMORY ? file.buffer : createReadStream(file.path),
        Body: file.buffer,
        ContentType: file.mimetype || ContentType,
      },
      partSize: partSize * 1024 * 1024,
    });

    uploadFile.on("httpUploadProgress", (progress: Progress) => {
      console.log(progress);
      console.log(
        `Upload file is   ${((progress.loaded as number) / (progress.total as number)) * 100}  % `,
      );
    });
    return await uploadFile.done();
  }

  async uploadAssets({
    Bucket = BUKET,
    ACL = ObjectCannedACL.private,
    path = "public",
    files,
  }: {
    Bucket?: string;
    ACL?: ObjectCannedACL;
    path?: string;
    files: Express.Multer.File[];
  }): Promise<string[]> {
    let urls: string[] = [];

    urls = await Promise.all(
      files.map((file) => {
        return this.uploadAsset({
          Bucket,
          path,
          ACL,

          file,
        });
      }),
    );

    return urls;
  }
  async uploadLargeAssets({
    Bucket = BUKET,
    ACL = ObjectCannedACL.private,
    path = "public",
    partSize = 5,
    files,
  }: {
    Bucket?: string;
    ACL?: ObjectCannedACL;
    path?: string;
    files: Express.Multer.File[];
    partSize?: number | undefined;
  }): Promise<string[]> {
    const urls = await Promise.all(
      files.map((file) => {
        return this.uploadLargeAsset({
          Bucket,
          path,
          ACL,
          partSize,
          file,
        });
      }),
    );

    return urls.map((ele) => ele.Key) as string[];
  }

  async getAsset({
    Bucket = BUKET,
    Key,
  }: {
    Bucket?: string;
    Key: string;
  }): Promise<GetObjectCommandOutput> {
    const commend = new GetObjectCommand({
      Bucket,
      Key,
    });

    return await this.client.send(commend);
  }
  async deleteAsset({
    Bucket = BUKET,
    Key,
  }: {
    Bucket?: string;
    Key: string;
  }): Promise<DeleteObjectCommandOutput> {
    const commend = new DeleteObjectCommand({
      Bucket,
      Key,
    });

    return await this.client.send(commend);
  }
  async deleteAssets({
    Bucket = BUKET,
    Keys,
  }: {
    Bucket?: string;
    Keys: string[];
  }): Promise<DeleteObjectsCommandOutput> {
    const commend = new DeleteObjectsCommand({
      Bucket,
      Delete: {
        Objects: Keys.map((Key) => ({ Key })),
      },
    });

    return await this.client.send(commend);
  }

  async listFoldersDirs({
    Bucket = BUKET,
    Prefix,
  }: {
    Bucket?: string;
    Prefix: string;
  }): Promise<ListObjectsV2CommandOutput> {
    const commend = new ListObjectsV2Command({
      Bucket,
      Prefix: `${APPLICATION_NAME}/${Prefix}`,
    });

    return await this.client.send(commend);
  }

  async deleteFolderByPrefix({
    Bucket = BUKET,
    Prefix = "public",
  }: {
    Bucket?: string;
    Prefix: string;
  }): Promise<DeleteObjectsCommandOutput> {
    const { Contents } = await this.listFoldersDirs({ Bucket, Prefix });
    console.log("Contents:", Contents);
    const Keys =
      Contents?.map((content) => content.Key).filter(
        (key): key is string => key !== undefined,
      ) || [];
    if (Keys.length === 0) {
      throw new BadRequestException("No objects found to delete.");
    }

    return await this.deleteAssets({ Bucket, Keys });
  }
}

export const cloudServices = new CloudServices();
