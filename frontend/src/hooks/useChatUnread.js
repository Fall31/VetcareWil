import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';

export function useChatUnread(user, userRole) {
  const [hasUnreadMessages, setHasUnreadMessages] = useState(false);
  const userId = user?.id;
  const role = userRole?.toLowerCase().trim();

  useEffect(() => {
    let active = true;

    if (!userId || !['cliente', 'personal'].includes(role)) {
      setHasUnreadMessages(false);
      return () => {
        active = false;
      };
    }

    const loadUnreadMessages = async () => {
      try {
        const { data: conversations, error } = await supabase
          .from('chat_conversations')
          .select('participant1_user_id, participant2_user_id, unread_p1, unread_p2')
          .or(`participant1_user_id.eq.${userId},participant2_user_id.eq.${userId}`);

        if (error) throw error;

        const hasUnread = (conversations || []).some((conversation) => (
          Number(conversation.participant1_user_id === userId
            ? conversation.unread_p1
            : conversation.unread_p2) > 0
        ));

        if (active) setHasUnreadMessages(hasUnread);
      } catch (error) {
        console.error('Error al consultar mensajes sin leer:', error);
      }
    };

    loadUnreadMessages();
    const intervalId = window.setInterval(loadUnreadMessages, 5000);

    return () => {
      active = false;
      window.clearInterval(intervalId);
    };
  }, [role, userId]);

  return hasUnreadMessages;
}
