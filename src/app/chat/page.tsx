'use client';

import { useState, useRef, useEffect, useTransition } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import {
  ArrowUp,
  Bot,
  History,
  Library,
  Loader2,
  MessageSquarePlus,
  Search,
  Sparkles,
  User,
  FolderKanban,
} from 'lucide-react';
import { getAiChatResponse } from './actions';
import { cn } from '@/lib/utils';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Logo } from '@/components/logo';
import Link from 'next/link';
import {
  SidebarProvider,
  Sidebar,
  SidebarTrigger,
  SidebarContent,
  SidebarInset,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
  SidebarFooter,
} from '@/components/ui/sidebar';

type ChatMessage = {
  id: string;
  role: 'user' | 'assistant';
  content: string;
};

const chatHistory = [
  { id: '1', title: 'Molecular bioactivity analysis' },
  { id: '2', title: 'Patient response correlation' },
  { id: '3', title: 'Toxicity prediction model' },
  { id: '4', title: 'Compound clustering results' },
];

/* ===========================
   ✅ FIXED TYPING COMPONENT
   =========================== */
function TypingResponse({ text }: { text: string }) {
  const [displayedText, setDisplayedText] = useState('');
  const typingSpeed = 10;

  useEffect(() => {
    if (!text) {
      setDisplayedText('');
      return;
    }

    let i = 0;
    setDisplayedText('');

    const interval = setInterval(() => {
      setDisplayedText(text.slice(0, i));
      i++;

      if (i > text.length) {
        clearInterval(interval);
      }
    }, typingSpeed);

    return () => clearInterval(interval);
  }, [text]);

  return (
    <pre className="text-sm font-code whitespace-pre-wrap">
      {displayedText}
    </pre>
  );
}

export default function ChatPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isPending, startTransition] = useTransition();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const aiAvatar = PlaceHolderImages.find((img) => img.id === 'avatar-ai');
  const userAvatar = PlaceHolderImages.find((img) => img.id === 'avatar-user');

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isPending]);

  const handleNewChat = () => {
    setMessages([]);
  };

  const handleNewPrompt = (prompt: string) => {
    setInput('');

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: prompt,
    };

    const assistantPlaceholder: ChatMessage = {
      id: (Date.now() + 1).toString(),
      role: 'assistant',
      content: '',
    };

    setMessages((prev) => [...prev, userMessage, assistantPlaceholder]);

    startTransition(async () => {
      const aiResponse = await getAiChatResponse(prompt);

      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === assistantPlaceholder.id
            ? { ...msg, content: aiResponse }
            : msg
        )
      );
    });
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!input.trim() || isPending) return;
    handleNewPrompt(input);
  };

  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarContent>
          <SidebarHeader>
            <Button
              variant="outline"
              className="w-full justify-start"
              onClick={handleNewChat}
            >
              <MessageSquarePlus />
              <span>New chat</span>
            </Button>
          </SidebarHeader>

          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton tooltip="Search">
                <Search />
                <span>Search chats</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton tooltip="Library">
                <Library />
                <span>Library</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton tooltip="Projects">
                <FolderKanban />
                <span>Projects</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>

          <SidebarGroup className="mt-4">
            <SidebarGroupLabel className="flex items-center gap-2">
              <History />
              <span>Chats</span>
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {chatHistory.map((chat) => (
                  <SidebarMenuItem key={chat.id}>
                    <SidebarMenuButton size="sm">
                      {chat.title}
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>

        <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton tooltip="Profile">
                <Avatar className="h-7 w-7">
                  {userAvatar && (
                    <AvatarImage src={userAvatar.imageUrl} alt="User Avatar" />
                  )}
                  <AvatarFallback>
                    <User />
                  </AvatarFallback>
                </Avatar>
                <span>Profile</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      </Sidebar>

      <SidebarInset>
        <div className="flex h-screen flex-col bg-grid">
          <header className="flex items-center justify-between p-4 border-b">
            <div className="flex items-center gap-2">
              <SidebarTrigger />
              <Link href="/">
                <Logo />
              </Link>
            </div>
          </header>

          <main className="flex-1 overflow-y-auto p-6 space-y-8">
            {messages.length === 0 && !isPending && (
              <div className="flex flex-col items-center justify-center h-full text-center">
                <Sparkles className="w-10 h-10 text-primary mb-4" />
                <h2 className="text-3xl font-bold">How can I help you today?</h2>
                <p className="text-muted-foreground mt-2">
                  Start a conversation with Pharma AI.
                </p>
              </div>
            )}

            {messages.map((message, index) => (
              <div
                key={message.id}
                className={cn(
                  'flex items-start gap-4',
                  message.role === 'user' && 'justify-end'
                )}
              >
                {message.role === 'assistant' && (
                  <Avatar className="h-8 w-8 border">
                    {aiAvatar && (
                      <AvatarImage
                        src={aiAvatar.imageUrl}
                        alt="AI Avatar"
                      />
                    )}
                    <AvatarFallback>
                      <Bot />
                    </AvatarFallback>
                  </Avatar>
                )}

                <div
                  className={cn(
                    'max-w-2xl rounded-lg p-4',
                    message.role === 'user'
                      ? 'bg-primary/20'
                      : 'bg-secondary'
                  )}
                >
                  {message.role === 'assistant' ? (
                    isPending &&
                    index === messages.length - 1 &&
                    message.content === '' ? (
                      <div className="flex items-center gap-2">
                        <Loader2 className="h-5 w-5 animate-spin" />
                        <span className="text-muted-foreground">
                          Agent is thinking...
                        </span>
                      </div>
                    ) : (
                      <TypingResponse text={message.content} />
                    )
                  ) : (
                    message.content
                  )}
                </div>

                {message.role === 'user' && (
                  <Avatar className="h-8 w-8">
                    {userAvatar && (
                      <AvatarImage
                        src={userAvatar.imageUrl}
                        alt="User Avatar"
                      />
                    )}
                    <AvatarFallback>
                      <User />
                    </AvatarFallback>
                  </Avatar>
                )}
              </div>
            ))}
            <div ref={messagesEndRef} />
          </main>

          <footer className="p-6">
            <form onSubmit={handleSubmit} className="max-w-3xl mx-auto relative">
              <Textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask anything..."
                disabled={isPending}
                className="pr-16"
              />
              <Button
                type="submit"
                size="icon"
                disabled={isPending || !input.trim()}
                className="absolute right-3 top-1/2 -translate-y-1/2"
              >
                <ArrowUp />
              </Button>
            </form>
          </footer>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
