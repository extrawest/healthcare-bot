"use client";

import { Alert, Popover, Space, Spin, Tag, Typography } from "antd";
import Markdown from "react-markdown";

const { Text } = Typography;

function MemoryList({ items }) {
  return (
    <ul className="memory-popover">
      {items.map((m) => (
        <li key={m.id}>{m.memory}</li>
      ))}
    </ul>
  );
}

function RecalledTag({ recalled }) {
  if (!recalled.length) return <Tag>No memories recalled</Tag>;
  return (
    <Popover title="Recalled from memory" content={<MemoryList items={recalled} />}>
      <Tag color="blue">Recalled {recalled.length}</Tag>
    </Popover>
  );
}

function SavedTag({ saved, pending }) {
  if (pending) return <Tag icon={<Spin size="small" />}> Saving to memory</Tag>;
  if (!saved) return null;
  if (!saved.length) return <Tag>Nothing new to remember</Tag>;
  return (
    <Popover title="Saved to memory" content={<MemoryList items={saved} />}>
      <Tag color="green">Saved {saved.length}</Tag>
    </Popover>
  );
}

export default function ChatTurn({ turn, active }) {
  const { question, answer, recalled, saved, error } = turn;
  const answering = active && !error;

  return (
    <div className="turn">
      <div className="bubble bubble--user">{question}</div>
      <div className="bubble bubble--bot">
        {answer ? (
          <div className="answer">
            <Markdown>{answer}</Markdown>
          </div>
        ) : answering ? (
          <Space>
            <Spin size="small" />
            <Text type="secondary">{recalled ? "Thinking" : "Recalling memories"}</Text>
          </Space>
        ) : null}
        {error && <Alert type="error" showIcon title={error} />}
        {recalled && (
          <Space size={4} wrap className="turn__tags">
            <RecalledTag recalled={recalled} />
            <SavedTag saved={saved} pending={answering && answer && !saved} />
          </Space>
        )}
      </div>
    </div>
  );
}
