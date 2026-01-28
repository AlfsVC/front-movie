import { useState, useEffect, useRef } from 'react';
import { messageService } from '../services/api';
import { useAuthStore } from '../stores/authStore';
import { Send, Clock } from 'lucide-react';

interface Message {
  id: string;
  senderId: string;
  content: string;
  createdAt: string;
  expiresAt: string;
  sender: {
    id: string;
    username: string;
    profileImage?: string;
  };
}

interface ChatProps {
  matchId?: string;
  friendId?: string;
  partner: {
    id: string;
    username: string;
    firstName: string;
    profileImage?: string;
  };
}

export default function Chat({ matchId, friendId, partner }: ChatProps) {
  const { user: currentUser } = useAuthStore();
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const loadMessages = async () => {
    try {
      let res;
      if (matchId) {
        res = await messageService.getFromMatch(matchId);
      } else if (friendId) {
        res = await messageService.getFromFriend(friendId);
      } else {
        return;
      }
      setMessages(res.data);
    } catch (err) {
      console.error('Error loading messages:', err);
    }
  };

  useEffect(() => {
    loadMessages();
    const interval = setInterval(loadMessages, 3000); // Poll every 3 seconds
    return () => clearInterval(interval);
  }, [matchId, friendId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    try {
      const content = newMessage;
      setNewMessage(''); // Optimistic clear
      if (matchId) {
        await messageService.sendToMatch(matchId, content);
      } else if (friendId) {
        await messageService.sendToFriend(friendId, content);
      }
      loadMessages();
    } catch (err) {
      console.error('Error sending message:', err);
    }
  };

  return (
    <div className="flex flex-col h-[60vh] md:h-[500px] bg-slate-900/50 rounded-lg border border-slate-700 overflow-hidden">
      {/* Header */}
      <div className="p-4 bg-slate-800 border-b border-slate-700 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-slate-700 overflow-hidden">
            {partner.profileImage ? (
              <img src={partner.profileImage} alt={partner.username} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-white font-bold bg-gradient-to-br from-violet-500 to-fuchsia-500">
                {partner.firstName.charAt(0).toUpperCase()}
              </div>
            )}
          </div>
          <div>
            <h3 className="text-white font-semibold">{partner.firstName}</h3>
            <p className="text-slate-400 text-xs flex items-center gap-1">
              <Clock size={12} />
              Mensajes temporales (24h)
            </p>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 ? (
          <div className="text-center text-slate-500 mt-10">
            <p>No hay mensajes aún.</p>
            <p className="text-sm">¡Di hola! 👋</p>
          </div>
        ) : (
          messages.map((msg) => {
            const isMe = msg.senderId === currentUser?.id;
            return (
              <div
                key={msg.id}
                className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[70%] p-3 rounded-2xl ${
                    isMe
                      ? 'bg-violet-600 text-white rounded-tr-none'
                      : 'bg-slate-700 text-slate-200 rounded-tl-none'
                  }`}
                >
                  <p>{msg.content}</p>
                  <p className={`text-[10px] mt-1 text-right ${isMe ? 'text-violet-200' : 'text-slate-400'}`}>
                    {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSend} className="p-2 sm:p-4 bg-slate-800 border-t border-slate-700 flex gap-2 items-center">
        <input
          type="text"
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          placeholder="Escribe un mensaje..."
          className="flex-1 bg-slate-900 border border-slate-700 rounded-full px-4 py-2 text-sm sm:text-base text-white focus:outline-none focus:border-violet-500 min-w-0"
        />
        <button
          type="submit"
          disabled={!newMessage.trim()}
          className="p-2 sm:p-2 bg-violet-600 text-white rounded-full hover:bg-violet-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
        >
          <Send size={18} className="sm:w-5 sm:h-5" />
        </button>
      </form>
    </div>
  );
}
