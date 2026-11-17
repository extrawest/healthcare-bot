"use client";

import { useEffect, useRef, useState } from "react";
import { Button, Card, Flex, Input, Typography } from "antd";
import ChatTurn from "@/components/ChatTurn";
import { RECALL_QUESTION, SECOND_PATIENT_QUESTION, TUTORIAL_QUESTIONS } from "@/lib/presets";
import { MAX_QUESTION_LENGTH } from "@/lib/question";

const { Text } = Typography;
const PRESETS = [...TUTORIAL_QUESTIONS, RECALL_QUESTION, SECOND_PATIENT_QUESTION];

export default function ChatPanel({ turns, busy, onSend }) {
  const [draft, setDraft] = useState("");
  const bottom = useRef(null);

  useEffect(() => {
    bottom.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [turns]);

  function submit(event) {
    event.preventDefault();
    const question = draft.trim();
    if (!question || busy) return;
    setDraft("");
    onSend(question);
  }

  return (
    <Card className="panel" title="Chat" classNames={{ body: "panel__body" }}>
      <div className="panel__scroll">
        {turns.length === 0 && (
          <Flex vertical gap={8} className="presets">
            <Text type="secondary">Try the tutorial questions, then ask what it remembers:</Text>
            {PRESETS.map((q) => (
              <Button key={q} onClick={() => onSend(q)} disabled={busy} className="preset">
                {q}
              </Button>
            ))}
          </Flex>
        )}
        {turns.map((turn, i) => (
          <ChatTurn key={turn.id} turn={turn} active={busy && i === turns.length - 1} />
        ))}
        <div ref={bottom} />
      </div>

      <form id="chat-form" onSubmit={submit} className="composer">
        <Input.TextArea
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onPressEnter={(e) => {
            if (!e.shiftKey) submit(e);
          }}
          placeholder="Describe a symptom, a condition or an appointment you need"
          autoSize={{ minRows: 1, maxRows: 4 }}
          maxLength={MAX_QUESTION_LENGTH}
          aria-label="Message"
        />
        <Button type="primary" htmlType="submit" form="chat-form" loading={busy} disabled={!draft.trim()}>
          Send
        </Button>
      </form>
    </Card>
  );
}
