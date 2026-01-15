import { Injectable, Logger } from '@nestjs/common';
import { S3 } from 'aws-sdk';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';

@Injectable()
export class AWSS3Service {
  private readonly logger = new Logger(AWSS3Service.name);
  private s3: S3;
  private readonly cloudFrontUrl: string;

  constructor(private readonly configService: ConfigService) {
    this.s3 = new S3({
      credentials: {
        accessKeyId: this.configService.get('AWS_ACCESS_KEY_ID'),
        secretAccessKey: this.configService.get('AWS_SECRET_ACCESS_KEY'),
      },
      region: this.configService.get('AWS_REGION'),
    });

    this.cloudFrontUrl = this.configService.get('AWS_CLOUDFRONT_URL');
  }

  async generateS3UploadSignedUrl(key: string, fileType: string): Promise<string> {
    try {

      const params = {
        Bucket: this.configService.get('AWS_S3_BUCKET_NAME'),
        Key: key,
        ContentType: fileType,
        Expires: 3600,
        ACL: 'private',
      };

      return new Promise<string>((resolve, reject) => {
        this.s3.getSignedUrl('putObject', params, (err, url) => {
          if (err) {
            this.logger.error(err);
            reject(err);
          } else {
            resolve(url);
          }
        });
      });

    } catch (error) {
      return Promise.reject(error);
    }
  }

  async uploadFileWithSignedUrl(fileBuffer: Buffer, key: string, fileType: string): Promise<any> {
    try {
      const signedUrl = await this.generateS3UploadSignedUrl(key, fileType);

      const uploadResult = await axios.put(signedUrl, fileBuffer, {
        headers: {
          'Content-Type': fileType,
        },
      });

      if (uploadResult.status !== 200) {
        return Promise.reject(new Error(`Failed to upload file: ${uploadResult.statusText}`));
      }

      return `${this.cloudFrontUrl}/${key}`;

    } catch (error) {
      return Promise.reject(error);
    }
  }

  async deleteFile(fileKey: string): Promise<void> {
    const params = {
      Bucket: this.configService.get('AWS_S3_BUCKET_NAME'),
      Key: fileKey,
    };

    try {
      await this.s3.deleteObject(params).promise();
      this.logger.log(`Successfully deleted file with key ${fileKey}`);
    } catch (error) {
      this.logger.error(`Failed to delete file with key ${fileKey}: ${error}`);
      return Promise.reject(error);
    }
  }
}
