import { createContext, useContext, useState, useCallback, type ReactNode } from "react";
import { trackCotizarClick } from "@/lib/analytics";


interface ChatContextType {
  isOpen: boolean;
  mode: "general" | "quote";
  /** `origen` nombra el boton que abrio el chat; solo se mide en modo cotizacion. */
  openChat: (mode?: "general" | "quote", origen?: string) => void;
  closeChat: () => void;
  toggleChat: () => void;
}

const ChatContext = createContext<ChatContextType | null>(null);

export function ChatProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [mode, setMode] = useState<"general" | "quote">("general");

  const openChat = useCallback((m: "general" | "quote" = "general", origen?: string) => {
    if (m === "quote") trackCotizarClick({ origen: origen || "neti_no_marcado" });
    setMode(m);
    setIsOpen(true);
  }, []);

  const closeChat = useCallback(() => setIsOpen(false), []);
  const toggleChat = useCallback(() => setIsOpen((p) => !p), []);

  return (
    <ChatContext.Provider value={{ isOpen, mode, openChat, closeChat, toggleChat }}>
      {children}
    </ChatContext.Provider>
  );
}

export function useChat() {
  const ctx = useContext(ChatContext);
  if (!ctx) throw new Error("useChat must be used within ChatProvider");
  return ctx;
}
