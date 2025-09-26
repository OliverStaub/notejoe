'use client';

import { useState, useEffect } from 'react';
import { AuthenticatedLayout } from '@/components/layout/AuthenticatedLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  Upload, 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  PieChart,
  BarChart3,
  Calendar,
  Check,
  AlertCircle,
  Settings
} from 'lucide-react';
import { useBudgetOperations } from '@/hooks/useBudgetOperations';
import { Transaction, TransactionSummary } from '@/types/budget';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { 
  PieChart as RePieChart, 
  Pie, 
  Cell, 
  BarChart, 
  Bar, 
  LineChart, 
  Line,
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer 
} from 'recharts';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { CategoriesManager } from '@/components/budget/CategoriesManager';

// Color palette for charts
const COLORS = {
  'Housing': '#8b5cf6',
  'Food & Dining': '#3b82f6', 
  'Transportation': '#10b981',
  'Shopping': '#f59e0b',
  'Entertainment': '#ef4444',
  'Health': '#ec4899',
  'Travel': '#06b6d4',
  'Subscriptions': '#6366f1',
  'Insurance': '#84cc16',
  'Other': '#6b7280'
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

export default function BudgetPage() {
  const { 
    loading, 
    error, 
    fetchTransactions, 
    processBankStatement, 
    createTransactions,
    calculateSummary 
  } = useBudgetOperations();
  
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [summary, setSummary] = useState<TransactionSummary | null>(null);
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [processedTransactions, setProcessedTransactions] = useState<ProcessedTransaction[]>([]);
  const [startMonth, setStartMonth] = useState(new Date().toISOString().slice(0, 7));
  const [endMonth, setEndMonth] = useState(new Date().toISOString().slice(0, 7));
  const [processingStep, setProcessingStep] = useState<'idle' | 'processing' | 'preview' | 'saving' | 'done'>('idle');
  const [categoriesDialogOpen, setCategoriesDialogOpen] = useState(false);
  
  // Load transactions on mount and when date range changes
  useEffect(() => {
    const loadTransactions = async () => {
      try {
        const start = `${startMonth}-01`;
        const end = new Date(endMonth + '-01');
        end.setMonth(end.getMonth() + 1);
        end.setDate(0); // Last day of the month
        const endStr = end.toISOString().split('T')[0];
        
        const data = await fetchTransactions(start, endStr);
        setTransactions(data);
        
        // Calculate summary
        const summaryData = calculateSummary(data);
        setSummary(summaryData);
      } catch (error) {
        console.error('Failed to load transactions:', error);
      }
    };
    
    loadTransactions();
  }, [startMonth, endMonth, fetchTransactions, calculateSummary]);
  
  const reloadTransactions = async () => {
    try {
      const start = `${startMonth}-01`;
      const end = new Date(endMonth + '-01');
      end.setMonth(end.getMonth() + 1);
      end.setDate(0); // Last day of the month
      const endStr = end.toISOString().split('T')[0];
      
      const data = await fetchTransactions(start, endStr);
      setTransactions(data);
      
      // Calculate summary
      const summaryData = calculateSummary(data);
      setSummary(summaryData);
    } catch (error) {
      console.error('Failed to load transactions:', error);
    }
  };
  
  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && file.type === 'application/pdf') {
      setSelectedFile(file);
      setProcessingStep('idle');
    } else {
      alert('Please select a PDF file');
    }
  };
  
  const handleProcessStatement = async () => {
    if (!selectedFile) return;
    
    try {
      setProcessingStep('processing');
      const processed = await processBankStatement(selectedFile);
      setProcessedTransactions(processed);
      setProcessingStep('preview');
    } catch (error) {
      console.error('Failed to process statement:', error);
      setProcessingStep('idle');
    }
  };
  
  const handleSaveTransactions = async () => {
    try {
      setProcessingStep('saving');
      await createTransactions(processedTransactions);
      setProcessingStep('done');
      
      // Reset after a moment
      setTimeout(() => {
        setUploadDialogOpen(false);
        setProcessedTransactions([]);
        setSelectedFile(null);
        setProcessingStep('idle');
        reloadTransactions(); // Reload to show new transactions
      }, 2000);
    } catch (error) {
      console.error('Failed to save transactions:', error);
      setProcessingStep('preview');
    }
  };
  
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('de-CH', {
      style: 'currency',
      currency: 'CHF'
    }).format(amount);
  };

  // Custom tooltip for charts
  interface TooltipPayload {
    color: string;
    name: string;
    value: number;
  }
  
  const CustomTooltip = ({ active, payload, label }: {
    active?: boolean;
    payload?: TooltipPayload[];
    label?: string;
  }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-background border rounded-lg shadow-lg p-3">
          <p className="font-medium">{label}</p>
          {payload.map((entry: TooltipPayload, index: number) => (
            <p key={index} className="text-sm" style={{ color: entry.color }}>
              {entry.name}: {formatCurrency(entry.value)}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <AuthenticatedLayout
      title="Budget"
      subtitle="Track your income and expenses"
    >
      {/* Header Controls */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="flex gap-2 flex-1">
          <div>
            <Label htmlFor="startMonth" className="text-xs text-muted-foreground">From</Label>
            <Input
              id="startMonth"
              type="month"
              value={startMonth}
              onChange={(e) => setStartMonth(e.target.value)}
              className="w-36"
            />
          </div>
          <div>
            <Label htmlFor="endMonth" className="text-xs text-muted-foreground">To</Label>
            <Input
              id="endMonth"
              type="month"
              value={endMonth}
              onChange={(e) => setEndMonth(e.target.value)}
              className="w-36"
            />
          </div>
        </div>
        
        <div className="flex gap-2">
          <Button onClick={() => setCategoriesDialogOpen(true)} variant="outline" className="gap-2">
            <Settings className="h-4 w-4" />
            Categories
          </Button>
          <Button onClick={() => setUploadDialogOpen(true)} className="gap-2">
            <Upload className="h-4 w-4" />
            Upload Statement
          </Button>
        </div>
      </div>
      
      {/* Summary Cards */}
      {summary && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Income</p>
                  <p className="text-2xl font-bold text-green-600">
                    {formatCurrency(summary.totalIncome)}
                  </p>
                </div>
                <TrendingUp className="h-8 w-8 text-green-600 opacity-20" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Expenses</p>
                  <p className="text-2xl font-bold text-red-600">
                    {formatCurrency(summary.totalExpenses)}
                  </p>
                </div>
                <TrendingDown className="h-8 w-8 text-red-600 opacity-20" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Net Amount</p>
                  <p className={`text-2xl font-bold ${summary.netAmount >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {formatCurrency(summary.netAmount)}
                  </p>
                </div>
                <DollarSign className="h-8 w-8 text-blue-600 opacity-20" />
              </div>
            </CardContent>
          </Card>
        </div>
      )}
      
      {/* Charts and Transactions Tabs */}
      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="transactions">Transactions</TabsTrigger>
          <TabsTrigger value="trends">Trends</TabsTrigger>
        </TabsList>
        
        <TabsContent value="overview" className="space-y-4">
          {summary && summary.categoryBreakdown.length > 0 && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* Pie Chart */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <PieChart className="h-5 w-5" />
                    Expenses by Category
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <RePieChart>
                      <Pie
                        data={summary.categoryBreakdown}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="amount"
                      >
                        {summary.categoryBreakdown.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[entry.category as keyof typeof COLORS] || COLORS.Other} />
                        ))}
                      </Pie>
                      <Tooltip content={<CustomTooltip />} />
                    </RePieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
              
              {/* Bar Chart */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="h-5 w-5" />
                    Top Spending Categories
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={summary.categoryBreakdown.slice(0, 5)}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="category" />
                      <YAxis />
                      <Tooltip content={<CustomTooltip />} />
                      <Bar dataKey="amount" fill="#8b5cf6" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>
          )}
          
          {/* Category Breakdown List */}
          {summary && summary.categoryBreakdown.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Category Breakdown</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {summary.categoryBreakdown.map((cat) => (
                    <div key={cat.category} className="flex items-center justify-between p-2 hover:bg-accent rounded-lg">
                      <div className="flex items-center gap-3">
                        <div 
                          className="w-3 h-3 rounded-full" 
                          style={{ backgroundColor: COLORS[cat.category as keyof typeof COLORS] || COLORS.Other }}
                        />
                        <div>
                          <p className="font-medium">{cat.category}</p>
                          <p className="text-sm text-muted-foreground">{cat.transactions} transactions</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-bold">{formatCurrency(cat.amount)}</p>
                        <p className="text-sm text-muted-foreground">{cat.percentage.toFixed(1)}%</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>
        
        <TabsContent value="transactions">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Recent Transactions
              </CardTitle>
            </CardHeader>
            <CardContent>
              {transactions.length > 0 ? (
                <div className="space-y-1">
                  {transactions.slice(0, 50).map((transaction) => (
                    <div key={transaction.$id} className="flex justify-between items-center py-2 px-2 hover:bg-accent rounded-lg">
                      <div className="flex-1">
                        <p className="font-medium">{transaction.description}</p>
                        <div className="flex gap-2 text-sm text-muted-foreground">
                          <span>{new Date(transaction.date).toLocaleDateString('de-CH')}</span>
                          {transaction.category && (
                            <>
                              <span>•</span>
                              <span>{transaction.category}</span>
                            </>
                          )}
                          {transaction.isRecurring && (
                            <>
                              <span>•</span>
                              <span className="text-blue-600">Recurring</span>
                            </>
                          )}
                        </div>
                      </div>
                      <p className={`font-bold ${transaction.type === 'income' ? 'text-green-600' : 'text-red-600'}`}>
                        {transaction.type === 'income' ? '+' : '-'}
                        {formatCurrency(Math.abs(transaction.amount))}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground text-center py-8">
                  No transactions found. Upload a bank statement to get started.
                </p>
              )}
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="trends">
          {summary && summary.monthlyTrend && summary.monthlyTrend.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Monthly Trend</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={400}>
                  <LineChart data={summary.monthlyTrend}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend />
                    <Line type="monotone" dataKey="income" stroke="#10b981" name="Income" />
                    <Line type="monotone" dataKey="expenses" stroke="#ef4444" name="Expenses" />
                    <Line type="monotone" dataKey="net" stroke="#3b82f6" name="Net" />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
      
      {/* Upload Dialog */}
      <Dialog open={uploadDialogOpen} onOpenChange={setUploadDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Upload Bank Statement</DialogTitle>
            <DialogDescription>
              Upload your bank statement PDF to automatically extract and categorize transactions
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            {/* File Upload */}
            <div>
              <Label htmlFor="statement-file">Select PDF File</Label>
              <Input
                id="statement-file"
                type="file"
                accept=".pdf"
                onChange={handleFileSelect}
                className="mt-1"
                disabled={processingStep !== 'idle'}
              />
            </div>
            
            {/* Processing Status */}
            {processingStep === 'processing' && (
              <div className="flex items-center gap-2 p-4 bg-blue-50 dark:bg-blue-950 rounded-lg">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                <p className="text-sm">Processing statement with AI...</p>
              </div>
            )}
            
            {processingStep === 'saving' && (
              <div className="flex items-center gap-2 p-4 bg-blue-50 dark:bg-blue-950 rounded-lg">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                <p className="text-sm">Saving transactions...</p>
              </div>
            )}
            
            {processingStep === 'done' && (
              <div className="flex items-center gap-2 p-4 bg-green-50 dark:bg-green-950 rounded-lg">
                <Check className="h-4 w-4 text-green-600" />
                <p className="text-sm">Successfully saved {processedTransactions.length} transactions!</p>
              </div>
            )}
            
            {/* Process Button */}
            {selectedFile && processingStep === 'idle' && (
              <Button 
                onClick={handleProcessStatement} 
                disabled={loading}
                className="w-full"
              >
                {loading ? 'Processing...' : 'Process Statement'}
              </Button>
            )}
            
            {/* Processed Transactions Preview */}
            {processingStep === 'preview' && processedTransactions.length > 0 && (
              <>
                <div className="border rounded-lg p-4">
                  <h4 className="font-medium mb-2">
                    Found {processedTransactions.length} transactions
                  </h4>
                  <div className="max-h-60 overflow-y-auto space-y-2">
                    {processedTransactions.map((t, idx) => (
                      <div key={idx} className="flex justify-between items-start text-sm py-2 px-2 bg-accent rounded">
                        <div className="flex-1">
                          <p className="font-medium">{t.description}</p>
                          <div className="flex gap-2 text-xs text-muted-foreground mt-1">
                            <span>{t.date}</span>
                            <span>•</span>
                            <span className="font-medium">{t.category}</span>
                            {t.subcategory && (
                              <>
                                <span>→</span>
                                <span>{t.subcategory}</span>
                              </>
                            )}
                            {t.isRecurring && (
                              <>
                                <span>•</span>
                                <span className="text-blue-600">Recurring</span>
                              </>
                            )}
                          </div>
                        </div>
                        <p className={`font-bold ${t.type === 'income' ? 'text-green-600' : 'text-red-600'}`}>
                          {t.type === 'income' ? '+' : ''}
                          {formatCurrency(t.amount)}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
                
                <div className="flex gap-2">
                  <Button 
                    variant="outline" 
                    onClick={() => {
                      setProcessedTransactions([]);
                      setProcessingStep('idle');
                    }}
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                  <Button 
                    onClick={handleSaveTransactions} 
                    disabled={loading}
                    className="flex-1"
                  >
                    {loading ? 'Saving...' : 'Save Transactions'}
                  </Button>
                </div>
              </>
            )}
            
            {/* Error Display */}
            {error && (
              <div className="flex items-center gap-2 p-3 bg-red-50 dark:bg-red-950 text-red-600 rounded-lg">
                <AlertCircle className="h-4 w-4" />
                <p className="text-sm">{error}</p>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
      
      {/* Categories Management Dialog */}
      <Dialog open={categoriesDialogOpen} onOpenChange={setCategoriesDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Manage Categories</DialogTitle>
            <DialogDescription>
              Add, edit, or remove transaction categories
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <CategoriesManager />
          </div>
        </DialogContent>
      </Dialog>
    </AuthenticatedLayout>
  );
}
