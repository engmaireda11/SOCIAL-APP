"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.cloudServices = exports.CloudServices = void 0;
const client_s3_1 = require("@aws-sdk/client-s3");
const config_js_1 = require("../../config.js");
const node_crypto_1 = require("node:crypto");
const domain_exception_js_1 = require("../exceptions/domain.exception.js");
const lib_storage_1 = require("@aws-sdk/lib-storage");
const s3_request_presigner_1 = require("@aws-sdk/s3-request-presigner");
class CloudServices {
    client;
    constructor() {
        this.client = new client_s3_1.S3Client({
            region: config_js_1.REGION,
            credentials: {
                accessKeyId: config_js_1.AWS_S3_ACCESS_KEY_ID,
                secretAccessKey: config_js_1.AWS_S3_SECRET_KEY,
            },
        });
    }
    generateKey({ path, file, }) {
        return `${config_js_1.APPLICATION_NAME}/${path}/${(0, node_crypto_1.randomUUID)()}_${file.originalname}`;
    }
    async createPresignedUploadAssetLink({ ContentType, Bucket = config_js_1.BUKET, path = "public", OriginalFileName, expiresIn = config_js_1.AWS_S3_EXPIRES_IN, }) {
        const commend = new client_s3_1.PutObjectCommand({
            Bucket,
            Key: this.generateKey({
                path,
                file: { originalname: OriginalFileName },
            }),
            ContentType,
        });
        if (!commend.input.Key) {
            throw new domain_exception_js_1.BadRequestException("Fail To Upload This Assest");
        }
        const url = await (0, s3_request_presigner_1.getSignedUrl)(this.client, commend, {
            expiresIn: expiresIn,
        });
        return { url, Key: commend.input.Key };
    }
    async createPresignedFetchAssetLink({ Bucket = config_js_1.BUKET, Key, download = 'false', expiresIn = config_js_1.AWS_S3_EXPIRES_IN, fileName, }) {
        const commend = new client_s3_1.GetObjectCommand({
            Bucket,
            Key,
            ResponseContentDisposition: download === 'true' ? `attachment; filename=${fileName || Key.split('/').pop()}` : undefined,
        });
        return await (0, s3_request_presigner_1.getSignedUrl)(this.client, commend, {
            expiresIn: expiresIn,
        });
    }
    async uploadAsset({ file, ACL = client_s3_1.ObjectCannedACL.private, Bucket = config_js_1.BUKET, path = "public", }) {
        const commend = new client_s3_1.PutObjectCommand({
            Bucket,
            Key: this.generateKey({ path, file }),
            ACL,
            Body: file.buffer,
            ContentType: file.mimetype,
        });
        if (!commend.input.Key) {
            throw new domain_exception_js_1.BadRequestException("Fail To Upload This Assest");
        }
        await this.client.send(commend);
        return commend.input.Key;
    }
    async uploadLargeAsset({ Bucket = config_js_1.BUKET, ACL = client_s3_1.ObjectCannedACL.private, path = "public", file, ContentType, partSize = 5, }) {
        const uploadFile = new lib_storage_1.Upload({
            client: this.client,
            params: {
                Bucket,
                ACL,
                Key: this.generateKey({ path, file }),
                Body: file.buffer,
                ContentType: file.mimetype || ContentType,
            },
            partSize: partSize * 1024 * 1024,
        });
        uploadFile.on("httpUploadProgress", (progress) => {
            console.log(progress);
            console.log(`Upload file is   ${(progress.loaded / progress.total) * 100}  % `);
        });
        return await uploadFile.done();
    }
    async uploadAssets({ Bucket = config_js_1.BUKET, ACL = client_s3_1.ObjectCannedACL.private, path = "public", files, }) {
        let urls = [];
        urls = await Promise.all(files.map((file) => {
            return this.uploadAsset({
                Bucket,
                path,
                ACL,
                file,
            });
        }));
        return urls;
    }
    async uploadLargeAssets({ Bucket = config_js_1.BUKET, ACL = client_s3_1.ObjectCannedACL.private, path = "public", partSize = 5, files, }) {
        const urls = await Promise.all(files.map((file) => {
            return this.uploadLargeAsset({
                Bucket,
                path,
                ACL,
                partSize,
                file,
            });
        }));
        return urls.map((ele) => ele.Key);
    }
    async getAsset({ Bucket = config_js_1.BUKET, Key, }) {
        const commend = new client_s3_1.GetObjectCommand({
            Bucket,
            Key,
        });
        return await this.client.send(commend);
    }
    async deleteAsset({ Bucket = config_js_1.BUKET, Key, }) {
        const commend = new client_s3_1.DeleteObjectCommand({
            Bucket,
            Key,
        });
        return await this.client.send(commend);
    }
    async deleteAssets({ Bucket = config_js_1.BUKET, Keys, }) {
        const commend = new client_s3_1.DeleteObjectsCommand({
            Bucket,
            Delete: {
                Objects: Keys.map((Key) => ({ Key })),
            },
        });
        return await this.client.send(commend);
    }
    async listFoldersDirs({ Bucket = config_js_1.BUKET, Prefix, }) {
        const commend = new client_s3_1.ListObjectsV2Command({
            Bucket,
            Prefix: `${config_js_1.APPLICATION_NAME}/${Prefix}`,
        });
        return await this.client.send(commend);
    }
    async deleteFolderByPrefix({ Bucket = config_js_1.BUKET, Prefix = "public", }) {
        const { Contents } = await this.listFoldersDirs({ Bucket, Prefix });
        console.log("Contents:", Contents);
        const Keys = Contents?.map((content) => content.Key).filter((key) => key !== undefined) || [];
        if (Keys.length === 0) {
            throw new domain_exception_js_1.BadRequestException("No objects found to delete.");
        }
        return await this.deleteAssets({ Bucket, Keys });
    }
}
exports.CloudServices = CloudServices;
exports.cloudServices = new CloudServices();
