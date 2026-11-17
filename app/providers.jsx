"use client";

import { ConfigProvider, App as AntApp } from "antd";

const theme = { token: { colorPrimary: "#0f766e", fontFamily: "var(--font-geist-sans), sans-serif" } };

export default function Providers({ children }) {
  return (
    <ConfigProvider theme={theme}>
      <AntApp>{children}</AntApp>
    </ConfigProvider>
  );
}
