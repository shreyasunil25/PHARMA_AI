'use client';

import { useState, useRef, useEffect, useTransition } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import {
  ArrowUp,
  Bot,
  ChevronRight,
  Code,
  History,
  Library,
  Link as LinkIcon,
  Loader2,
  MessageSquarePlus,
  Search,
  Sparkles,
  User,
  FolderKanban,
} from 'lucide-react';
import { getAiChatResponse, type AIResponse } from './actions';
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
import { marked } from 'marked';

type ChatMessage = {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  sources?: AIResponse['sources'];
  alternatives?: AIResponse['alternatives'];
};

const chatHistory = [
    { id: '1', title: 'Molecular bioactivity analysis' },
    { id: '2', title: 'Patient response correlation' },
    { id: '3', title: 'Toxicity prediction model' },
    { id: '4', title: 'Compound clustering results' },
];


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
  }, [messages]);

  const handleNewChat = () => {
    setMessages([]);
  }

  const handleNewPrompt = (prompt: string) => {
    setInput('');
    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: prompt,
    };
    setMessages((prev) => [...prev, userMessage]);

    startTransition(async () => {
      const aiResponse = await getAiChatResponse(prompt);
      const assistantMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: aiResponse.response,
        sources: aiResponse.sources,
        alternatives: aiResponse.alternatives,
      };
      setMessages((prev) => [...prev, assistantMessage]);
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
              <Button variant="outline" className="w-full justify-start" onClick={handleNewChat}>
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
                                <SidebarMenuButton size="sm" tooltip={chat.title} isActive={false}>
                                    <span>{chat.title}</span>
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
                            {userAvatar && <AvatarImage src={userAvatar.imageUrl} alt="User Avatar" />}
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
        <div className="flex h-screen flex-col relative bg-grid">
           <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 -top-40 -z-10 transform-gpu overflow-hidden blur-3xl sm:-top-80"
          >
            <div
              style={{
                clipPath:
                  'polygon(74.1% 44.1%, 100% 61.6%, 97.5% 26.9%, 85.5% 0.1%, 80.7% 2%, 72.5% 32.5%, 60.2% 62.4%, 52.4% 68.1%, 47.5% 58.3%, 45.2% 34.5%, 27.5% 76.7%, 0.1% 64.9%, 17.9% 100%, 27.6% 76.8%, 76.1% 97.7%, 74.1% 44.1%)',
              }}
              className="relative left-[calc(50%-11rem)] aspect-[1155/678] w-[36.125rem] -translate-x-1/2 rotate-[30deg] bg-gradient-to-tr from-[hsl(var(--primary))] to-[hsl(var(--accent))] opacity-10 sm:left-[calc(50%-30rem)] sm:w-[72.1875rem]"
            />
          </div>
          <header className="flex items-center justify-between p-4 border-b border-primary/10 bg-background/50 backdrop-blur-sm sticky top-0 z-20">
            <div className='flex items-center gap-2'>
              <SidebarTrigger />
              <Link href="/">
                <Logo />
              </Link>
            </div>
            <Button variant="ghost" size="icon">
              <User className="h-5 w-5" />
            </Button>
          </header>

          <main className="flex-1 overflow-y-auto p-4 md:p-6 space-y-8 z-10">
            {messages.length === 0 && !isPending && (
              <div className="flex flex-col items-center justify-center h-full text-center">
                <div className="p-4 bg-primary/10 rounded-full mb-4">
                  <Sparkles className="w-10 h-10 text-primary [filter:drop-shadow(0_0_8px_hsl(var(--primary)))]" />
                </div>
                <h2 className="text-3xl font-bold font-headline">How can I help you today?</h2>
                <p className="text-muted-foreground mt-2">Start a conversation with Pharma AI.</p>
              </div>
            )}
            {messages.map((message) => (
              <div
                key={message.id}
                className={cn(
                  'flex items-start gap-4',
                  message.role === 'user' && 'justify-end'
                )}
              >
                {message.role === 'assistant' && (
                  <Avatar className="h-8 w-8 border-2 border-primary shadow-glow-primary">
                    {aiAvatar && <AvatarImage src={aiAvatar.imageUrl} alt="AI Avatar" />}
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
                  <div
                    className="prose prose-sm dark:prose-invert prose-p:leading-relaxed prose-pre:bg-background/50 prose-pre:font-code"
                    dangerouslySetInnerHTML={{ __html: marked(message.content) as string }}
                  />

                  {message.sources && message.sources.length > 0 && (
                    <div className="mt-4">
                      <h3 className="flex items-center gap-2 text-sm font-semibold text-muted-foreground">
                        <LinkIcon className="h-4 w-4" /> Sources
                      </h3>
                      <div className="mt-2 grid grid-cols-1 md:grid-cols-2 gap-2">
                        {message.sources.map((source, index) => (
                          <a
                            key={index}
                            href={source.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-2 text-sm text-accent hover:text-accent/80 p-2 bg-accent/10 rounded-md transition-colors"
                          >
                            <ChevronRight className="h-4 w-4 flex-shrink-0" />
                            <span className="truncate">{source.title}</span>
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                  {message.alternatives && message.alternatives.length > 0 && (
                    <div className="mt-4">
                      <h3 className="flex items-center gap-2 text-sm font-semibold text-muted-foreground">
                        <Sparkles className="h-4 w-4" /> Suggested Prompts
                      </h3>
                      <div className="mt-2 flex flex-wrap items-start gap-2">
                        {message.alternatives.map((alt, index) => (
                          <Button
                            key={index}
                            variant="ghost"
                            size="sm"
                            className="text-accent hover:text-accent h-auto text-left justify-start"
                            onClick={() => handleNewPrompt(alt)}
                          >
                            {alt}
                          </Button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
                {message.role === 'user' && (
                  <Avatar className="h-8 w-8">
                    {userAvatar && <AvatarImage src={userAvatar.imageUrl} alt="User Avatar" />}
                    <AvatarFallback>
                      <User />
                    </AvatarFallback>
                  </Avatar>
                )}
              </div>
            ))}
            {isPending && (
              <div className="flex items-start gap-4">
                <Avatar className="h-8 w-8 border-2 border-primary shadow-glow-primary">
                  {aiAvatar && <AvatarImage src={aiAvatar.imageUrl} alt="AI Avatar" />}
                  <AvatarFallback>
                    <Bot />
                  </AvatarFallback>
                </Avatar>
                <div className="max-w-2xl rounded-lg p-4 bg-secondary flex items-center gap-2">
                  <Loader2 className="h-5 w-5 animate-spin text-primary" />
                  <span className="text-muted-foreground animate-pulse">Agent is thinking...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </main>

          <footer className="p-4 md:px-6 md:pb-6 bg-transparent z-10">
            <form
              onSubmit={handleSubmit}
              className="max-w-3xl mx-auto relative"
            >
              <Textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSubmit(e as any);
                  }
                }}
                placeholder="Ask anything..."
                className="w-full pr-16 min-h-[52px] resize-none font-code text-base border-2 border-primary/20 focus-visible:ring-primary/50 focus-visible:ring-offset-0 focus-visible:ring-2 bg-secondary"
                disabled={isPending}
              />
              <Button
                type="submit"
                size="icon"
                className="absolute top-1/2 right-3 -translate-y-1/2 w-9 h-9"
                disabled={isPending || !input.trim()}
              >
                <ArrowUp className="h-5 w-5" />
              </Button>
            </form>
          </footer>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
