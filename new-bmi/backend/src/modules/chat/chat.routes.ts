import { Router } from 'express';
import { chatController } from './chat.controller';
import { authenticate, authorize } from '../../middlewares/auth.middleware';
import { validate } from '../../middlewares/validate.middleware';
import { startConversationSchema, sendMessageSchema, messagesQuerySchema } from './chat.schema';

const router = Router();

router.use(authenticate);

router.get('/conversations', chatController.listConversations);
router.get('/conversations/unread-count', chatController.unreadTotal);
router.post('/conversations', authorize('buyer'), validate(startConversationSchema), chatController.startOrGet);
router.get('/conversations/:id/messages', validate(messagesQuerySchema, 'query'), chatController.getMessages);
router.post('/conversations/:id/messages', validate(sendMessageSchema), chatController.sendMessage);
router.patch('/conversations/:id/read', chatController.markRead);

export default router;
