# NoteJoe - Project Documentation

## Overview
NoteJoe is a modern web application built with Next.js that combines task management with financial budget tracking capabilities.

## Project Structure

```
src/
├── app/                        # Next.js App Router
│   ├── api/                   # API Routes
│   │   ├── process-statement/ # PDF bank statement processing
│   │   └── test-models/       # AI model performance testing
│   ├── auth/                  # Authentication pages
│   ├── budget/                # Budget management UI
│   └── test-models/           # Model testing UI
│
├── components/                 # React Components
│   ├── ui/                   # shadcn/ui components
│   ├── layout/               # Layout components
│   ├── navigation/           # Navigation components
│   ├── tags/                 # Tag-related components
│   └── task/                 # Task-related components
│
├── hooks/                      # Custom React Hooks
│   ├── useBudgetOperations   # Budget & transaction operations
│   ├── useTaskOperations     # Task CRUD operations
│   └── useTaskForm           # Task form management
│
├── lib/                        # Utility Libraries
│   ├── ai/                   # AI Processing
│   │   └── transaction-processor.ts
│   ├── budget/               # Budget Utilities
│   │   └── categories.ts
│   ├── pdf/                  # PDF Processing
│   │   └── extractor.ts
│   ├── appwrite.ts           # Database client
│   └── utils.ts              # General utilities
│
├── types/                      # TypeScript Definitions
│   ├── budget.ts             # Budget/transaction types
│   └── task.ts               # Task management types
│
└── contexts/                   # React Contexts
    └── AuthContext.tsx        # Authentication context
```

## Key Features

### 1. Task Management
- Create, update, delete tasks
- Tag system for organization
- Date/time scheduling
- Mobile-responsive UI

### 2. Budget & Financial Tracking
- **PDF Statement Processing**: Upload bank statements (UBS format)
- **AI-Powered Transaction Extraction**: Uses Claude 3.5 Haiku for fast, cost-effective processing
- **Automatic Categorization**: Transactions categorized into predefined categories
- **Duplicate Detection**: Automatic removal of duplicate transactions
- **Batch Processing**: Handles large PDFs by chunking

### 3. Model Testing
- Compare AI models (Sonnet vs Haiku)
- Performance metrics tracking
- Consistency analysis
- Cost-benefit analysis

## Technology Stack

- **Framework**: Next.js 15.5.3 with App Router
- **UI Components**: shadcn/ui
- **Styling**: Tailwind CSS
- **Database**: Appwrite
- **AI/ML**: Anthropic Claude (Haiku model)
- **PDF Processing**: pdf2json
- **Authentication**: Appwrite Auth
- **Language**: TypeScript

## API Endpoints

### `/api/process-statement`
**Method**: POST  
**Purpose**: Process PDF bank statements  
**Input**: Base64 encoded PDF file  
**Output**: Extracted and categorized transactions

### `/api/test-models`
**Method**: POST  
**Purpose**: Compare AI model performance  
**Input**: Base64 encoded PDF file  
**Output**: Comparative analysis of models

## Configuration

### Environment Variables
```env
# Appwrite Configuration
NEXT_PUBLIC_APPWRITE_ENDPOINT="https://fra.cloud.appwrite.io/v1"
NEXT_PUBLIC_APPWRITE_PROJECT_ID="your-project-id"

# AI Configuration
ANTHROPIC_API_KEY="your-anthropic-api-key"
```

### AI Model Configuration
Located in `/src/lib/ai/transaction-processor.ts`:
- Model: `claude-3-5-haiku-latest`
- Temperature: 0.1 (for consistency)
- Max Tokens: 8000

## Recent Updates

### Refactoring (Latest)
1. **Modularized Code Structure**
   - Separated PDF processing logic
   - Created dedicated AI processing module
   - Extracted transaction categories
   
2. **Switched to Haiku Model**
   - 10x cost reduction
   - 2-3x faster processing
   - Maintained acceptable accuracy

3. **Improved Error Handling**
   - Better logging throughout
   - Detailed error messages
   - Transaction validation

## Development Guidelines

### Adding New Features
1. Follow the modular structure
2. Use TypeScript for type safety
3. Implement proper error handling
4. Add comprehensive logging
5. Consider performance implications

### Code Organization
- **Components**: Reusable UI elements
- **Hooks**: Business logic and state management
- **Lib**: Utilities and external integrations
- **Types**: Shared TypeScript definitions

## Performance Considerations

### PDF Processing
- Chunk size: 3 pages per API call
- Rate limiting: 500ms delay between chunks
- Deduplication: Automatic removal of duplicates

### AI Processing
- Model: Haiku for optimal speed/cost
- Temperature: 0.1 for consistency
- Batch processing for large documents

## Testing

### Model Performance Testing
Access at `/test-models`:
1. Upload a PDF statement
2. Automatically tests both Sonnet and Haiku
3. Runs 3 iterations per model
4. Provides detailed comparison metrics

## Maintenance

### Regular Tasks
1. Monitor API usage and costs
2. Update AI model versions as needed
3. Review and update transaction categories
4. Check for duplicate transactions in database

### Cleanup
Run the cleanup script to remove unnecessary files:
```bash
chmod +x cleanup.sh
./cleanup.sh
```

## Future Enhancements

1. **Multi-bank Support**: Add parsers for different bank formats
2. **Budget Analytics**: Add spending trends and insights
3. **Export Functionality**: Export transactions to CSV/Excel
4. **Recurring Transaction Detection**: Improve AI detection
5. **Mobile App**: Native mobile application
6. **Real-time Sync**: WebSocket support for real-time updates

## Support

For issues or questions:
1. Check the console logs for detailed error messages
2. Verify environment variables are set correctly
3. Ensure Appwrite database is properly configured
4. Check AI API key has sufficient credits
