/**
 * AI-powered transaction processing using Anthropic Claude
 */

import Anthropic from '@anthropic-ai/sdk';
import { ProcessedTransaction } from '@/types/budget';
import { TRANSACTION_CATEGORIES } from '@/lib/budget/categories';

// Initialize Anthropic client
const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY!,
});

// Model configuration
const MODEL_CONFIG = {
  model: 'claude-3-5-haiku-latest', // Fast, cost-effective model
  maxTokens: 8000,
  temperature: 0.1, // Low temperature for consistency
};

/**
 * Generate the prompt for transaction extraction
 */
function generatePrompt(text: string, chunkInfo?: { current: number; total: number }): string {
  const chunkLabel = chunkInfo 
    ? `part (${chunkInfo.current}/${chunkInfo.total}) of a ` 
    : '';
    
  return `Analyze this ${chunkLabel}Swiss bank statement (UBS) and extract ALL transactions. The amounts are in CHF.

Bank Statement Text:
${text}

For each transaction found:
1. Extract the date (format as YYYY-MM-DD)
2. Extract the full description 
3. Extract the amount (use negative for expenses/debits, positive for income/credits)
4. Determine if it's an income or expense based on whether it's a debit (Belastungen) or credit (Gutschriften)
5. Categorize into one of these categories:
   ${JSON.stringify(TRANSACTION_CATEGORIES, null, 2)}
6. Identify if it's recurring (look for patterns like monthly subscriptions, rent, insurance, salary)

Important parsing notes:
- "Belastungen" = Debits/Expenses (negative amounts)
- "Gutschriften" = Credits/Income (positive amounts)
- "ZAHLUNG" = Payment
- "GUTSCHRIFT" = Credit/Income
- "BELASTUNG" = Debit/Expense
- Dates are in DD.MM.YY or DD.MM.YYYY format
- Look for ALL transactions, even small ones

Return ONLY a valid JSON array with transactions:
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
}

/**
 * Process a single text chunk with AI
 */
export async function processTextChunk(
  text: string,
  chunkNumber?: number,
  totalChunks?: number
): Promise<ProcessedTransaction[]> {
  const chunkInfo = chunkNumber && totalChunks 
    ? { current: chunkNumber, total: totalChunks }
    : undefined;
    
  if (chunkInfo) {
    console.log(`🤖 Processing chunk ${chunkNumber}/${totalChunks} with Claude Haiku...`);
  } else {
    console.log('🤖 Processing text with Claude Haiku...');
  }
  
  const prompt = generatePrompt(text, chunkInfo);
  
  try {
    const message = await anthropic.messages.create({
      model: MODEL_CONFIG.model,
      max_tokens: MODEL_CONFIG.maxTokens,
      temperature: MODEL_CONFIG.temperature,
      messages: [
        {
          role: 'user',
          content: prompt
        }
      ]
    });
    
    const responseText = message.content[0].type === 'text' 
      ? message.content[0].text 
      : '';
      
    const jsonMatch = responseText.match(/\[[\s\S]*\]/);
    
    if (!jsonMatch) {
      console.warn(`⚠️ No transactions found${chunkInfo ? ` in chunk ${chunkNumber}` : ''}`);
      return [];
    }
    
    const transactions = JSON.parse(jsonMatch[0]) as ProcessedTransaction[];
    console.log(`✅ Found ${transactions.length} transactions${chunkInfo ? ` in chunk ${chunkNumber}` : ''}`);
    
    return transactions;
  } catch (error) {
    console.error(`❌ Error processing${chunkInfo ? ` chunk ${chunkNumber}` : ' text'}:`, error);
    return [];
  }
}

/**
 * Process multiple pages in chunks
 */
export async function processInChunks(
  pageTexts: string[],
  chunkSize: number = 3
): Promise<ProcessedTransaction[]> {
  const allTransactions: ProcessedTransaction[] = [];
  const chunks: string[] = [];
  
  // Create chunks of pages
  for (let i = 0; i < pageTexts.length; i += chunkSize) {
    const chunkPages = pageTexts.slice(i, Math.min(i + chunkSize, pageTexts.length));
    chunks.push(chunkPages.join('\n\n--- PAGE BREAK ---\n\n'));
  }
  
  console.log(`📦 Created ${chunks.length} chunks for processing (${chunkSize} pages each)`);
  
  // Process each chunk
  for (let i = 0; i < chunks.length; i++) {
    const transactions = await processTextChunk(chunks[i], i + 1, chunks.length);
    allTransactions.push(...transactions);
    
    // Small delay to avoid rate limiting
    if (i < chunks.length - 1) {
      await new Promise(resolve => setTimeout(resolve, 500));
    }
  }
  
  return allTransactions;
}

/**
 * Remove duplicate transactions based on date, amount, and description
 */
export function deduplicateTransactions(
  transactions: ProcessedTransaction[]
): ProcessedTransaction[] {
  const unique = transactions.filter((transaction, index, self) =>
    index === self.findIndex(t => 
      t.date === transaction.date && 
      t.amount === transaction.amount && 
      t.description === transaction.description
    )
  );
  
  if (unique.length < transactions.length) {
    console.log(`🔄 Removed ${transactions.length - unique.length} duplicate transactions`);
  }
  
  return unique;
}

/**
 * Validate and clean transaction data
 */
export function validateTransactions(
  transactions: ProcessedTransaction[]
): ProcessedTransaction[] {
  return transactions.map(t => ({
    date: t.date || new Date().toISOString().split('T')[0],
    description: t.description || 'No description',
    amount: parseFloat(String(t.amount)) || 0,
    type: t.type === 'income' ? 'income' as const : 'expense' as const,
    category: t.category || 'Other',
    subcategory: t.subcategory || 'Miscellaneous',
    isRecurring: Boolean(t.isRecurring),
    merchant: t.merchant || null
  }));
}
