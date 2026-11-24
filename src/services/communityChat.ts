import {
  collection,
  doc,
  setDoc,
  deleteDoc,
  query
} from 'firebase/firestore';
import { db, auth, OperationType, handleFirestoreError } from './firebase';
import { subscribeWithRecovery } from './firestoreSync';

export interface ChatMessage {
  id: string;
  text: string;
  localName?: string;
  scientificName?: string;
  imageUrl?: string;
  location?: string;
  replyToId?: string;
  replyToText?: string;
  replyToUser?: string;
  userId: string;
  userName: string;
  userEmail?: string;
  userPhoto?: string;
  createdAt: string;
}

const COLLECTION_NAME = 'community_chats';

export async function sendChatMessage(data: {
  text: string;
  localName?: string;
  scientificName?: string;
  imageUrl?: string;
  location?: string;
  replyToId?: string;
  replyToText?: string;
  replyToUser?: string;
}): Promise<string> {
  const currentUser = auth.currentUser;
  if (!currentUser) {
    throw new Error('चर्चा किंवा प्रश्न विचारण्यासाठी Google लॉगिन अनिवार्य आहे (Login with Google is compulsory).');
  }

  const messageId = `msg_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
  const docRef = doc(db, COLLECTION_NAME, messageId);

  const payload: ChatMessage = {
    id: messageId,
    text: data.text.trim(),
    localName: data.localName?.trim() || '',
    scientificName: data.scientificName?.trim() || '',
    imageUrl: data.imageUrl || '',
    location: data.location?.trim() || '',
    replyToId: data.replyToId || '',
    replyToText: data.replyToText || '',
    replyToUser: data.replyToUser || '',
    userId: currentUser.uid,
    userName: currentUser.displayName || 'वनस्पती अभ्यासक',
    userPhoto: currentUser.photoURL || '',
    createdAt: new Date().toISOString()
  };

  try {
    await setDoc(docRef, payload);
    return messageId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, COLLECTION_NAME);
    throw error;
  }
}

export function subscribeToChatMessages(
  onUpdate: (messages: ChatMessage[]) => void,
  onError?: (err: Error) => void
): () => void {
  return subscribeWithRecovery(
    () => query(collection(db, COLLECTION_NAME)),
    COLLECTION_NAME,
    (snapshot) => {
      const messages: ChatMessage[] = [];
      snapshot.forEach((docSnap) => {
        messages.push(docSnap.data() as ChatMessage);
      });
      messages.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
      onUpdate(messages);
    },
    {
      skipWhenOffline: true,
      onOfflineSkipped: () => onUpdate([]),
      onFatalError: onError
    }
  );
}

export async function deleteChatMessage(messageId: string): Promise<void> {
  const currentUser = auth.currentUser;
  if (!currentUser) {
    throw new Error('संदेश हटवण्यासाठी लॉगिन आवश्यक आहे.');
  }

  const docRef = doc(db, COLLECTION_NAME, messageId);
  try {
    await deleteDoc(docRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${COLLECTION_NAME}/${messageId}`);
    throw error;
  }
}
