"use client";

import { Button, Flex, Layout, Popconfirm, Typography } from "antd";
import ChatPanel from "@/components/ChatPanel";
import MemoryPanel from "@/components/MemoryPanel";
import { useChat } from "@/hooks/useChat";
import { useMemories } from "@/hooks/useMemories";

const { Content } = Layout;
const { Title } = Typography;

export default function Home() {
  const memory = useMemories();
  const chat = useChat({ onSaved: memory.refresh });

  async function startNewPatient() {
    await memory.newPatient();
    chat.clear();
  }

  async function forgetMe() {
    await memory.forget();
    chat.clear();
  }

  return (
    <Layout className="page">
      <header className="header">
        <Title level={4} className="header__title">
          Healthcare Bot with Memory
        </Title>
        <Flex gap={8} wrap>
          <Button onClick={startNewPatient} disabled={chat.busy}>
            New patient
          </Button>
          <Popconfirm
            title="Forget this patient?"
            description="Deletes every memory saved for this browser."
            okText="Forget"
            okButtonProps={{ danger: true }}
            onConfirm={forgetMe}
          >
            <Button danger disabled={chat.busy || memory.memories.length === 0}>
              Forget me
            </Button>
          </Popconfirm>
        </Flex>
      </header>
      <Content className="content">
        <ChatPanel turns={chat.turns} busy={chat.busy} onSend={chat.send} />
        <MemoryPanel memories={memory.memories} loading={memory.loading} onRefresh={memory.refresh} />
      </Content>
    </Layout>
  );
}
