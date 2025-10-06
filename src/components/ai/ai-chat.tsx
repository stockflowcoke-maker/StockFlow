'use client';

import * as React from 'react';
import { Bot, Send, X, Loader2, BarChart, Package, AlertTriangle, TrendingUp, HelpCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { createClient } from '@/lib/supabase/client';

type Message = {
  id: string;
  text: string | React.ReactNode;
  sender: 'user' | 'ai';
};

const commonQuestions = [
    { question: "How many products do I have?", icon: Package },
    { question: "Which items are low in stock?", icon: AlertTriangle },
    { question: "What is my total inventory value?", icon: BarChart },
    { question: "Which product sells the most?", icon: TrendingUp },
];

export function AiChat() {
  const [isOpen, setIsOpen] = React.useState(false);
  const [messages, setMessages] = React.useState<Message[]>([]);
  const [inputValue, setInputValue] = React.useState('');
  const [isLoading, setIsLoading] = React.useState(false);
  const messagesEndRef = React.useRef<HTMLDivElement>(null);
  const supabase = createClient();

  React.useEffect(() => {
    if (isOpen && messages.length === 0) {
        setMessages([
            { id: 'initial', sender: 'ai', text: "Hello! I'm the StockFlow Assistant. How can I help you with your inventory today?" }
        ]);
    }
  }, [isOpen]);

  React.useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (query? : string) => {
    const text = (query || inputValue).trim();
    if (!text) return;

    const userMessage: Message = { id: Date.now().toString(), text, sender: 'user' };
    setMessages((prev) => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("User not authenticated.");

      let aiResponseText: string | React.ReactNode = "Sorry, I can only help with inventory-related queries for now.";

      // Rule-based intent matching
      const lowerCaseText = text.toLowerCase();
      
      if (lowerCaseText.includes("how many products")) {
        const { count, error } = await supabase.from('products').select('*', { count: 'exact', head: true });
        if (error) throw error;
        aiResponseText = `You currently have ${count ?? 0} products in your inventory.`;

      } else if (lowerCaseText.includes("low in stock")) {
        const { data, error } = await supabase.from('products').select('name, current_stock').lt('current_stock', 10);
        if (error) throw error;
        if (data && data.length > 0) {
          aiResponseText = (
            <div>
              <p>Here are the items low in stock (less than 10 units):</p>
              <ul className="list-disc pl-5 mt-2">
                {data.map((p, i) => <li key={i}>{p.name} ({p.current_stock} units)</li>)}
              </ul>
            </div>
          );
        } else {
          aiResponseText = "Great news! You have no items with low stock.";
        }
      } else if (lowerCaseText.includes("inventory value")) {
        const { data, error } = await supabase.from('products').select('selling_price, current_stock');
        if (error) throw error;
        const totalValue = data?.reduce((acc, p) => acc + (p.selling_price * p.current_stock), 0) ?? 0;
        aiResponseText = `The total value of your current inventory is KES ${totalValue.toLocaleString()}.`;

      } else if (lowerCaseText.includes("product sells the most") || lowerCaseText.includes("top product")) {
         const { data, error } = await supabase
            .from('sale_items')
            .select('products (name), quantity')
            .order('quantity', { ascending: false })
            .limit(1);

        if (error) throw error;
        
        if (data && data.length > 0) {
            // @ts-ignore
            const topProduct = data[0].products.name;
            aiResponseText = `Your top-selling product is "${topProduct}".`;
        } else {
            aiResponseText = "There is not enough sales data to determine a top product yet.";
        }
      }


      const aiMessage: Message = { id: Date.now().toString() + '-ai', text: aiResponseText, sender: 'ai' };
      setMessages((prev) => [...prev, aiMessage]);

    } catch (error: any) {
      const errorMessage: Message = { id: Date.now().toString() + '-error', text: `Error: ${error.message}`, sender: 'ai' };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSendMessage();
    }
  };

  return (
    <>
      <Button
        className="fixed bottom-6 right-6 h-14 w-14 rounded-full shadow-lg"
        onClick={() => setIsOpen(true)}
      >
        <Bot className="h-7 w-7" />
        <span className="sr-only">Open AI Chat</span>
      </Button>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-lg p-0 flex flex-col h-[70vh]">
          <DialogHeader className="p-4 border-b">
            <DialogTitle className="flex items-center gap-2">
              <Bot /> StockFlow Assistant
            </DialogTitle>
          </DialogHeader>

          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex items-end gap-2 ${
                  msg.sender === 'user' ? 'justify-end' : 'justify-start'
                }`}
              >
                {msg.sender === 'ai' && <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0"><Bot className="h-5 w-5 text-primary"/></div>}
                <div
                  className={`max-w-[80%] rounded-lg px-4 py-2 ${
                    msg.sender === 'user'
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted text-muted-foreground'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}
            {isLoading && (
                 <div className="flex items-end gap-2 justify-start">
                    <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0"><Bot className="h-5 w-5 text-primary"/></div>
                    <div className="max-w-[80%] rounded-lg px-4 py-2 bg-muted text-muted-foreground">
                        <Loader2 className="h-5 w-5 animate-spin" />
                    </div>
                </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="p-4 border-t">
              <div className="grid grid-cols-2 gap-2 mb-4">
                  {commonQuestions.map(({question, icon: Icon}) => (
                      <button key={question} onClick={() => handleSendMessage(question)} className="text-sm p-2 bg-muted hover:bg-primary/10 rounded-md flex items-center gap-2 text-left">
                          <Icon className="h-4 w-4 shrink-0" />
                          <span>{question}</span>
                      </button>
                  ))}
              </div>
            <div className="relative">
              <Input
                placeholder="Ask about your inventory..."
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyPress={handleKeyPress}
                className="pr-10"
                disabled={isLoading}
              />
              <Button
                type="submit"
                size="icon"
                className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8"
                onClick={() => handleSendMessage()}
                disabled={isLoading}
              >
                <Send className="h-4 w-4" />
                <span className="sr-only">Send</span>
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
