import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';
import './ChatPersonal.css';

const ATTACHMENT_BUCKET = 'chat-archivos';
const ALLOWED_FILE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif',
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'text/plain',
];

function ChatPersonal({ userRole }) {
  const location = useLocation();
  const navigate = useNavigate();
  const messagesEndRef = useRef(null);
  const attachmentInputRef = useRef(null);
  const handledDeepLinkRef = useRef(null);
  const [loading, setLoading] = useState(true);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');
  const [chatUserId, setChatUserId] = useState(null);
  const [conversaciones, setConversaciones] = useState([]);
  const [conversacionActiva, setConversacionActiva] = useState(null);
  const [mensajes, setMensajes] = useState([]);
  const [nuevoMensaje, setNuevoMensaje] = useState('');
  const [archivoAdjunto, setArchivoAdjunto] = useState(null);
  const [busquedaContactos, setBusquedaContactos] = useState('');
  const [contactos, setContactos] = useState([]);
  const [modalNuevoChat, setModalNuevoChat] = useState(false);

  useEffect(() => {
    let active = true;

    if (!userRole) return undefined;

    async function initializeChat() {
      try {
        setLoading(true);
        const { data: { user }, error: authError } = await supabase.auth.getUser();
        if (authError) throw authError;
        if (!user) throw new Error('Debes iniciar sesión para acceder al chat.');

        const role = userRole.toLowerCase().trim();
        if (!['cliente', 'personal'].includes(role)) {
          throw new Error('El chat está disponible para clientes y personal.');
        }

        const table = role === 'personal' ? 'personal' : 'cliente';
        const idColumn = role === 'personal' ? 'ci_personal' : 'ci_cliente';
        const { data: profile, error: profileError } = await supabase
          .from(table)
          .select(idColumn)
          .eq('user_id', user.id)
          .maybeSingle();

        if (profileError) throw profileError;
        if (!profile) throw new Error('No se encontró el perfil asociado a esta cuenta.');

        const { data: contactRows, error: contactsError } = await supabase
          .rpc('get_chat_contacts');
        if (contactsError) throw contactsError;

        if (!active) return;
        setChatUserId(user.id);
        const normalizedContacts = (contactRows || []).map((contact) => ({
          ...contact,
          nombre: contact.display_name || 'Usuario',
          apellidos: '',
          cargo: contact.detail || (contact.contact_role === 'personal' ? 'Personal' : 'Cliente'),
        }));
        setContactos(normalizedContacts);
        await cargarConversaciones(user.id, normalizedContacts, () => active);
      } catch (initializeError) {
        console.error('Error al iniciar el chat:', initializeError);
        if (active) setError(initializeError.message || 'No se pudo cargar el chat.');
      } finally {
        if (active) setLoading(false);
      }
    }

    initializeChat();
    return () => {
      active = false;
    };
    // Load the user once when this route mounts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userRole]);

  useEffect(() => {
    if (!chatUserId) return undefined;

    const intervalId = window.setInterval(() => {
      cargarConversaciones(chatUserId, contactos);
      if (conversacionActiva) cargarMensajes(conversacionActiva.id_conversacion);
    }, 3000);

    return () => window.clearInterval(intervalId);
    // Poll against current conversation and contacts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chatUserId, conversacionActiva?.id_conversacion, contactos]);

  useEffect(() => {
    setArchivoAdjunto(null);
    if (attachmentInputRef.current) attachmentInputRef.current.value = '';
  }, [conversacionActiva?.id_conversacion]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [mensajes]);

  const cargarConversaciones = async (userId, availableContacts = contactos, active) => {
    try {
      const { data, error: queryError } = await supabase
        .from('chat_conversations')
        .select('*')
        .or(`participant1_user_id.eq.${userId},participant2_user_id.eq.${userId}`)
        .order('last_message_at', { ascending: false, nullsFirst: false });

      if (queryError) throw queryError;

      const contactByUserId = new Map(availableContacts.map((contact) => [contact.user_id, contact]));
      const processed = (data || []).map((conversation) => {
        const isParticipant1 = conversation.participant1_user_id === userId;
        const otherUserId = isParticipant1
          ? conversation.participant2_user_id
          : conversation.participant1_user_id;

        return {
          ...conversation,
          id_conversacion: conversation.id,
          otroParticipante: contactByUserId.get(otherUserId) || {
            user_id: otherUserId,
            nombre: 'Cuenta VetCare',
            apellidos: '',
            cargo: '',
            contact_role: 'unknown',
          },
          mensajesNoLeidos: Number(isParticipant1 ? conversation.unread_p1 : conversation.unread_p2) || 0,
          fecha_ultimo_mensaje: conversation.last_message_at,
        };
      });

      if (!active || active()) setConversaciones(processed);
      return processed;
    } catch (loadError) {
      console.error('Error al cargar conversaciones:', loadError);
      if (!active || active()) setError('No se pudieron cargar las conversaciones.');
      return [];
    }
  };

  const cargarMensajes = async (conversationId) => {
    try {
      const { data, error: messagesError } = await supabase
        .from('chat_messages')
        .select('*')
        .eq('conversation_id', conversationId)
        .order('created_at', { ascending: true });

      if (messagesError) throw messagesError;

      const rows = data || [];
      const attachments = rows.filter((message) => message.attachment_path);
      let urlByPath = new Map();

      if (attachments.length) {
        const { data: signedUrls, error: signedUrlError } = await supabase.storage
          .from(ATTACHMENT_BUCKET)
          .createSignedUrls(attachments.map((message) => message.attachment_path), 3600);

        if (signedUrlError) throw signedUrlError;
        if ((signedUrls || []).some((item) => !item.signedUrl)) {
          throw new Error('No se pudo generar un enlace seguro para un archivo adjunto.');
        }
        urlByPath = new Map((signedUrls || []).map((item) => [item.path, item.signedUrl]));
      }

      setMensajes(rows.map((message) => ({
        ...message,
        id_mensaje: message.id,
        ci_remitente: message.sender_user_id,
        mensaje: message.body,
        fecha_envio: message.created_at,
        archivo_path: message.attachment_path,
        archivo_nombre: message.attachment_name,
        archivo_tipo: message.attachment_type,
        archivo_tamano: message.attachment_size,
        archivo_url: message.attachment_path ? urlByPath.get(message.attachment_path) : null,
      })));

      const { error: readError } = await supabase.rpc('mark_chat_messages_read', {
        p_conversation_id: conversationId,
      });
      if (readError) throw readError;
      setConversaciones((current) => current.map((conversation) => (
        conversation.id_conversacion === conversationId
          ? { ...conversation, mensajesNoLeidos: 0 }
          : conversation
      )));
    } catch (loadError) {
      console.error('Error al cargar mensajes:', loadError);
    }
  };

  useEffect(() => {
    const requestedConversationId = location.state?.conversationId;
    if (!requestedConversationId || !chatUserId || loading
      || handledDeepLinkRef.current === requestedConversationId) return;

    const conversation = conversaciones.find((item) => item.id === requestedConversationId);
    if (!conversation) {
      handledDeepLinkRef.current = requestedConversationId;
      setError('No se pudo encontrar la conversación solicitada.');
      return;
    }

    handledDeepLinkRef.current = requestedConversationId;
    setConversacionActiva(conversation);
    cargarMensajes(conversation.id);
    // Load the conversation once when navigation includes a conversation id.
  }, [chatUserId, conversaciones, loading, location.state?.conversationId]);

  const seleccionarArchivo = (event) => {
    const file = event.target.files?.[0] || null;
    if (!file) return;

    if (!ALLOWED_FILE_TYPES.includes(file.type)) {
      alert('Tipo de archivo no permitido. Usa una imagen, PDF, DOC, DOCX o TXT.');
      event.target.value = '';
      return;
    }
    if (file.size > 20 * 1024 * 1024) {
      alert('El archivo no puede superar los 20 MB.');
      event.target.value = '';
      return;
    }
    setArchivoAdjunto(file);
  };

  const enviarMensaje = async (event) => {
    event.preventDefault();
    const text = nuevoMensaje.trim();
    if ((!text && !archivoAdjunto) || !conversacionActiva || enviando) return;

    setEnviando(true);
    try {
      let attachmentPath = null;
      if (archivoAdjunto) {
        const extension = archivoAdjunto.name.includes('.')
          ? archivoAdjunto.name.split('.').pop().replace(/[^a-zA-Z0-9]/g, '')
          : 'file';
        const filePath = `chat/${conversacionActiva.id}/${crypto.randomUUID()}.${extension}`;
        const { error: uploadError } = await supabase.storage
          .from(ATTACHMENT_BUCKET)
          .upload(filePath, archivoAdjunto, {
            contentType: archivoAdjunto.type,
            upsert: false,
          });
        if (uploadError) throw uploadError;
        attachmentPath = filePath;
      }

      const { error: sendError } = await supabase.rpc('send_chat_message', {
        p_conversation_id: conversacionActiva.id,
        p_body: text || (archivoAdjunto ? 'Archivo adjunto' : ''),
        p_attachment_path: attachmentPath,
        p_attachment_name: archivoAdjunto?.name || null,
        p_attachment_type: archivoAdjunto?.type || null,
        p_attachment_size: archivoAdjunto?.size || null,
      });

      if (sendError) throw sendError;

      setNuevoMensaje('');
      setArchivoAdjunto(null);
      if (attachmentInputRef.current) attachmentInputRef.current.value = '';
      await cargarMensajes(conversacionActiva.id);
      await cargarConversaciones(chatUserId);
    } catch (sendError) {
      console.error('Error al enviar mensaje:', sendError);
      alert(`Error al enviar el mensaje: ${sendError.message}`);
    } finally {
      setEnviando(false);
    }
  };

  const iniciarConversacion = async (contact) => {
    try {
      const existing = conversaciones.find(
        (conversation) => conversation.otroParticipante.user_id === contact.user_id
      );
      if (existing) {
        setModalNuevoChat(false);
        setConversacionActiva(existing);
        await cargarMensajes(existing.id);
        return;
      }

      const { data: conversationId, error: createError } = await supabase.rpc(
        'get_or_create_chat_conversation',
        { p_other_user_id: contact.user_id }
      );
      if (createError) throw createError;

      const updated = await cargarConversaciones(chatUserId);
      const conversation = updated.find((item) => item.id === conversationId);
      if (!conversation) throw new Error('No se pudo cargar la conversación creada.');

      setModalNuevoChat(false);
      setConversacionActiva(conversation);
      setMensajes([]);
    } catch (createError) {
      console.error('Error al iniciar conversación:', createError);
      alert(`No se pudo iniciar el chat: ${createError.message}`);
    }
  };

  const formatDate = (value) => {
    if (!value) return '';
    const date = new Date(value);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);
    if (date.toDateString() === today.toDateString()) {
      return date.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
    }
    if (date.toDateString() === yesterday.toDateString()) return 'Ayer';
    return date.toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit' });
  };

  const contactosFiltrados = contactos.filter((contact) => (
    `${contact.nombre} ${contact.apellidos} ${contact.cargo}`
      .toLocaleLowerCase('es')
      .includes(busquedaContactos.toLocaleLowerCase('es'))
  ));

  if (loading) {
    return (
      <div className="chat-loading">
        <div className="loader" />
        <p>Cargando chat...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="chat-error">
        <p role="alert">❌ {error}</p>
        <button onClick={() => navigate('/dashboard')} className="btn-volver">
          Volver
        </button>
      </div>
    );
  }

  const getInitials = (contact) => (
    `${contact.nombre?.[0] || ''}${contact.apellidos?.[0] || ''}` || 'V'
  );

  return (
    <div className="chat-personal">
      <div className="chat-header-top">
        <div>
          <h1>💬 Chat VetCare</h1>
          <p className="subtitle">Conversa con clientes y personal</p>
        </div>
        <button onClick={() => navigate(userRole?.toLowerCase() === 'personal' ? '/dashboard-personal' : '/dashboard')} className="btn-volver">
          ← Volver
        </button>
      </div>

      <div className={`chat-container ${conversacionActiva ? 'chat-conversation-selected' : ''}`}>
        <div className="chat-sidebar">
          <div className="sidebar-header">
            <h2>Conversaciones</h2>
            <button onClick={() => setModalNuevoChat(true)} className="btn-nuevo-chat" aria-label="Iniciar chat">
              +
            </button>
          </div>
          <div className="conversaciones-lista">
            {conversaciones.length === 0 ? (
              <div className="no-conversaciones">
                <p>📭</p>
                <p>No hay conversaciones</p>
                <button onClick={() => setModalNuevoChat(true)} className="btn-iniciar-chat">
                  Iniciar chat
                </button>
              </div>
            ) : conversaciones.map((conversation) => (
              <button
                type="button"
                key={conversation.id}
                className={`conversacion-item ${conversacionActiva?.id === conversation.id ? 'activa' : ''}`}
                onClick={() => {
                  setConversacionActiva(conversation);
                  cargarMensajes(conversation.id);
                }}
              >
                <span className="avatar">{getInitials(conversation.otroParticipante)}</span>
                <span className="conversacion-info">
                  <span className="conversacion-nombre">
                    {conversation.otroParticipante.nombre} {conversation.otroParticipante.apellidos}
                    {conversation.mensajesNoLeidos > 0 && (
                      <span className="badge-no-leidos">{conversation.mensajesNoLeidos}</span>
                    )}
                  </span>
                  <span className="conversacion-cargo">{conversation.otroParticipante.cargo}</span>
                </span>
                <span className="conversacion-fecha">{formatDate(conversation.fecha_ultimo_mensaje)}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="chat-area">
          {conversacionActiva ? (
            <>
              <div className="chat-header-conversacion">
                <button
                  type="button"
                  className="btn-chat-back"
                  onClick={() => setConversacionActiva(null)}
                >
                  ← Chats
                </button>
                <div className="chat-destinatario">
                  <div className="avatar-grande">{getInitials(conversacionActiva.otroParticipante)}</div>
                  <div>
                    <h3>{conversacionActiva.otroParticipante.nombre} {conversacionActiva.otroParticipante.apellidos}</h3>
                    <p className="cargo-destinatario">{conversacionActiva.otroParticipante.cargo}</p>
                  </div>
                </div>
              </div>
              <div className="mensajes-container">
                {mensajes.length === 0 ? (
                  <div className="no-mensajes">
                    <p>💬</p>
                    <p>Inicia la conversación enviando un mensaje</p>
                  </div>
                ) : mensajes.map((message) => {
                  const isMine = message.sender_user_id === chatUserId;
                  return (
                    <div key={message.id} className={`mensaje ${isMine ? 'mio' : 'otro'}`}>
                      <div className="mensaje-contenido">
                        {message.body && <p>{message.body}</p>}
                        {message.archivo_url && (
                          message.attachment_type?.startsWith('image/') ? (
                            <a className="mensaje-imagen-enlace" href={message.archivo_url} target="_blank" rel="noreferrer">
                              <img src={message.archivo_url} alt={message.attachment_name || 'Imagen adjunta'} />
                              <span>{message.attachment_name}</span>
                            </a>
                          ) : (
                            <a
                              className="mensaje-documento-enlace"
                              href={message.archivo_url}
                              target="_blank"
                              rel="noreferrer"
                              download={message.attachment_name}
                            >
                              📄 {message.attachment_name}
                              {message.attachment_size
                                ? ` (${(message.attachment_size / (1024 * 1024)).toFixed(2)} MB)`
                                : ''}
                            </a>
                          )
                        )}
                        <span className="mensaje-hora">
                          {new Date(message.created_at).toLocaleTimeString('es-ES', {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>
              <form onSubmit={enviarMensaje} className="mensaje-input-container">
                <input
                  ref={attachmentInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif,image/avif,.pdf,.doc,.docx,.txt"
                  onChange={seleccionarArchivo}
                  className="mensaje-archivo-input"
                  aria-label="Adjuntar imagen o documento"
                  disabled={enviando}
                />
                <button
                  type="button"
                  className="btn-adjuntar"
                  onClick={() => attachmentInputRef.current?.click()}
                  aria-label="Adjuntar imagen o documento"
                  title="Adjuntar imagen o documento"
                  disabled={enviando}
                >
                  📎
                </button>
                <input
                  type="text"
                  value={nuevoMensaje}
                  onChange={(event) => setNuevoMensaje(event.target.value)}
                  placeholder="Escribe un mensaje..."
                  className="mensaje-input"
                  disabled={enviando}
                />
                <button
                  type="submit"
                  disabled={(!nuevoMensaje.trim() && !archivoAdjunto) || enviando}
                  className="btn-enviar"
                >
                  {enviando ? '…' : '➤'}
                </button>
              </form>
              {archivoAdjunto && (
                <div className="mensaje-archivo-seleccionado">
                  <span>{archivoAdjunto.name}</span>
                  <button
                    type="button"
                    onClick={() => {
                      setArchivoAdjunto(null);
                      if (attachmentInputRef.current) attachmentInputRef.current.value = '';
                    }}
                    disabled={enviando}
                  >
                    Quitar
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="no-conversacion-seleccionada">
              <div className="icono-chat-grande">💬</div>
              <h2>Selecciona una conversación</h2>
              <p>Elige un contacto o inicia un nuevo chat</p>
              <button onClick={() => setModalNuevoChat(true)} className="btn-nuevo-chat-grande">
                + Nuevo Chat
              </button>
            </div>
          )}
        </div>
      </div>

      {modalNuevoChat && (
        <div className="modal-overlay" onClick={() => setModalNuevoChat(false)}>
          <div className="modal-content" onClick={(event) => event.stopPropagation()}>
            <div className="modal-header">
              <h2>Nuevo Chat</h2>
              <button onClick={() => setModalNuevoChat(false)} className="btn-cerrar" aria-label="Cerrar">
                ×
              </button>
            </div>
            <div className="modal-body">
              <div className="form-grupo">
                <label htmlFor="chat-contact-search">Buscar clientes o personal</label>
                <input
                  id="chat-contact-search"
                  type="search"
                  value={busquedaContactos}
                  onChange={(event) => setBusquedaContactos(event.target.value)}
                  placeholder="Nombre o tipo de cuenta..."
                  className="input-busqueda"
                />
              </div>
              <div className="personal-lista">
                {contactosFiltrados.length === 0 ? (
                  <p className="no-resultados">No se encontraron contactos</p>
                ) : contactosFiltrados.map((contact) => (
                  <button
                    type="button"
                    key={contact.user_id}
                    className="personal-item"
                    onClick={() => iniciarConversacion(contact)}
                  >
                    <span className="avatar">{getInitials(contact)}</span>
                    <span className="personal-info">
                      <span className="personal-nombre">{contact.nombre} {contact.apellidos}</span>
                      <span className="personal-cargo">{contact.cargo}</span>
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ChatPersonal;
