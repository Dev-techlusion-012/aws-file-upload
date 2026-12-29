
import { randomUUID } from "crypto";
import dayjs from "dayjs";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import {
  DynamoDBDocumentClient,
  PutCommand
} from "@aws-sdk/lib-dynamodb";

console.log("Function INIT is here")
// Initialize S3 client
const s3 = new S3Client({
  region: process.env.AWS_REGION
});

// Initialize DynamoDB client
const dynamoClient = new DynamoDBClient({
  region: process.env.AWS_REGION
});

const docClient = DynamoDBDocumentClient.from(dynamoClient);

export const handler = async (event) => {
  
  try {

    if(event.Records?.[0]?.eventSource === "aws:s3"){
     
      for (const record of event.Records){
        const bucketName = record.s3.bucket.name;
        const fileKey = decodeURIComponent(
          record.s3.object.key.replace(/\+/g," ")
        )
        console.log("Bucket:", bucketName);
        console.log("Uploaded file:", fileKey);
      }
      return {
        statusCode: 200,
        body: "S3 event processed"
      }
    }

    console.log("API Gateway event recieved")
    const currentDate = dayjs().format("YYYY-MM-DD HH:mm:ss");
    const body = JSON.parse(event.body || "{}");
    
    const { fileName, contentType, fileSize } = body;

    // 1. Filename validation
    if (typeof fileName !== "string" || !fileName.trim()) {
      return response(400, {
        message: "Filename is required"
      });
    }

    // 2. MIME type validation
    const allowedTypes = [
      "image/png",
      "image/jpeg",
      "image/webp"
    ];

    if (!allowedTypes.includes(contentType)) {
      return response(400, {
        message: "Unsupported file type"
      });
    }

    // 3. File size validation
    const MAX_SIZE = 5 * 1024 * 1024;

    if (
      !Number.isSafeInteger(fileSize) ||
      fileSize <= 0 ||
      fileSize > MAX_SIZE
    ) {
      return response(400, {
        message: "File size must be between 1 byte and 5 MB"
      });
    }

    // 4. Generate unique file ID
    const fileId = randomUUID();

    // 5. Generate unique S3 key
    const extension = {
      "image/png": "png",
      "image/jpeg": "jpg",
      "image/webp": "webp"
    }[contentType];

    const key = `uploads/${fileId}.${extension}`;

    // 6. Generate presigned URL
    const command = new PutObjectCommand({
      Bucket: process.env.BUCKET_NAME,
      Key: key,
      ContentType: contentType
    });

    const uploadUrl = await getSignedUrl(s3, command, {
      expiresIn: 1200,
      signableHeaders: new Set(["content-type"])
    });

    // 7. Save file metadata in DynamoDB
    const item = {
      fileId,
      fileName: fileName.trim(),
      s3Key: key,
      contentType,
      fileSize,
      status: "PENDING",
      createdAt: new Date().toISOString()
    };

    await docClient.send(
      new PutCommand({
        TableName: process.env.TABLE_NAME,
        Item: item,
        ConditionExpression: "attribute_not_exists(fileId)"
      })
    );

    
    // 8. Return response to frontend
    return response(200, {
      message: "Presigned URL generated successfully",
      currentDate,
      fileId,
      uploadUrl,
      key,
      contentType
    });

  } catch (error) {
    console.error("Error details:", error);

    return response(500, {
      message: "Internal server error",
      error: error.message
    });
  }
};

function response(statusCode, body) {
  return {
    statusCode,
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(body)
  };
}
