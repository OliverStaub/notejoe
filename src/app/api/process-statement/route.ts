import { NextRequest, NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs';

// Set worker path for pdf.js
pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/5.4.149/pdf.worker.min.js`;

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY!,
});

// Main transaction categories
const CATEGORIES = {
  // Recurring expenses
  HOUSING: { name: 'Housing', type: 'recurring', subcategories: ['Rent', 'Mortgage', 'Utilities', 'Property Insurance'] },
  SUBSCRIPTIONS: { name: 'Subscriptions', type: 'recurring', subcategories: ['Streaming', 'Software', 'Memberships', 'Phone', 'Internet'] },
  INSURANCE: { name: 'Insurance', type: 'recurring', subcategories: ['Health', 'Life', 'Property', 'Car'] },
  
  // Non-recurring expenses  
  FOOD: { name: 'Food & Dining', type: 'non-recurring', subcategories: ['Groceries', 'Restaurants', 'Delivery', 'Cafes'] },
  SHOPPING: { name: 'Shopping', type: 'non-recurring', subcategories: ['Clothing', 'Electronics', 'Home', 'Online Shopping'] },
  TRANSPORT: { name: 'Transportation', type: 'non-recurring', subcategories: ['Public Transport', 'Fuel', 'Uber/Taxi', 'Parking'] },
  ENTERTAINMENT: { name: 'Entertainment', type: 'non-recurring', subcategories: ['Events', 'Movies', 'Activities', 'Games'] },
  HEALTH: { name: 'Health', type: 'non-recurring', subcategories: ['Medical', 'Pharmacy', 'Wellness', 'Fitness'] },
  TRAVEL: { name: 'Travel', type: 'non-recurring', subcategories: ['Flights', 'Hotels', 'Vacation', 'Accommodation'] },
  SERVICES: { name: 'Services', type: 'non-recurring', subcategories: ['Banking Fees', 'Professional Services', 'Repairs'] },
  OTHER: { name: 'Other', type: 'non-recurring', subcategories: ['Miscellaneous', 'Cash Withdrawal', 'Transfers'] },
  
  // Income
  INCOME: { name: 'Income', type: 'income', subcategories: ['Salary', 'Transfer', 'Refund', 'Investment', 'Other'] },
};

interface ProcessedTransaction {
  date: string;
  description: string;
  amount: number;
  type: 'income' | 'expense';
  category: string;
  subcategory: string;
  isRecurring: boolean;
  merchant: string | null;
}

async function extractTextFromPDF(buffer: ArrayBuffer): Promise<string> {
  try {
    const pdf = await pdfjsLib.getDocument({ data: buffer }).promise;
    let fullText = '';
    
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      const pageText = textContent.items
        .map((item) => ('str' in item ? (item as { str: string }).str : ''))
        .join(' ');
      fullText += pageText + '\n';
    }
    
    return fullText;
  } catch (error) {
    console.error('Error extracting PDF text:', error);
    throw new Error('Failed to extract text from PDF');
  }
}

export async function POST(request: NextRequest) {
  try {
    const { file } = await request.json();
    
    // Remove the data URL prefix to get base64 string
    const base64Data = file.split(',')[1];
    const uint8Array = Uint8Array.from(atob(base64Data), c => c.charCodeAt(0));
    const buffer = uint8Array.buffer;
    
    // Extract text from PDF
    const pdfText = await extractTextFromPDF(buffer);
    
    // Create prompt for Claude with the extracted text
    const prompt = `Analyze this Swiss bank statement (UBS) and extract ALL transactions. The amounts are in CHF.

Bank Statement Text:
${pdfText}

For each transaction found:
1. Extract the date (format as YYYY-MM-DD)
2. Extract the full description 
3. Extract the amount (use negative for expenses/debits, positive for income/credits)
4. Determine if it's an income or expense based on whether it's a debit (Belastungen) or credit (Gutschriften)
5. Categorize into one of these categories:
   ${JSON.stringify(CATEGORIES, null, 2)}
6. Identify if it's recurring (look for patterns like monthly subscriptions, rent, insurance, salary)

Important parsing notes for UBS statements:
- "Belastungen" = Debits/Expenses (negative amounts)
- "Gutschriften" = Credits/Income (positive amounts)
- "ZAHLUNG" = Payment
- "GUTSCHRIFT" = Credit/Income
- "BELASTUNG" = Debit/Expense
- Look for merchant names after payment types
- Dates are in DD.MM.YY format

Return ONLY a valid JSON array with transactions, no explanatory text:
[
  {
    "date": "YYYY-MM-DD",
    "description": "full transaction description",
    "amount": number,
    "type": "income" or "expense",
    "category": "main category name",
    "subcategory": "subcategory name",
    "isRecurring": boolean,
    "merchant": "extracted merchant name if available"
  }
]`;

    const message = await anthropic.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 8000,
      messages: [
        {
          role: 'user',
          content: prompt
        }
      ]
    });

    // Parse the response
    const responseText = message.content[0].type === 'text' ? message.content[0].text : '';
    
    // Extract JSON from the response
    const jsonMatch = responseText.match(/\[[\s\S]*\]/);
    if (!jsonMatch) {
      throw new Error('No valid JSON found in response');
    }
    
    const transactions = JSON.parse(jsonMatch[0]);
    
    // Validate and clean the data
    const validatedTransactions = transactions.map((t: ProcessedTransaction) => ({
      date: t.date || new Date().toISOString().split('T')[0],
      description: t.description || 'No description',
      amount: parseFloat(String(t.amount)) || 0,
      type: t.type === 'income' ? 'income' as const : 'expense' as const,
      category: t.category || 'Other',
      subcategory: t.subcategory || 'Miscellaneous',
      isRecurring: Boolean(t.isRecurring),
      merchant: t.merchant || null
    }));
    
    return NextResponse.json({
      success: true,
      transactions: validatedTransactions,
      count: validatedTransactions.length
    });
    
  } catch (error) {
    console.error('Error processing statement:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to process statement' },
      { status: 500 }
    );
  }
}
