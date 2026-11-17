"use client";

import { Button, Card, Empty, Spin, Typography } from "antd";

const { Text } = Typography;

function when(memory) {
  const value = memory.updatedAt || memory.createdAt;
  return value ? new Date(value).toLocaleString() : "";
}

export default function MemoryPanel({ memories, loading, onRefresh }) {
  return (
    <Card
      className="panel"
      title={`What the bot remembers (${memories.length})`}
      extra={
        <Button size="small" onClick={onRefresh} loading={loading}>
          Refresh
        </Button>
      }
      classNames={{ body: "panel__body" }}
    >
      <div className="panel__scroll">
        <Spin spinning={loading && memories.length === 0}>
          {memories.length === 0 ? (
            <Empty description="Nothing yet. Health facts from the chat appear here." />
          ) : (
            <ul className="memories">
              {memories.map((m) => (
                <li key={m.id} className="memories__item">
                  <Text>{m.memory}</Text>
                  <Text type="secondary" className="memories__time">
                    {when(m)}
                  </Text>
                </li>
              ))}
            </ul>
          )}
        </Spin>
      </div>
    </Card>
  );
}
