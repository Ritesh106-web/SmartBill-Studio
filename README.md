# SmartBill Studio

**Create, Customize, and Generate Invoices—Your Way.**

A complete web application for shop billing where users can design their own invoice templates and generate bills easily.

## Features

### 🎨 Template Designer
- Drag-and-drop sections (Logo, Shop Name, Table, Totals, Signature)
- Customizable fonts, colors, and field positions
- Upload shop logo and preview live layout
- Save templates to database

### 📄 Invoice Generator
- Select a saved template
- Add customer details (Name, Phone, Address)
- Add purchased items (Item Name, Qty, Price, Discount, Tax)
- Auto-calculate subtotal, tax, and grand total
- Generate and download printable PDF invoice

### 📊 Data Management
- Save invoice records with unique IDs
- List all past invoices with date, customer, and total
- Search/filter invoices

### ⚙️ Shop Settings
- Store shop info (name, address, GSTIN, contact)
- Save default tax or discount values
- Upload logo and color theme

### 🚀 Extra Features
- WhatsApp invoice share link
- QR code for UPI payment
- Multi-language templates (English, Hindi, Kannada)
- Dark/light mode toggle

## Tech Stack

- **Frontend:** React.js + TailwindCSS
- **Backend:** Node.js + Express
- **Database:** AWS DynamoDB
- **File Storage:** Amazon S3
- **PDF Generation:** jsPDF
- **Deployment:** AWS Amplify / Elastic Beanstalk

## Quick Start

### Prerequisites
- Node.js 16+ installed
- AWS Account with DynamoDB and S3 access
- Git

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd smartbill-studio
   ```

2. **Install dependencies**
   ```bash
   npm run install-all
   ```

3. **Setup environment variables**
   ```bash
   # Copy environment template
   cp server/.env.example server/.env
   
   # Edit server/.env with your AWS credentials
   PORT=5000
   AWS_REGION=us-east-1
   AWS_ACCESS_KEY_ID=your_access_key
   AWS_SECRET_ACCESS_KEY=your_secret_key
   S3_BUCKET_NAME=smartbill-assets
   DYNAMODB_TABLE_PREFIX=smartbill
   NODE_ENV=development
   ```

4. **Create AWS Resources**
   
   **DynamoDB Tables:**
   ```bash
   # Create tables in AWS Console or using AWS CLI
   aws dynamodb create-table --table-name smartbill-templates --attribute-definitions AttributeName=id,AttributeType=S --key-schema AttributeName=id,KeyType=HASH --billing-mode PAY_PER_REQUEST
   
   aws dynamodb create-table --table-name smartbill-invoices --attribute-definitions AttributeName=id,AttributeType=S --key-schema AttributeName=id,KeyType=HASH --billing-mode PAY_PER_REQUEST
   
   aws dynamodb create-table --table-name smartbill-shop-settings --attribute-definitions AttributeName=id,AttributeType=S --key-schema AttributeName=id,KeyType=HASH --billing-mode PAY_PER_REQUEST
   ```
   
   **S3 Bucket:**
   ```bash
   # Create S3 bucket for file storage
   aws s3 mb s3://smartbill-assets
   aws s3api put-bucket-cors --bucket smartbill-assets --cors-configuration file://aws-config/s3-cors.json
   ```

5. **Start development servers**
   ```bash
   npm run dev
   ```

   This will start:
   - Backend API on http://localhost:5000
   - Frontend React app on http://localhost:3000

## Project Structure

```
smartbill-studio/
├── client/                 # React frontend
│   ├── public/
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── pages/          # Page components
│   │   ├── utils/          # API utilities
│   │   └── hooks/          # Custom hooks
│   └── package.json
├── server/                 # Node.js backend
│   ├── config/             # AWS configuration
│   ├── routes/             # API routes
│   ├── utils/              # Database utilities
│   └── package.json
├── aws-config/             # AWS deployment configs
└── README.md
```

## API Endpoints

### Templates
- `GET /api/templates` - Get all templates
- `POST /api/templates` - Create new template
- `GET /api/templates/:id` - Get template by ID
- `PUT /api/templates/:id` - Update template
- `DELETE /api/templates/:id` - Delete template

### Invoices
- `GET /api/invoices` - Get all invoices (with search/filter)
- `POST /api/invoices` - Create new invoice
- `GET /api/invoices/:id` - Get invoice by ID
- `PUT /api/invoices/:id` - Update invoice
- `DELETE /api/invoices/:id` - Delete invoice

### Shop Settings
- `GET /api/shop` - Get shop settings
- `PUT /api/shop` - Update shop settings

### File Upload
- `POST /api/upload/logo` - Upload logo to S3
- `DELETE /api/upload/:key` - Delete file from S3

## Deployment

### AWS Amplify (Frontend)

1. **Build the client**
   ```bash
   cd client
   npm run build
   ```

2. **Deploy to Amplify**
   - Connect your GitHub repository to AWS Amplify
   - Set build settings:
     ```yaml
     version: 1
     frontend:
       phases:
         preBuild:
           commands:
             - cd client
             - npm install
         build:
           commands:
             - npm run build
       artifacts:
         baseDirectory: client/build
         files:
           - '**/*'
     ```

### AWS Elastic Beanstalk (Backend)

1. **Prepare deployment package**
   ```bash
   cd server
   zip -r ../smartbill-api.zip . -x "node_modules/*" ".env"
   ```

2. **Deploy to Elastic Beanstalk**
   - Create new Elastic Beanstalk application
   - Upload the zip file
   - Set environment variables in EB console

### Environment Variables for Production

```bash
# Backend (Elastic Beanstalk)
PORT=5000
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your_production_access_key
AWS_SECRET_ACCESS_KEY=your_production_secret_key
S3_BUCKET_NAME=smartbill-assets-prod
DYNAMODB_TABLE_PREFIX=smartbill-prod
NODE_ENV=production

# Frontend (Amplify)
REACT_APP_API_URL=https://your-api-domain.com/api
```

## Usage Guide

### 1. Setup Shop Settings
- Navigate to Settings page
- Fill in shop details (name, address, GSTIN, etc.)
- Upload your shop logo
- Set default tax rates and preferences

### 2. Create Invoice Templates
- Go to Templates page
- Click "Create Template"
- Drag and drop components to design your layout
- Customize colors, fonts, and styles
- Save the template

### 3. Generate Invoices
- Navigate to Generate page
- Select a template
- Fill in customer details
- Add items with quantities and prices
- Review the preview
- Download PDF or share via WhatsApp

### 4. Manage Invoices
- View all invoices in the Invoices page
- Search by customer name or invoice number
- Filter by date range
- Download or delete invoices

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Support

For support, email riteshkumar123hi@gmail.com or create an issue in the repository.

---

**SmartBill Studio** - *Create, Customize, and Generate Invoices—Your Way.*
