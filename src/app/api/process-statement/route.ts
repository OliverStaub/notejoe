/**
 * API Route: Process Bank Statements
 * 
 * This endpoint accepts a PDF bank statement, extracts text,
 * and uses AI to identify and categorize transactions.
 */

import { NextRequest, NextResponse } from 'next/server';
import { extractPDFPages } from '@/lib/pdf/extractor';
import { 
  processInChunks, 
  deduplicateTransactions, 
  validateTransactions 
} from '@/lib/ai/transaction-processor';

export async function POST(request: NextRequest) {
  console.log('🔵 API Route: /api/process-statement called');
  
  try {
    // Validate environment
    if (!process.env.ANTHROPIC_API_KEY) {
      console.error('❌ Missing ANTHROPIC_API_KEY environment variable');
      return NextResponse.json(
        { success: false, error: 'Missing API configuration' },
        { status: 500 }
      );
    }
    
    // Parse request body
    const body = await request.json();
    const { file } = body;
    
    if (!file) {
      return NextResponse.json(
        { success: false, error: 'No file provided' },
        { status: 400 }
      );
    }
    
    console.log('📦 Processing PDF upload...');
    
    // Convert base64 to buffer
    const base64Data = file.split(',')[1];
    const buffer = Buffer.from(base64Data, 'base64');
    console.log(`💾 Buffer size: ${buffer.length} bytes`);
    
    // Extract text from PDF pages
    const pageTexts = await extractPDFPages(buffer);
    console.log(`📄 Extracted ${pageTexts.length} pages from PDF`);
    
    // Process pages in chunks with AI
    const allTransactions = await processInChunks(pageTexts);
    
    // Clean up results
    const uniqueTransactions = deduplicateTransactions(allTransactions);
    const validatedTransactions = validateTransactions(uniqueTransactions);
    
    // Sort by date
    validatedTransactions.sort((a, b) => 
      new Date(a.date).getTime() - new Date(b.date).getTime()
    );
    
    // Prepare summary
    const summary = {
      total: validatedTransactions.length,
      income: validatedTransactions.filter(t => t.type === 'income').length,
      expenses: validatedTransactions.filter(t => t.type === 'expense').length,
      totalIncome: validatedTransactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + Math.abs(t.amount), 0),
      totalExpenses: validatedTransactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + Math.abs(t.amount), 0),
    };
    
    console.log('✅ Processing complete:', summary);
    
    return NextResponse.json({
      success: true,
      transactions: validatedTransactions,
      count: validatedTransactions.length,
      summary,
      metadata: {
        pages: pageTexts.length,
        processingModel: 'claude-3-5-haiku-latest'
      }
    });
    
  } catch (error) {
    console.error('❌ Error processing statement:', error);
    
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to process statement',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
