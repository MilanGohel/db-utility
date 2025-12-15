import { S3Client } from "@aws-sdk/client-s3"
import type { StorageProvider } from "./StorageProvider";

export class S3Provider implements StorageProvider {
    private s3: S3Client;
    private bucket: string;
    private prefix: string;

    /**
     *
     */
    constructor(bucket: string, region: string, prefix = "") {
        this.bucket = bucket;
        this.s3 = new S3Client({ region });
        this.prefix = prefix;
    }
    upload(localPath: string, remoteName: string): Promise<void> {
        
        throw new Error("Method not implemented.");
    }
    download(remoteName: string, localPath: string): Promise<void> {
        throw new Error("Method not implemented.");
    }

}