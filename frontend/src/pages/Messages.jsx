
import { useEffect, useState, useRef } from "react";
import { io } from "socket.io-client";

import {
  Search,
  Send,
  MessageCircle,
  UserRound,
  LoaderCircle,
  Paperclip,
  FileText,
  Image as ImageIcon,
  X,
  Download,
} from "lucide-react";

import StudentLayout from "../components/StudentLayout";

const SOCKET_URL = "http://localhost:5000";
const CONVERSATION_API = `${SOCKET_URL}/api/conversations`;
const MESSAGE_API = `${SOCKET_URL}/api/messages`;

function renderMessageContent(content) {
  const urlRegex = /(https?:\/\/[^\s]+)/g;
  const parts = content.split(urlRegex);

  return parts.map((part, index) => {
    if (/^https?:\/\//i.test(part)) {
      return (
        <a
          key={index}
          href={part}
          target="_blank"
          rel="noopener noreferrer"
          className="chat-message-link"
        >
          {part}
        </a>
      );
    }

    return <span key={index}>{part}</span>;
  });
}

function Messages() {
  const token = sessionStorage.getItem("token");

  const storedUser = JSON.parse(
    sessionStorage.getItem("user") || "{}"
  );

  const currentUserId = storedUser._id || storedUser.id;

  const socketRef = useRef(null);
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);

  const [socketConnected, setSocketConnected] = useState(false);

  const [conversations, setConversations] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [messages, setMessages] = useState([]);

  const [onlineUsers, setOnlineUsers] = useState([]);

  const [searchTerm, setSearchTerm] = useState("");
  const [newMessage, setNewMessage] = useState("");

  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  const [loading, setLoading] = useState(true);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  // ==========================================
  // 1. SOCKET.IO CONNECTION
  // ==========================================

  useEffect(() => {
    if (!token) return;

    const socket = io(SOCKET_URL, {
      auth: { token },
    });

    socketRef.current = socket;

    socket.on("connect", () => {
      console.log("Connected to StudentMesh Socket.IO:", socket.id);
      setSocketConnected(true);
    });

    socket.on("disconnect", () => {
      console.log("Disconnected from StudentMesh Socket.IO");
      setSocketConnected(false);
    });

    socket.on("connect_error", (err) => {
      console.error("Socket connection error:", err.message);
      setSocketConnected(false);
    });

    socket.on("online-users", (userIds) => {
      setOnlineUsers(userIds);
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
      setSocketConnected(false);
    };
  }, [token]);

  // ==========================================
  // 2. FETCH CONVERSATIONS
  // ==========================================

  const fetchConversations = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(CONVERSATION_API, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load conversations.");
      }

      const conversationList = data.conversations || [];

      setConversations(conversationList);

      if (conversationList.length > 0) {
        setSelectedConversation((previous) => {
          if (!previous) return conversationList[0];

          return (
            conversationList.find(
              (item) => item._id === previous._id
            ) || conversationList[0]
          );
        });
      } else {
        setSelectedConversation(null);
        setMessages([]);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConversations();
  }, []);

  // ==========================================
  // 3. FETCH OLD MESSAGES
  // ==========================================

  const fetchMessages = async (conversationId) => {
    try {
      setMessagesLoading(true);

      const response = await fetch(
        `${MESSAGE_API}/${conversationId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load messages.");
      }

      setMessages(data.messages || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setMessagesLoading(false);
    }
  };

  // ==========================================
  // 4. JOIN SELECTED CONVERSATION
  // ==========================================

  useEffect(() => {
    const conversationId = selectedConversation?._id;
    const socket = socketRef.current;

    if (!conversationId || !socket || !socketConnected) {
      return;
    }

    setMessages([]);

    socket.emit(
      "join-conversation",
      conversationId,
      (result) => {
        if (!result?.success) {
          setError(result?.message || "Unable to join conversation.");
          return;
        }

        console.log("Joined conversation:", conversationId);

        fetchMessages(conversationId);
      }
    );
  }, [selectedConversation?._id, socketConnected]);

  // ==========================================
  // 5. RECEIVE REAL-TIME MESSAGES
  // ==========================================

  useEffect(() => {
    const socket = socketRef.current;

    if (!socket) return;

    const handleNewMessage = (message) => {
      const messageConversationId =
        message.conversation?._id || message.conversation;

      if (
        String(messageConversationId) !==
        String(selectedConversation?._id)
      ) {
        return;
      }

      setMessages((previous) => {
        const alreadyExists = previous.some(
          (item) => item._id === message._id
        );

        if (alreadyExists) return previous;

        return [...previous, message];
      });

      setConversations((previous) =>
        previous.map((conversation) =>
          conversation._id === messageConversationId
            ? {
                ...conversation,
                lastMessage: message,
                lastMessageAt: message.createdAt,
              }
            : conversation
        )
      );
    };

    socket.on("new-message", handleNewMessage);

    return () => {
      socket.off("new-message", handleNewMessage);
    };
  }, [selectedConversation?._id]);

  // ==========================================
  // 6. AUTOMATIC SCROLL
  // ==========================================

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages]);

  // ==========================================
  // 7. SEND TEXT MESSAGE
  // ==========================================

  const handleSendMessage = (e) => {
    e.preventDefault();

    const trimmedMessage = newMessage.trim();
    const socket = socketRef.current;

    if (
      !trimmedMessage ||
      !selectedConversation ||
      !socket ||
      !socketConnected ||
      sending ||
      uploading
    ) {
      return;
    }

    setSending(true);
    setError("");

    socket.emit(
      "send-message",
      {
        conversationId: selectedConversation._id,
        content: trimmedMessage,
      },
      (result) => {
        setSending(false);

        if (!result?.success) {
          setError(result?.message || "Message could not be sent.");
          return;
        }

        setNewMessage("");
        fetchConversations();
      }
    );
  };

  // ==========================================
  // 8. SELECT FILE
  // ==========================================

  const handleFileSelect = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    setError("");

    const allowedTypes = [
      "application/pdf",
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      setError("Only PDF, JPG, PNG and WEBP files are allowed.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("File size must not exceed 5 MB.");
      e.target.value = "";
      return;
    }

    setSelectedFile(file);
  };

  // ==========================================
  // 9. UPLOAD PDF / IMAGE
  // ==========================================

  const handleUploadAttachment = async () => {
    if (!selectedFile || !selectedConversation || uploading) {
      return;
    }

    try {
      setUploading(true);
      setError("");

      const formData = new FormData();

      formData.append("attachment", selectedFile);

      const response = await fetch(
        `${MESSAGE_API}/${selectedConversation._id}/attachment`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "File upload failed.");
      }

      console.log("Attachment uploaded:", data.newMessage);

      setSelectedFile(null);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      // The backend broadcasts new-message through Socket.IO.
      // Refresh conversation previews as well.
      await fetchConversations();

    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  // ==========================================
  // 10. SEARCH CONVERSATIONS
  // ==========================================

  const filteredConversations = conversations.filter((item) =>
    item.student?.fullName
      ?.toLowerCase()
      .includes(searchTerm.toLowerCase())
  );

  // ==========================================
  // 11. HELPER FUNCTIONS
  // ==========================================

  const formatTime = (date) => {
    if (!date) return "";

    return new Date(date).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatFileSize = (bytes) => {
    if (!bytes) return "";

    return bytes < 1024 * 1024
      ? `${(bytes / 1024).toFixed(1)} KB`
      : `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const getLastMessagePreview = (message) => {
    if (!message) return "Start a conversation";

    if (message.messageType === "image") return "📷 Image";
    if (message.messageType === "file") return "📎 File attachment";
    if (message.messageType === "link") return "🔗 Link";

    return message.content || "Start a conversation";
  };

  const selectedStudent = selectedConversation?.student;
  const selectedStudentId = selectedStudent?._id;

  const isStudentOnline = onlineUsers.some(
    (id) => String(id) === String(selectedStudentId)
  );

  // ==========================================
  // 12. UI
  // ==========================================

  return (
    <StudentLayout>
      <div className="messages-page">

        <div className="messages-page-header">
          <div>
            <h1>Messages</h1>
            <p>Connect, communicate and learn together.</p>
          </div>
        </div>

        {error && (
          <div className="messages-error">
            {error}
          </div>
        )}

        <div className="messages-container">

          {/* LEFT: CONVERSATIONS */}

          <aside className="conversation-panel">

            <div className="conversation-panel-header">
              <h2>Conversations</h2>
              <span>{conversations.length}</span>
            </div>

            <div className="conversation-search">
              <Search size={18} />

              <input
                type="text"
                placeholder="Search students..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <div className="conversation-list">

              {loading ? (
                <div className="messages-loading">
                  <LoaderCircle className="loading-spinner" />
                  <p>Loading conversations...</p>
                </div>
              ) : filteredConversations.length === 0 ? (
                <div className="messages-empty">
                  <MessageCircle size={30} />
                  <p>No conversations found.</p>
                </div>
              ) : (
                filteredConversations.map((item) => {
                  const studentId = item.student?._id;

                  const studentOnline = onlineUsers.some(
                    (id) => String(id) === String(studentId)
                  );

                  return (
                    <button
                      key={item._id}
                      className={`conversation-item ${
                        selectedConversation?._id === item._id
                          ? "active"
                          : ""
                      }`}
                      onClick={() => setSelectedConversation(item)}
                    >
                      <div className="conversation-avatar">
                        {item.student?.profilePicture ? (
                          <img
                            src={item.student.profilePicture}
                            alt={item.student.fullName}
                          />
                        ) : (
                          <UserRound size={22} />
                        )}
                      </div>

                      <div className="conversation-info">
                        <h3>{item.student?.fullName}</h3>

                        <p>
                          {getLastMessagePreview(item.lastMessage)}
                        </p>
                      </div>

                      <span className="conversation-time">
                        {formatTime(item.lastMessageAt)}
                      </span>
                    </button>
                  );
                })
              )}

            </div>
          </aside>

          {/* RIGHT: CHAT WINDOW */}

          <section className="chat-panel">

            {selectedConversation ? (
              <>

                {/* CHAT HEADER */}

                <div className="chat-header">

                  <div className="chat-user-avatar">
                    {selectedStudent?.profilePicture ? (
                      <img
                        src={selectedStudent.profilePicture}
                        alt={selectedStudent.fullName}
                      />
                    ) : (
                      <UserRound size={23} />
                    )}
                  </div>

                  <div>
                    <h2>{selectedStudent?.fullName}</h2>

                    <p>
                      {isStudentOnline ? "Online" : "Offline"}
                      {" · "}
                      {socketConnected ? "Connected" : "Reconnecting..."}
                    </p>
                  </div>

                </div>

                {/* CHAT MESSAGES */}

                <div className="chat-messages">

                  {messagesLoading ? (
                    <div className="messages-loading">
                      <LoaderCircle className="loading-spinner" />
                      <p>Loading messages...</p>
                    </div>
                  ) : messages.length === 0 ? (
                    <div className="chat-empty">
                      <MessageCircle size={42} />
                      <h3>Start a conversation</h3>
                      <p>
                        Say hello and begin learning together!
                      </p>
                    </div>
                  ) : (
                    messages.map((message) => {
                      const senderId =
                        message.sender?._id || message.sender;

                      const isSent =
                        String(senderId) === String(currentUserId);

                      return (
                        <div
                          key={message._id}
                          className={`message-row ${
                            isSent ? "sent" : "received"
                          }`}
                        >
                          <div className="message-bubble">

                            {/* TEXT MESSAGE */}

                             {message.messageType === "text" && (
  <p>{renderMessageContent(message.content)}</p>
)}

                            {/* IMAGE ATTACHMENT */}

                            {message.messageType === "image" && (
                              <div className="message-attachment">
                                <a
                                  href={message.attachment?.fileUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                >
                                  <img
                                    src={message.attachment?.fileUrl}
                                    alt={message.attachment?.fileName || "Shared image"}
                                    className="message-image-preview"
                                    loading="lazy"
                                  />
                                </a>

                                <p className="attachment-filename">
                                  <ImageIcon size={15} />
                                  {message.attachment?.fileName}
                                </p>
                              </div>
                            )}

                            {/* PDF ATTACHMENT */}

                            {message.messageType === "file" && (
                              <div className="message-file-card">

                                <div className="message-file-icon">
                                  <FileText size={25} />
                                </div>

                                <div className="message-file-info">
                                  <p>
                                    {message.attachment?.fileName || "Document"}
                                  </p>

                                  <span>
                                    PDF · {formatFileSize(
                                      message.attachment?.fileSize
                                    )}
                                  </span>
                                </div>

                                <a
                                  href={message.attachment?.fileUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  download
                                  title="Open or download PDF"
                                >
                                  <Download size={19} />
                                </a>

                              </div>
                            )}

                            {/* LINK MESSAGE */}

                            {message.messageType === "link" && (
                              <a
                                href={message.linkUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                {message.linkUrl}
                              </a>
                            )}

                            <span>
                              {formatTime(message.createdAt)}
                            </span>

                          </div>
                        </div>
                      );
                    })
                  )}

                  <div ref={messagesEndRef} />

                </div>

                {/* SELECTED FILE PREVIEW */}

                {selectedFile && (
                  <div className="selected-attachment">

                    <div className="selected-attachment-info">
                      {selectedFile.type === "application/pdf" ? (
                        <FileText size={22} />
                      ) : (
                        <ImageIcon size={22} />
                      )}

                      <div>
                        <p>{selectedFile.name}</p>
                        <span>{formatFileSize(selectedFile.size)}</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setSelectedFile(null);

                        if (fileInputRef.current) {
                          fileInputRef.current.value = "";
                        }
                      }}
                      disabled={uploading}
                      title="Remove selected file"
                    >
                      <X size={19} />
                    </button>

                  </div>
                )}

                {/* MESSAGE INPUT */}

                <form
                  className="chat-input-area"
                  onSubmit={(e) => {
                    if (selectedFile) {
                      e.preventDefault();
                      handleUploadAttachment();
                    } else {
                      handleSendMessage(e);
                    }
                  }}
                >

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/jpeg,image/png,image/webp"
                    onChange={handleFileSelect}
                    hidden
                  />

                  <button
                    type="button"
                    className="attachment-button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={
                      !socketConnected ||
                      uploading ||
                      sending ||
                      !!selectedFile
                    }
                    title="Attach PDF or image"
                  >
                    <Paperclip size={20} />
                  </button>

                  <input
                    type="text"
                    placeholder={
                      socketConnected
                        ? selectedFile
                          ? "File selected. Ready to upload..."
                          : "Write a message..."
                        : "Connecting..."
                    }
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    disabled={
                      !socketConnected ||
                      sending ||
                      uploading ||
                      !!selectedFile
                    }
                  />

                  <button
                    type="submit"
                    disabled={
                      !socketConnected ||
                      sending ||
                      uploading ||
                      (!selectedFile && !newMessage.trim())
                    }
                  >
                    {sending || uploading ? (
                      <LoaderCircle
                        size={19}
                        className="loading-spinner"
                      />
                    ) : selectedFile ? (
                      <Paperclip size={19} />
                    ) : (
                      <Send size={19} />
                    )}

                    <span>
                      {uploading
                        ? "Uploading..."
                        : selectedFile
                          ? "Upload"
                          : "Send"}
                    </span>
                  </button>

                </form>

              </>
            ) : (
              <div className="chat-empty">
                <MessageCircle size={48} />
                <h3>Your messages</h3>
                <p>
                  Select a conversation to start chatting.
                </p>
              </div>
            )}

          </section>
        </div>
      </div>
    </StudentLayout>
  );
}

export default Messages;
