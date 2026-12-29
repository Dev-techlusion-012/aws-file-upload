# AWS File Upload

A simple React + Vite application that lets users upload images directly to Amazon S3 using presigned URLs.

The idea is to let the frontend handle the actual file upload while the backend securely generates a presigned URL. This avoids sending the entire file through the backend.

## How does it work?

Here's what happens when a user uploads an image:

1. The user selects an image (PNG, JPG, or WebP).
2. The frontend sends a `POST` request to the backend with the file name, content type, and file size.
3. The backend validates the request and generates a presigned S3 upload URL.
4. The frontend receives the `uploadUrl` and S3 object `key`.
5. The selected image is uploaded directly to S3 using a `PUT` request.
6. The app displays whether the upload was successful or if something went wrong.

**One important thing:** The actual file doesn't pass through the backend. The backend only generates the presigned URL, and the frontend uses it to upload the file directly to S3.

## Tech Stack

- [React](https://react.dev/) – Building the frontend.
- [Vite](https://vite.dev/) – Development server and build tool.
- [Oxlint](https://oxc.rs/docs/guide/usage/linter) – Keeping the code clean with linting.

## Before you start

Make sure you have the following installed:

- Node.js 18 or later
- npm
- A backend API that generates presigned S3 upload URLs (for example, API Gateway + AWS Lambda).

## Getting Started

First, clone the repository and move into the project folder.

Install the dependencies:

```bash
npm install
```

Create a `.env` file in the project root and add your API URL (explained in the configuration section below).

Start the development server:

```bash
npm run dev
```

Vite will provide a local URL, usually:

`http://localhost:5173`

Open it in your browser to access the application.

## Environment Configuration

The frontend needs your backend API URL to request presigned upload URLs.

Create a `.env` file in the same directory as `package.json`:

```env
VITE_API_URL=https://your-api-id.execute-api.your-region.amazonaws.com/your-stage/your-route
```

A few things to keep in mind:

- Environment variables used in the frontend must start with `VITE_`.
- The application accesses this value using `import.meta.env.VITE_API_URL`.
- If you update the `.env` file, restart the development server.
- Never commit your `.env` file to Git. It is already included in `.gitignore`.
- Anything prefixed with `VITE_` becomes part of the frontend build, so don't store passwords, secret keys, or other sensitive information there.

## Backend API

The frontend expects the backend to provide a presigned URL before uploading an image.

**Endpoint:** `POST {VITE_API_URL}`

**Request body:**

```json
{
  "fileName": "photo.png",
  "contentType": "image/png",
  "fileSize": 123456
}
```

The frontend sends these details so the backend can validate the file and generate the appropriate upload URL.

**Expected successful response (200):**

```json
{
  "uploadUrl": "https://<bucket>.s3.<region>.amazonaws.com/...",
  "key": "uploads/photo.png"
}
```

Once the frontend receives this response, it uses `uploadUrl` to upload the image directly to S3.

**Error response:**

If something goes wrong, the API should return a non-2xx HTTP status. It can also include a message explaining the issue:

```json
{
  "message": "Reason for failure"
}
```

The frontend displays this message to the user when available.

## AWS Configuration Checklist

Before testing the upload flow, make sure the following AWS settings are in place.

- **API Gateway CORS:** Allow your frontend origin, the `POST` method, and the `Content-Type` header.
- **S3 Bucket CORS:** Allow your frontend origin, the `PUT` method, and the `Content-Type` header.
- **Content-Type matching:** The `Content-Type` used during the upload must match the one used when generating the presigned URL.
- **Bucket security:** Keep the S3 bucket private.
- **Backend validation:** Always validate the file type and size on the backend instead of relying only on frontend checks.

## Available Scripts

You can use these commands during development:

| Command | What it does |
|---|---|
| `npm run dev` | Starts the development server with hot module replacement. |
| `npm run build` | Creates an optimized production build inside `dist/`. |
| `npm run preview` | Runs a local preview of the production build. |
| `npm run lint` | Checks the code using Oxlint. |

## Project Structure

Here's a quick look at how the project files are organized:

```text
aws-file-upload/
├── index.html        # Main HTML entry point
├── public/           # Static assets such as icons and favicon
├── src/
│   ├── main.jsx      # React application entry point
│   ├── App.jsx       # File upload logic and UI
│   ├── App.css       # Upload component and page styles
│   └── index.css     # Global styles and theme variables
├── vite.config.js
└── package.json
```

## Troubleshooting

If the upload isn't working as expected, here are a few common issues to check:

| Error / Issue | Possible reason and solution |
|---|---|
| `404` with an empty API response | Check whether `VITE_API_URL` is loaded correctly. Make sure `.env` is in the project root and the development server was restarted. Also verify the API stage and route. |
| `Unexpected end of JSON input` | The API returned an empty response instead of valid JSON. Check the Lambda response format and API configuration. |
| CORS error in the browser console | Check the CORS settings in both API Gateway and the S3 bucket. Make sure your frontend origin is allowed. |
| `S3 upload failed` | The presigned URL may have expired, or the `Content-Type` sent with the upload may not match the one used to generate the URL. |






# Assignment 2

Integrated AWS services API Gateway, lambda function , dynamoDB , s3 bucket and React.js as frontend

1) User upload file from frontend
--> First when user click on upload file then POST request will send using API Gateway URL.
--> React will get image from user.

2) After presigned URL
--> Save file metadata in DynamoDB
--> upload image to s3 using presigned URL

For lambda function 
--> It uses lambda as :
--> 1) First lambda will generate URL to uload image to S3.
      --> It will update dynamoDB table 
    2) Second lambda will triggered by s3 as upload complete
      --> Lambda will update dynamoDB table

