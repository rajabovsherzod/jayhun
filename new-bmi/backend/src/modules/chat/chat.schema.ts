import { z } from 'zod';

export const startConversationSchema = z.object({
  shop_id: z.string().uuid(),
  product_id: z.string().uuid().optional(),
});

export const sendMessageSchema = z.object({
  body: z.string().min(1).max(2000),
  attachments: z.array(z.string().url()).max(5).default([]),
});

export const messagesQuerySchema = z.object({
  after: z.string().uuid().optional(),
  limit: z.coerce.number().int().min(1).max(50).default(30),
});

export const conversationsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

export type StartConversationDto = z.infer<typeof startConversationSchema>;
export type SendMessageDto = z.infer<typeof sendMessageSchema>;
