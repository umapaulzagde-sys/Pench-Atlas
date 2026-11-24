import React, { useState, useEffect, useRef } from 'react';
import {
  MessageSquare,
  Send,
  Camera,
  Image as ImageIcon,
  Link as LinkIcon,
  Trash2,
  Reply,
  LogIn,
  LogOut,
  MapPin,
  Tag,
  Maximize2,
  X,
  AlertCircle,
  CheckCircle2,
  HelpCircle,
  Sparkles,
  Clock,
  ShieldCheck,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { GrassSpecies, Language } from '../types';
import { auth, loginWithGoogle, logoutUser } from '../services/firebase';
import { onAuthStateChanged, User } from 'firebase/auth';
import {
  ChatMessage,
  sendChatMessage,
  subscribeToChatMessages,
  deleteChatMessage
} from '../services/communityChat';
import { toMarathiNumerals } from '../utils/translationEngine';
import { generateBotanicalSvg } from '../utils/grassVisuals';

interface CommunityChatViewProps {
  currentLang: Language;
  allSpecies: GrassSpecies[];
  onSelectSpeciesByName?: (name: string) => void;
}

export const CommunityChatView: React.FC<CommunityChatViewProps> = ({
  currentLang,
  allSpecies,
  onSelectSpeciesByName
}) => {
  const [currentUser, setCurrentUser] = useState<User | null>(auth.currentUser);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Input states
  const [messageText, setMessageText] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Attached Image & Details State
  const [showAttachPanel, setShowAttachPanel] = useState(false);
  const [imageMode, setImageMode] = useState<'file' | 'url'>('file');
  const [imagePreview, setImagePreview] = useState<string>('');
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [localName, setLocalName] = useState('');
  const [scientificName, setScientificName] = useState('');
  const [location, setLocation] = useState('');

  // Replying state
  const [replyingTo, setReplyingTo] = useState<ChatMessage | null>(null);

  // Zoomed Image & delete confirm
  const [zoomedImage, setZoomedImage] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Listen for auth state
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
    });
    return () => unsub();
  }, []);

  // Listen for real-time community chat messages
  useEffect(() => {
    setIsLoading(true);
    const unsub = subscribeToChatMessages(
      (items) => {
        setMessages(items);
        setIsLoading(false);
      },
      (err) => {
        console.error('Chat subscription error:', err);
        setIsLoading(false);
      }
    );
    return () => unsub();
  }, []);

  // Scroll to bottom when new messages arrive
  useEffect(() => {
    if (!isLoading) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages.length, isLoading]);

  // Handle image file selection with lightweight compression
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setErrorMsg(null);
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (!file.type.startsWith('image/')) {
        setErrorMsg(currentLang === 'mr' ? 'कृपया छायाचित्र फाइल निवडा' : 'Please select an image file');
        return;
      }

      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
          const maxDim = 960;
          let { width, height } = img;
          if (width > maxDim || height > maxDim) {
            if (width > height) {
              height = Math.round((height * maxDim) / width);
              width = maxDim;
            } else {
              width = Math.round((width * maxDim) / height);
              height = maxDim;
            }
          }
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(img, 0, 0, width, height);
            const compressed = canvas.toDataURL('image/jpeg', 0.82);
            setImagePreview(compressed);
          }
        };
        img.src = event.target?.result as string;
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!currentUser) {
      setErrorMsg(
        currentLang === 'mr'
          ? 'प्रश्न विचारण्यासाठी किंवा संदेश पाठवण्यासाठी Google लॉगिन अनिवार्य आहे.'
          : 'Login with Google is compulsory to send messages.'
      );
      return;
    }

    const finalImage = imageMode === 'file' ? imagePreview : imageUrlInput.trim();
    const trimmedText = messageText.trim();

    if (!trimmedText && !finalImage) {
      setErrorMsg(currentLang === 'mr' ? 'कृपया संदेश किंवा छायाचित्र जोडा.' : 'Please enter a message or attach an image.');
      return;
    }

    setIsSending(true);
    try {
      await sendChatMessage({
        text: trimmedText || (localName ? `वनस्पती छायाचित्र व तपशील: ${localName}` : 'वनस्पती छायाचित्र नोंद'),
        localName: localName.trim(),
        scientificName: scientificName.trim(),
        imageUrl: finalImage,
        location: location.trim(),
        replyToId: replyingTo?.id,
        replyToText: replyingTo ? replyingTo.text.substring(0, 150) : undefined,
        replyToUser: replyingTo ? replyingTo.userName : undefined
      });

      // Clear form
      setMessageText('');
      setImagePreview('');
      setImageUrlInput('');
      setLocalName('');
      setScientificName('');
      setLocation('');
      setShowAttachPanel(false);
      setReplyingTo(null);
    } catch (err: any) {
      setErrorMsg(err.message || 'Error sending message');
    } finally {
      setIsSending(false);
    }
  };

  const handleDeleteMessage = async (msgId: string) => {
    setErrorMsg(null);
    try {
      await deleteChatMessage(msgId);
      setConfirmDeleteId(null);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to delete message');
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-3 pb-28 animate-in fade-in duration-150">
      {/* Header Banner */}
      <div className="glass-forest-hero text-white rounded-[28px] p-4 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <span className="p-2 rounded-2xl bg-white/10 backdrop-blur-md text-xl">💬</span>
              <h2 className="text-base sm:text-lg font-bold tracking-tight">
                {currentLang === 'mr'
                  ? 'वनस्पती व बियाणे समूह संवाद मंच (Community Social Chat)'
                  : currentLang === 'hi'
                  ? 'सामूहिक सामाजिक चैट व संवाद'
                  : 'Botanical Community Social Chat'}
              </h2>
            </div>
            <p className="text-xs text-emerald-100/90 leading-relaxed max-w-2xl">
              {currentLang === 'mr'
                ? 'इथे वनस्पतींचे फोटो व स्थानिक नावे जोडून प्रश्न विचारा किंवा चर्चा करा. सर्व संदेश व फोटो सर्व वापरकर्त्यांना रिअल-टाइममध्ये दिसतील. सहभागी होण्यासाठी Google लॉगिन अनिवार्य आहे.'
                : 'Share plant photos, ask questions, and discuss grass & legume identification with fellow foresters and researchers. Real-time community discussions with compulsory Google login.'}
            </p>
          </div>

          {/* User Auth Profile Badge or Compulsory Login Button */}
          <div className="shrink-0">
            {currentUser ? (
              <div className="flex items-center space-x-2 bg-emerald-950/70 backdrop-blur-md p-1.5 pr-3 rounded-full border border-emerald-500/40">
                {currentUser.photoURL ? (
                  <img
                    src={currentUser.photoURL}
                    alt={currentUser.displayName || 'User'}
                    className="w-8 h-8 rounded-full border border-white/50 object-cover"
                  />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-emerald-600 flex items-center justify-center text-xs font-bold">
                    {currentUser.displayName ? currentUser.displayName[0] : 'U'}
                  </div>
                )}
                <div className="text-left">
                  <p className="text-xs font-bold text-white truncate max-w-[120px]">
                    {currentUser.displayName}
                  </p>
                  <p className="text-[10px] text-emerald-300 truncate max-w-[120px]">
                    {currentUser.email}
                  </p>
                </div>
                <button
                  onClick={() => logoutUser()}
                  className="p-1.5 rounded-full hover:bg-white/20 text-emerald-200 hover:text-white transition-colors cursor-pointer"
                  title="लॉगआउट"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => loginWithGoogle()}
                className="px-4 py-2 rounded-2xl bg-amber-400 hover:bg-amber-300 text-stone-950 font-bold text-xs shadow-md flex items-center space-x-2 transition-all cursor-pointer"
              >
                <LogIn className="w-4 h-4" />
                <span>{currentLang === 'mr' ? 'सहभागी होण्यासाठी Google लॉगिन' : 'Sign In with Google'}</span>
              </button>
            )}
          </div>
        </div>

        {/* Quick Topics Pill Bar */}
        <div className="mt-3 pt-3 border-t border-emerald-600/40 flex flex-wrap items-center justify-between text-xs gap-2">
          <span className="text-emerald-200 text-[11px] flex items-center space-x-1">
            <ShieldCheck className="w-3.5 h-3.5 text-amber-300" />
            <span>{currentLang === 'mr' ? 'प्रमाणित वापरकर्ता संवाद • स्वतःचा संदेश कधीही हटवता येतो' : 'Authenticated discussions • Delete your own messages anytime'}</span>
          </span>
          <span className="text-[11px] font-bold text-amber-200">
            {toMarathiNumerals(messages.length)} {currentLang === 'mr' ? 'संवाद संदेश' : 'messages'}
          </span>
        </div>
      </div>

      {/* Main Conversation Stream Viewport */}
      <div className="glass-card rounded-[28px] p-3.5 sm:p-5 min-h-[420px] flex flex-col justify-between space-y-3">
        {/* Messages List */}
        <div className="space-y-3.5 overflow-y-auto max-h-[60vh] pr-1">
          {isLoading && (
            <div className="py-12 text-center text-stone-400 space-y-2">
              <div className="animate-spin w-6 h-6 border-2 border-emerald-600 border-t-transparent rounded-full mx-auto" />
              <p className="text-xs">
                {currentLang === 'mr' ? 'चर्चा संदेश लोड होत आहेत...' : 'Loading community chats...'}
              </p>
            </div>
          )}

          {!isLoading && messages.length === 0 && (
            <div className="py-12 text-center text-stone-500 space-y-2">
              <span className="text-4xl block">💬🌱</span>
              <p className="font-bold text-sm text-stone-700">
                {currentLang === 'mr' ? 'अद्याप कोणताही संवाद सुरू झालेला नाही' : 'No messages yet'}
              </p>
              <p className="text-xs text-stone-400 max-w-sm mx-auto">
                {currentLang === 'mr'
                  ? 'पहिले प्रश्न विचारा किंवा वनस्पतीचा फोटो जोडून चर्चा सुरू करा!'
                  : 'Be the first to post a question or upload a plant photo to start the discussion!'}
              </p>
            </div>
          )}

          {messages.map((msg) => {
            const isMe = currentUser && currentUser.uid === msg.userId;
            const formattedTime = new Date(msg.createdAt).toLocaleTimeString('mr-IN', {
              hour: '2-digit',
              minute: '2-digit'
            });
            const formattedDate = new Date(msg.createdAt).toLocaleDateString('mr-IN', {
              day: 'numeric',
              month: 'short'
            });

            return (
              <div
                key={msg.id}
                className={`flex items-start space-x-2.5 ${isMe ? 'flex-row-reverse space-x-reverse' : ''}`}
              >
                {/* Author Avatar */}
                {msg.userPhoto ? (
                  <img
                    src={msg.userPhoto}
                    alt={msg.userName}
                    className="w-8 h-8 rounded-full border border-stone-200 object-cover shrink-0 mt-0.5"
                  />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                    {msg.userName[0]}
                  </div>
                )}

                {/* Message Bubble Card */}
                <div
                  className={`max-w-[85%] sm:max-w-[75%] rounded-3xl p-3 sm:p-4 space-y-2 border shadow-2xs ${
                    isMe
                      ? 'bg-emerald-50 border-emerald-200 text-stone-900 rounded-tr-xs'
                      : 'bg-stone-50 border-stone-200 text-stone-900 rounded-tl-xs'
                  }`}
                >
                  {/* Author Name + Credit Row */}
                  <div className="flex items-center justify-between text-xs gap-2">
                    <span className="font-bold text-emerald-900 truncate text-[11.5px]">
                      {msg.userName} {isMe && <span className="text-[10px] text-emerald-600 font-normal">(मी)</span>}
                    </span>
                    <span className="text-[10px] text-stone-400 shrink-0">
                      {formattedDate}, {formattedTime}
                    </span>
                  </div>

                  {/* Quoted Reply Preview */}
                  {msg.replyToText && (
                    <div className="p-2 rounded-xl bg-white/80 border-l-3 border-emerald-600 text-xs text-stone-600 space-y-0.5">
                      <span className="font-bold text-[10px] text-emerald-800 block">
                        ↩ {msg.replyToUser || 'अभ्यासक'} यांना उत्तर:
                      </span>
                      <p className="text-[11px] italic truncate">{msg.replyToText}</p>
                    </div>
                  )}

                  {/* Attached Photograph (if uploaded) */}
                  {msg.imageUrl && (
                    <div className="relative rounded-2xl overflow-hidden bg-black/5 border border-stone-200 group">
                      <img
                        src={msg.imageUrl}
                        alt={msg.localName || 'Plant Photo'}
                        loading="lazy"
                        className="w-full max-h-64 object-cover cursor-pointer hover:scale-102 transition-transform duration-200"
                        onClick={() => setZoomedImage(msg.imageUrl || null)}
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = generateBotanicalSvg('panicle_open', msg.localName || 'गवत नमुना', msg.scientificName || '');
                        }}
                      />
                      <button
                        onClick={() => setZoomedImage(msg.imageUrl || null)}
                        className="absolute bottom-2 right-2 p-1.5 rounded-full bg-black/60 text-white text-xs backdrop-blur-sm hover:bg-black/80 transition-colors"
                        title="मोठे करा"
                      >
                        <Maximize2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}

                  {/* Plant Details Badges (स्थानिक नाव, शास्त्रीय नाव, ठिकाण) */}
                  {(msg.localName || msg.scientificName || msg.location) && (
                    <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                      {msg.localName && (
                        <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300 font-bold text-[10.5px]">
                          🌿 {msg.localName}
                        </span>
                      )}
                      {msg.scientificName && (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-300 italic text-[10.5px]">
                          🔬 {msg.scientificName}
                        </span>
                      )}
                      {msg.location && (
                        <span className="px-2 py-0.5 rounded-full bg-stone-100 text-stone-700 border border-stone-300 text-[10.5px] flex items-center space-x-1">
                          <MapPin className="w-2.5 h-2.5 text-red-500" />
                          <span>{msg.location}</span>
                        </span>
                      )}
                    </div>
                  )}

                  {/* Message Text / Question */}
                  <p className="text-xs sm:text-sm text-stone-800 leading-relaxed whitespace-pre-wrap">
                    {msg.text}
                  </p>

                  {/* Action Bar: Reply & Delete (User can delete their own message on request) */}
                  <div className="pt-1.5 border-t border-stone-200/60 flex items-center justify-between text-xs">
                    <button
                      onClick={() => setReplyingTo(msg)}
                      className="text-[11px] font-bold text-emerald-700 hover:text-emerald-900 flex items-center space-x-1 cursor-pointer"
                    >
                      <Reply className="w-3 h-3" />
                      <span>{currentLang === 'mr' ? 'उत्तर द्या' : 'Reply'}</span>
                    </button>

                    {isMe && (
                      confirmDeleteId === msg.id ? (
                        <div className="flex items-center space-x-1.5">
                          <button
                            onClick={() => handleDeleteMessage(msg.id)}
                            className="px-2 py-0.5 rounded-lg bg-red-600 text-white text-[10.5px] font-bold cursor-pointer"
                          >
                            {currentLang === 'mr' ? 'खात्री करून हटवा' : 'Confirm'}
                          </button>
                          <button
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-2 py-0.5 rounded-lg bg-stone-200 text-stone-700 text-[10.5px] font-bold cursor-pointer"
                          >
                            {currentLang === 'mr' ? 'नको' : 'Cancel'}
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => setConfirmDeleteId(msg.id)}
                          className="text-[11px] font-bold text-red-600 hover:text-red-800 flex items-center space-x-1 cursor-pointer"
                          title="हा संदेश हटवा"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>{currentLang === 'mr' ? 'हटवा' : 'Delete'}</span>
                        </button>
                      )
                    )}
                  </div>
                </div>
              </div>
            );
          })}
          <div ref={messagesEndRef} />
        </div>

        {/* Replying banner */}
        {replyingTo && (
          <div className="p-2.5 rounded-2xl bg-emerald-50 border border-emerald-300 flex items-center justify-between text-xs animate-in slide-in-from-bottom-2">
            <div className="min-w-0 flex items-center space-x-1.5">
              <Reply className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
              <span className="font-bold text-emerald-900 shrink-0">
                {replyingTo.userName} यांना उत्तर:
              </span>
              <span className="text-stone-600 italic truncate text-[11px]">
                {replyingTo.text}
              </span>
            </div>
            <button
              onClick={() => setReplyingTo(null)}
              className="p-1 rounded-full text-stone-400 hover:text-stone-700"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Error message */}
        {errorMsg && (
          <div className="p-2.5 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Bottom Input Area: Compulsory Login Gate */}
        {!currentUser ? (
          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-300 text-center space-y-2">
            <p className="text-xs font-bold text-amber-950">
              🔒 {currentLang === 'mr' ? 'प्रश्न विचारण्यासाठी, फोटो जोडण्यासाठी व चर्चा करण्यासाठी Google लॉगिन अनिवार्य आहे.' : 'Login with Google is compulsory to ask questions, attach photos, and participate.'}
            </p>
            <button
              onClick={() => loginWithGoogle()}
              className="px-5 py-2.5 rounded-xl bg-[#1B5E20] hover:bg-[#144718] text-white font-bold text-xs shadow-md inline-flex items-center space-x-2 transition-all cursor-pointer"
            >
              <LogIn className="w-4 h-4" />
              <span>{currentLang === 'mr' ? 'Google द्वारे लॉगिन करा' : 'Sign In with Google'}</span>
            </button>
          </div>
        ) : (
          <form onSubmit={handleSendMessage} className="space-y-2 pt-1 border-t border-stone-200">
            {/* Optional Attached Photo & Plant Details Accordion */}
            {showAttachPanel && (
              <div className="p-3.5 rounded-2xl bg-[#FAF8F0] border border-emerald-300/80 space-y-2.5 animate-in slide-in-from-bottom duration-150">
                <div className="flex items-center justify-between pb-1 border-b border-stone-200 text-xs">
                  <span className="font-bold text-emerald-900 flex items-center space-x-1.5">
                    <Camera className="w-3.5 h-3.5" />
                    <span>{currentLang === 'mr' ? 'छायाचित्र व वनस्पती तपशील जोडा' : 'Attach Photo & Plant Details'}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowAttachPanel(false)}
                    className="text-stone-400 hover:text-stone-700"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Photo source toggle */}
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setImageMode('file')}
                    className={`py-1.5 px-2 rounded-xl font-bold border flex items-center justify-center space-x-1 ${
                      imageMode === 'file'
                        ? 'bg-emerald-700 text-white border-emerald-700'
                        : 'bg-white text-stone-700 border-stone-200'
                    }`}
                  >
                    <Camera className="w-3.5 h-3.5" />
                    <span>कॅमेरा / फोन फोटो</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setImageMode('url')}
                    className={`py-1.5 px-2 rounded-xl font-bold border flex items-center justify-center space-x-1 ${
                      imageMode === 'url'
                        ? 'bg-emerald-700 text-white border-emerald-700'
                        : 'bg-white text-stone-700 border-stone-200'
                    }`}
                  >
                    <LinkIcon className="w-3.5 h-3.5" />
                    <span>Google Images / URL</span>
                  </button>
                </div>

                {imageMode === 'file' ? (
                  <div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="w-full py-2.5 px-3 rounded-xl border border-dashed border-emerald-400 bg-white text-emerald-800 text-xs font-bold flex items-center justify-center space-x-2 cursor-pointer hover:bg-emerald-50"
                    >
                      <Camera className="w-4 h-4 text-emerald-700" />
                      <span>{imagePreview ? 'छायाचित्र बदलण्यासाठी क्लिक करा' : 'छायाचित्र निवडा (कॅमेरा / गॅलरी)'}</span>
                    </button>
                  </div>
                ) : (
                  <input
                    type="url"
                    value={imageUrlInput}
                    onChange={(e) => {
                      setImageUrlInput(e.target.value);
                      setImagePreview(e.target.value);
                    }}
                    placeholder="https://... Google Images फोटो लिंक पेस्ट करा"
                    className="w-full px-3 py-1.5 rounded-xl border border-stone-300 text-xs text-stone-900 bg-white"
                  />
                )}

                {/* Preview Thumbnail */}
                {imagePreview && (
                  <div className="h-28 rounded-xl overflow-hidden bg-stone-100 border border-stone-200 relative">
                    <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => {
                        setImagePreview('');
                        setImageUrlInput('');
                      }}
                      className="absolute top-1 right-1 p-1 rounded-full bg-red-600 text-white hover:bg-red-700"
                      title="हटवा"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                {/* Plant details inputs */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    type="text"
                    value={localName}
                    onChange={(e) => setLocalName(e.target.value)}
                    placeholder="स्थानिक नाव (उदा. रान मूग, कुसळी)"
                    className="px-2.5 py-1.5 rounded-xl border border-stone-300 text-xs bg-white text-stone-900"
                  />
                  <input
                    type="text"
                    value={scientificName}
                    onChange={(e) => setScientificName(e.target.value)}
                    placeholder="शास्त्रीय नाव (उदा. Vigna, Dichanthium)"
                    className="px-2.5 py-1.5 rounded-xl border border-stone-300 text-xs bg-white text-stone-900 italic"
                  />
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="ठिकाण (उदा. पेंच - तोतलाडोह)"
                    className="px-2.5 py-1.5 rounded-xl border border-stone-300 text-xs bg-white text-stone-900"
                  />
                </div>
              </div>
            )}

            {/* Input Row: Camera button + Text Input + Send button */}
            <div className="flex items-end space-x-2">
              <button
                type="button"
                onClick={() => setShowAttachPanel(!showAttachPanel)}
                className={`p-2.5 rounded-2xl border transition-all cursor-pointer ${
                  showAttachPanel || imagePreview
                    ? 'bg-amber-100 text-amber-900 border-amber-300'
                    : 'bg-stone-100 text-stone-600 border-stone-200 hover:bg-stone-200'
                }`}
                title="छायाचित्र व तपशील जोडा"
              >
                <Camera className="w-5 h-5" />
              </button>

              <div className="flex-1">
                <textarea
                  rows={2}
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  placeholder={
                    currentLang === 'mr'
                      ? 'गवत व बियाण्यांविषयी प्रश्न विचारा किंवा चर्चा करा...'
                      : 'Ask a question or share field observations...'
                  }
                  className="w-full px-3.5 py-2 rounded-2xl border border-stone-300 text-xs sm:text-sm text-stone-900 placeholder:text-stone-400 focus:ring-2 focus:ring-[#1B5E20] focus:outline-none resize-none bg-stone-50/50"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSendMessage(e);
                    }
                  }}
                />
              </div>

              <button
                type="submit"
                disabled={isSending || (!messageText.trim() && !imagePreview && !imageUrlInput)}
                className="px-4 py-2.5 rounded-2xl bg-[#1B5E20] hover:bg-[#144718] text-white text-xs font-bold shadow-md disabled:opacity-40 flex items-center space-x-1.5 cursor-pointer h-10 transition-all"
              >
                {isSending ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span className="hidden sm:inline">{currentLang === 'mr' ? 'पाठवा' : 'Send'}</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Full-size Image Zoom Modal */}
      {zoomedImage && (
        <div
          onClick={() => setZoomedImage(null)}
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 cursor-pointer animate-in fade-in"
        >
          <button
            onClick={() => setZoomedImage(null)}
            className="absolute top-4 right-4 p-2 rounded-full bg-white/20 hover:bg-white/40 text-white"
          >
            <X className="w-6 h-6" />
          </button>
          <img
            src={zoomedImage}
            alt="Zoomed"
            className="max-h-[85vh] max-w-full rounded-2xl object-contain shadow-2xl"
          />
        </div>
      )}
    </div>
  );
};
