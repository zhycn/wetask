"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Modal } from "./modal";
import { IconClose, IconCopy, IconDownload, IconShare } from "./icons";

type Props = {
  dataUrl: string | null;
  filename: string;
  onClose: () => void;
  onToast: (message: string) => void;
};

/** 生成后先预览，再决定保存或复制——比直接下载更符合「晒成就」的场景。 */
export function SharePreview({ dataUrl, filename, onClose, onToast }: Props) {
  const [copying, setCopying] = useState(false);

  const handleDownload = () => {
    if (!dataUrl) return;
    const link = document.createElement("a");
    link.href = dataUrl;
    link.download = filename;
    document.body.append(link);
    try {
      link.click();
    } finally {
      link.remove();
    }
    onToast("已开始下载");
  };

  const handleCopy = async () => {
    if (!dataUrl) return;
    setCopying(true);
    try {
      const blob = await (await fetch(dataUrl)).blob();
      if (typeof ClipboardItem === "undefined" || !navigator.clipboard?.write) {
        throw new Error("unsupported");
      }
      await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
      onToast("图片已复制，可以直接粘贴发送");
    } catch {
      onToast("图片复制失败，请改用「保存图片」");
    } finally {
      setCopying(false);
    }
  };

  return (
    <Modal
      open={Boolean(dataUrl)}
      onClose={onClose}
      labelledBy="share-title"
      className="sm:max-w-[400px]"
    >
      <header className="flex shrink-0 items-start justify-between gap-3 border-b border-line px-5 py-4">
        <div>
          <h2 id="share-title" className="text-[15px] font-semibold tracking-tight">
            分享图已生成
          </h2>
          <p className="mt-0.5 text-[11.5px] text-ink-faint">1080 × 1440 · 适合发朋友圈和小红书</p>
        </div>
        <Button variant="ghost" size="icon" onClick={onClose} aria-label="关闭分享图">
          <IconClose />
        </Button>
      </header>

      <div className="min-h-0 overflow-y-auto overscroll-contain px-5 py-4">
        {dataUrl && (
          // eslint-disable-next-line @next/next/no-img-element -- 运行时生成的 data URL
          <img
            src={dataUrl}
            alt="我的 WeTask 微任务打卡成就图"
            className="w-full rounded-2xl border border-line shadow-soft"
          />
        )}
        <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-[11px] text-ink-faint">
          <IconShare className="h-3.5 w-3.5" />
          图中不含姓名或账号，只有打卡统计与生成时间
        </p>
      </div>

      <footer className="flex shrink-0 gap-2.5 border-t border-line px-5 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <Button variant="secondary" size="lg" onClick={handleDownload} className="flex-1">
          <IconDownload />
          保存图片
        </Button>
        <Button
          variant="outline"
          size="lg"
          onClick={handleCopy}
          disabled={copying}
          className="flex-1"
        >
          <IconCopy />
          {copying ? "复制中…" : "复制图片"}
        </Button>
      </footer>
    </Modal>
  );
}
