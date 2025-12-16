'use server';

export type AIResponse = {
  molecule: string;
  market: Record<string, any>;
  trade: Record<string, any>;
  patents: Record<string, any>;
  clinical: Record<string, any>;
};

const ERROR_RESPONSE: AIResponse = {
  molecule: "Sorry, I encountered an error. Please try again.",
  market: {},
  trade: {},
  patents: {},
  clinical: {},
}

export async function getAiChatResponse(prompt: string): Promise<AIResponse> {
  const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL;

  if (!backendUrl) {
    console.error('Error: NEXT_PUBLIC_BACKEND_URL is not set.');
    return ERROR_RESPONSE;
  }
  
  const webhookUrl = `${backendUrl}/webhook/repurpose`;

  try {
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ molecule: prompt }),
    });

    if (!response.ok) {
      console.error(`Error from backend: ${response.status} ${response.statusText}`);
      const errorBody = await response.text();
      console.error('Error body:', errorBody);
      return ERROR_RESPONSE;
    }

    const data = await response.json();
    
    // The n8n workflow returns an array, we'll take the first element.
    if (Array.isArray(data) && data.length > 0) {
      return data[0];
    }
    
    return data;

  } catch (error) {
    console.error('Error getting AI response:', error);
    return ERROR_RESPONSE;
  }
}
