export type Message = {
  role: "user" | "assistant";
  content: string;
  thinking?: string;
  isNew?: boolean;
};

export type Conversation = {
  id: string;
  title: string;
  messages: Message[];
};
